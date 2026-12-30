// Peças básicas: junta milhares de caixas numa malha só (leve para o celular)
import * as T from './lib/three.module.min.js';
export function sorteio(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const Q=[[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]];
const c=new T.Color();
export class Malha{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
  // caixa por limites; esp: espelha em x/z para repetir apartamentos
  caixa(cor,x0,x1,y0,y1,z0,z1,sx=1,sz=1){
    if(sx<0)[x0,x1]=[-x1,-x0]; if(sz<0)[z0,z1]=[-z1,-z0];
    c.set(cor);const m=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2];
    for(let f=0;f<6;f++){const b=this.p.length/3;for(const q of Q[f]){this.p.push(m[0]+q[0]*h[0],m[1]+q[1]*h[1],m[2]+q[2]*h[2]);this.n.push(...F[f]);this.c.push(c.r,c.g,c.b);
      const X=f<2?q[2]*h[2]+m[2]:q[0]*h[0]+m[0],Y=(f==2||f==3)?q[2]*h[2]+m[2]:q[1]*h[1]+m[1];this.u.push(X*.25,Y*.25)}
      this.i.push(b,b+1,b+2,b,b+2,b+3)}
    return this}
  quad(cor,P,N,uv=[[0,0],[1,0],[1,1],[0,1]]){c.set(cor);const b=this.p.length/3;P.forEach((p,k)=>{this.p.push(...p);this.n.push(...N);this.c.push(c.r,c.g,c.b);this.u.push(...uv[k])});this.i.push(b,b+1,b+2,b,b+2,b+3);return this}
  junta(g,cor,mat){g=g.index?g.toNonIndexed():g;if(mat)g=g.clone().applyMatrix4(mat);const b=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;c.set(cor);for(let k=0;k<P.count;k++){this.p.push(P.getX(k),P.getY(k),P.getZ(k));this.n.push(N.getX(k),N.getY(k),N.getZ(k));this.c.push(c.r,c.g,c.b);this.u.push(U?U.getX(k):0,U?U.getY(k):0);this.i.push(b+k)}return this}
  folhas(cor,R,cx,cy,cz,rx,ry,rz,n,t,casca=.55,cair=0){ // tufos de folha espalhados num elipsoide
    const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),base=new T.Color(cor),k=new T.Color();
    for(let i=0;i<n;i++){v.set(R()*2-1,R()*2-1,R()*2-1).normalize();const r=casca+(1-casca)*R(),x=cx+v.x*rx*r,y=cy+v.y*ry*r-cair*R(),z=cz+v.z*rz*r;
      a.set(R()-.5,R()-.5,R()-.5).normalize();b.crossVectors(a,v).normalize();a.crossVectors(b,v).addScaledVector(v,.5*(R()-.5)).normalize();const s=t*(.7+R()*.6);
      k.copy(base).multiplyScalar(.55+.6*((v.y*r+1)/2)+.15*(R()-.5));const N=[v.x*.8,v.y*.6+.5,v.z*.8],o=this.p.length/3;
      for(const[A,B,U,V]of[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]]){this.p.push(x+(a.x*A+b.x*B)*s,y+(a.y*A+b.y*B)*s,z+(a.z*A+b.z*B)*s);this.n.push(...N);this.c.push(k.r,k.g,k.b);this.u.push(U,V)}
      this.i.push(o,o+1,o+2,o,o+2,o+3)}return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeBoundingSphere();return g}
}
export function tela(w,h,f,rep=1,srgb=true){const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'),w,h);const t=new T.CanvasTexture(e);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
