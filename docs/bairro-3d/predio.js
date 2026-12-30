// Prédio de demonstração: térreo com lojas + 5 pavimentos, 4 apartamentos por andar.
// u: do centro para a lateral (0..16) · v: do corredor para a fachada (-1.6..6.9)
import * as T from './lib/three.module.min.js';
import {Malha,sorteio} from './geo.js';
export const TERREO=4.4,PE=3.05,ANDARES=5,PAREDE=2.8;
export const pisoY=k=>TERREO+(k-1)*PE;
const AREIA='#dcc6a4',CLARO='#efe6d6',BARRO='#b8683f',ESC='#23262a',MAD='#8a5c38',CONC='#b9b2a5';
const SALA=[1,7.4,0,2.62],QUARTO=[8.9,10.5,.95,2.45],SUITE=[12.2,15.2,.0,2.62];
export function fazPredio(sem){
  const R=sorteio(sem),S=new Malha,V=new Malha,L=new Malha,Lz=new Malha;
  // parede da fachada com vãos, em coordenadas u/v espelhadas
  const fach=(cor,y,vaos,sx,sz,v0,v1,a=0,b=16.2)=>{let p=a;for(const[x,z,s,h]of vaos){S.caixa(cor,p,x,y,y+PE,v0,v1,sx,sz);if(s)S.caixa(cor,x,z,y,y+s,v0,v1,sx,sz);S.caixa(cor,x,z,y+h,y+PE,v0,v1,sx,sz);p=z}S.caixa(cor,p,b,y,y+PE,v0,v1,sx,sz)};
  // térreo
  S.caixa(CONC,-16.6,16.6,0,.15,-9.2,9.2);
  S.caixa('#6b5a48',-15.4,15.4,.15,TERREO-.35,-7.2,7.2);
  for(const sz of[1,-1]){for(let i=0;i<=8;i++){const x=-16+i*4;S.caixa(CLARO,x-.35,x+.35,.15,TERREO-.35,7.6,8.4,1,sz)}
    for(let i=0;i<8;i++){const x=-15.6+i*4;V.caixa('#8fa3a8',x,x+3.2,.3,TERREO-1,7.22,7.26,1,sz);S.caixa(ESC,x-.05,x+3.25,TERREO-1,TERREO-.9,7.2,7.3,1,sz);S.caixa(ESC,x+1.57,x+1.63,.15,TERREO-1,7.2,7.32,1,sz);
      if(R()<.75){S.caixa(i%3?BARRO:'#3f5f57',x-.1,x+3.3,TERREO-1,TERREO-.92,7.2,9.3,1,sz);S.caixa(i%3?BARRO:'#3f5f57',x-.1,x+3.3,TERREO-1.35,TERREO-1,9.22,9.3,1,sz)}
      if(R()<.6)Lz.caixa('#ffd9a0',x+.1,x+3.1,.4,TERREO-1.1,7.205,7.215,1,sz)}}
  S.caixa(CLARO,-16.4,16.4,TERREO-.35,TERREO,-8.7,8.7);
  for(let k=1;k<=ANDARES;k++){const y=pisoY(k);
    S.caixa('#d9cdb9',-16.05,16.05,y-.24,y-.005,-8.55,8.55);
    for(const sx of[1,-1])for(const sz of[1,-1]){const alt=(k+(sx>0?1:0)+(sz>0?1:0))%2,v=8.5,cor=AREIA;
      fach(cor,y-.24,[[SALA[0],SALA[1],.24,SALA[3]+.24],[QUARTO[0],QUARTO[1],QUARTO[2]+.24,QUARTO[3]+.24],[SUITE[0],SUITE[1],.24,SUITE[3]+.24]],sx,sz,v,v+.2);
      // vidros e caixilhos
      for(const[a,b,s,h,n]of[[...SALA,4],[...QUARTO,2],[...SUITE,3]]){V.caixa('#9fb4ba',a,b,y+s,y+h,v+.09,v+.1,sx,sz);for(let i=0;i<=n;i++){const x=a+(b-a-.06)*i/n;S.caixa(ESC,x,x+.06,y+s,y+h,v+.05,v+.14,sx,sz)}S.caixa(ESC,a,b,y+h-.06,y+h,v+.05,v+.14,sx,sz);S.caixa(ESC,a,b,y+s,y+s+.05,v+.05,v+.14,sx,sz);
        if(R()<.55){const w=(b-a)*(.18+.2*R());S.caixa('#eee6d8',a,a+w,y+s,y+h,v-.12,v-.06,sx,sz)}if(R()<.3)Lz.caixa('#ffcf8f',a+.1,b-.1,y+Math.max(s,.4),y+h-.2,v-.5,v-.48,sx,sz)}
      // lateral
      S.caixa(cor,16,16.2,y-.24,y+1.45,0,8.7,sx,sz);S.caixa(cor,16,16.2,y+2.35,y+PE-.24,0,8.7,sx,sz);S.caixa(cor,16,16.2,y+1.45,y+2.35,1.95,8.7,sx,sz);S.caixa(cor,16,16.2,y+1.45,y+2.35,0,.65,sx,sz);V.caixa('#9fb4ba',16.08,16.1,y+1.45,y+2.35,.65,1.95,sx,sz);
      // varanda
      S.caixa(CLARO,.45,7.95,y-.24,y-.03,8.7,10.3,sx,sz);
      if(alt){V.caixa('#b9c9cc',.5,7.9,y,y+1.05,10.2,10.22,sx,sz);S.caixa('#8d9194',.5,7.9,y+1.05,y+1.1,10.18,10.24,sx,sz)}
      else{S.caixa(CLARO,.45,7.95,y-.03,y+.75,10.0,10.3,sx,sz);L.folhas('#5f8a3e',R,sx*4.2,y+.82,sz*10.2,3.6,.34,.3,70,.2,.3,.75)}
      // cobogó de terracota (o detalhe nordestino da fachada)
      if(!alt){for(let i=0;i<=7;i++)S.caixa(BARRO,5.6+i*.31,5.65+i*.31,y,y+PE-.24,10.05,10.2,sx,sz);for(let j=0;j<=8;j++)S.caixa(BARRO,5.6,7.82,y+.02+j*.34,y+.07+j*.34,10.05,10.2,sx,sz)}
      // brises de madeira na suíte
      if(alt)for(let i=0;i<9;i++)S.caixa(MAD,11.2+i*.1,11.25+i*.1,y,y+PE-.24,8.72,8.86,sx,sz);
      // moldura saliente da suíte
      S.caixa(CLARO,11.9,15.6,y+2.62,y+2.76,8.7,9.15,sx,sz);S.caixa(CLARO,11.9,12.05,y-.05,y+2.62,8.7,9.15,sx,sz);S.caixa(CLARO,15.45,15.6,y-.05,y+2.62,8.7,9.15,sx,sz);
    }
    // poço de escada recuado nas laterais já fechado pelas paredes acima
  }
  // cobertura
  const t=pisoY(ANDARES+1)-.24;S.caixa('#d8d2c6',-16.2,16.2,t,t+.25,-8.7,8.7);
  for(const s of[1,-1]){S.caixa(CLARO,-16.3,16.3,t+.2,t+1.25,8.55,8.8,1,s);S.caixa(CLARO,16.1,16.3,t+.2,t+1.25,-8.8,8.8,s,1)}
  S.caixa(AREIA,-4.5,4.5,t+.25,t+3.2,-2.4,2.4);S.caixa(CLARO,-4.7,4.7,t+3.2,t+3.4,-2.6,2.6);S.caixa(AREIA,-2.5,2.5,t+3.4,t+5,-1.8,1.8);
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){const x=6.2+i*1.5,z=-5.8+j*2.4;S.caixa('#1d2c42',x,x+1.35,t+.55,t+.6,z,z+2.1)}
  for(let i=0;i<12;i++)S.caixa(MAD,-14.5+i*.65,-14.4+i*.65,t+2.7,t+2.85,-6,1);for(const x of[-14.5,-7.4])for(const z of[-6,.9])S.caixa(MAD,x,x+.12,t+.25,t+2.7,z,z+.12);
  L.folhas('#5f8a3e',R,-11,t+.75,3.8,3.6,.5,.9,120,.26,.3);S.caixa(CLARO,-14.8,-7.2,t+.25,t+.65,3,4.6);
  return{solido:S.geo(),vidro:V.geo(),folha:L.geo(),luz:Lz.geo()}
}
// interior esquemático (etapa macro): paredes, pisos e móveis simples
export function fazPlanta(){
  const S=new Malha,W='#f4f0e8',H=PAREDE,B='#fbf9f5';const c=(cor,a,b,y0,y1,v0,v1)=>S.caixa(cor,a,b,y0,y1,v0+1.6,v1+1.6);
  const w=(ax,k,a0,a1,th,ops=[])=>{let p=a0;const f=(p,q,y0,y1)=>q-p>.01&&y1-y0>.01&&(ax=='u'?c(W,p,q,y0,y1,k-th/2,k+th/2):c(W,k-th/2,k+th/2,y0,y1,p,q));for(const[a,b,h]of ops){f(p,a,0,H);f(a,b,h,H);p=b}f(p,a1,0,H)};
  const P=[['#c7a274',0,16,1.3,6.9],['#c7a274',4,8,0,1.3],['#ddd5c7',0,4,0,1.3],['#ddd5c7',8,13,-1.6,1.3],['#ddd5c7',13,16,-1.6,1],['#c7a274',13,16,1,1.3]];for(const[k,a,b,p,q]of P)c(k,a,b,.0,.02,p,q);
  c(B,0,16.2,H,H+.015,6.9,7.1);c(B,16,16.2,H,H+.015,-1.6,6.9);
  w('v',0,0,6.9,.16);w('u',0,0,8,.16,[[6.75,7.65,2.15]]);w('u',-1.6,8,16,.12);w('v',8,-1.6,6.9,.12,[[1.36,2.44,2.4]]);
  w('u',1.3,8.06,13,.12,[[8.3,9.05,2.12],[11,11.75,2.12]]);w('u',2.5,8.06,16,.12,[[8.3,9.1,2.12],[11.6,12.4,2.12],[13.6,15.2,2.35]]);w('v',10.6,-1.54,1.24,.12);w('v',13,-1.54,2.44,.12);w('v',11.2,2.56,6.9,.12);w('u',1,13.06,16,.12,[[13.35,14.1,2.12]]);
  const M='#a77c4f',N='#5f3d28',LI='#e6dccb',BA='#b5623f',AZ='#3f6478',PE_='#ece7de',FO='#4d7a3f',PR='#1d1f22';
  // cozinha + ilha + jantar
  c(N,.09,1.6,0,2.5,.09,.72);c(M,1.6,4.03,0,.86,.09,.7);c(PE_,1.6,4.03,.86,.9,.09,.73);c(M,1.6,4.03,1.5,2.5,.09,.44);c(PR,2.3,2.95,.9,.91,.2,.62);c(PE_,.85,3.45,0,.92,1.7,2.68);for(const x of[1.35,2.15,2.95])c(BA,x-.2,x+.2,.55,.68,2.78,3.15);
  c(N,4.3,6.4,.7,.75,1.55,2.55);for(const x of[4.73,5.35,5.97])for(const s of[1.1,2.55]){c(LI,x-.23,x+.23,.38,.48,s,s+.45);c(M,x-.23,x+.23,.48,.85,s<2?s:s+.4,s<2?s+.05:s+.45)}
  // estar
  c('#d2bc97',4,7.3,.02,.035,3.55,6.45);c(LI,3.55,4.55,.1,.42,3.7,6.4);c(LI,3.55,3.85,.42,.78,3.7,6.4);c(LI,3.55,4.55,.42,.6,3.6,3.85);c(LI,3.55,4.55,.42,.6,6.25,6.5);c(BA,3.88,4.1,.45,.75,3.95,4.35);c(AZ,3.88,4.1,.45,.75,5.8,6.2);
  const cil=(cor,x,v,y0,y1,r)=>S.junta(new T.CylinderGeometry(r,r,y1-y0,24),cor,new T.Matrix4().makeTranslation(x,(y0+y1)/2,v+1.6));cil(PE_,5.75,5.25,.05,.37,.46);cil(N,6.2,4.62,.05,.45,.27);
  c(N,7.48,7.92,.25,.55,3.5,6.4);c(PR,7.87,7.92,1,1.95,4.1,5.8);c(M,7.9,7.94,.1,2.78,3.3,6.6);c(AZ,6,6.7,.1,.45,5.9,6.6);c(AZ,6,6.7,.45,.85,6.5,6.65);c(LI,1.1,1.8,.1,.45,5.4,6.1);c(M,.09,.42,0,2.4,3.45,5.15);cil(BA,.55,6.4,.02,.38,.2);cil(BA,7.55,6.62,.02,.38,.16);
  // quarto, suíte, closet, banhos, serviço
  const cama=(x0,x1,v0,v1,man,lado)=>{c(M,x0,x1,.1,.28,v0,v1);c('#f4f1ea',x0,x1,.28,.55,v0,v1);const d=(x1-x0);lado<0?(c(man,x1-d*.4,x1+.01,.5,.58,v0-.02,v1+.02),c('#e4d9c5',x0+.1,x0+.5,.55,.68,v0+.1,(v0+v1)/2-.05),c('#e4d9c5',x0+.1,x0+.5,.55,.68,(v0+v1)/2+.05,v1-.1),c(N,x0-.1,x0,.1,1.15,v0-.3,v1+.3)):(c(man,x0-.01,x0+d*.4,.5,.58,v0-.02,v1+.02),c('#e4d9c5',x1-.5,x1-.1,.55,.68,v0+.1,(v0+v1)/2-.05),c('#e4d9c5',x1-.5,x1-.1,.55,.68,(v0+v1)/2+.05,v1-.1),c(N,x1,x1+.1,.1,1.15,v0-.3,v1+.3))};
  cama(8.18,10.1,4.5,5.9,'#7c7f5a',-1);c(N,8.1,8.5,.1,.5,3.85,4.25);c(N,8.1,8.5,.1,.5,6.2,6.6);c(M,10.55,11.13,.7,.75,2.75,4.25);c(LI,10.1,10.5,.1,.48,3.3,3.8);
  c('#d2bc97',12.6,15.2,.02,.035,3.2,6.3);cama(13.75,15.85,3.78,5.72,AZ,1);c(N,15.5,15.95,.1,.5,3.1,3.5);c(N,15.5,15.95,.1,.5,6,6.4);c(N,11.27,11.72,.3,.72,3.6,5.9);c(PR,11.27,11.31,1.05,1.9,4,5.5);c(BA,12.2,12.9,.1,.45,5.95,6.6);
  c(M,15.35,15.98,0,2.3,1.07,2.42);c('#f3f0ea',14.25,15.3,0,.9,1.07,1.45);
  c(N,15.5,15.98,.4,.86,-.88,.63);cil(PE_,15.72,-.1,.86,.98,.2);c(PE_,13.5,13.86,.05,.45,-1.45,-.8);c(PE_,14.41,15.45,.02,.05,-1.5,-.46);c('#cfd8d8',14.39,14.42,.05,2.05,-1.5,-.46);
  c(N,10.1,10.53,.4,.86,-.33,.78);cil(PE_,10.3,.22,.86,.98,.18);c(PE_,9.57,9.93,.05,.45,-1.45,-.8);c('#cfd8d8',9.19,9.22,.05,2,-1.5,-.4);c('#f7f7f5',10.72,11.32,0,.86,-1.48,-.88);c(M,11.35,12.94,0,.87,-1.48,-.9);
  return S.geo()
}
export const COMODOS=[
 {id:'sala',nome:'Sala de estar',a:[0,8,3,6.9]},{id:'cozinha',nome:'Cozinha e jantar',a:[0,8,0,3]},{id:'suite',nome:'Suíte',a:[11.2,16,2.5,6.9]},{id:'quarto',nome:'Quarto',a:[8,11.2,2.5,6.9]},{id:'closet',nome:'Closet',a:[13,16,1,2.5]},{id:'banho',nome:'Banho da suíte',a:[13,16,-1.6,1]},{id:'social',nome:'Banho social',a:[8,10.6,-1.6,1.3]},{id:'servico',nome:'Serviço',a:[10.6,13,-1.6,1.3]},{id:'circ',nome:'Circulação',a:[8,13,1.3,2.5]}];
export const area=c=>(c.a[1]-c.a[0])*(c.a[3]-c.a[2]);
// miolo comum: escada, elevadores e hall
export function fazNucleo(){const S=new Malha,W='#f4f0e8';S.caixa('#d8d0c2',-8,8,0,.02,-1.52,1.52);for(const s of[1,-1]){S.caixa(W,7.9,8.06,0,PAREDE,-1.6,1.6,s,1);S.caixa(W,4.9,5.02,0,PAREDE,-1.52,-.1,s,1)}
  for(let i=0;i<9;i++){S.caixa('#c9c1b3',5.05+i*.28,5.33+i*.28,0,.17*(i+1),.15,1.5);S.caixa('#c9c1b3',5.05+i*.28,5.33+i*.28,1.5,1.55+.17*(9-i)*.0+.0,-1.5,-.1)}
  S.caixa(W,-7.9,-4.9,0,PAREDE,-.06,.06);S.caixa('#4b5054',-7.7,-6.5,0,.1,.2,1.4);S.caixa('#4b5054',-7.7,-6.5,0,.1,-1.4,-.2);return S.geo()}
