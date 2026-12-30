import * as T from './lib/three.module.min.js';
import {Malha,sorteio,tela} from './geo.js';
import {fazPredio,fazPlanta,fazNucleo,COMODOS,area,pisoY,PE,PAREDE,ANDARES} from './predio.js';
import {fazBairro,RAIO,N,angulo} from './bairro.js';
const $=s=>document.querySelector(s),LETRAS='ABCDEFG',calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const toque=matchMedia('(pointer:coarse)').matches,fraco=toque||(navigator.hardwareConcurrency||8)<=4;
const pausa=()=>new Promise(r=>setTimeout(r,16));
const carrega=async(t,p)=>{$('#carga b').textContent=t;$('#carga i').style.width=p+'%';await pausa()};
// ---- dados de demonstração ----
const SIT=[['Disponível','#2f9e8f'],['Reservado','#d9a23c'],['Vendido','#c0503f']];
const situ=(b,k,n)=>{const r=sorteio(b*971+k*53+n*7+5)();return r<.56?0:r<.74?1:2};
const unid=(k,n)=>`${k}0${n}`; // finais 1 e 2 na frente (lagoa), 3 e 4 atrás
const LADO={1:[1,-1],2:[-1,-1],3:[1,1],4:[-1,1]};
const livres=b=>{let s=0;for(let k=1;k<=ANDARES;k++)for(let n=1;n<=4;n++)s+=situ(b,k,n)==0;return s};
const areaApto=COMODOS.reduce((s,c)=>s+area(c),0),m2=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1})+' m²';
let ren;
async function inicia(){
  await carrega('Preparando o terreno',8);
  const cv=$('#cena');ren=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.localClippingEnabled=true;ren.toneMapping=T.NoToneMapping;ren.info.autoReset=false;
  const cena=new T.Scene,cam=new T.PerspectiveCamera(40,1,1,9000);cam.rotation.order='YXZ';
  // ---- céu e luz de fim de tarde ----
  const SOL=new T.Vector3(-.78,.50,-.50).normalize();
  const ceuM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sol:{value:SOL.clone()}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 sol;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.86,.72,.58),vec3(.40,.58,.80),smoothstep(0.,.30,y));c=mix(c,vec3(.13,.29,.56),smoothstep(.2,.95,y));float s=max(dot(v,sol),0.);c+=vec3(1.,.62,.3)*(pow(s,6.)*.25+pow(s,60.)*.5);
   vec2 q=v.xz/(v.y+.12)*1.4;float f=n(q)*.5+n(q*2.1+3.)*.28+n(q*4.3)*.15+n(q*9.)*.07;c=mix(c,vec3(1.,.90,.80)*1.05,smoothstep(.52,.86,f)*.6*smoothstep(.02,.2,v.y));if(v.y<0.)c=mix(c,vec3(.42,.37,.28),smoothstep(0.,-.06,v.y));gl_FragColor=vec4(c,1.);}`});
  const ceu=new T.Mesh(new T.SphereGeometry(8000,32,20),ceuM);ceu.renderOrder=-200;ceu.frustumCulled=false;cena.add(ceu);
  const pm=new T.PMREMGenerator(ren),cs=new T.Scene;const ceu2=ceu.clone();ceu2.scale.setScalar(.01);cs.add(ceu2);cena.environment=pm.fromScene(cs,0,.1,200).texture;cena.environmentIntensity=.62;
  cena.fog=new T.Fog('#d3b99c',500,3600);
  const sol=new T.DirectionalLight('#ffd2a0',3.5);sol.castShadow=true;const MS=fraco?2048:4096;sol.shadow.mapSize.set(MS,MS);sol.shadow.normalBias=.06;sol.shadow.bias=-.0004;cena.add(sol,sol.target);
  const ALTO=new T.Vector3(-.42,.86,-.36).normalize();const luzEm=(c,r)=>{sol.position.copy(c).addScaledVector(r==30?ALTO:SOL,1400);sol.target.position.copy(c);sol.target.updateMatrixWorld();const s=sol.shadow.camera;s.left=s.bottom=-r;s.right=s.top=r;s.near=200;s.far=2600;s.updateProjectionMatrix();sol.shadow.normalBias=Math.min(.5,r*.0012+.02);sol.shadow.radius=r<60?3:2;ren.shadowMap.needsUpdate=true};
  // ---- materiais ----
  const folhaT=tela(256,256,(x,w,h)=>{const r=sorteio(2);for(let i=0;i<46;i++){x.save();x.translate(w*(.14+.72*r()),h*(.14+.72*r()));x.rotate(r()*6.3);const l=24+r()*20;const v=150+r()*105|0;x.fillStyle=`rgb(${v},${v},${v*.9|0})`;x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*.62,l,0);x.quadraticCurveTo(0,l*.62,-l,0);x.fill();x.restore()}});
  const frT=tela(256,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,h/2-3,w,6);x.strokeStyle='#e8e8e0';x.lineWidth=4.5;for(let i=4;i<w;i+=8){const k=Math.sin(Math.PI*Math.min(1,i/w*.86+.12));for(const s of[1,-1]){x.beginPath();x.moveTo(i,h/2);x.lineTo(i+16,h/2+s*k*h*.48);x.stroke()}}});
  const re=tela(256,256,(x,w,h)=>{const r=sorteio(4);x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=225+r()*30|0;x.fillStyle=`rgba(${v},${v},${v-4},.5)`;x.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}});
  const mats={solido:new T.MeshStandardMaterial({vertexColors:true,roughness:.86,map:re}),vidro:new T.MeshStandardMaterial({vertexColors:true,color:'#5d6f76',roughness:.06,metalness:.55,envMapIntensity:1.7}),folha:new T.MeshStandardMaterial({vertexColors:true,map:folhaT,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,roughness:.8,envMapIntensity:.8}),fronde:new T.MeshStandardMaterial({vertexColors:true,map:frT,alphaTest:.35,alphaToCoverage:true,side:T.DoubleSide,roughness:.7,envMapIntensity:.8}),luz:new T.MeshBasicMaterial({vertexColors:true,color:'#ffc98a'})};
  await carrega('Abrindo ruas e plantando a mata',25);
  const bairro=fazBairro(cena,fraco,mats);
  await carrega('Levantando os prédios',60);
  // ---- prédios ----
  const corte=new T.Plane(new T.Vector3(0,-1,0),999),predios=[],moldes=[0,1,2].map(i=>fazPredio(11+i*7));
  for(let i=0;i<N;i++){const g=new T.Group,a=angulo(i);g.position.set(RAIO*Math.sin(a),0,RAIO*Math.cos(a));g.rotation.y=a;for(const k in moldes[i%3]){const m=new T.Mesh(moldes[i%3][k],mats[k]);m.castShadow=k!='luz';m.receiveShadow=k!='luz';m.userData.mat=k;g.add(m)}cena.add(g);g.updateMatrixWorld();predios.push(g)}
  const matsC={};for(const k in mats){matsC[k]=mats[k].clone();matsC[k].clippingPlanes=[corte];matsC[k].clipShadows=true;if(k=='solido')matsC[k].side=T.DoubleSide}
  // ---- planta (4 apartamentos + núcleo) ----
  await carrega('Mobiliando os apartamentos',78);
  const andar=new T.Group;andar.visible=false;cena.add(andar);const gP=fazPlanta(),aptos={};
  for(const n in LADO){const[sx,sz]=LADO[n],m=new T.Mesh(gP,new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));m.scale.set(sx,1,sz);m.castShadow=m.receiveShadow=true;andar.add(m);aptos[n]=m}
  const nu=new T.Mesh(fazNucleo(),aptos[1].material.clone());nu.castShadow=nu.receiveShadow=true;andar.add(nu);
  // volumes clicáveis das unidades
  const caixas=new T.Group;caixas.visible=false;cena.add(caixas);const gC=new T.BoxGeometry(16.1,PE-.12,8.75),gE=new T.EdgesGeometry(gC);
  for(let k=1;k<=ANDARES;k++)for(const n in LADO){const[sx,sz]=LADO[n],m=new T.Mesh(gC,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.position.set(sx*8.1,pisoY(k)+PE/2-.1,sz*4.42);m.userData={k,n:+n};const e=new T.LineSegments(gE,new T.LineBasicMaterial({transparent:true,opacity:0}));m.add(e);m.userData.e=e;caixas.add(m)}
  // ---- pós-processamento: sombra de contato, borrão de movimento, cor ----
  await carrega('Acertando a luz do fim de tarde',90);
  let alvo,ao,ao2;const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene;quad.frustumCulled=false;qs.add(quad);
  const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mAO=new T.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:{tD:{value:null},iP:{value:new T.Matrix4},P:{value:new T.Matrix4},r:{value:1},px:{value:new T.Vector2}},fragmentShader:`varying vec2 vUv;uniform sampler2D tD;uniform mat4 iP,P;uniform float r;uniform vec2 px;
   vec3 pos(vec2 u){float d=texture2D(tD,u).x;vec4 q=iP*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
   void main(){float d=texture2D(tD,vUv).x;if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(vUv);vec3 dx=pos(vUv+vec2(px.x,0.))-p,dx2=p-pos(vUv-vec2(px.x,0.)),dy=pos(vUv+vec2(0.,px.y))-p,dy2=p-pos(vUv-vec2(0.,px.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;vec3 n=normalize(cross(dx,dy));
   float a=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.;float R=r*P[1][1]/-p.z*.5;R=min(R,.12);float asp=P[1][1]/P[0][0];
   for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,t=a+float(i)*2.39996;vec2 u=vUv+vec2(cos(t)/asp,sin(t))*R*sqrt(f);vec3 v=pos(u)-p;float l2=dot(v,v),vn=dot(v,n)-.012*r-.0012*-p.z;o+=max(vn,0.)/(l2+.02*r*r)*r*max(0.,1.-l2/(r*r*1.6));}
   gl_FragColor=vec4(clamp(1.-o/14.*1.7,0.,1.));}`});
  const mBl=new T.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:{t:{value:null},px:{value:new T.Vector2}},fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++)s+=texture2D(t,vUv+(vec2(float(i),float(j))+.5)*px).x;gl_FragColor=vec4(s/16.);}'});
  const mF=new T.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:{t:{value:null},tD:{value:null},tA:{value:null},iVP:{value:new T.Matrix4},pVP:{value:new T.Matrix4},mov:{value:0},temAO:{value:1},esc:{value:0},asp:{value:1}},fragmentShader:`varying vec2 vUv;uniform sampler2D t,tD,tA;uniform mat4 iVP,pVP;uniform float mov,temAO,esc,asp;
   vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   float rnd(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){vec2 v=vec2(0.);if(mov>0.){float d=min(texture2D(tD,vUv).x,.99999);vec4 w=iVP*vec4(vec3(vUv,d)*2.-1.,1.);w/=w.w;vec4 q=pVP*w;if(q.w>0.){v=(vUv-(q.xy/q.w*.5+.5))*mov;float l=length(v);v*=min(1.,.11/max(l,1e-5));}}
   vec3 c=vec3(0.);if(dot(v,v)>1e-8){float j=rnd(gl_FragCoord.xy);for(int i=0;i<16;i++){vec2 u=clamp(vUv+v*((float(i)+j)/16.-.5),.001,.999);c+=min(texture2D(t,u).rgb,vec3(6.));}c/=16.;}else c=texture2D(t,vUv).rgb;
   float a=mix(1.,texture2D(tA,vUv).x,temAO);c*=mix(vec3(.42,.36,.36),vec3(1.),a);
   c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.28);c*=mix(vec3(.98,.99,1.03),vec3(1.025,1.,.965),l);
   vec2 g=vUv-.5;g.x*=mix(1.,asp,.4);c*=1.-dot(g,g)*.34;c*=1.-esc;c+=(rnd(gl_FragCoord.xy+7.)-.5)/255.;gl_FragColor=vec4(c,1.);}`});
  let W=1,H=1,qual=1;
  const tamanho=()=>{W=innerWidth;H=innerHeight;const pr=Math.min(devicePixelRatio||1,fraco?1.5:1.75)*qual,w=Math.max(2,W*pr|0),h=Math.max(2,H*pr|0);ren.setPixelRatio(1);ren.setSize(w,h,false);[alvo,ao,ao2].forEach(x=>x&&x.dispose());alvo=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:fraco?2:4});alvo.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);ao=new T.WebGLRenderTarget(w>>1,h>>1);ao2=ao.clone();mAO.uniforms.px.value.set(2/w,2/h);mBl.uniforms.px.value.set(2/w,2/h);cam.aspect=W/H;mF.uniforms.asp.value=W/H;suja=3};
  const passa=(m,dst)=>{quad.material=m;ren.setRenderTarget(dst);ren.render(qs,qc)};
  // ---- câmera: cada parada é alvo + distância + giro + inclinação ----
  const pose=(o,t,fov,hm=0)=>{const d=o.clone().sub(t),L=d.length();return{x:t.x,y:t.y,z:t.z,d:L,g:Math.atan2(d.x,d.z),i:Math.asin(d.y/L),f:fov,hm}};
  const loc=(b,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(predios[b].matrixWorld);
  const V3=(x,y,z)=>new T.Vector3(x,y,z),retrato=()=>innerWidth/innerHeight<.8;
  const st={et:0,b:3,k:0,n:0,comodo:null};
  const PARADAS=[
    ()=>pose(loc(3,30,2.3,-33.5),loc(3,-14,8.4,-9),46,50),
    ()=>pose(V3(-215,285,-395),V3(20,0,150),42,48),
    ()=>pose(V3(-72,88,30),V3(2,4,206),36,58),
    ()=>pose(loc(st.b,-20,19.5,-47),loc(st.b,-1,8.6,0),38,52),
    ()=>{const y=pisoY(st.k),r=retrato(),g=angulo(st.b)+Math.PI;if(!st.n)return{...pose(loc(st.b,0,y+60,.01),loc(st.b,0,y,0),36,0),g,i:1.5,d:r?112:52};
      const[sx,sz]=LADO[st.n],c=st.comodo&&COMODOS.find(q=>q.id==st.comodo);const u=c?(c.a[0]+c.a[1])/2:8,v=c?(c.a[2]+c.a[3])/2:2.65,t=loc(st.b,sx*u,y+.8,sz*(v+1.6));
      const p={x:t.x,y:t.y,z:t.z,f:34,hm:0};p.g=g+(sz>0?Math.PI:0);p.i=c?.98:1.42;p.d=c?Math.max(8.5,(c.a[1]-c.a[0])*1.55)*(r?1.7:1):(r?60:26);return p}];
  const LUZ=[()=>[loc(3,0,0,-8),72],()=>[V3(10,0,190),430],()=>[V3(0,0,215),135],()=>[loc(st.b,0,0,-4),52],()=>[loc(st.b,0,0,0),30]];
  let at={...PARADAS[0]()},voo=null,arr={g:0,i:0},arrA={g:0,i:0},off={x:0,y:0},offA={x:0,y:0},mouse={x:0,y:0},ms={x:0,y:0},suja=3,corteY=999,corteA=999;
  const LIM=[[.10,.06],[.5,.3],[.45,.25],[.75,.35],[.6,.5]];
  const poe=p=>{const g=p.g+arr.g+ms.x*(st.et==0?.018:.03),i=Math.min(1.5607,Math.max(p.i<.04?-.4:.05,p.i+arr.i+ms.y*.012));const ci=Math.cos(i);cam.position.set(p.x+Math.sin(g)*ci*p.d,p.y+Math.sin(i)*p.d,p.z+Math.cos(g)*ci*p.d);cam.rotation.set(-i,g,0);let f=p.f;if(p.hm){const v=2*Math.atan(Math.tan(p.hm*Math.PI/360)/cam.aspect)*180/Math.PI;f=Math.min(78,Math.max(p.f,v))}else if(cam.aspect<1.25&&!retrato())f=Math.min(70,p.f*1.25/cam.aspect);cam.fov=f;cam.near=Math.max(.15,Math.min(20,cam.position.y*.05+.1));cam.far=9000;if(off.x||off.y)cam.setViewOffset(W,H,-off.x,off.y,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld()};
  const ease=t=>t<.5?8*t**4:1-(-2*t+2)**4/2,curto=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d};
  const mistura=(a,b,t)=>{const o={},l=(p,q)=>p+(q-p)*t;const lb=Math.log(b.d/a.d),e=Math.abs(lb)<.05?t:(Math.exp(lb*t)-1)/(b.d/a.d-1);for(const k of['x','y','z'])o[k]=a[k]+(b[k]-a[k])*e;o.d=a.d*Math.exp(lb*t);o.g=l(a.g,curto(a.g,b.g));o.i=l(a.i,b.i);o.f=l(a.f,b.f);o.hm=a.hm&&b.hm?l(a.hm,b.hm):t>.5?b.hm:a.hm;return o};
  const voa=(ms_=1700)=>new Promise(ok=>{const de={...at,g:at.g+arr.g,i:at.i+arr.i};arr.g=arr.i=arrA.g=arrA.i=0;const pa=PARADAS[st.et]();if(voo)voo.ok(false);if(calma){at=pa;luzEm(...LUZ[st.et]());suja=4;ok(true);return}voo={de,pa,t0:performance.now(),dur:ms_,luz:LUZ[st.et](),ok}});
  // ---- quadro ----
  const vp=new T.Matrix4,pvp=new T.Matrix4,ivp=new T.Matrix4;let ult=0,lentos=0;
  const desenha=(mov)=>{vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(!mov)pvp.copy(vp);ren.info.reset();ren.setRenderTarget(alvo);ren.clear();ren.render(cena,cam);
    const usa=qual>.7&&!(fraco&&voo);if(usa){mAO.uniforms.tD.value=alvo.depthTexture;mAO.uniforms.iP.value.copy(cam.projectionMatrixInverse);mAO.uniforms.P.value.copy(cam.projectionMatrix);mAO.uniforms.r.value=st.et==4?.9:Math.min(7,Math.max(1.2,at.d*.022));passa(mAO,ao);mBl.uniforms.t.value=ao.texture;passa(mBl,ao2)}
    const u=mF.uniforms;u.t.value=alvo.texture;u.tD.value=alvo.depthTexture;u.tA.value=ao2.texture;u.temAO.value=usa?1:0;u.iVP.value.copy(ivp.copy(vp).invert());u.pVP.value.copy(pvp);u.mov.value=mov;passa(mF,null);pvp.copy(vp)};
  const quadro=t=>{requestAnimationFrame(quadro);const dt=Math.min(100,t-ult);ult=t;let anda=false;
    if(voo){const q=Math.min(1,(t-voo.t0)/voo.dur),e=ease(q);at=mistura(voo.de,voo.pa,Math.max(0,e));if(!voo.lz&&q>.45){voo.lz=1;luzEm(...voo.luz)}anda=true;if(dt>55)lentos++;if(q>=1){const v=voo;voo=null;at=v.pa;v.ok(true);suja=3;if(lentos>22&&qual>.6){qual=Math.max(.6,qual-.2);tamanho()}lentos=0}}
    const k=1-Math.exp(-dt/140);{const pn=$('#painel'),ab=!pn.hidden,m=W<=820;offA.x=ab&&!m?170:0;offA.y=ab&&m?Math.min(H*.2,pn.offsetHeight*.5):0}for(const[a,b,z]of[[arr,arrA,.0004],[ms,mouse,.0004],[off,offA,.3]])for(const e in a){const d=b[e]-a[e];if(Math.abs(d)>z){a[e]+=d*k;suja=Math.max(suja,1)}}
    if(Math.abs(corteA-corteY)>.002){const d=corteA-corteY;corteY+=Math.sign(d)*Math.min(Math.abs(d),dt*.017);corte.constant=corteY;ren.shadowMap.needsUpdate=true;suja=2}
    if(!anda&&suja<=0)return;suja--;poe(at);desenha(voo&&!calma?Math.min(1.6,16.7/Math.max(dt,8)*1.25):0);rotulos()};
  // ---- rótulos presos ao 3D ----
  const cam_=$('#rotulos'),tags=[];const pv=new T.Vector3;
  const tag=(html,p,et,fn,cls='')=>{const e=document.createElement(fn?'button':'div');e.className='tag '+cls;e.innerHTML=html;if(fn)e.onclick=fn;cam_.append(e);tags.push({e,p,et});return e};
  const rotulos=()=>{for(const q of tags){const on=!voo&&(typeof q.et=='function'?q.et():q.et==st.et);if(on){pv.copy(typeof q.p=='function'?q.p():q.p).project(cam);const x=(pv.x*.5+.5)*W,y=(-pv.y*.5+.5)*H;q.e.style.transform=`translate(${x|0}px,${y|0}px)`;q.e.classList.toggle('on',pv.z<1&&x>10&&x<W-10&&y>60&&y<H-40)}else q.e.classList.remove('on')}};
  tag('<b>Quadra da Lagoa</b><span>7 prédios · ver de perto</span>',V3(0,24,205),1,()=>vai(2),'pino');
  tag('<b>Lagoa</b>',V3(0,0,-10),1,null,'nome');tag('<b>Mata preservada</b>',V3(330,10,120),1,null,'nome');tag('<b>Casas</b>',V3(-190,10,470),1,null,'nome');
  for(let i=0;i<N;i++)tag(`<b>Prédio ${LETRAS[i]}</b><span>${livres(i)} disponíveis</span>`,loc(i,0,27,0),2,()=>{st.b=i;vai(3)},'pino');
  for(const c of COMODOS)if(area(c)>6.5)tag(`<b>${c.nome}</b><span>${m2(area(c))}</span>`,()=>{const[sx,sz]=LADO[st.n||1];return loc(st.b,sx*(c.a[0]+c.a[1])/2,pisoY(st.k||1)+.6,sz*((c.a[2]+c.a[3])/2+1.6))},()=>st.et==4&&st.n&&(!st.comodo||st.comodo==c.id)&&!abrindo,()=>{st.comodo=st.comodo==c.id?null:c.id;vai(4)},'comodo'+(area(c)<9?' peq':''));
  for(const n in LADO)tag('',()=>loc(st.b,LADO[n][0]*8,pisoY(st.k||1)+3,LADO[n][1]*4.2),()=>st.et==4&&!st.n&&!abrindo,()=>{st.n=+n;vai(4)},'pino u'+n);
  // ---- navegação ----
  const NOMES=['Rua','Bairro','Quadra','Prédio','Planta'];let abrindo=false,vez=0;
  // desenhos da navegação (provisórios): trocar o traço aqui quando houver uma versão melhor
  const TRACOS=['M0 40H70M18 40V26M18 26a8 8 0 1 1 .1 0M36 37v-1l4-5h12l5 5h5v1M39 37a3 3 0 1 0 6 0a3 3 0 1 0-6 0M53 37a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M0 40H70M4 40V29l7-6 7 6v11M18 40V29l7-6 7 6v11M32 40V29l7-6 7 6v11M46 40V29l7-6 7 6v11','M0 40H70M6 40V18h14v22M28 40V12h14v28M50 40V18h14v22M6 25h14M6 32h14M28 19h14M28 26h14M28 33h14M50 25h14M50 32h14','M0 40H70M16 40V2h38v38M16 10h38M16 18h38M16 26h38M16 34h38M29 2v32M41 2v32','M0 40H70M12 40V6h46v34M34 6v14M12 24h14M42 24h16M34 30v10M26 24a8 8 0 0 1 8 8'];
  $('#passos').innerHTML=NOMES.map((n,i)=>`<li><button data-i="${i}" aria-label="${n}"><svg viewBox="0 0 70 42" preserveAspectRatio="none" aria-hidden="true"><path class="base" vector-effect="non-scaling-stroke" d="${TRACOS[i]}"/><path class="forte" pathLength="1" d="${TRACOS[i]}"/></svg><span>${n}</span></button></li>`).join('');
  $('#passos').onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i!=null)vai(+i)};
  const mostraCaixas=()=>{caixas.visible=st.et==3&&!voo;caixas.position.copy(predios[st.b].position);caixas.rotation.copy(predios[st.b].rotation);for(const m of caixas.children){const{k,n,e}=m.userData,s=situ(st.b,k,n),h=foco&&foco.k==k&&foco.n==n;m.material.color.set(SIT[s][1]);m.material.opacity=h?.5:.17;e.material.color.set(h?'#ffffff':SIT[s][1]);e.material.opacity=h?1:.55}suja=2};
  const troca=b=>{predios.forEach((g,i)=>g.children.forEach(m=>m.material=(i==b?matsC:mats)[m.userData.mat]))};
  const hash=()=>{const h=st.et==0?'rua':st.et==1?'bairro':st.et==2?'quadra':st.et==3?'predio-'+LETRAS[st.b].toLowerCase():'planta-'+LETRAS[st.b].toLowerCase()+'-'+(st.n?unid(st.k,st.n):'andar'+st.k);try{history.replaceState(null,'','#'+h)}catch(e){}};
  async function vai(et,rapido){
    const eu=++vez,antes=st.et;if(et<0||et>4)return;foco=null;dica();
    if(et==4&&!st.k){st.k=3;for(let n=1;n<=4;n++)if(situ(st.b,3,n)==0){st.n=n;break}if(!st.n)st.n=1}
    if(et<4){st.comodo=null}
    st.et=et;document.body.dataset.et=et;document.body.classList.add('voando');caixas.visible=false;hash();
    if(et==4){troca(st.b);andar.position.copy(loc(st.b,0,pisoY(st.k),0));andar.rotation.copy(predios[st.b].rotation);const y=pisoY(st.k)+PAREDE+.008;
      for(const n in aptos)aptos[n].material.color.set(!st.n||+n==st.n?'#ffffff':'#8f8b88');
      if(antes!=4||andar.userData.b!=st.b||andar.userData.k!=st.k||!andar.visible){abrindo=true;andar.visible=true;andar.userData={b:st.b,k:st.k};if(corteY>60)corteY=21.5;const n=st.n;st.n=0;const p=voa(rapido?1:1500);st.n=n;painel();if(!await p||eu!=vez)return;corteA=y;await espera(()=>Math.abs(corteY-corteA)<.01||eu!=vez);if(eu!=vez)return;abrindo=false;if(st.n){if(!await voa(1300)||eu!=vez)return}}
      else{abrindo=false;painel();if(!await voa(1100)||eu!=vez)return}
    }else{painel();if(antes==4||corteY<100){corteA=26;const d=voa(rapido?1:1600);if(!await d||eu!=vez)return;corteY=corteA=999;corte.constant=999;andar.visible=false;troca(-1);ren.shadowMap.needsUpdate=true;if(et<3)st.k=st.n=0;else st.k=st.n=0}
      else if(!await voa(rapido?1:Math.abs(antes-et)>1?2300:1800)||eu!=vez)return}
    document.body.classList.remove('voando');mostraCaixas();suja=3}
  const espera=f=>new Promise(r=>{const q=()=>f()?r():requestAnimationFrame(q);q()});
  const volta=()=>{if(st.et==4&&st.comodo){st.comodo=null;vai(4)}else if(st.et==4&&st.n&&andar.userData.viaAndar){st.n=0;vai(4)}else vai(st.et-1)};
  // ---- painel ----
  const chip=s=>`<em style="--c:${SIT[s][1]}">${SIT[s][0]}</em>`;
  function painel(){const p=$('#painel'),L=LETRAS[st.b],b=st.b;$('#volta').hidden=st.et==0;$('#volta span').textContent=['','Rua','Bairro','Quadra','Prédio '+L][st.et]||'';
    document.querySelectorAll('#passos button').forEach((x,i)=>{x.setAttribute('aria-current',i==st.et?'step':'false');x.parentNode.className=i<st.et?'feito':i==st.et?'aqui':''});
    let h='';
    if(st.et==1)h=`<h2>O bairro inteiro, em 3D</h2><p>${bairro.casas.toLocaleString('pt-BR')} casas, 7 prédios, uma lagoa e o mar no fundo. Arraste para girar.</p><button class="ir" data-v="2">Ir para a quadra</button>`;
    if(st.et==2)h=`<h2>Quadra da Lagoa</h2><p>Escolha um prédio na maquete ou na lista.</p><div class="lista">${[...LETRAS].map((l,i)=>`<button data-b="${i}"><b>${l}</b>${livres(i)} disponíveis</button>`).join('')}</div>`;
    if(st.et==3)h=`<h2>Prédio ${L}</h2><p>${ANDARES} pavimentos, 4 apartamentos por andar. Toque em uma unidade.</p><div class="espelho" role="group" aria-label="Unidades">${[5,4,3,2,1].map(k=>`<span>${k}º</span>`+[1,2,3,4].map(n=>`<button data-u="${k},${n}" style="--c:${SIT[situ(b,k,n)][1]}" aria-label="Apto ${unid(k,n)}, ${SIT[situ(b,k,n)][0]}">${unid(k,n)}</button>`).join('')).join('')}</div><div class="leg">${SIT.map((_,i)=>chip(i)).join('')}</div>`;
    if(st.et==4){const s=st.n&&situ(b,st.k,st.n);h=st.n?`<h2>Apto ${unid(st.k,st.n)}</h2><div class="sub">Prédio ${L} · ${st.k}º pavimento ${chip(s)}</div><p class="num"><b>${m2(areaApto)}</b> 2 quartos, sendo 1 suíte com closet · ${st.n<3?'frente para a lagoa':'fundos'}</p><div class="areas">${COMODOS.map(c=>`<button data-c="${c.id}" aria-pressed="${st.comodo==c.id}"><span>${c.nome}</span><i>${m2(area(c))}</i></button>`).join('')}</div><button class="ir claro" data-v="andar">Ver o andar todo</button>`:`<h2>${st.k}º pavimento</h2><div class="sub">Prédio ${L}</div><p>Escolha um dos 4 apartamentos.</p><div class="lista">${[1,2,3,4].map(n=>`<button data-n="${n}"><b>${unid(st.k,n)}</b>${SIT[situ(b,st.k,n)][0]}</button>`).join('')}</div>`;
      for(let n=1;n<=4;n++){const e=cam_.querySelector('.u'+n);e.innerHTML=`<b>${unid(st.k,n)}</b><span>${SIT[situ(b,st.k,n)][0]}</span>`}}
    p.innerHTML=h;p.hidden=!h}
  $('#painel').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.v=='andar'){st.n=0;st.comodo=null;andar.userData.viaAndar=1;vai(4)}else if(d.v)vai(+d.v);if(d.b){st.b=+d.b;vai(3)}if(d.u){[st.k,st.n]=d.u.split(',').map(Number);vai(4)}if(d.n){st.n=+d.n;vai(4)}if(d.c){st.comodo=st.comodo==d.c?null:d.c;vai(4)}};
  $('#painel').onpointerover=e=>{const u=e.target.closest('[data-u]');if(u&&st.et==3&&!voo){const[k,n]=u.dataset.u.split(',').map(Number);foco={k,n};mostraCaixas()}};
  $('#painel').onpointerleave=()=>{if(foco){foco=null;mostraCaixas()}};
  $('#volta').onclick=volta;$('#explorar').onclick=()=>vai(1);
  // ---- mouse, toque, rolagem, teclado ----
  let foco=null,pega=null;const raio=new T.Raycaster,pt=new T.Vector2,dc=$('#dica');
  const acha=e=>{if(st.et!=3||voo)return null;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);raio.setFromCamera(pt,cam);const h=raio.intersectObjects(caixas.children,false)[0];return h?h.object.userData:null};
  function dica(e){if(!foco||!e){dc.classList.remove('on');return}const s=situ(st.b,foco.k,foco.n);dc.innerHTML=`<b>Apto ${unid(foco.k,foco.n)}</b><span>${m2(areaApto)}</span>${chip(s)}`;dc.style.transform=`translate(${Math.min(W-200,e.clientX+18)}px,${Math.max(70,e.clientY-20)}px)`;dc.classList.add('on')}
  cv.onpointerdown=e=>{pega={x:e.clientX,y:e.clientY,g:arrA.g,i:arrA.i,m:0,t:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}};
  cv.onpointermove=e=>{if(pega){const dx=e.clientX-pega.x,dy=e.clientY-pega.y;pega.m=Math.max(pega.m,Math.hypot(dx,dy));if(pega.m>6&&!voo){const[a,b]=LIM[st.et];arrA.g=Math.max(-a,Math.min(a,pega.g-dx/W*2.4));arrA.i=Math.max(-b,Math.min(b,pega.i+dy/H*1.6));cv.classList.add('arrasta')}return}
    if(e.pointerType=='mouse'){mouse.x=-(e.clientX/W*2-1);mouse.y=(e.clientY/H*2-1);const f=acha(e);if((f&&f.k*10+f.n)!=(foco&&foco.k*10+foco.n)){foco=f&&{k:f.k,n:f.n};mostraCaixas()}cv.style.cursor=foco?'pointer':'';dica(e)}};
  cv.onpointerup=e=>{const q=pega;pega=null;cv.classList.remove('arrasta');if(q&&e.pointerType!='mouse'&&!voo&&!abrindo&&performance.now()-q.t<420){const dx=e.clientX-q.x,dy=e.clientY-q.y;if(Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)*1.5){if(dy<0){if(st.et<4)vai(st.et+1)}else volta();return}}if(!q||q.m>6||voo)return;if(st.et==0)return vai(1);if(st.et==3){const f=acha(e);if(f){st.k=f.k;st.n=f.n;vai(4)}}};cv.onpointercancel=()=>pega=null;
  let roda=0,tr=0;addEventListener('wheel',e=>{const pn=e.target.closest?.('#painel');if(pn&&pn.scrollHeight>pn.clientHeight+2&&(e.deltaY>0?pn.scrollTop+pn.clientHeight<pn.scrollHeight-2:pn.scrollTop>1))return;e.preventDefault();if(document.body.classList.contains('voando')||abrindo||performance.now()-tr<450){roda=0;return}roda+=e.deltaY;if(Math.abs(roda)>50){const d=Math.sign(roda);roda=0;tr=performance.now();if(d>0){if(st.et<4)vai(st.et+1)}else volta()}},{passive:false});
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key=='Escape'||e.key=='ArrowUp'||e.key=='PageUp'){e.preventDefault();volta()}else if(e.key=='ArrowDown'||e.key=='PageDown'){e.preventDefault();if(st.et<4)vai(st.et+1)}});
  addEventListener('resize',()=>{tamanho();if(!voo)at=PARADAS[st.et]()});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#carga').hidden=false;$('#carga b').textContent='O 3D foi pausado pelo aparelho. Recarregue a página.'});
  // ---- começa ----
  tamanho();const h=location.hash.slice(1).split('-');
  if(h[0]=='bairro')st.et=1;if(h[0]=='quadra')st.et=2;if((h[0]=='predio'||h[0]=='planta')&&h[1]){st.b=Math.max(0,LETRAS.toLowerCase().indexOf(h[1]));st.et=3}
  let pl=null;if(h[0]=='planta'&&h[2]){if(/^[1-5]0[1-4]$/.test(h[2]))pl=[+h[2][0],+h[2][2]];else if(/^andar[1-5]$/.test(h[2]))pl=[+h[2][5],0]}
  document.body.dataset.et=st.et;at=PARADAS[st.et]();luzEm(...LUZ[st.et]());painel();poe(at);desenha(0);mostraCaixas();$('#carga').classList.add('fim');document.body.classList.add('pronto');requestAnimationFrame(quadro);
  if(pl){[st.k,st.n]=pl;vai(4)}
  window.__b3d={vai,st,info:()=>ren.info.render,parado:()=>!voo&&!abrindo&&!document.body.classList.contains('voando')&&Math.abs(corteA-corteY)<.01};
}
inicia().catch(e=>{console.error(e);$('#carga').classList.remove('fim');$('#carga b').textContent='Este aparelho não conseguiu abrir o 3D. Tente em outro navegador.';$('#carga i').parentNode.hidden=true});
