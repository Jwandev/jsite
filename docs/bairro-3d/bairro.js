// O bairro fictício em volta da lagoa: ruas, casas, mata, dunas e mar
import * as T from './lib/three.module.min.js';
import {Malha,sorteio,tela} from './geo.js';
export const RAIO=212,N=7,PASSO=.238;
export const angulo=i=>(i-3)*PASSO;
const pol=(r,a)=>[r*Math.sin(a),r*Math.cos(a)];
export function fazBairro(cena,fraco,mats){
  const R=sorteio(41),D=new T.Object3D,G=new T.Group;cena.add(G);
  const inst=(geo,mat,lista,{sombra=true,recebe=true}={})=>{const m=new T.InstancedMesh(geo,mat,lista.length);const k=new T.Color;lista.forEach((o,i)=>{D.position.set(o.x,o.y||0,o.z);D.rotation.set(0,o.a||0,0);D.scale.set(o.s||1,o.h||o.s||1,o.p||o.s||1);D.updateMatrix();m.setMatrixAt(i,D.matrix);if(o.c)m.setColorAt(i,k.set(o.c).multiplyScalar(o.l||1))});m.castShadow=sombra;m.receiveShadow=recebe;m.frustumCulled=false;G.add(m);return m};
  // texturas
  const ruido=(a,b,n,t)=>tela(512,512,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.globalAlpha=.08+R()*.25;x.fillStyle=b[i%b.length];const r=t*(.4+R());x.beginPath();x.ellipse(R()*w,R()*h,r,r*(.5+R()*.5),R()*3,0,7);x.fill()}});
  const grama=ruido('#8f9a62',['#7d8a50','#a3a870','#6f7d48','#b3ad7c'],2600,9);grama.repeat.set(160,160);
  const mata=ruido('#46582f',['#38491f','#5a6b3a','#2f3f22','#6a7444'],2600,12);
  const asfalto=ruido('#8b8179',['#7c736c','#9a9088','#6f6761'],3000,3);const piso=ruido('#d9c6a6',['#cdb996','#e4d4b8','#c4ae8a'],1500,4);const areia=ruido('#e8d3a8',['#dcc496','#f1dfba','#d2b988'],1500,10);
  const ch=(map,c='#ffffff',r=.95)=>new T.MeshStandardMaterial({map,color:c,roughness:r,envMapIntensity:.7});
  const mG=ch(grama),mM=ch(mata),mA=ch(asfalto),mP=ch(piso),mD=ch(areia);
  let ordem=-100;
  const plano=(geo,mat,first)=>{const m=mat.clone();if(!first){m.depthTest=false}m.depthWrite=!!first;m.polygonOffset=true;const o=new T.Mesh(geo,m);o.renderOrder=ordem++;o.receiveShadow=true;G.add(o);return o};
  const uvW=(g,k)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*k,p.getZ(i)*k);return g};
  const anel=(r0,r1,a0=0,a1=Math.PI*2,seg=180,k=.08)=>{const P=[],I=[],U=[],Nn=[];for(let i=0;i<=seg;i++){const a=a0+(a1-a0)*i/seg;for(const r of[r0,r1]){const[x,z]=pol(r,a);P.push(x,0,z);U.push(x*k,z*k);Nn.push(0,1,0)}}for(let i=0;i<seg;i++){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g};
  const forma=(pts,k=.05)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));const g=new T.ShapeGeometry(s,24);g.rotateX(-Math.PI/2);return uvW(g,k)};
  const faixa=(a,r0,r1,w)=>{const s=Math.sin(a),c=Math.cos(a),n=[c,-s];return forma([[r0*s+n[0]*w,r0*c+n[1]*w],[r1*s+n[0]*w,r1*c+n[1]*w],[r1*s-n[0]*w,r1*c-n[1]*w],[r0*s-n[0]*w,r0*c-n[1]*w]],.08)};
  const base=new T.PlaneGeometry(9000,9000,1,1);base.rotateX(-Math.PI/2);plano(base,mG,true);
  // setores de mata e avenidas radiais
  const RADIAIS=[-2.72,-1.72,-.98,.98,1.72,2.72];
  const MATA=[[-1.62,-1.08],[1.08,1.5],[2.8,3.7]];
  const dentro=(a,l)=>l.some(([p,q])=>{for(const k of[-Math.PI*2,0,Math.PI*2])if(a+k>p&&a+k<q)return true;return false});
  plano(anel(668,1500,0,Math.PI*2,120,.02),mM);
  for(const[p,q]of MATA)plano(anel(236,690,p,q,60,.02),mM);
  // dunas e mar (ao sul, no horizonte)
  const cost=t=>1010+70*Math.sin(t*.0035)+34*Math.sin(t*.011+2);const dun=[],mar=[];for(let x=-4500;x<=4500;x+=60){dun.push([x,cost(x)-150-40*Math.sin(x*.006)]);mar.push([x,cost(x)])}
  plano(forma([...dun,[4500,4500],[-4500,4500]],.02),mD);
  const ondas=tela(256,256,(x,w,h)=>{const im=x.createImageData(w,h),F=[[1,3,.4,0],[3,-2,.3,1],[5,4,.22,2],[-4,7,.18,3],[9,-5,.12,4],[8,11,.1,5],[-13,6,.08,1.4]];for(let j=0;j<h;j++)for(let i=0;i<w;i++){let dx=0,dy=0;for(const[a,b,A,f]of F){const t=2*Math.PI*(a*i+b*j)/w+f;dx+=A*Math.cos(t)*a/6;dy+=A*Math.cos(t)*b/6}const q=(j*w+i)*4;im.data[q]=128+dx*70;im.data[q+1]=128+dy*70;im.data[q+2]=235;im.data[q+3]=255}x.putImageData(im,0,0)},1,false);
  const agua=new T.MeshStandardMaterial({color:'#2f8790',roughness:.16,metalness:.1,normalMap:ondas,normalScale:new T.Vector2(.22,.22),envMapIntensity:1.15});
  const espuma=new T.MeshStandardMaterial({color:'#f4efe2',roughness:.9});
  plano(forma([...mar.map(([x,z])=>[x,z-7]),[4500,8000],[-4500,8000]]),espuma);plano(forma([...mar,[4500,8000],[-4500,8000]],.012),agua);
  // orla da lagoa
  const lag=(e)=>{const p=[];for(let i=0;i<120;i++){const a=i/120*Math.PI*2,r=(118+14*Math.sin(a*2+.6)+9*Math.sin(a*3+2)+5*Math.sin(a*5))+e;p.push(pol(r,a))}return p};
  plano(anel(0.01,176,0,Math.PI*2,160,.05),mG);plano(forma(lag(17)),mP);plano(forma(lag(12.5)),mG);plano(forma(lag(5)),mD);plano(forma(lag(0),.02),agua);
  // ruas
  const VIAS=[];const via=(r,w,a0=0,a1=Math.PI*2)=>{plano(anel(r-w/2-2.4,r+w/2+2.4,a0,a1),mP);VIAS.push([r,w,a0,a1])};
  via(183,13);const aP=PASSO*3.62;plano(anel(191.9,203.6,-aP,aP,120),mP);
  const ANEIS=[250,304,358,412,466,520,574,628];
  for(const r of ANEIS)via(r,7);for(const a of RADIAIS){plano(faixa(a,176,668,7.6),mP)}
  plano(faixa(0.0,628,872,7.6),mP);
  for(const[r,w,a0,a1]of VIAS)plano(anel(r-w/2,r+w/2,a0,a1),mA);for(const a of RADIAIS)plano(faixa(a,178,664,5),mA);plano(faixa(0,630,870,5),mA);
  // recuo com vagas em frente aos prédios
  plano(anel(189.4,195.6,-aP,aP,120),mA);
  const tinta=new T.MeshStandardMaterial({color:'#efe8da',roughness:.8});const marca=new T.PlaneGeometry(1,1);marca.rotateX(-Math.PI/2);
  const mk=[];for(let a=-Math.PI;a<Math.PI;a+=6/183){const[x,z]=pol(183,a);mk.push({x,z,a,s:3,p:.16,h:1})}for(const r of ANEIS)for(let a=-Math.PI;a<Math.PI;a+=9/r){const[x,z]=pol(r,a);mk.push({x,z,a,s:2.6,p:.12,h:1})}
  const vagas=[];for(let r=192.6,i=0,a=-aP+.01;a<aP-.01;a+=2.75/r,i++){const[x,z]=pol(192.6,a);mk.push({x,z,a:a+.0,s:.12,p:5.6,h:1});vagas.push(a+1.375/192.6)}
  // faixas de pedestre
  for(const a of[-.5*PASSO*2,.5*PASSO,1.5*PASSO,-1.5*PASSO])for(let k=0;k<9;k++){const[x,z]=pol(177.6+k*1.35,a);mk.push({x,z,a,s:3.4,p:.6,h:1})}
  const mm=inst(marca,tinta,mk,{sombra:false});mm.material.depthTest=false;mm.material.depthWrite=false;mm.renderOrder=ordem++;
  // --- casas ---
  const casa=(v)=>{const M=new Malha,P='#ffffff',J='#3a4248',MA='#a9764c',T1='#e9e4da';
    M.caixa(P,-4.3,4.3,0,3.1,-5,5);M.caixa(T1,-4.5,4.5,3.1,3.35,-5.3,5.2);
    if(v==0){M.caixa(P,-4.3,1.6,3.35,6.4,-5.2,3.4);M.caixa(T1,-4.5,1.8,6.4,6.7,-5.5,3.6);M.caixa(J,-3.5,.8,3.9,5.8,-5.26,-5.2);M.caixa(MA,2.0,4.1,.1,2.6,-5.08,-5);M.caixa(J,-3.4,.6,.3,2.5,-5.06,-5);M.caixa('#1d2c42',-3.6,-.2,6.7,6.8,-2,1.6);M.caixa(T1,1.8,4.5,3.35,4.2,-5.3,-5.15);M.caixa(J,-4.36,-4.3,4,5.6,-2,.6);M.caixa(J,1.6,1.66,4,5.6,-3,0)}
    else if(v==1){M.caixa(P,-1.4,4.3,3.35,6.5,-4.2,5);M.caixa('#c98a63',-1.6,4.5,6.5,6.75,-4.6,5.2);M.caixa(J,-.6,3.5,4,5.9,-4.26,-4.2);M.caixa(MA,-4,-1.4,.1,2.5,-5.08,-5);M.caixa(J,-.4,3.4,.4,2.5,-5.06,-5);M.caixa(MA,-4.2,-1.7,5.6,5.75,-4.8,2);M.caixa(MA,-4.2,-4.05,3.35,5.6,-4.8,-4.65);M.caixa(J,4.3,4.36,4,5.6,-1,2)}
    else{M.caixa(P,-4.3,4.3,3.35,6.2,-3.4,4.2);M.caixa(T1,-4.5,4.5,6.2,6.9,-3.7,4.4);M.caixa(J,-3.7,-.6,3.9,5.7,-3.46,-3.4);M.caixa(J,.6,3.7,3.9,5.7,-3.46,-3.4);M.caixa('#b8683f',-.35,.35,.0,6.9,-5.2,-3.2);M.caixa(MA,1.2,4,.1,2.6,-5.08,-5);M.caixa(J,-3.8,-.8,.5,2.4,-5.06,-5);M.caixa('#1d2c42',-2.5,2.5,6.9,7,0,3)}
    M.caixa('#efe7d8',-5.4,-5.25,0,2,-8,9);M.caixa('#efe7d8',-5.4,.9,0,1.1,-8.1,-7.95);return M.geo()};
  const CS=[[],[],[]],arvP=[],arvM=[],cores=['#efe2cb','#e6d3b3','#f3ebdd','#dcc09a','#e9d9c4','#f0e4d2','#d9b896'];
  const livre=(a,r)=>!dentro(a,MATA)&&RADIAIS.every(q=>Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)))*r>13.5)&&!(Math.abs(a)*r<13&&r>620);
  const fila=(r,lado,a0=-Math.PI,a1=Math.PI)=>{const d=11.1/r;for(let a=a0;a<a1;a+=d){if(!livre(a,r)||R()<.035)continue;const[x,z]=pol(r,a),f=3*R()|0;CS[f].push({x,z,a:lado>0?a:a+Math.PI,c:cores[R()*cores.length|0],l:.95+R()*.12});if(R()<.75){const[u,w]=pol(r+lado*(9.5+R()*2.5),a+(R()-.5)*d);arvP.push({x:u,z:w,s:.5+R()*.35,a:R()*6})}if(R()<.4){const[u,w]=pol(r-lado*8.2,a+d*.42);arvP.push({x:u,z:w,s:.42+R()*.25,a:R()*6})}}};
  for(const r of ANEIS){fila(r+15,1);if(r>250)fila(r-15,-1);else{fila(r-15,-1,aP+.03,Math.PI);fila(r-15,-1,-Math.PI,-aP-.03)}}
  fila(206,1,aP+.04,Math.PI);fila(206,1,-Math.PI,-aP-.04);
  const mCasa=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.8});CS.forEach((l,i)=>inst(casa(i),mCasa,l));
  // --- árvores ---
  const mL=mats.folha;
  const copa=(n,t,q,seed)=>{const r=sorteio(seed),M=new Malha;M.junta(new T.CylinderGeometry(.13,.24,2.6,6),'#6b523c',new T.Matrix4().makeTranslation(0,1.3,0));const m=new Malha;for(let i=0;i<q;i++){const a=i*2.4,d=i?1.5:0;m.folhas(['#6f8a3f','#5d7b37','#7d9448'][i%3],r,Math.cos(a)*d,3.9+(i%3)*.75,Math.sin(a)*d,1.9,1.35,1.9,n,t,.5)}return[M.geo(),m.geo()]};
  const longe=(()=>{const M=new Malha,r=sorteio(9);for(const[x,y,z,s,det]of[[0,3.5,0,2.4,1],[1.6,2.8,.8,1.7,0],[-1.3,2.9,-1.1,1.8,0]]){const g=new T.IcosahedronGeometry(s,det);const p=g.attributes.position;const v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.16*Math.sin(v.x*5.1+v.y*3.7)*Math.cos(v.z*4.3);p.setXYZ(i,v.x*k,v.y*k*.85,v.z*k)}{const N=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();v.y=v.y*.8+.35;v.normalize();N.setXYZ(i,v.x,v.y,v.z)}}const a=M.p.length/3;M.junta(g,'#5f7a38',new T.Matrix4().makeTranslation(x,y,z));for(let i=a;i<M.p.length/3;i++){const f=.55+.5*Math.min(1,Math.max(0,(M.p[i*3+1]-1.2)/4.2))+.12*(r()-.5);M.c[i*3]*=f;M.c[i*3+1]*=f;M.c[i*3+2]*=f}}return M.geo()})();
  const mLonge=new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.55});
  const espalha=(n,r0,r1,cond,s0,s1)=>{let k=0,t=0;while(k<n&&t<n*6){t++;const r=Math.sqrt(r0*r0+(r1*r1-r0*r0)*R()),a=R()*Math.PI*2-Math.PI;if(!cond(a,r))continue;const[x,z]=pol(r,a);if(z>cost(x)-165-40*Math.sin(x*.006))continue;arvM.push({x,z,s:s0+R()*(s1-s0),a:R()*6,c:['#ffffff','#e4ecc8','#cfdcb0','#f2e6c0'][R()*4|0]});k++}};
  const q=fraco?.6:1;
  espalha(5200*q,240,664,(a,r)=>dentro(a,MATA)&&RADIAIS.every(z=>Math.abs(Math.atan2(Math.sin(a-z),Math.cos(a-z)))*r>12)&&ANEIS.every(z=>Math.abs(z-r)>8),1,1.7);
  espalha(9500*q,672,1420,(a,r)=>Math.sin(a*7+r*.01)*Math.cos(r*.013+a*3)>-.8&&!(Math.abs(Math.sin(a)*r)<14&&Math.cos(a)>0),1.5,3.1);
  arvP.forEach(o=>arvM.push({...o,s:o.s*1.05}));inst(longe,mLonge,arvM);
  // árvores detalhadas perto dos prédios + palmeiras
  const near=[],palm=[];for(let i=0;i<N;i++)for(const x of[-15,-9,-3,4,10.5,16.5]){const a=angulo(i)+x/200,j=(x*7+i*3)%5;const[u,w]=pol(198.3,a);if(Math.abs(j)==2||x==4&&i%2)palm.push({x:u,z:w,a:R()*6,s:.95+R()*.3});else near.push({x:u,z:w,a:R()*6,s:.72+R()*.22})}
  for(let i=0;i<N-1;i++){const a=(angulo(i)+angulo(i+1))/2;for(const r of[208,214,221]){const[u,w]=pol(r,a+(R()-.5)*.03);near.push({x:u,z:w,a:R()*6,s:.8+R()*.4})}}
  for(let a=-1.05;a<1.05;a+=.043+R()*.03){const[u,w]=pol(171.5+R()*2.5,a);(R()<.42?palm:near).push({x:u,z:w,a:R()*6,s:.85+R()*.4})}
  for(let i=0;i<46;i++){const a=R()*6.28;const[u,w]=pol(150+R()*14,a);palm.push({x:u,z:w,a:R()*6,s:.9+R()*.5})}
  const[tr,cp]=copa(fraco?60:120,.52,5,5);{const[t2,c2]=copa(38,.8,4,6),orla=[];for(let i=0;i<240*q;i++){const a=R()*6.28-3.14,r=146+R()*25;if(Math.abs(a)<1.05&&r>160)continue;const[x,z]=pol(r,a);orla.push({x,z,a:R()*6,s:.9+R()*.6})}inst(t2,mats.solido,orla);inst(c2,mL,orla)}inst(tr,mats.solido,near);inst(cp,mL,near);
  const pal=(()=>{const M=new Malha,F=new Malha,r=sorteio(3);let px=0,pz=0;for(let i=0;i<9;i++){const g=new T.CylinderGeometry(.13-.004*i,.15-.004*i,1,7);px=.035*i*i*.35;M.junta(g,i%2?'#8d7a63':'#7c6a55',new T.Matrix4().makeTranslation(px,.5+i*.97,0))}const top=[px,9,0];
    for(let i=0;i<17;i++){const a=i*2.4,inc=.75-.085*i,L=3.5+r()*.5;let p=[0,0],an=inc;const seg=7,pts=[];for(let k=0;k<=seg;k++){pts.push([p[0],p[1]]);p=[p[0]+Math.cos(an)*L/seg,p[1]+Math.sin(an)*L/seg];an-=.21+.02*k}
      const ca=Math.cos(a),sa=Math.sin(a);for(let k=0;k<seg;k++)for(const s of[1,-1]){const w=.62,dr=.32,f=(q,e)=>[top[0]+ca*q[0]-sa*s*w*e,top[1]+q[1]-dr*e,top[2]+sa*q[0]+ca*s*w*e];const A=pts[k],B=pts[k+1];F.quad(i%3?'#6f8f3c':'#87a04a',[f(A,0),f(B,0),f(B,1),f(A,1)],[ca*.3,.9,sa*.3],[[k/seg,.5],[(k+1)/seg,.5],[(k+1)/seg,1],[k/seg,1]])}}
    M.junta(new T.SphereGeometry(.32,8,6),'#8a7a3c',new T.Matrix4().makeTranslation(top[0],8.75,0));return[M.geo(),F.geo()]})();
  inst(pal[0],mats.solido,palm);inst(pal[1],mats.fronde,palm);
  // canteiros
  const arb=[];for(let a=-aP;a<aP;a+=.0085){if(R()<.2)continue;const[u,w]=pol(196.5+R()*.5,a);arb.push({x:u,z:w,a:R()*6,s:.42+R()*.2})}for(let a=-aP-.1;a<aP+.1;a+=.007){const[u,w]=pol(174.8,a);arb.push({x:u,z:w,a:R()*6,s:.4+R()*.25})}
  const Ar=new Malha;Ar.folhas('#66823a',sorteio(8),0,.75,0,1.7,.95,1.3,70,.42,.5);inst(Ar.geo(),mL,arb);
  // --- carros ---
  const carro=(()=>{const M=new Malha,V=new Malha;const sh=(pts,z,b,cor,al)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(s,{depth:z*2-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6});g.translate(0,0,-z+b);al.junta(g,cor)};
    sh([[-2.05,.32],[-2.1,.75],[-1.95,.92],[-1.0,.97],[1.0,.95],[1.95,.8],[2.08,.6],[2.05,.32]],.86,.08,'#ffffff',M);sh([[-1.75,.92],[-1.25,1.36],[.35,1.38],[1.15,.92]],.74,.07,'#1c2226',V);M.caixa('#ffffff',-1.15,.25,1.41,1.46,-.62,.62);
    for(const x of[-1.32,1.28])for(const z of[-.8,.8]){V.junta(new T.CylinderGeometry(.34,.34,.24,16),'#141516',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,.34,z));V.junta(new T.CylinderGeometry(.2,.2,.26,10),'#9a9ea0',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,.34,z))}
    V.caixa('#f7f3e6',2.06,2.12,.58,.7,-.74,-.42);V.caixa('#f7f3e6',2.06,2.12,.58,.7,.42,.74);V.caixa('#8f1f1a',-2.14,-2.08,.66,.8,-.74,-.4);V.caixa('#8f1f1a',-2.14,-2.08,.66,.8,.4,.74);return[M.geo(),V.geo()]})();
  const CC=['#f1efe9','#c9ccce','#2b2f33','#25486b','#8b2f28','#dcd6c8','#59636a','#f1efe9'];const cr=[];vagas.forEach((a,i)=>{if(R()<.58){const[x,z]=pol(192.6+(R()-.5)*.5,a);cr.push({x,z,a:a+(R()<.5?1:-1)*Math.PI/2,c:CC[R()*8|0],s:1})}});
  for(let i=0;i<40;i++){const a=R()*6.28,l=R()<.5?1:-1;const[x,z]=pol(183+l*3.1,a);cr.push({x,z,a:a+(l>0?0:Math.PI),c:CC[R()*8|0],s:1})}
  for(const r of ANEIS)for(let i=0;i<r*(fraco?.12:.3);i++){const a=R()*6.28-3.14;if(dentro(a,MATA)&&R()<.9)continue;const l=R()<.5?1:-1;const[x,z]=pol(r+l*2.3,a);cr.push({x,z,a:a+(l>0?0:Math.PI),c:CC[R()*8|0],s:1})}
  const mCar=new T.MeshStandardMaterial({roughness:.28,metalness:.25,vertexColors:true}),mCv=new T.MeshStandardMaterial({roughness:.2,vertexColors:true});inst(carro[0],mCar,cr);inst(carro[1],mCv,cr,{sombra:false});
  // pessoas e postes
  const pe=(()=>{const M=new Malha;M.junta(new T.CapsuleGeometry(.17,.55,3,8),'#ffffff',new T.Matrix4().makeTranslation(0,1.12,0));M.caixa('#30353c',-.13,-.02,0,.8,-.08,.08);M.caixa('#30353c',.03,.14,0,.8,-.02,.14);M.junta(new T.SphereGeometry(.115,10,8),'#a87856',new T.Matrix4().makeTranslation(0,1.62,0));return M.geo()})();
  const gente=[];for(let i=0;i<70;i++){const a=(R()*2-1)*aP;const[x,z]=pol(R()<.7?200+R()*2.5:172,a);gente.push({x,z,a:R()*6,s:.95+R()*.1,c:['#b8683f','#efe7d8','#3f6478','#d8b25e','#7c7f5a','#31343a'][R()*6|0]})}inst(pe,mats.solido,gente);
  const po=(()=>{const M=new Malha;M.junta(new T.CylinderGeometry(.06,.09,6.5,8),'#34383c',new T.Matrix4().makeTranslation(0,3.25,0));M.caixa('#34383c',-1.6,0,6.4,6.5,-.05,.05);M.caixa('#f6e3bb',-1.6,-.9,6.33,6.4,-.12,.12);return M.geo()})();
  const ps=[];for(let a=-1.1;a<1.1;a+=.115){const[x,z]=pol(190,a);ps.push({x,z,a:a-Math.PI/2+Math.PI,s:1})}inst(po,mats.solido,ps);
  // píer na lagoa
  const Pi=new Malha;Pi.caixa('#9a7450',-1.6,1.6,.5,.65,96,134);Pi.caixa('#9a7450',-9,9,.5,.65,88,97);for(let z=90;z<134;z+=5)for(const x of[-1.4,1.4])Pi.caixa('#6c5038',x-.1,x+.1,-.5,.5,z,z+.2);Pi.caixa('#efe6d6',-6,6,3.4,3.55,89,95.5);for(const x of[-5.7,5.6])for(const z of[89.3,95.1])Pi.caixa('#7a583c',x,x+.15,.6,3.4,z,z+.15);
  const pier=new T.Mesh(Pi.geo(),mats.solido);pier.castShadow=pier.receiveShadow=true;G.add(pier);
  return{grupo:G,casas:CS.reduce((s,l)=>s+l.length,0),agua}
}
