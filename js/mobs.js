// js/mobs.js: mobs: looks and behaviour
// ---- mob looks: small painted textures (fur, wool, feathers, skin, bone, cloth, stone-metal) and soft shading from below
const MC={},MT={};
function mtex(kd,c1,c2){const key=kd+c1+(c2||'');if(MT[key])return MT[key];const N=32,cv=document.createElement('canvas');cv.width=cv.height=N;
 const x=cv.getContext('2d'),im=x.createImageData(N,N),A=C3(c1),B=c2?C3(c2):A;tsd=key.length*13+kd.charCodeAt(0)+c1.charCodeAt(2);
 for(let y=0;y<N;y++)for(let X=0;X<N;X++){const r=th2(X,y),n=fb(X,y,4);let c=A,k=1;
  switch(kd){
  case'fur':k=.86+.22*n+(r-.5)*.16;if(th2(X,y>>1)>.86)k*=.84;break;// short hairs
  case'wool':{const[d1,d2]=vor(X,y,14);k=.78+.3*(1-d1/(d2+.5))+(r-.5)*.08;if(d2-d1<1)k*=.82;break}// curls
  case'feather':{const o=(y>>2)&1?2:0,u=(X+o)&3,v=y&3;k=.9+.08*n-(v===3?.12:0)-(u===0?.05:0)+(r-.5)*.06;break}
  case'skin':k=.93+.12*n+(r-.5)*.05;break;
  case'patch':{const p=pn(X,y,3)*.7+pn(X,y,6)*.3;if(p>.55)c=B;k=.9+.16*n+(r-.5)*.1;break}// cow patches
  case'spots':{const[d1,,id]=vor(X,y,7);if(d1<1.6+th2(id,2)*1.6)c=B;k=.9+.15*n+(r-.5)*.06;break}
  case'rot':{if(pn(X,y,4)<.35)c=mixc(A,C3('#3d4a2a'),.6);k=.82+.25*n+(r-.5)*.12;if(th2(X,y+4)>.97)c=C3('#7a2a2a');break}
  case'bone':k=.88+.14*n+(r-.5)*.06;if(Math.abs(pn(X,y,3)-.5)<.02)k*=.75;break;
  case'cloth':k=.9+.08*((X+y)&1)+.08*n+(r-.5)*.05;if((y&7)===7)k*=.92;break;
  case'torn':{k=.86+.08*((X+y)&1)+.14*n;const p=pn(X+3,y,5);if(p>.7){c=C3('#202020');k=.8}else if(p>.66)k*=.7;if(y>27&&th2(X,1)>.5){c=C3('#202020');k=.8}break}
  case'hairy':k=.75+.3*n+(r-.5)*.2;if(th2(X,y>>2)>.88)k=1.7;break;// bristles
  case'metal':{k=.82+.24*n+(r-.5)*.08;if(Math.abs(pn(X,y,3)-.5)<.022)k*=.6;if(pn(X+7,y+2,4)>.8){c=C3('#4a8a32');k=.8+.3*r}else if(th2(X,y+9)>.985)c=C3('#a0703a');break}
  case'slime':k=.85+.25*fb(X,y,2);break;
  case'stripe':if((y>>2)&1)c=B;k=.92+.06*((X+y)&1)+.06*n;break;
  case'plain':k=.95+.08*n+(r-.5)*.03;break}
  // soft bevel: every face gets darker edges and a light top, so each body part looks rounded
  const e=Math.min(X,y,N-1-X,N-1-y);k*=e===0?.74:e===1?.86:e===2?.94:1;if(y<5&&e>0)k*=1.07-y*.012;
  const i=(y*N+X)*4;for(let j=0;j<3;j++)im.data[i+j]=Math.max(0,Math.min(255,c[j]*k));im.data[i+3]=255}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return MT[key]=t}
const mat=(c,kd,c2)=>{kd=kd||'plain';const key=c+kd+(c2||'');return MC[key]||(MC[key]=new THREE.MeshLambertMaterial({map:mtex(kd,c,c2),vertexColors:true}))};
const mTrn=(c,o)=>MC['t'+c+o]||(MC['t'+c+o]=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:o,vertexColors:true})),mGlo=c=>MC['g'+c]||(MC['g'+c]=new THREE.MeshBasicMaterial({color:c}));
const mJel=new THREE.MeshLambertMaterial({color:'#58c8f0',transparent:true,opacity:.55,vertexColors:true});
// what my character looks like; kept in its own place so every world shares it
const LOOK0={sk:'#f0c8a8',hr:'#6a4022',hs:1,ey:'#4a7a4a',top:0,tc:'#3aa0a8',bot:0,bc:'#3a5a8a',sh:'#f4f4f4',acc:0,xc:'#e03030'};
let LOOK=Object.assign({},LOOK0);try{Object.assign(LOOK,JSON.parse(localStorage.getItem('vc_look')||'{}'))}catch(e){}
const mHelm=new THREE.MeshLambertMaterial({color:'#cfeaff',transparent:true,opacity:.28,depthWrite:false});
// villagers and golems dress like their biome (meadow ones keep their four jobs)
const VLK={
 snow:{rb:'#3a5ab0',tr:'#e02828',ap:null,sk:'#f4d8c8',hat:b=>{b(.48,.16,.46,['#f4f4f4','wool'],0,1.92,0);b(.14,.14,.14,['#e02828','wool'],0,2.06,0)}},
 desert:{rb:'#e8d8a8',tr:'#c86a2a',ap:null,sk:'#a0683a',hat:b=>{b(.5,.2,.48,['#f4f0e8','cloth'],0,1.92,0);b(.52,.06,.5,'#c86a2a',0,1.86,0);b(.16,.1,.16,['#f4f0e8','cloth'],0,2.06,-.05)}},
 jungle:{rb:'#4a8a32',tr:'#8a5a2a',ap:'#6abf4a',hat:b=>{b(.46,.07,.44,'#c8a040',0,1.86,0);b(.05,.3,.05,'#e02828',.12,2.02,.14);b(.05,.24,.05,'#2a6ad8',.17,1.99,.12)}},
 candy:{rb:'#ff8ac0',tr:'#ffffff',ap:'#f7f2f2',hat:b=>{b(.48,.12,.46,'#ff6fb0',0,1.92,0);b(.36,.1,.34,'#ffffff',0,2.02,0);b(.1,.1,.1,'#e02828',0,2.11,0)}},
 choco:{rb:'#6b3d22',tr:'#f0e0c8',ap:'#f0e0c8',hat:b=>{b(.42,.08,.4,'#f4f4f4',0,1.92,0);b(.5,.26,.48,['#ffffff','wool'],0,2.09,0)}},
 cheese:{rb:'#f5c842',tr:'#c8901a',ap:null,tx:'spots',tx2:'#d9a520',hat:b=>{for(let k=0;k<3;k++)b(.44-k*.12,.08,.42,['#f5c842','spots','#d9a520'],0,1.92+k*.08,.04*k)}},
 neon:{rb:'#1a1030',tr:'#30f0e0',ap:null,hat:b=>{b(.44,.07,.02,mGlo('#ff40d0'),0,1.67,-.225);b(.46,.05,.44,mGlo('#30f0e0'),0,1.92,0)}},
 crystal:{rb:'#a678a6',tr:'#8fe8ff',ap:null,hat:b=>{const C=mTrn('#8fe8ff',.85);b(.46,.05,.44,'#d9a6ff',0,1.9,0);[[-.15,.18],[0,.26],[.15,.18]].forEach(([x,h])=>b(.07,h,.07,C,x,1.93+h/2,-.16))}},
 rainbow:{rb:'#f8f8f8',tr:'#e04040',ap:null,hat:b=>RBC.forEach((c,k)=>b(.46-k*.04,.04,.44-k*.04,c,0,1.9+k*.04,0))},
 cloud:{rb:'#ffffff',tr:'#a8d4f2',ap:null,sk:'#f8e0d0',hat:b=>{const G=mGlo('#f8d040');b(.4,.03,.05,G,0,2.08,-.18);b(.4,.03,.05,G,0,2.08,.18);b(.05,.03,.4,G,-.18,2.08,0);b(.05,.03,.4,G,.18,2.08,0)}},
 computer:{rb:'#2a3a5a',tr:'#40ff80',ap:null,hat:b=>{b(.5,.05,.08,'#202020',0,1.93,0);[-1,1].forEach(k=>b(.07,.16,.16,'#202020',k*.24,1.72,0));b(.36,.07,.02,mGlo('#40c0ff'),0,1.67,-.222)}},
 autumn:{rb:'#b8602f',tr:'#6a3a1a',ap:'#d8b860',hat:b=>{b(.48,.14,.46,['#c0392b','wool'],0,1.92,0);b(.48,.04,.46,'#f0d040',0,1.86,0)}},
 forest:{rb:'#3a6a2a',tr:'#6a4a2a',ap:null,hat:b=>{b(.5,.12,.48,['#2f5a24','cloth'],0,1.93,0);b(.04,.22,.04,'#e02828',.2,2.02,.1)}},
 mushroom:{rb:'#a890b8',tr:'#e04040',ap:'#f0e8d8',hat:b=>{b(.72,.14,.72,['#e02020','spots','#ffffff'],0,1.95,0);b(.5,.12,.5,['#e02020','spots','#ffffff'],0,2.07,0)}},// mushroom cap hat
 icecream:{rb:'#ff9ac8',tr:'#8a5a30',ap:'#fff4e0',hat:b=>{b(.46,.06,.44,'#d8a860',0,1.9,0);b(.4,.2,.38,['#fff4e0','skin'],0,2.02,0);b(.12,.12,.12,'#e02040',0,2.18,0)}},// scoop with a cherry
 manglisi:{rb:'#2a2a2e',tr:'#c8a040',ap:null,hat:b=>{b(.5,.22,.48,['#3a3a3a','wool'],0,1.97,0)}},// dark coat and a tall woolly hat
 sakura:{rb:'#f8b8d0',tr:'#e02040',ap:null,hat:b=>{b(.44,.1,.42,['#1a1a1a','fur'],0,1.92,0);b(.16,.16,.16,['#1a1a1a','fur'],0,2.04,.08);b(.16,.06,.06,'#ff8ac0',.12,2.02,.1)}},// hair bun with a flower
 lava:{rb:'#3a3030',tr:'#ff7020',ap:'#5a4a4a',sk:'#c8845a',hat:b=>{b(.5,.12,.48,'#2a2222',0,1.92,0);b(.14,.12,.02,mGlo('#ff7020'),0,1.92,-.25)}},// fire-worker helmet with a lamp
 fruit:{rb:'#3a9a2a',tr:'#f0d040',ap:'#ff8a2a',hat:b=>{b(.46,.06,.44,'#3a9a2a',0,1.9,0);[[-.12,'#e02828'],[0,'#f08a2a'],[.12,'#f0d040']].forEach(([x,c])=>b(.12,.12,.12,c,x,1.98,0))}},// basket hat with fruit
 beach:{rb:'#40a0f0',tr:'#ffffff',ap:null,sk:'#c8946a',hat:b=>{b(.72,.04,.72,['#e8d090','cloth'],0,1.92,0);b(.44,.12,.44,['#e8d090','cloth'],0,1.99,0);b(.46,.04,.46,'#e04040',0,1.94,0)}}};
const GLK={snow:{ir:['#e8f0f8','wool'],dk:['#b8d0e8','skin'],vn:['#9cc8ee','skin'],eye:'#60c0ff'},
 desert:{ir:['#d9c78a','bone'],dk:['#c0a868','bone'],vn:['#3f8f3a','fur']},
 jungle:{ir:['#8a8a7a','bone'],dk:['#6a6a5a','bone'],vn:['#2f8a2a','fur']},
 candy:{ir:['#f5a3c7','skin'],dk:['#f7f2f2','stripe','#e0405a'],vn:['#ffffff','wool']},
 choco:{ir:['#5a3420','skin'],dk:['#6b3d22','cloth'],vn:['#f0e0c8','skin']},
 cheese:{ir:['#f5c842','spots','#d9a520'],dk:['#e0b030','skin'],vn:['#f08a2a','skin']},
 neon:{ir:['#2a2040','skin'],dk:['#1a1030','cloth'],vn:mGlo('#30f0e0'),eye:'#ff40d0'},
 crystal:{ir:mTrn('#8fe8ff',.85),dk:['#a678a6','bone'],vn:mGlo('#d9a6ff'),eye:'#ffffff'},
 rainbow:{ir:['#f4f4f4','skin'],dk:['#e0e0e0','skin'],vn:['#e04040','stripe','#40a0f0']},
 cloud:{ir:['#ffffff','wool'],dk:['#e8eef8','wool'],vn:['#a8d4f2','wool'],eye:'#f8d040'},
 computer:{ir:['#3a3d44','cloth'],dk:['#202228','cloth'],vn:mGlo('#40ff80'),eye:'#40c0ff'},
 autumn:{ir:['#8a6a48','bone'],dk:['#6a4a2a','bone'],vn:['#e0742a','fur']},
 forest:{ir:['#6a4a2a','bone'],dk:['#4a3420','bone'],vn:['#2f8a2a','fur'],eye:'#c8f070'},// a wooden golem with moss
 mushroom:{ir:['#f0e8d8','skin'],dk:['#a890b8','fur'],vn:['#e02020','spots','#ffffff'],eye:'#60e0ff'},
 icecream:{ir:['#fff4e0','skin'],dk:['#d8a860','stripe','#b8843a'],vn:['#ff9ac8','skin']},
 manglisi:{ir:['#e8e4dc','bone'],dk:['#b8b0a0','bone'],vn:['#c0392b','skin']},
 sakura:{ir:['#e8dcd8','bone'],dk:['#5a3a3a','bone'],vn:['#ff8ac0','wool']},
 lava:{ir:['#3a3030','bone'],dk:['#2a2222','bone'],vn:mGlo('#ff7020'),eye:'#ffd040'},
 fruit:{ir:['#3a9a2a','stripe','#1e6a1a'],dk:['#ff5060','skin'],vn:['#f0d040','skin']},
 beach:{ir:['#e8d8a8','bone'],dk:['#c8b888','bone'],vn:['#f08a9a','spots','#ffffff']}};
// VVAR: a special villager to build next: 'bald' grown-up, or a little girl with 'curly' or 'straight' hair
let VVAR='';
function buildMob(i,bio){const g=new THREE.Group(),legs=[],arms=[],lids=[],wings=[],S=i<6||i===10?1.3:i>=40&&i<999?NM[i-40].sz||1:i===9&&(VVAR==='curly'||VVAR==='straight')?.62:1;let r=.5,hh=1,tgt=g,hp=[0,0,0],headG=null,tailG=null;
 const M_=c=>typeof c==='string'?mat(c):Array.isArray(c)?mat(c[0],c[1],c[2]):c;
 // grp: following boxes go into a group that turns around (x,y,z) - used for heads and tails
 const grp=(x,y,z)=>{const h=new THREE.Group();h.position.set(x*S,y*S,z*S);g.add(h);tgt=h;hp=[x,y,z];return h},ung=()=>{tgt=g;hp=[0,0,0]};
 const bx=(w,h,l,c,x,y,z,sh)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,l*S),M_(c));m.position.set((x-hp[0])*S,(y-hp[1])*S,(z-hp[2])*S);if(sh)m.castShadow=true;tgt.add(m);return m};
 const kid=(p,w,h,l,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,h*S,l*S),M_(c));m.position.set(x*S,y*S,z*S);m.castShadow=true;p.add(m);return m};
 const limb=(w,h,l,c,x,y,z,arr)=>{const m=bx(w,h,l,c,x,y,z,1);m.geometry.translate(0,-h*S/2,0);arr.push(m);return m};
 // eyes: white, coloured iris, pupil, a shiny dot, and a lid that closes when blinking
 const eyes=(y,z,dx,s,lidc,iris)=>[-1,1].forEach(k=>{bx(s*1.8,s*1.5,.02,'#f4f0e8',k*dx,y,z);const ix=k*dx+k*s*.15;bx(s*1.1,s*1.2,.025,iris||'#3a2a1a',ix,y-s*.05,z-.005);
  bx(s*.55,s*.6,.03,'#0a0a0a',ix,y-s*.05,z-.008);bx(s*.3,s*.3,.035,'#ffffff',ix-s*.22,y+s*.2,z-.011);if(lidc){const l=bx(s*1.9,s*1.6,.04,lidc,k*dx,y,z-.014);l.visible=false;lids.push(l)}});
 const four=(w,h,c,x,y,z,hoof)=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const l=limb(w,h,w,c,a*x,y,b*z,legs);if(hoof)kid(l,w*1.06,.08,w*1.06,hoof,0,-h+.04,0)});
 if(i===0){// pig
  const P=rnd()<.25?['#eea0b0','patch','#5a4038']:['#eea0b0','fur'],P2=['#f6b8c6','skin'];
  bx(.62,.55,.95,P,0,.62,0,1);bx(.5,.06,.78,P2,0,.33,0);bx(.56,.08,.6,P,0,.92,.12);
  tailG=grp(0,.8,.48);bx(.05,.05,.1,'#e895a6',0,.8,.53);bx(.05,.1,.05,'#e895a6',0,.85,.58);bx(.05,.05,.08,'#e895a6',0,.9,.55);ung();
  headG=grp(0,.72,-.45);bx(.5,.48,.45,P,0,.78,-.62,1);bx(.4,.12,.1,P,0,.62,-.78);
  bx(.28,.2,.1,['#e48aa0','skin'],0,.72,-.88);[-1,1].forEach(k=>bx(.06,.08,.02,'#7a2a3a',k*.07,.72,-.935));bx(.2,.02,.02,'#b05a6a',0,.6,-.835);
  eyes(.88,-.847,.13,.05,'#eea0b0','#3a2418');
  [-1,1].forEach(k=>{const e=bx(.16,.14,.05,P,k*.17,1.04,-.6);e.rotation.x=-.6;e.rotation.z=k*.35});ung();
  four(.18,.37,P,.19,.37,.32,'#8a5a50');r=.6;hh=1.2}
 else if(i===1){// chicken
  const F=rnd()<.3?['#b8642a','feather']:['#f4f4f0','feather'],F2=['#e4e4da','feather'];
  bx(.38,.38,.5,F,0,.5,0,1);bx(.32,.28,.1,F,0,.5,-.28);bx(.3,.06,.4,'#e8e8e0',0,.3,0);
  [-1,1].forEach(k=>{bx(.05,.24,.34,F2,k*.215,.52,.02);bx(.05,.1,.14,'#cfcfc4',k*.215,.44,.17)});
  tailG=grp(0,.66,.24);bx(.22,.26,.08,F,0,.78,.3).rotation.x=-.45;bx(.16,.14,.06,'#dcdcd0',0,.88,.36).rotation.x=-.6;ung();
  headG=grp(0,.7,-.22);bx(.26,.34,.24,F,0,.84,-.24,1);
  bx(.13,.05,.13,'#e8a020',0,.86,-.42);bx(.1,.04,.1,'#c88010',0,.82,-.41);bx(.08,.12,.05,'#d02020',0,.73,-.385);
  [[1.04,-.31,.08],[1.07,-.24,.1],[1.04,-.17,.07]].forEach(([y,z,h])=>bx(.05,h,.07,'#d82424',0,y,z));
  eyes(.9,-.365,.09,.04,'#f4f4f0','#c87010');ung();
  [-1,1].forEach(k=>{const l=limb(.05,.31,.05,'#e8b030',k*.08,.31,0,legs);kid(l,.035,.025,.14,'#d8a028',0,-.3,-.05);
   [-1,1].forEach(s=>kid(l,.03,.025,.1,'#d8a028',s*.03,-.3,-.03).rotation.y=s*.6);kid(l,.03,.025,.06,'#d8a028',0,-.3,.03)});r=.35;hh=1.15}
 else if(i===2){// cow
  const CW=rnd()<.45?['#1e1a18','patch','#f0eee8']:['#6b4a32','patch','#f0eee8'];
  bx(.75,.7,1.15,CW,0,.95,0,1);bx(.7,.1,.6,CW,0,1.33,.15);bx(.6,.08,.9,['#e8e2d6','fur'],0,.58,0);
  bx(.26,.12,.26,['#f0a8b8','skin'],0,.52,.25);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>bx(.04,.07,.04,'#e08898',a*.06,.43,.25+b*.06));
  tailG=grp(0,1.25,.58);bx(.06,.55,.06,'#5a3a24',0,.98,.6);bx(.11,.16,.11,'#2a1a10',0,.66,.6);ung();
  headG=grp(0,1.15,-.55);bx(.5,.5,.42,CW,0,1.18,-.76,1);bx(.2,.3,.02,'#f0eee8',0,1.25,-.975);
  bx(.42,.22,.12,['#e6b8a8','skin'],0,1.02,-1.0);[-1,1].forEach(k=>bx(.06,.06,.02,'#4a2020',k*.1,1.04,-1.065));bx(.3,.02,.02,'#9a6a60',0,.94,-1.065);
  eyes(1.24,-.977,.16,.05,'#6b4a32','#2a1a10');
  [-1,1].forEach(k=>{bx(.08,.12,.08,'#e8e0c8',k*.2,1.48,-.72);bx(.06,.12,.06,'#b8ae90',k*.25,1.58,-.72).rotation.z=-k*.4;
   bx(.18,.08,.1,'#5a3a24',k*.34,1.3,-.7);bx(.1,.05,.02,'#d89090',k*.36,1.3,-.756)});ung();
  four(.22,.6,CW,.24,.6,.4,'#2a1a10');r=.7;hh=1.75}
 else if(i===3){// sheep
  const WL=[rnd()<.7?'#f0f0ea':rnd()<.5?'#9a9a96':'#6a4a30','wool'],FC=['#3a3a3a','skin'];
  bx(.86,.76,1.06,WL,0,.96,0,1);bx(.7,.14,.86,WL,0,1.38,0);bx(.74,.62,.1,WL,0,.98,.56);
  tailG=grp(0,1.2,.6);bx(.18,.24,.12,WL,0,1.06,.64);ung();
  headG=grp(0,1.12,-.5);bx(.36,.4,.36,FC,0,1.18,-.62,1);bx(.44,.18,.32,WL,0,1.4,-.6);
  eyes(1.22,-.805,.1,.045,'#3a3a3a','#b08a20');bx(.16,.07,.02,'#d89898',0,1.06,-.805);bx(.1,.02,.02,'#1a1a1a',0,1.01,-.805);
  [-1,1].forEach(k=>bx(.16,.07,.09,FC,k*.25,1.25,-.6).rotation.z=k*-.3);ung();
  four(.16,.6,FC,.24,.6,.36,'#1a1a1a');legs.forEach(l=>kid(l,.24,.18,.24,WL,0,-.06,0));r=.65;hh=1.7}
 else if(i===4){// frog
  const FG=['#4fae3a','spots','#2f6e24'];
  bx(.5,.26,.55,FG,0,.2,0,1);bx(.42,.04,.46,['#d8e89a','skin'],0,.07,0);bx(.4,.02,.02,'#2f6e24',0,.16,-.277);bx(.3,.06,.08,['#e0eca8','skin'],0,.1,-.25);
  [-1,1].forEach(k=>{bx(.15,.13,.15,FG,k*.15,.38,-.18);
   bx(.11,.11,.02,'#e8d070',k*.15,.39,-.258);bx(.1,.04,.025,'#111111',k*.15,.39,-.263);bx(.03,.03,.03,'#ffffff',k*.15-.025,.42,-.268);
   const l=bx(.13,.13,.04,'#4fae3a',k*.15,.39,-.275);l.visible=false;lids.push(l);
   bx(.14,.13,.34,FG,k*.3,.1,.12);bx(.18,.03,.12,'#3f9a2e',k*.3,.01,.3);bx(.08,.16,.08,'#3f9a2e',k*.2,.08,-.2);
   [-1,0,1].forEach(s=>bx(.03,.02,.06,'#3f9a2e',k*.2+s*.04,.01,-.27))});r=.45;hh=.65}
 else if(i===5){// jelly
  bx(.8,.8,.8,mJel,0,.4,0,1);bx(.4,.4,.4,['#2a8ab0','slime'],0,.36,0);
  [[.2,.6,.15],[-.22,.2,-.1],[.1,.15,.22],[-.15,.62,.2]].forEach(([a,b,c])=>bx(.07,.07,.07,'#c8f4ff',a,b,c));
  [-1,1].forEach(k=>{bx(.13,.13,.02,'#103040',k*.18,.52,-.41);bx(.04,.04,.025,'#ffffff',k*.18-.03,.55,-.415)});bx(.14,.05,.02,'#103040',0,.3,-.41);r=.6;hh=1.1}
 else if(i===6){// skeleton, with knees, elbows, hands and a bow
  const bo=['#d8d8cc','bone'],dk='#a8a898';
  [-1,1].forEach(k=>{const l=limb(.1,.8,.1,bo,k*.1,.8,0,legs);kid(l,.13,.08,.13,dk,0,-.4,0);kid(l,.14,.05,.22,bo,0,-.775,-.04)});
  bx(.34,.12,.18,bo,0,.84,0);bx(.08,.62,.08,bo,0,1.15,.05);
  for(let k=0;k<4;k++)bx(.4-k*.02,.05,.22,bo,0,1.04+k*.11,0);bx(.05,.36,.03,bo,0,1.2,-.11);
  bx(.5,.08,.16,bo,0,1.47,0);bx(.06,.1,.06,bo,0,1.53,0);
  [-1,1].forEach(k=>{const a=limb(.08,.72,.08,bo,k*.3,1.47,0,arms);kid(a,.11,.07,.11,dk,0,-.36,0);kid(a,.1,.1,.06,bo,0,-.74,0);
   if(k>0){const b=kid(a,.04,.7,.04,'#6a4a2a',0,-.74,-.1);kid(b,.012,.62,.012,'#e0e0d0',0,0,.06)}});
  headG=grp(0,1.55,0);bx(.42,.38,.42,bo,0,1.77,0,1);bx(.34,.1,.32,bo,0,1.55,-.02);
  [-1,1].forEach(k=>{bx(.12,.11,.02,'#111111',k*.1,1.79,-.215);bx(.03,.03,.025,'#7a1818',k*.1,1.79,-.22)});bx(.06,.07,.02,'#333333',0,1.69,-.215);
  for(let k=-2;k<=2;k++)bx(.035,.05,.02,'#f0f0e4',k*.055,1.62,-.215);bx(.2,.02,.02,'#555555',0,1.6,-.215);
  bx(.02,.12,.02,'#8a8a7a',.12,1.9,-.215);bx(.06,.02,.02,'#8a8a7a',.1,1.95,-.215);ung();r=.35;hh=1.95}
 else if(i===7){// zombie: rotten skin, torn shirt, reaching hands
  const SK=['#6f8f5a','rot'],SH=['#4a5a7a','torn'],PA=['#4a3f5a','cloth'];
  [-1,1].forEach(k=>{const l=limb(.2,.75,.2,PA,k*.11,.75,0,legs);kid(l,.22,.08,.26,'#2a2a2a',0,-.71,-.02)});
  bx(.46,.72,.24,SH,0,1.11,0,1);bx(.47,.06,.25,'#3a2a1a',0,.78,0);bx(.16,.14,.02,'#6f8f5a',.08,.92,-.121);bx(.1,.1,.02,'#6f8f5a',-.12,1.25,-.121);
  [-1,1].forEach(k=>{const a=limb(.18,.7,.18,SH,k*.32,1.42,0,arms);a.base=1.35;kid(a,.17,.16,.17,SK,0,-.72,0);[-1,0,1].forEach(s=>kid(a,.04,.08,.04,'#5a7a48',s*.05,-.83,-.04))});
  headG=grp(0,1.47,0);bx(.44,.44,.44,SK,0,1.69,0,1);
  [-1,1].forEach(k=>{bx(.11,.08,.02,'#1a1a1a',k*.1,1.72,-.225);bx(.05,.04,.025,'#d03030',k*.1,1.72,-.23);bx(.05,.12,.08,SK,k*.235,1.68,0)});
  bx(.08,.1,.02,'#4a6a3a',0,1.64,-.226);bx(.22,.07,.02,'#2a1010',0,1.55,-.225);[-1,1].forEach(k=>bx(.03,.03,.025,'#d8d0a0',k*.05,1.57,-.23));
  bx(.46,.08,.46,'#2a3a1a',0,1.89,.01);[[.12,1.82,-.2],[-.15,1.8,.2],[.2,1.83,.15]].forEach(([a,b,c])=>bx(.06,.1,.06,'#2a3a1a',a,b,c));
  bx(.08,.03,.02,'#7a2a2a',-.1,1.8,-.226);ung();r=.35;hh=1.92}
 else if(i===8){// spider: hairy, red mark, eight eyes, fangs, legs with knees
  const HR=['#2a2424','hairy'];
  bx(.75,.55,.85,HR,0,.62,.38,1);bx(.6,.12,.7,HR,0,.92,.38);bx(.6,.4,.1,HR,0,.62,.84);
  bx(.08,.02,.24,'#b01818',0,.985,.38);bx(.18,.02,.06,'#b01818',0,.985,.3);bx(.18,.02,.06,'#b01818',0,.985,.46);
  bx(.5,.36,.46,HR,0,.55,-.12,1);
  headG=grp(0,.55,-.3);bx(.36,.3,.2,HR,0,.56,-.42,1);
  [[.06,.62,.07],[.14,.66,.05],[.06,.69,.045],[.16,.58,.04]].forEach(([x,y,s])=>[-1,1].forEach(k=>{bx(s,s,.02,'#d01818',k*x,y,-.525);bx(s*.35,s*.35,.025,'#ffd0d0',k*x-s*.2,y+s*.2,-.53)}));
  [-1,1].forEach(k=>{bx(.06,.12,.06,'#2a1a14',k*.07,.42,-.5);bx(.04,.06,.04,'#c8c0a0',k*.07,.33,-.51)});ung();
  for(const k of[-1,1])for(let j=0;j<4;j++){const l=bx(.7,.07,.07,HR,k*.24,.62,-.3+j*.18);l.geometry.translate(k*.35,0,0);l.rotation.z=k*.6;l.rotation.y=k*(j-1.5)*.38;
   const lo=kid(l,1.05,.06,.06,HR,k*.7,0,0);lo.geometry.translate(k*.525,0,0);lo.rotation.z=k*-1.9;legs.push(l)}
  r=.7;hh=.95}
 else if(i===9){// villager: one of four jobs, each with its own clothes
  let job=Math.floor(rnd()*4),SK=['#e8b890','#c89068','#8a5a3a','#f0c8a8'][Math.floor(rnd()*4)],HR=['#3a2414','#6a4022','#c8a060','#222222','#9a9a9a'][Math.floor(rnd()*5)],IR=['#3a6a3a','#2a4a8a','#5a3a1a'][Math.floor(rnd()*3)];
  let J=[{rb:'#7a5232',tr:'#5a3a1e',ap:'#c8b070'},{rb:'#e6e0d0',tr:'#a02828',ap:null},{rb:'#3a3a3e',tr:'#222226',ap:'#7a4a24'},{rb:'#6a3a8a',tr:'#d8b840',ap:null}][job];const VV=VLK[bio],vk=VVAR;if(VV){J=VV;job=-1;if(VV.sk)SK=VV.sk}
  if(vk==='curly'||vk==='straight'){J=vk==='curly'?{rb:'#f070a8',tr:'#ffffff',ap:null}:{rb:'#70b8f0',tr:'#ffe060',ap:null};job=-1;SK='#f0c8a8';HR=vk==='curly'?'#3a2414':'#7a4a24'}// little girls in bright dresses
  if(vk==='arsen'){J={rb:'#3a6a9a',tr:'#2a2a2e',ap:null};job=-1;SK='#e0b088';HR='#1e1a18';IR='#5a3a1a'}// Arsen: a blue shirt, black hair and beard
  if(vk==='arshak'){J={rb:'#d8d4c4',tr:'#3a3a40',ap:'#2c2c34'};SK='#e8b890';HR='#f4f4f4';IR='#4a6a8a'}// Arshak: a pale shirt under a dark waistcoat, white hair
  if(vk==='bald'||vk==='arshak')job=-1;const RB=[J.rb,J.tx||'cloth',J.tx2];
  [-1,1].forEach(k=>{const l=limb(.17,.42,.17,['#3a2818','cloth'],k*.1,.42,0,legs);kid(l,.19,.07,.24,'#2a1a10',0,-.385,-.02)});
  // robe: wider at the hem, with a belt and a trim line
  bx(.56,.28,.36,RB,0,.52,0,1);bx(.5,.62,.32,RB,0,.97,0,1);bx(.52,.06,.34,J.tr,0,.79,0);bx(.04,.62,.02,J.tr,0,.97,-.165);
  if(J.ap){bx(.36,.62,.02,[J.ap,'cloth'],0,.78,-.18);bx(.3,.03,.02,'#3a2a1a',0,1.08,-.19)}
  bx(.6,.14,.36,RB,0,1.26,0);
  // crossed arms in sleeves, hands peeking out
  bx(.62,.16,.2,RB,0,1.1,-.22,1);[-1,1].forEach(k=>bx(.1,.12,.1,[SK,'skin'],k*.26,1.1,-.3));
  // head: face, big nose, brows, mouth, ears, hair
  headG=grp(0,1.37,0);bx(.42,.46,.4,[SK,'skin'],0,1.6,0,1);bx(.1,.2,.1,[new THREE.Color(SK).multiplyScalar(.88).getStyle(),'skin'],0,1.53,-.25);
  eyes(1.66,-.205,.1,.045,SK,IR);[-1,1].forEach(k=>{bx(.11,.03,.02,HR,k*.1,1.72,-.205);bx(.04,.1,.08,SK,k*.22,1.62,0)});bx(.14,.03,.02,'#6a3a2a',0,1.43,-.205);
  if(vk==='bald'){[-1,1].forEach(k=>bx(.04,.12,.26,['#b8b8b8','fur'],k*.215,1.66,.06));bx(.44,.12,.04,['#b8b8b8','fur'],0,1.62,.2);bx(.2,.04,.03,'#8a8a8a',0,1.48,-.215)}// bald: a shiny top, grey hair around the back, a moustache
  else if(vk==='curly'){[[-.18,1.86,0],[0,1.9,-.04],[.18,1.86,0],[0,1.88,.14],[-.25,1.72,.06],[.25,1.72,.06],[-.22,1.56,.14],[.22,1.56,.14],[-.12,1.7,.21],[.12,1.7,.21],[0,1.55,.23]].forEach(([x,y,z])=>bx(.2,.2,.2,[HR,'wool'],x,y,z));
   [-1,1].forEach(k=>bx(.14,.12,.12,[HR,'wool'],k*.12,1.84,-.17))}// big soft curls all around
  else if(vk==='straight'){bx(.46,.1,.44,[HR,'fur'],0,1.86,.01);bx(.46,.62,.08,[HR,'fur'],0,1.58,.21);[-1,1].forEach(k=>bx(.06,.52,.36,[HR,'fur'],k*.235,1.6,.04));
   bx(.4,.08,.04,[HR,'fur'],0,1.79,-.21);bx(.14,.1,.06,'#ff4080',.16,1.89,-.12);bx(.05,.06,.07,'#d02060',.16,1.89,-.12)}// long straight hair, a fringe and a pink bow
  else if(vk==='arsen'){bx(.44,.1,.42,[HR,'fur'],0,1.86,.01);bx(.44,.3,.06,[HR,'fur'],0,1.7,.2);[-1,1].forEach(k=>bx(.05,.24,.2,[HR,'fur'],k*.215,1.56,-.08));
   bx(.36,.14,.04,[HR,'fur'],0,1.4,-.21);bx(.18,.04,.03,[HR,'fur'],0,1.47,-.215);bx(.46,.08,.44,['#4a4a50','cloth'],0,1.93,0);bx(.4,.03,.16,'#3a3a40',0,1.9,-.28)}// short beard and moustache, a flat cap with a peak
  else if(vk==='arshak'){bx(.44,.1,.42,[HR,'fur'],0,1.86,.01);bx(.44,.3,.06,[HR,'fur'],0,1.7,.2);[-1,1].forEach(k=>bx(.05,.3,.22,[HR,'fur'],k*.215,1.58,-.06));
   bx(.42,.3,.08,[HR,'fur'],0,1.36,-.22);bx(.34,.16,.1,[HR,'fur'],0,1.2,-.24);bx(.26,.05,.04,[HR,'fur'],0,1.47,-.235);bx(.46,.08,.44,['#6a5a3a','cloth'],0,1.93,0);bx(.4,.03,.16,'#4a3e28',0,1.9,-.28);
   [-1,1].forEach(k=>bx(.14,.05,.03,[HR,'fur'],k*.1,1.745,-.215))}// old man: white hair, bushy brows, a big white beard, a flat cap
  else{bx(.44,.1,.42,[HR,'fur'],0,1.86,.01);bx(.44,.3,.06,[HR,'fur'],0,1.7,.2)}
  if(job===0){bx(.72,.04,.72,['#d8b860','cloth'],0,1.92,0);bx(.44,.14,.44,['#d8b860','cloth'],0,1.99,0);bx(.46,.04,.46,'#8a5a30',0,1.94,0)}// farmer straw hat
  if(job===1){[-1,1].forEach(k=>bx(.12,.1,.02,'#222222',k*.1,1.66,-.222));bx(.06,.02,.02,'#222222',0,1.67,-.222)}// librarian glasses
  if(job===3)bx(.46,.08,.44,'#d8b840',0,1.93,0);if(VV&&VV.hat&&!vk)VV.hat(bx);// healer golden band
  ung();r=.35*S;hh=2*S}
 else if(i===11){// mouse (cheese land): soft grey fur, round pink ears, whiskers, long tail
  const M=['#8a7a70','fur'],PK='#e8a8b0';
  bx(.3,.24,.42,M,0,.17,0,1);bx(.26,.2,.12,M,0,.17,.24);bx(.24,.04,.34,['#d8ccc0','fur'],0,.05,0);
  tailG=grp(0,.14,.3);bx(.035,.035,.26,PK,0,.13,.43);bx(.03,.03,.22,PK,0,.17,.64).rotation.x=-.35;ung();
  headG=grp(0,.2,-.18);bx(.22,.2,.22,M,0,.2,-.3,1);bx(.13,.11,.1,M,0,.17,-.45);bx(.05,.045,.03,'#f08898',0,.19,-.51);
  [-1,1].forEach(k=>{bx(.14,.14,.02,'#9a8a80',k*.1,.36,-.26);bx(.1,.1,.02,'#f0a8b8',k*.1,.36,-.272);
   [-1,1].forEach(s=>bx(.2,.008,.008,'#f4f4f4',k*.16,.17+s*.02,-.47).rotation.y=-k*s*.15)});
  [-1,1].forEach(k=>{bx(.05,.05,.02,'#0a0a0a',k*.065,.25,-.415);bx(.015,.015,.025,'#ffffff',k*.065-.01,.26,-.42)});ung();
  four(.06,.08,PK,.1,.08,.15);r=.3;hh=.45}
 else if(i===999){// the player, built from LOOK: skin, hair style, eyes, clothes, shoes and one extra thing
  const L=LOOK,SK=L.sk,SKT=[SK,'skin'],HR=[L.hr,L.hs===6?'wool':'fur'],st=L.top===4,TP=[L.tc,st?'stripe':'cloth',st?'#f4f4f4':undefined],BT=[L.bc,'cloth'],SH=['#'+new THREE.Color(L.sh).getHexString(),'cloth'];
  const dk=c=>'#'+new THREE.Color(c).multiplyScalar(.72).getHexString(),dress=L.top===1,skirt=L.bot===2&&!dress,shorts=L.bot===1&&!dress,bare=dress||skirt||shorts,XC=L.xc;
  // legs and shoes
  [-1,1].forEach(k=>{const l=limb(.2,.78,.2,bare?SKT:BT,k*.11,.8,0,legs);if(shorts)kid(l,.22,.3,.22,BT,0,-.14,0);kid(l,.22,.1,.28,SH,0,-.73,-.03);kid(l,.23,.03,.29,'#3a3a3a',0,-.785,-.03)});
  // skirt or dress bottom
  if(dress||skirt){const c=dress?TP:BT;bx(.5,.14,.28,c,0,.79,0,1);bx(.58,.2,.36,c,0,.64,0,1)}
  // body
  bx(.46,.62,.24,TP,0,1.12,0,1);
  if(!dress)bx(.47,.06,.25,'#4a3020',0,.83,0);else bx(.47,.05,.25,'#f4f4f4',0,.95,0);
  if(L.top===0||L.top===4)bx(.18,.04,.02,dk(L.tc),0,1.42,-.121);
  if(L.top===2){bx(.3,.12,.02,dk(L.tc),0,1.0,-.121);bx(.36,.16,.08,TP,0,1.36,.15);[-1,1].forEach(k=>bx(.02,.14,.01,'#eeeeee',k*.05,1.33,-.122))}// hoodie: pocket, hood, strings
  if(L.top===3)[-1,1].forEach(k=>bx(.08,.08,.25,SKT,k*.19,1.4,0));// tank top: bare shoulders
  if(L.top===5){bx(.14,.5,.015,'#f4f4f4',0,1.17,-.121);bx(.05,.34,.01,'#c02a2a',0,1.2,-.13);[-1,1].forEach(k=>bx(.03,.03,.01,'#d0c060',k*.1,1.0,-.124))}// suit: shirt, tie, buttons
  // arms with sleeves
  const sl=L.top===2||L.top===5||L.top===4?.5:L.top===3?0:.24;
  [-1,1].forEach(k=>{const a=limb(.15,.62,.15,SKT,k*.31,1.42,0,arms);if(sl)kid(a,.18,sl,.18,TP,0,-sl/2+.01,0);kid(a,.14,.12,.15,SKT,0,-.66,0)});
  // head
  headG=grp(0,1.43,0);bx(.14,.06,.14,SKT,0,1.46,0);bx(.4,.42,.38,SKT,0,1.68,0,1);
  eyes(1.7,-.195,.09,.045,SK,L.ey);[-1,1].forEach(k=>{bx(.1,.025,.02,L.hs===7?dk(SK):dk(L.hr),k*.09,1.77,-.195);bx(.05,.04,.01,'#f0a8a0',k*.13,1.6,-.192);bx(.04,.1,.07,SKT,k*.205,1.68,0)});
  bx(.07,.1,.05,[new THREE.Color(SK).multiplyScalar(.9).getStyle(),'skin'],0,1.64,-.205);bx(.12,.025,.02,'#c0606a',0,1.56,-.195);
  // hair
  const hs=L.acc===9?-1:L.hs,cap=()=>bx(.44,.1,.42,HR,0,1.92,0),fr=(t)=>bx(.4,t||.06,.05,HR,0,1.86,-.19),shortH=()=>{cap();bx(.44,.3,.08,HR,0,1.78,.2);[-1,1].forEach(k=>bx(.05,.18,.32,HR,k*.215,1.82,.04));fr()};
  if(hs===0)shortH();
  else if(hs===1){cap();bx(.44,.52,.08,HR,0,1.66,.2);[-1,1].forEach(k=>bx(.05,.36,.32,HR,k*.215,1.74,.04));fr()}
  else if(hs===2){shortH();[-1,1].forEach(k=>{bx(.12,.36,.12,HR,k*.27,1.62,.08);bx(.13,.04,.13,XC,k*.27,1.79,.08)})}
  else if(hs===3){cap();bx(.44,.36,.08,HR,0,1.74,.2);[-1,1].forEach(k=>bx(.06,.32,.36,HR,k*.22,1.75,.02));fr(.1)}
  else if(hs===4){shortH();bx(.22,.2,.22,HR,0,2.02,.12)}
  else if(hs===5){shortH();for(let j=0;j<5;j++)bx(.12-j*.01,.12,.1,HR,0,1.62-.13*j,.25);bx(.1,.04,.1,XC,0,1.0,.25)}
  else if(hs===6){bx(.54,.2,.5,HR,0,1.96,.02);[-1,1].forEach(k=>bx(.08,.34,.44,HR,k*.25,1.76,.04));bx(.5,.42,.1,HR,0,1.74,.23);bx(.46,.08,.06,HR,0,1.87,-.2)}
  else if(hs===8){bx(.41,.03,.39,HR,0,1.9,0);bx(.1,.2,.4,HR,0,2.0,.02)}
  // extra things
  const A=L.acc,gold='#f0c030';
  if(A===1){[-1,1].forEach(k=>{const x=k*.09;bx(.13,.015,.015,'#202020',x,1.74,-.21);bx(.13,.015,.015,'#202020',x,1.66,-.21);bx(.015,.09,.015,'#202020',x-.058,1.7,-.21);bx(.015,.09,.015,'#202020',x+.058,1.7,-.21);bx(.015,.02,.2,'#202020',k*.205,1.72,-.1)});bx(.05,.015,.015,'#202020',0,1.72,-.21)}
  if(A===2){bx(.46,.12,.44,[XC,'cloth'],0,1.99,0);bx(.4,.03,.18,dk(XC),0,1.94,-.28);bx(.06,.04,.06,dk(XC),0,2.06,0)}
  if(A===3){bx(.1,.1,.04,XC,.1,2.0,-.02);bx(.1,.1,.04,XC,.24,2.0,-.02);bx(.05,.06,.05,dk(XC),.17,2.0,-.02)}
  if(A===4){bx(.44,.08,.42,gold,0,2.0,0);[-.14,0,.14].forEach(x=>{bx(.06,.09,.02,gold,x,2.08,-.2);bx(.06,.09,.02,gold,x,2.08,.2)});bx(.05,.04,.01,'#e02040',0,2.0,-.215)}
  if(A===5){bx(.48,.04,.08,'#202020',0,2.0,0);[-1,1].forEach(k=>{bx(.04,.2,.04,'#202020',k*.235,1.88,0);bx(.07,.15,.15,XC,k*.24,1.72,0)})}
  if(A===6){bx(.58,.05,.52,'#1a1a1a',0,1.98,0);bx(.42,.16,.38,'#1a1a1a',0,2.08,0);bx(.08,.08,.01,'#f4f4f4',0,2.08,-.195)}
  if(A===7)[-1,1].forEach(k=>{bx(.11,.13,.06,XC,k*.13,2.02,0);bx(.05,.07,.01,'#f0a0b0',k*.13,2.01,-.035)});
  if(A===8){bx(.42,.025,.02,XC,0,1.755,-.205);bx(.42,.025,.02,XC,0,1.65,-.205);[-.17,0,.17].forEach(x=>bx(x?.07:.05,.1,.02,XC,x,1.7,-.205));bx(.04,.16,.04,XC,.08,1.62,.21)}
  if(A===9){bx(.46,.48,.44,'#a8a8b0',0,1.69,0,1);bx(.3,.04,.01,'#101010',0,1.71,-.225);bx(.02,.2,.01,'#101010',0,1.6,-.225);bx(.06,.22,.24,XC,0,2.02,.04)}
  if(A===10){bx(.6,.04,.56,XC,0,1.96,0);bx(.36,.14,.36,XC,0,2.05,0);bx(.26,.14,.26,XC,0,2.19,.02);bx(.16,.14,.16,XC,0,2.33,.05);bx(.08,.1,.08,XC,0,2.45,.08);bx(.06,.06,.01,'#f0d040',0,2.08,-.185)}
  if(A===11){bx(.6,.58,.56,mHelm,0,1.7,0);bx(.5,.06,.4,'#d0d0d0',0,1.43,0)}
  if(A===12){bx(.42,.1,.4,'#f4f4f4',0,1.97,0);bx(.5,.22,.48,['#ffffff','wool'],0,2.13,0)}
  ung();r=.3;hh=1.85}
 else if(i===12){// rabbit: long ears, fluffy white tail, strong back legs
  const F=[['#a07850','#f0f0ea','#8a8a86'][Math.floor(rnd()*3)],'fur'];
  bx(.32,.3,.44,F,0,.26,.04,1);bx(.26,.2,.12,F,0,.3,.28);
  tailG=grp(0,.3,.3);bx(.12,.12,.1,['#f8f8f4','wool'],0,.32,.36);ung();
  headG=grp(0,.36,-.15);bx(.26,.24,.24,F,0,.44,-.26,1);bx(.1,.06,.04,'#f4d8d8',0,.38,-.39);bx(.05,.04,.02,'#e08898',0,.41,-.41);
  eyes(.48,-.385,.07,.035,F[0],'#3a2010');
  [-1,1].forEach(k=>{bx(.07,.26,.04,F,k*.07,.68,-.22).rotation.z=-k*.15;bx(.04,.18,.01,'#f0b0b8',k*.07,.68,-.243).rotation.z=-k*.15});ung();
  [-1,1].forEach(k=>{limb(.08,.12,.08,F,k*.1,.12,-.12,legs);limb(.1,.12,.18,F,k*.14,.12,.12,legs)});r=.3;hh=.8}
 else if(i===13){// angry wasp: floats in the air, striped body, buzzing wings, a sting
  const Y=['#f0c020','stripe','#1a1a1a'],WG=mTrn('#e8f4ff',.45);
  bx(.3,.3,.34,['#2a2216','hairy'],0,1.0,-.02,1);
  tailG=grp(0,1.0,.15);bx(.34,.34,.44,Y,0,.95,.36,1);bx(.06,.06,.14,'#1a1a1a',0,.9,.62);ung();
  headG=grp(0,1.02,-.17);bx(.3,.28,.24,'#f0c020',0,1.04,-.3,1);
  [-1,1].forEach(k=>{bx(.1,.12,.02,'#c01818',k*.08,1.07,-.425);bx(.03,.03,.025,'#ffffff',k*.08-.02,1.1,-.43);bx(.12,.03,.02,'#1a1a1a',k*.08,1.15,-.425).rotation.z=k*.4;bx(.02,.2,.02,'#1a1a1a',k*.07,1.25,-.36).rotation.z=-k*.3;bx(.04,.06,.03,'#1a1a1a',k*.04,.92,-.43)});ung();
  [-1,1].forEach(k=>{const w=bx(.5,.02,.24,WG,k*.15,1.18,0);w.geometry.translate(k*.25,0,0);wings.push(w);for(let j=0;j<3;j++)bx(.03,.3,.03,'#1a1a1a',k*.1,.75,-.1+j*.1)});
  r=.35;hh=1.4}
 else if(i===14){// fox: orange fur, white chest and tail tip, black socks
  const O=['#e0782a','fur'],W=['#f4efe6','fur'];
  bx(.34,.32,.7,O,0,.5,0,1);bx(.3,.12,.5,W,0,.33,-.02);
  tailG=grp(0,.55,.35);bx(.2,.2,.5,O,0,.5,.6,1).rotation.x=.35;bx(.18,.18,.16,W,0,.4,.86).rotation.x=.35;ung();
  headG=grp(0,.6,-.32);bx(.34,.3,.28,O,0,.66,-.44,1);bx(.16,.12,.16,W,0,.58,-.62);bx(.06,.05,.03,'#1a1a1a',0,.62,-.705);bx(.34,.1,.04,W,0,.56,-.585);
  eyes(.72,-.585,.09,.04,'#e0782a','#c08010');
  [-1,1].forEach(k=>{bx(.1,.14,.05,O,k*.11,.86,-.42);bx(.06,.08,.01,'#1a1a1a',k*.11,.9,-.447)});ung();
  four(.1,.34,O,.11,.34,.24,'#2a1a10');r=.35;hh=.9}
 else if(i===15){// shadow wolf: dark fur, glowing yellow eyes, sharp teeth
  const D=['#2a2632','hairy'];
  bx(.42,.42,.85,D,0,.75,0,1);bx(.46,.46,.3,D,0,.8,-.25);
  tailG=grp(0,.85,.42);bx(.12,.12,.45,D,0,.78,.62).rotation.x=.6;ung();
  headG=grp(0,.85,-.42);bx(.38,.34,.32,D,0,.92,-.56,1);bx(.2,.16,.22,D,0,.82,-.8);bx(.08,.06,.03,'#0a0a0a',0,.88,-.915);
  [-1,1].forEach(k=>{bx(.1,.06,.02,mGlo('#ffd030'),k*.1,.98,-.725);bx(.03,.06,.025,'#1a1000',k*.1,.98,-.73);bx(.1,.16,.06,D,k*.12,1.15,-.5);bx(.03,.06,.03,'#f4f4ec',k*.06,.71,-.89)});ung();
  four(.13,.55,D,.14,.55,.3,'#1a1820');r=.4;hh=1.2}
 else if(i===16){// hedgehog: a round back full of spikes, a pointy nose
  const SP=['#5a4030','hairy'],BL=['#c8a880','fur'];
  bx(.4,.26,.5,SP,0,.2,0,1);bx(.34,.1,.44,BL,0,.08,0);
  for(let a=0;a<16;a++){const sx=(rnd()-.5)*.34,sz=(rnd()-.5)*.42;const s=bx(.05,.16,.05,a%3?'#3a2a20':'#e8dcc8',sx,.36,sz);s.rotation.x=sz*1.6;s.rotation.z=-sx*1.8}
  headG=grp(0,.18,-.25);bx(.22,.18,.18,BL,0,.18,-.32,1);bx(.08,.08,.12,BL,0,.15,-.46);bx(.05,.04,.03,'#1a1a1a',0,.16,-.53);
  [-1,1].forEach(k=>{bx(.04,.04,.02,'#0a0a0a',k*.06,.22,-.415);bx(.015,.015,.025,'#ffffff',k*.06-.01,.23,-.42)});ung();
  four(.06,.08,'#7a5a40',.13,.08,.16);r=.28;hh=.45}
 else if(i===17){// pumpkin head: a body of vines and a carved pumpkin with a glowing face
  const V=['#3a5a24','torn'],PU=['#e07818','stripe','#c86410'],G=mGlo('#ffcc30');
  [-1,1].forEach(k=>{const l=limb(.16,.75,.16,['#4a3a24','cloth'],k*.1,.75,0,legs);kid(l,.18,.06,.22,'#2a2014',0,-.72,-.02)});
  bx(.42,.66,.24,V,0,1.08,0,1);bx(.44,.06,.26,'#5a3a1a',0,.8,0);
  [-1,1].forEach(k=>{const a=limb(.14,.66,.14,V,k*.29,1.38,0,arms);a.base=1.2;[-1,1].forEach(s=>kid(a,.03,.12,.03,'#2a4a18',s*.04,-.7,-.03))});
  headG=grp(0,1.42,0);bx(.56,.48,.52,PU,0,1.66,0,1);bx(.08,.12,.08,'#4a6a24',0,1.96,0);bx(.14,.04,.1,'#4a8a2a',.08,1.93,-.02);
  [-1,1].forEach(k=>{bx(.12,.1,.02,G,k*.13,1.74,-.262);bx(.06,.05,.022,'#c05a10',k*.07,1.56,-.264)});bx(.08,.07,.02,G,0,1.66,-.262);bx(.34,.07,.02,G,0,1.55,-.262);ung();
  r=.35;hh=1.95}
 else if(i===18){// parrot: bright feathers, a big curved beak, a long tail
  const R=['#e02828','feather'],B=['#2a6ad8','feather'],Yl=['#f0c020','feather'];
  bx(.28,.42,.28,R,0,.5,0,1);
  [-1,1].forEach(k=>{bx(.04,.32,.22,B,k*.16,.5,.04);bx(.04,.1,.2,Yl,k*.16,.68,.02)});
  tailG=grp(0,.34,.12);bx(.12,.4,.06,B,0,.2,.2).rotation.x=-.35;bx(.08,.3,.04,R,0,.15,.24).rotation.x=-.4;ung();
  headG=grp(0,.7,-.02);bx(.26,.24,.26,R,0,.84,-.04,1);bx(.12,.1,.1,'#f4f0e0',0,.86,-.2);bx(.08,.08,.1,'#2a2a2a',0,.78,-.22);bx(.06,.06,.06,'#2a2a2a',0,.74,-.26);
  [-1,1].forEach(k=>{bx(.06,.06,.02,'#f4f4f0',k*.1,.88,-.172);bx(.03,.03,.025,'#0a0a0a',k*.1,.88,-.176)});bx(.1,.1,.1,R,0,1.0,.04);ung();
  [-1,1].forEach(k=>{const l=limb(.05,.26,.05,'#5a5a5a',k*.07,.29,0,legs);kid(l,.08,.03,.12,'#5a5a5a',0,-.25,-.02)});r=.25;hh=1.05}
 else if(i===19){// snake: a long spotted body that wiggles, a forked tongue
  const SN=['#3a9a2a','spots','#1e5a14'];
  bx(.22,.18,.5,SN,0,.09,0,1);
  tailG=grp(0,.09,.25);bx(.2,.16,.45,SN,0,.08,.47,1);bx(.16,.12,.35,SN,0,.07,.85);bx(.1,.08,.25,SN,0,.05,1.13);ung();
  headG=grp(0,.12,-.25);bx(.3,.18,.32,SN,0,.16,-.38,1);bx(.26,.04,.3,['#d8e070','skin'],0,.07,-.38);
  [-1,1].forEach(k=>{bx(.06,.06,.02,'#f0d020',k*.1,.22,-.545);bx(.02,.06,.025,'#0a0a0a',k*.1,.22,-.55);bx(.02,.01,.06,'#d02040',k*.02,.12,-.7)});
  bx(.03,.01,.16,'#d02040',0,.12,-.6);ung();r=.3;hh=.4}
 else if(i===20){// camel: long legs, two humps, a long neck, a little blanket
  const C=['#c8a064','fur'];
  bx(.6,.55,1.2,C,0,1.45,0,1);bx(.4,.3,.36,C,0,1.85,.25);bx(.4,.3,.36,C,0,1.85,-.2);
  bx(.62,.06,.5,['#b03a2a','stripe','#f0c030'],0,1.74,.02);
  tailG=grp(0,1.6,.6);bx(.06,.4,.06,C,0,1.38,.62);ung();
  headG=grp(0,1.6,-.55);bx(.24,.7,.24,C,0,1.85,-.72,1);bx(.3,.28,.48,C,0,2.25,-.92,1);bx(.26,.12,.12,['#b08a58','fur'],0,2.17,-1.18);
  [-1,1].forEach(k=>{bx(.08,.08,.02,'#f4f0e8',k*.1,2.3,-1.165);bx(.04,.05,.025,'#2a1a10',k*.1,2.3,-1.17);bx(.06,.1,.06,C,k*.12,2.44,-.84);bx(.04,.03,.02,'#3a2a1a',k*.06,2.2,-1.245)});ung();
  four(.15,1.18,C,.2,1.18,.42,'#6a5030');r=.6;hh=2.5}
 else if(i===21){// scorpion: big claws and a curled tail with a sting
  const SC=['#8a5a2a','bone'];
  bx(.5,.2,.7,SC,0,.3,0,1);
  headG=grp(0,.3,-.35);bx(.4,.16,.2,SC,0,.3,-.42,1);
  [-1,1].forEach(k=>{bx(.05,.05,.02,'#0a0a0a',k*.08,.4,-.525);bx(.12,.08,.32,SC,k*.25,.3,-.6);bx(.16,.1,.14,SC,k*.3,.3,-.82);bx(.06,.08,.16,'#5a3a1a',k*.36,.3,-.94)});ung();
  tailG=grp(0,.35,.35);bx(.14,.14,.3,SC,0,.42,.45);bx(.12,.3,.12,SC,0,.65,.58);bx(.12,.12,.3,SC,0,.86,.48);bx(.08,.14,.08,'#2a1a10',0,.78,.3);ung();
  for(const k of[-1,1])for(let j=0;j<4;j++){const l=bx(.35,.05,.05,SC,k*.25,.3,-.2+j*.15);l.geometry.translate(k*.17,0,0);l.rotation.z=k*-.5;legs.push(l)}
  r=.45;hh=.6}
 else if(i===22){// penguin: black back, white belly, orange feet, little flippers
  const BK=['#1e2230','feather'],WH=['#f4f4f0','feather'];
  bx(.4,.6,.36,BK,0,.42,0,1);bx(.32,.52,.04,WH,0,.4,-.18);
  [-1,1].forEach(k=>limb(.05,.36,.16,BK,k*.225,.62,0,arms));
  headG=grp(0,.72,0);bx(.32,.28,.3,BK,0,.86,0,1);bx(.24,.16,.02,WH,0,.83,-.15);
  [-1,1].forEach(k=>{bx(.06,.06,.02,'#f4f4f0',k*.07,.9,-.155);bx(.03,.04,.025,'#0a0a0a',k*.07,.9,-.16)});bx(.1,.06,.12,'#f0a020',0,.8,-.2);ung();
  [-1,1].forEach(k=>{const l=limb(.08,.12,.08,BK,k*.1,.12,0,legs);kid(l,.12,.03,.16,'#f0a020',0,-.11,-.04)});r=.25;hh=1.05}
 else if(i===23){// yeti: huge, shaggy white fur, icy blue face and hands, small horns
  const Wf=['#eef2f6','wool'],FC=['#7aa0c8','skin'];
  [-1,1].forEach(k=>limb(.3,.7,.3,Wf,k*.18,.7,0,legs));
  bx(.8,.9,.5,Wf,0,1.15,0,1);bx(.5,.6,.04,FC,0,1.15,-.26);
  [-1,1].forEach(k=>{const a=limb(.24,1.0,.24,Wf,k*.52,1.5,0,arms);kid(a,.26,.2,.26,FC,0,-1.05,0);[-1,0,1].forEach(s=>kid(a,.05,.08,.05,'#d0e8ff',s*.08,-1.17,-.08))});
  headG=grp(0,1.6,0);bx(.5,.46,.46,Wf,0,1.82,0,1);bx(.36,.3,.04,FC,0,1.76,-.24);
  [-1,1].forEach(k=>{bx(.08,.06,.02,'#f4f4ff',k*.09,1.82,-.262);bx(.04,.04,.025,'#c01818',k*.09,1.82,-.266);bx(.06,.18,.06,'#e0d8c0',k*.2,2.1,-.05).rotation.z=-k*.4;bx(.04,.06,.025,'#ffffff',k*.06,1.665,-.266)});
  bx(.18,.06,.02,'#2a3a5a',0,1.68,-.262);ung();r=.5;hh=2.15}
 else if(i===24){// gummy bear: see-through and shiny, in a random candy colour
  const c=['#ff3040','#40d040','#ffd020','#ff8a20','#c040f0'][Math.floor(rnd()*5)],G=mTrn(c,.75);
  bx(.4,.44,.32,G,0,.48,0,1);bx(.26,.3,.02,mTrn('#ffffff',.3),0,.5,-.165);
  [-1,1].forEach(k=>{limb(.14,.26,.14,G,k*.12,.26,0,legs);limb(.12,.28,.12,G,k*.26,.66,0,arms)});
  headG=grp(0,.7,0);bx(.36,.32,.3,G,0,.86,0,1);bx(.16,.1,.08,G,0,.8,-.17);bx(.06,.04,.02,'#3a1010',0,.83,-.215);
  [-1,1].forEach(k=>{bx(.11,.1,.08,G,k*.15,1.04,0);bx(.05,.05,.02,'#2a0a0a',k*.08,.92,-.155);bx(.02,.02,.022,'#ffffff',k*.08-.01,.93,-.158)});ung();r=.3;hh=1.1}
 else if(i===25){// angry gingerbread man: icing lines, candy buttons, frowning
  const GB=['#b06a30','skin'],IC='#f8f4ec';
  [-1,1].forEach(k=>{const l=limb(.2,.6,.18,GB,k*.13,.6,0,legs);kid(l,.2,.03,.02,IC,0,-.5,-.1)});
  bx(.5,.6,.2,GB,0,.88,0,1);[['#e02828',1.02],['#30b040',.88],['#f0c020',.74]].forEach(([c,y])=>bx(.08,.08,.04,c,0,y,-.11));
  [-1,1].forEach(k=>{const a=limb(.18,.5,.18,GB,k*.34,1.14,0,arms);a.base=-1.3;kid(a,.19,.03,.02,IC,0,-.4,-.1)});
  headG=grp(0,1.18,0);bx(.48,.44,.2,GB,0,1.4,0,1);
  [-1,1].forEach(k=>{bx(.07,.07,.02,IC,k*.11,1.44,-.105);bx(.035,.035,.025,'#1a0a00',k*.11,1.44,-.11);bx(.12,.03,.02,'#3a1a08',k*.11,1.51,-.105).rotation.z=k*.35;bx(.03,.05,.02,IC,k*.1,1.28,-.105)});
  bx(.18,.03,.02,IC,0,1.3,-.105);ung();r=.32;hh=1.65}
 else if(i===26){// chocolate bear: big and kind, with a light muzzle and round ears
  const CB=['#5a3220','fur'],CL=['#a07050','fur'];
  bx(.7,.6,1.0,CB,0,.85,0,1);bx(.6,.1,.8,CL,0,.53,0);
  tailG=grp(0,.95,.5);bx(.14,.14,.1,CB,0,.95,.53);ung();
  headG=grp(0,1.0,-.5);bx(.5,.44,.38,CB,0,1.08,-.66,1);bx(.24,.18,.14,CL,0,.98,-.89);bx(.1,.07,.03,'#1a0a04',0,1.04,-.965);bx(.08,.02,.02,'#1a0a04',0,.93,-.965);
  eyes(1.16,-.855,.12,.045,'#5a3220','#1a0a04');[-1,1].forEach(k=>{bx(.14,.14,.08,CB,k*.2,1.34,-.62);bx(.08,.08,.02,CL,k*.2,1.33,-.665)});ung();
  four(.2,.55,CB,.22,.55,.32,'#3a2014');r=.6;hh=1.4}
 else if(i===27){// evil cookie: a big round cookie with chocolate chips, angry eyes, little legs
  const CK=['#c88a48','spots','#4a2a14'];
  [-1,1].forEach(k=>{const l=limb(.08,.3,.08,'#5a3a20',k*.15,.3,0,legs);kid(l,.12,.05,.16,'#2a1a10',0,-.28,-.03)});
  bx(.8,.6,.16,CK,0,.75,0,1);bx(.6,.8,.16,CK,0,.75,0,1);bx(.7,.7,.16,CK,0,.75,0,1);
  [-1,1].forEach(k=>{const a=limb(.07,.36,.07,'#5a3a20',k*.42,.85,0,arms);a.base=-.9;
   bx(.12,.1,.02,'#f4f0e0',k*.14,.86,-.085);bx(.06,.06,.025,'#c01818',k*.14,.85,-.09);bx(.16,.04,.02,'#2a1408',k*.14,.95,-.085).rotation.z=k*.35});
  bx(.3,.08,.02,'#2a1408',0,.62,-.085);[-1,0,1].forEach(s=>bx(.04,.04,.025,'#f4f4ec',s*.08,.64,-.09));
  r=.42;hh=1.15}
 else if(i===28){// mold monster: a fuzzy blue-green blob that hops, with a wide toothy mouth
  const ML=['#5a9a8a','spots','#a8d8c8'];
  bx(.8,.6,.8,ML,0,.3,0,1);bx(.66,.16,.66,ML,0,.66,0);
  for(let a=0;a<6;a++)bx(.08,.1,.08,'#d8f0e8',(rnd()-.5)*.6,.78,(rnd()-.5)*.5);
  [-1,1].forEach(k=>{bx(.14,.14,.02,'#f4f4e8',k*.18,.45,-.405);bx(.07,.07,.025,'#203a10',k*.18,.44,-.41);bx(.05,.06,.025,'#f4f4e8',k*.12,.27,-.41)});bx(.4,.08,.02,'#1a2a20',0,.24,-.405);
  r=.45;hh=.85}
 else if(i===29){// crystal deer: a pale body and shining crystal antlers
  const DR=['#d8e4f0','fur'],CR=mTrn('#80e8ff',.8);
  bx(.42,.44,.9,DR,0,1.05,0,1);bx(.36,.1,.6,['#ffffff','fur'],0,.8,0);
  tailG=grp(0,1.15,.45);bx(.1,.14,.08,'#ffffff',0,1.12,.48);ung();
  headG=grp(0,1.2,-.42);bx(.16,.42,.18,DR,0,1.4,-.52);bx(.26,.24,.34,DR,0,1.68,-.62,1);bx(.06,.05,.03,'#3a4a6a',0,1.64,-.805);
  [-1,1].forEach(k=>{bx(.05,.05,.02,'#1a2a4a',k*.09,1.73,-.795);bx(.02,.02,.025,'#ffffff',k*.09-.01,1.74,-.8);bx(.04,.28,.04,CR,k*.1,1.92,-.58).rotation.z=-k*.35;bx(.04,.18,.04,CR,k*.2,2.02,-.6).rotation.z=k*.5;bx(.04,.14,.04,CR,k*.17,2.08,-.66).rotation.x=.6;bx(.1,.08,.04,DR,k*.15,1.78,-.55)});ung();
  four(.1,.84,DR,.14,.84,.34,'#8aa8c8');r=.4;hh=2.1}
 else if(i===30){// shard monster: a stone body covered with sharp glowing crystals
  const ST=['#5a5a6a','bone'],CR=mTrn('#c060ff',.85),CY=mGlo('#80f0ff');
  [-1,1].forEach(k=>limb(.24,.7,.24,ST,k*.16,.7,0,legs));
  bx(.66,.7,.4,ST,0,1.08,0,1);
  [[.2,1.5,0,.3],[-.22,1.48,.05,-.4],[0,1.52,.12,0],[.32,1.3,.1,.8],[-.32,1.25,0,-.9]].forEach(([x,y,z,rz])=>{bx(.12,.36,.12,CR,x,y,z).rotation.z=rz});
  bx(.16,.16,.02,CY,0,1.12,-.205);
  [-1,1].forEach(k=>{const a=limb(.2,.75,.2,ST,k*.44,1.4,0,arms);kid(a,.16,.3,.16,CR,0,-.85,0)});
  headG=grp(0,1.43,0);bx(.4,.34,.34,ST,0,1.6,0,1);[-1,1].forEach(k=>bx(.1,.06,.02,CY,k*.09,1.62,-.175));bx(.1,.26,.1,CR,0,1.86,0);bx(.08,.18,.08,CR,.12,1.82,.02).rotation.z=-.4;ung();r=.42;hh=2}
 else if(i===31){// neon cat: dark fur with glowing stripes and glowing eyes
  const K=['#1e1a2e','fur'],GC=mGlo(['#40f0ff','#ff40c0','#a0ff40'][Math.floor(rnd()*3)]);
  bx(.3,.28,.6,K,0,.42,0,1);for(let s=-1;s<=1;s++)bx(.31,.05,.08,GC,0,.5,s*.16);
  tailG=grp(0,.5,.3);bx(.06,.06,.5,K,0,.62,.5).rotation.x=-.7;bx(.07,.07,.08,GC,0,.82,.68);ung();
  headG=grp(0,.55,-.3);bx(.3,.26,.26,K,0,.62,-.4,1);bx(.12,.08,.06,K,0,.55,-.55);bx(.04,.03,.02,'#ff80c0',0,.58,-.585);
  [-1,1].forEach(k=>{bx(.07,.06,.02,GC,k*.08,.66,-.535);bx(.02,.05,.025,'#0a0a0a',k*.08,.66,-.54);bx(.08,.12,.05,K,k*.1,.8,-.4).rotation.z=k*-.15;bx(.04,.07,.01,GC,k*.1,.8,-.427);bx(.14,.006,.006,'#c0c0d0',k*.12,.55,-.585)});ung();
  four(.08,.28,K,.09,.28,.2);r=.28;hh=.85}
 else if(i===32){// glitch: a jumpy cube full of broken glowing pixels
  bx(.7,.7,.7,['#2a1048','cloth'],0,.35,0,1);const P=[mGlo('#ff30d0'),mGlo('#30f0ff'),mGlo('#f0ff30')];
  for(let a=0;a<12;a++){const s=.1+rnd()*.12,f=Math.floor(rnd()*3),u=(rnd()-.5)*.6,v=.1+rnd()*.5;bx(s,s,.04,P[a%3],f===0?u:f===1?.36:-.36,v,f===0?-.36:u)}
  bx(.18,.18,.02,mGlo('#ffffff'),-.15,.48,-.37);bx(.08,.08,.025,'#000000',-.15,.48,-.375);bx(.18,.07,.02,mGlo('#ff3030'),.15,.5,-.37);bx(.4,.06,.02,mGlo('#30f0ff'),0,.22,-.37);
  r=.42;hh=.75}
 else if(i===33){// unicorn: white with a rainbow mane and tail and a golden horn
  const UW=['#f8f6f4','fur'],RB=['#ff4040','#ff9a30','#f8e030','#40d050','#40a0ff','#8a50e0'];
  bx(.5,.5,1.0,UW,0,1.05,0,1);
  tailG=grp(0,1.2,.5);RB.forEach((c,j)=>bx(.12,.12,.12,c,0,1.15-j*.1,.56+j*.02));ung();
  headG=grp(0,1.25,-.45);bx(.24,.5,.26,UW,0,1.5,-.55,1);bx(.28,.28,.44,UW,0,1.82,-.72,1);bx(.22,.16,.12,['#f0d8e0','skin'],0,1.72,-.99);
  RB.forEach((c,j)=>bx(.1,.12,.12,c,0,1.98-j*.1,-.37));
  bx(.06,.3,.06,mGlo('#f8d040'),0,2.08,-.82).rotation.x=-.35;
  [-1,1].forEach(k=>{bx(.06,.07,.02,'#f4f4ff',k*.1,1.86,-.945);bx(.04,.05,.025,'#6040c0',k*.1,1.86,-.95);bx(.06,.12,.06,UW,k*.1,2.0,-.6)});ung();
  four(.14,.8,UW,.17,.8,.38,'#d8b040');r=.5;hh=2.1}
 else if(i===34){// shadow: a floating dark ghost that wants to steal all the colours
  const SH=mTrn('#1a1028',.82);
  bx(.6,.7,.5,SH,0,1.25,0,1);bx(.5,.3,.42,SH,0,1.7,0);
  for(let a=-2;a<=2;a++)bx(.1,.2+((a+5)%2)*.15,.4,SH,a*.12,.82,0);
  [-1,1].forEach(k=>{bx(.1,.12,.02,mGlo('#e0f0ff'),k*.12,1.5,-.255);const a=limb(.12,.5,.12,SH,k*.36,1.45,0,arms);a.base=-1.2});
  bx(.16,.06,.02,mGlo('#b060ff'),0,1.32,-.255);r=.35;hh=1.9}
 else if(i===35){// fluffy: a little cloud with a smile, pink cheeks and tiny feet
  const CL=['#ffffff','wool'];
  bx(.6,.44,.5,CL,0,.4,0,1);bx(.4,.2,.4,CL,0,.68,0);[-1,1].forEach(k=>bx(.2,.3,.36,CL,k*.36,.36,0));
  [-1,1].forEach(k=>{bx(.07,.08,.02,'#2a3a5a',k*.12,.46,-.255);bx(.025,.025,.025,'#ffffff',k*.12-.015,.48,-.26);bx(.08,.04,.01,'#ffb0c8',k*.2,.38,-.255)});bx(.1,.03,.02,'#2a3a5a',0,.36,-.255);
  [-1,1].forEach(k=>limb(.08,.18,.08,'#c8d8f0',k*.12,.18,0,legs));r=.4;hh=.85}
 else if(i===36){// thundercloud: an angry dark cloud that floats, with lightning below
  const DC=['#5a6070','wool'],L=mGlo('#fff060');
  bx(.9,.4,.6,DC,0,1.5,0,1);bx(.5,.3,.5,DC,-.15,1.78,0);bx(.4,.26,.44,DC,.22,1.74,.02);[-1,1].forEach(k=>bx(.3,.3,.5,DC,k*.52,1.46,0));
  [-1,1].forEach(k=>{bx(.12,.08,.02,L,k*.17,1.56,-.305);bx(.16,.04,.02,'#202530',k*.17,1.65,-.305).rotation.z=k*.4});bx(.24,.04,.02,'#202530',0,1.42,-.305);
  bx(.06,.3,.06,L,.1,1.1,0).rotation.z=.4;bx(.06,.3,.06,L,0,.86,0).rotation.z=-.4;bx(.06,.22,.06,L,.08,.62,0).rotation.z=.4;
  r=.5;hh=2}
 else if(i===37){// crab: red shell, big claws, eyes on stalks, walks with many legs
  const CR=['#d83a20','spots','#f06a40'];
  bx(.5,.18,.38,CR,0,.24,0,1);
  [-1,1].forEach(k=>{bx(.03,.12,.03,CR,k*.08,.38,-.14);bx(.06,.06,.06,'#f4f4f0',k*.08,.46,-.14);bx(.03,.03,.02,'#0a0a0a',k*.08,.46,-.175);
   const a=limb(.08,.08,.2,CR,k*.28,.26,-.15,arms);kid(a,.14,.1,.14,CR,0,-.02,-.12);
   for(let j=0;j<3;j++){const l=bx(.25,.04,.04,CR,k*.25,.2,-.05+j*.1);l.geometry.translate(k*.1,0,0);l.rotation.z=k*-.6;legs.push(l)}});
  r=.35;hh=.55}
 else if(i===38){// robot dog: metal body, glowing eyes, an antenna, a wagging cable tail
  const ME=['#9aa0aa','cloth'],DK='#4a4e56';
  bx(.4,.34,.7,ME,0,.55,0,1);bx(.42,.06,.5,mGlo('#40c0ff'),0,.6,0);
  tailG=grp(0,.62,.35);bx(.05,.05,.3,DK,0,.7,.48).rotation.x=-.6;bx(.08,.08,.08,mGlo('#40ff80'),0,.8,.6);ung();
  headG=grp(0,.7,-.35);bx(.34,.3,.32,ME,0,.78,-.48,1);bx(.2,.12,.16,DK,0,.68,-.68);
  [-1,1].forEach(k=>{bx(.09,.07,.02,mGlo('#40c0ff'),k*.08,.82,-.645);bx(.06,.14,.1,DK,k*.15,1.0,-.45)});bx(.02,.2,.02,DK,.08,1.02,-.4);bx(.05,.05,.05,mGlo('#ff3030'),.08,1.13,-.4);ung();
  four(.1,.38,DK,.13,.38,.24,'#2a2c30');r=.35;hh=1}
 else if(i===39){// virus: a floating spiky ball, angry and glowing
  const VI=['#3a8a2a','spots','#7ae04a'],SP=mGlo('#e02828');
  bx(.6,.6,.6,VI,0,1.0,0,1);
  for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.7,.7,0],[-.7,.7,0],[.7,-.7,0],[-.7,-.7,0],[0,.7,.7],[0,-.7,.7]])bx(.1,.1,.1,SP,a*.38,1.0+b*.38,c*.38);
  [-1,1].forEach(k=>{bx(.12,.1,.02,mGlo('#f0ff30'),k*.13,1.08,-.305);bx(.05,.05,.025,'#000000',k*.13,1.07,-.31);bx(.14,.03,.02,'#102010',k*.13,1.16,-.305).rotation.z=k*.35});
  bx(.26,.05,.02,'#102010',0,.88,-.305);r=.35;hh=1.35}
 else if(i>=40){// newer biome mobs: put together from body parts (see NM)
  const D=NM[i-40],X=new Set((D.x||'').split(',')),C=D.c,A=D.a||'#ffffff',ev=D.ev,dk=c=>'#'+new THREE.Color(col0(c)).multiplyScalar(.7).getHexString(),AG=mGlo(col0(A)),EY=D.g?mGlo(D.g):null;let top=1;
  // face on the front plane f: eyes (glowing, or with pupils and blinking lids), angry brows and teeth for monsters, a smile for the kind ones
  const face=(y,f,dx,s,my,mf)=>{if(EY)[-1,1].forEach(k=>bx(s*1.8,s*1.4,.02,EY,k*dx,y,f));else eyes(y,f,dx,s,col0(C),D.e||'#2a1a10');
   if(my===undefined)my=y-s*2.3;if(mf===undefined)mf=f;
   if(ev){[-1,1].forEach(k=>bx(s*2.4,s*.5,.02,'#1a1010',k*dx,y+s*1.3,f-.016).rotation.z=k*.35);bx(dx*1.7,s*.7,.02,'#2a0a0a',0,my,mf);
    if(X.has('fangs'))[-1,1].forEach(k=>bx(s*.5,s*.8,.025,'#f4f4f0',k*dx*.45,my-s*.1,mf-.004))}
   else{bx(dx*.9,s*.35,.02,'#7a2a3a',0,my,mf);[-1,1].forEach(k=>bx(s*.35,s*.35,.02,'#7a2a3a',k*dx*.5,my+s*.2,mf))}};
  // things on the head: y = top of the head, z = its middle, s = its size, ey = height of the eyes
  const hat=(y,z,s,ey)=>{const h=s/2,f=z-h;
   if(X.has('ears'))[-1,1].forEach(k=>{bx(s*.26,s*.34,s*.12,C,k*h*.6,y+s*.15,z);bx(s*.14,s*.2,.02,A,k*h*.6,y+s*.12,z-s*.07)});
   if(X.has('rears'))[-1,1].forEach(k=>{bx(s*.32,s*.32,s*.1,C,k*h*.78,y+s*.08,z);bx(s*.18,s*.18,.02,A,k*h*.78,y+s*.08,z-s*.055)});
   if(X.has('lears'))[-1,1].forEach(k=>{bx(s*.2,s*.85,s*.1,C,k*h*.45,y+s*.4,z+s*.1).rotation.z=-k*.15;bx(s*.1,s*.6,.02,X.has('glowline')?AG:'#ffb0c8',k*h*.45,y+s*.4,z+s*.04).rotation.z=-k*.15});
   if(X.has('antlers'))[-1,1].forEach(k=>{const W='#d8c8a0';bx(.05,.34,.05,W,k*h*.6,y+.17,z);bx(.22,.04,.04,W,k*(h*.6+.09),y+.28,z);bx(.04,.14,.04,W,k*(h*.6+.18),y+.34,z);bx(.04,.12,.04,W,k*h*.6,y+.38,z-.06)});
   if(X.has('antenna'))[-1,1].forEach(k=>{bx(.025,.22,.025,'#2a2a2a',k*h*.5,y+.1,z).rotation.z=-k*.25;bx(.06,.06,.06,AG,k*(h*.5+.05),y+.22,z)});
   if(X.has('horns'))[-1,1].forEach(k=>{bx(.06,.18,.06,'#8a7a62',k*h*.45,y+.08,z+.02).rotation.x=.5;bx(.05,.12,.05,'#6a5a44',k*h*.48,y+.15,z+.12).rotation.x=1.1});// goat horns bend back
   if(X.has('beard'))bx(s*.22,s*.34,s*.14,A,0,ey-s*.62,f-s*.02);
   if(VVAR==='bella'){bx(s*1.04,.07,s*1.04,'#c0392b',0,y-s-.03,z);bx(.11,.11,.09,'#f0c020',0,y-s-.1,f-.04);bx(.04,.04,.03,'#7a5a10',0,y-s-.15,f-.07)}// Bella: a red collar with a golden bell
   if(X.has('leaf')){bx(.04,.12,.04,'#5a3a1a',0,y+.06,z);bx(.22,.03,.12,A,.09,y+.12,z)}
   if(X.has('cherry')){bx(.14,.14,.14,'#e02040',0,y+.07,z);bx(.02,.12,.02,'#3a6a1a',.02,y+.19,z)}
   if(X.has('redtop'))bx(s*.4,.03,s*.4,'#e02020',0,y+.01,z);
   if(X.has('scoop')){bx(s*.8,s*.3,s*.8,['#ff9ac8','skin'],0,y+s*.15,z);bx(s*.5,s*.2,s*.5,['#ff9ac8','skin'],0,y+s*.38,z);bx(.08,.08,.08,'#e02040',0,y+s*.52,z)}
   if(X.has('halo')){const G=mGlo('#f8d040');bx(s,.03,.05,G,0,y+.14,z-h*.8);bx(s,.03,.05,G,0,y+.14,z+h*.8);bx(.05,.03,s,G,-h,y+.14,z);bx(.05,.03,s,G,h,y+.14,z)}
   if(X.has('mask'))bx(s*1.03,s*.2,s*1.03,A,0,ey,z);
   if(X.has('visor'))bx(s*.86,s*.2,.02,mGlo(col0(A)),0,ey,f-.02);
   if(X.has('panda'))[-1,1].forEach(k=>bx(s*.3,s*.26,.02,'#1a1a1a',k*s*.24,ey,f-.004));
   if(X.has('whisk'))[-1,1].forEach(k=>[-1,1].forEach(q=>bx(.24,.01,.01,'#f4f4f4',k*s*.4,ey-s*.3+q*.02,f-.02).rotation.y=-k*q*.15))};
  // tails go in a group that wags
  const tail=(y,z)=>{if(![...X].some(t=>t.startsWith('tail')))return;tailG=grp(0,y,z);
   if(X.has('tailB')){bx(.2,.2,.4,C,0,y+.12,z+.2).rotation.x=-.7;bx(.12,.12,.12,A,0,y+.28,z+.36)}
   else if(X.has('tailL')){bx(.08,.08,.42,C,0,y-.04,z+.2);bx(.06,.06,.26,C,0,y-.08,z+.52)}
   else if(X.has('tailR'))for(let k=0;k<4;k++)bx(.13,.13,.1,k%2?A:C,0,y,z+.05+k*.1);
   else if(X.has('tailH'))bx(.12,.42,.12,A,0,y-.18,z+.08).rotation.x=.3;
   else if(X.has('tailP'))bx(.16,.16,.12,A,0,y,z+.06);
   else if(X.has('tailT'))bx(.03,.03,.42,'#e8a8b0',0,y-.04,z+.21);
   else bx(.08,.08,.18,C,0,y+.03,z+.08).rotation.x=-.5;ung()};
  const arm2=(w,len,x,y,c,hand)=>[-1,1].forEach(k=>{const a=limb(w,len,w,c,k*x,y,0,arms);if(X.has('reach'))a.base=-1.35;if(hand)kid(a,w*1.05,w*.8,w*1.05,hand,0,-len,0)});
  if(D.k==='quad'){const L=D.lg??.35,w=D.w||.5,h=D.h||.42,l=D.l||.8,s=D.hs||.4,by=L+h/2,lw=Math.min(.18,w*.32);
   bx(w,h,l,C,0,by,0,1);bx(w*.8,.04,l*.7,X.has('panda')?C:A,0,L+.01,0);
   if(X.has('panda'))bx(w*1.02,h*.5,l*.3,A,0,by,-l*.2);
   if(X.has('mane')){bx(w*.3,.12,l*.6,A,0,by+h/2+.05,-l*.1);bx(w*.3,.3,.1,A,0,by+h/2+.1,-l/2+.02)}
   if(X.has('shell')){bx(w*1.12,h*.7,l*.9,A,0,by+h*.45,0,1);bx(w*.8,.1,l*.62,A,0,by+h*.85,0);bx(w*1.14,.03,l*.92,dk(A),0,by+h*.12,0);
    if(X.has('lavashell'))[[0,0],[.25,.2],[-.22,-.18]].forEach(([a,b])=>bx(w*.3,.02,.04,mGlo('#ff7020'),a*w,by+h*.9+.005,b*l));
    if(X.has('cspikes'))[[0,0],[.2,.15],[-.2,-.12],[.1,-.25]].forEach(([a,b],k)=>bx(.08,.2+k%2*.08,.08,mTrn('#8fe8ff',.85),a*w,by+h+.1,b*l))}
   else if(X.has('cspikes'))for(let k=0;k<4;k++)[-1,1].forEach(q=>bx(.09,.22+k%2*.1,.09,AG,q*w*.22,by+h/2+.12,-l*.3+k*l*.2).rotation.z=q*.3);
   if(X.has('fin'))bx(.06,.34,.3,C,0,by+h/2+.15,0).rotation.x=-.35;
   if(X.has('glowline'))bx(w*1.02,.04,l*1.02,AG,0,by,0);
   tail(by+h*.25,l/2);
   headG=grp(0,by+h*.2,-l/2);const hz=-l/2-s*.3,hy=by+h*.25+s*.2,ey=hy+s*.12;bx(s,s,s,C,0,hy,hz,1);
   const sn=X.has('snout');
   if(sn){bx(s*.5,s*.32,.1,['#ff9ab0','skin'],0,hy-s*.12,hz-s/2-.05);[-1,1].forEach(k=>bx(.05,.06,.02,'#7a2a3a',k*s*.1,hy-s*.12,hz-s/2-.105))}
   else bx(s*.5,s*.34,.1,X.has('panda')||X.has('tailR')?'#f4f4f0':C,0,hy-s*.18,hz-s/2-.04);
   if(!sn)bx(s*.12,s*.08,.02,'#1a1a1a',0,hy-s*.06,hz-s/2-.092);// nose
   hat(hy+s/2,hz,s,ey);face(ey,hz-s/2-.022,s*.24,s*.1,sn?hy-s*.36:hy-s*.24,sn?hz-s/2-.012:hz-s/2-.092);ung();
   four(lw,L,X.has('panda')?A:C,w/2-lw/2,L,l/2-lw*.7,dk(C));top=hy+s/2;r=Math.max(.3,Math.min(.75,l*.55))}
  else if(D.k==='biped'){const L=.55,bw=.42,bh=.55,s=.42,hy=L+bh+s/2;
   [-1,1].forEach(k=>{const l=limb(.17,L,.17,C,k*.1,L,0,legs);kid(l,.19,.07,.24,dk(C),0,-L+.035,-.02)});
   bx(bw,bh,.26,C,0,L+bh/2,0,1);bx(bw*.6,bh*.6,.02,A,0,L+bh*.45,-.135);
   arm2(.15,.55,bw/2+.08,L+bh-.02,C,A);tail(L+.1,.13);
   headG=grp(0,L+bh,0);bx(s,s,s,C,0,hy,0,1);hat(hy+s/2,0,s,hy+s*.1);face(hy+s*.1,-s/2-.022,s*.24,s*.1);ung();top=hy+s/2+.1;r=.35}
  else if(D.k==='blob'){const s=.7;bx(s,s,s,C,0,s/2,0,1);bx(s*.6,s*.6,s*.6,C,0,s*.45,0);
   if(X.has('drip')){bx(s*1.03,s*.2,s*1.03,A,0,s*.92,0);[[-.25,.18],[.1,.26],[.28,.14]].forEach(([a,b])=>bx(.1,b,.04,A,a*s,s*.82-b/2,-s/2-.02))}
   if(X.has('magma'))[[.3,.6,-1],[-.2,.3,-1],[.25,.2,1],[-.3,.7,1]].forEach(([a,b,q])=>bx(.14,.04,.02,AG,a*s,b*s,q*(s/2+.01)));
   if(X.has('stem')){bx(.06,.2,.06,'#5a3a1a',0,s+.1,0);bx(.2,.04,.12,'#4a9a32',.1,s+.16,0)}
   if(X.has('worm')){bx(.06,.18,.06,'#e8a0a0',s*.3,s*.6,-s/2-.06);bx(.06,.06,.06,'#e8a0a0',s*.3,s*.72,-s/2-.1)}
   if(D.t==='glowcap'){bx(s*1.2,.18,s*1.2,AG,0,s+.09,0);bx(s*.8,.12,s*.8,AG,0,s+.24,0)}
   hat(s,0,s,s*.6);face(s*.62,-s/2-.012,s*.2,s*.08);top=s+(D.t?.3:0);r=s*.55}
  else if(D.k==='shroom'){const L=.28,sw=.4,sh=.6,ty=L+sh;
   [-1,1].forEach(k=>limb(.14,L,.14,dk(C),k*.1,L,0,legs));
   bx(sw,sh,sw,C,0,L+sh/2,0,1);arm2(.1,.36,sw/2+.05,L+sh*.75,C,null);face(L+sh*.62,-sw/2-.012,.09,.04);
   headG=grp(0,ty,0);
   if(D.t==='cap'){bx(.9,.24,.9,A,0,ty+.14,0,1);bx(.66,.14,.66,A,0,ty+.33,0);bx(.8,.03,.8,dk(C),0,ty+.02,0)}
   if(D.t==='scoop'){bx(.62,.06,.62,A,0,ty+.03,0);bx(.54,.36,.54,A,0,ty+.24,0,1);bx(.38,.14,.38,A,0,ty+.48,0);bx(.1,.1,.1,'#e02040',0,ty+.6,0)}
   if(D.t==='leaves'){for(let k=0;k<6;k++){const a=k/6*6.28;bx(.1,.05,.3,A,Math.sin(a)*.18,ty+.04,Math.cos(a)*.18).rotation.y=a}bx(.06,.16,.06,'#3a6a1a',0,ty+.1,0)}
   if(D.t==='spikes')for(let k=0;k<7;k++){const a=k/7*6.28,d=k?.12:0;const b=bx(.1,.5,.1,A,Math.sin(a)*d,ty+.22,Math.cos(a)*d);b.rotation.x=Math.cos(a)*d*2.5;b.rotation.z=-Math.sin(a)*d*2.5}
   if(D.t==='thistle'){bx(.42,.08,.42,'#3a7a2a',0,ty+.04,0);bx(.4,.32,.4,A,0,ty+.24,0,1);for(let k=0;k<5;k++)bx(.04,.22,.04,A,(k-2)*.08,ty+.5,(k%2-.5)*.1)}
   ung();top=ty+.55;r=.4}
  else if(D.k==='bird'){const L=X.has('longleg')?.65:.24,by=L+.2,hy=by+.3,hz=-.24,s=.28;
   bx(.36,.34,.5,C,0,by,0,1);bx(.28,.24,.02,A,0,by-.02,-.255);[-1,1].forEach(k=>bx(.05,.24,.36,dk(C),k*.2,by+.02,.03));
   tailG=grp(0,by+.08,.25);bx(.22,.06,.24,dk(C),0,by+.1,.34).rotation.x=-.35;ung();
   headG=grp(0,by+.15,-.15);bx(s,s,.26,C,0,hy,hz,1);const bl=X.has('bigbeak')?.34:.12;bx(X.has('bigbeak')?.14:.1,X.has('bigbeak')?.14:.08,bl,D.bk||'#e8a020',0,hy-.04,hz-.13-bl/2);
   face(hy+.04,hz-.13-.012,.08,.035);hat(hy+s/2,hz,s,hy+.04);ung();
   [-1,1].forEach(k=>{const l=limb(.05,L,.05,'#e8a020',k*.08,L,0,legs);kid(l,.06,.025,.14,'#d89018',0,-L+.0125,-.04)});top=hy+s/2+.1;r=.3}
  else if(D.k==='bug'){const by=.22,hz=-.33,s=.24,hd=X.has('usb')?A:dk(C);
   bx(.42,.22,.56,C,0,by,.04,1);bx(.03,.01,.5,'#1a1a1a',0,by+.111,.04);
   for(const k of[-1,1])for(let j=0;j<3;j++){const l=bx(.25,.04,.04,'#1a1a1a',k*.2,.14,-.14+j*.16);l.geometry.translate(k*.1,0,0);l.rotation.z=k*-.6;legs.push(l)}
   headG=grp(0,by,-.24);bx(.28,.2,.18,hd,0,by,hz,1);
   if(X.has('usb')){bx(.18,.1,.16,'#c0c0c8',0,by,hz-.17);[-1,1].forEach(k=>bx(.04,.04,.02,'#2a2a2a',k*.04,by+.02,hz-.25))}
   face(by+.03,hz-.09-.012,.07,.03);hat(by+.1,hz,.26,by+.03);ung();
   if(X.has('wings'))[-1,1].forEach(k=>{const w=bx(.5,.02,.42,A,k*.05,by+.13,.02);w.geometry.translate(k*.25,0,0);wings.push(w)});
   if(X.has('glowtail'))bx(.3,.18,.2,AG,0,by,.38);
   if(X.has('glowback')){bx(.06,.02,.44,AG,0,by+.115,.04);bx(.3,.02,.05,AG,0,by+.115,.08)}
   top=.5;r=.35}
  else if(D.k==='float'){const wh=X.has('whale'),fy=wh?1.3:1.1,w=wh?.7:.62,h=wh?.55:.5,l=wh?1.3:.62;
   bx(w,h,l,C,0,fy,0,1);bx(w*.6,h*.6,l*.6,C,0,fy+h*.4,0);
   if(wh){bx(w*.8,h*.3,l*.8,A,0,fy-h*.4,0);bx(.5,.08,.25,C,0,fy+.05,l/2+.15);[-1,1].forEach(k=>bx(.3,.05,.2,C,k*(w/2+.12),fy-.08,-.1).rotation.z=k*-.4);bx(.06,.2,.06,mTrn('#e0f4ff',.7),0,fy+h/2+.2,-.2)}
   if(X.has('tent'))[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].forEach(([a,b],k)=>bx(.08,.3+k%2*.15,.08,A,a*w*.3,fy-h/2-.2-k%2*.07,b*l*.3));
   if(X.has('leaves'))for(let k=0;k<8;k++){const a=k/8*6.28;bx(.18,.03,.12,k%2?A:C,Math.sin(a)*w*.75,fy+(k%3-1)*.2,Math.cos(a)*l*.75).rotation.y=a}
   if(X.has('petals'))for(let k=0;k<5;k++){const a=k/5*6.28;bx(.3,.05,.2,C,Math.sin(a)*w*.55,fy-h/2+.02,Math.cos(a)*l*.55).rotation.y=a}
   if(X.has('swirl'))[0,1].forEach(q=>{bx(w*1.5,.04,.06,A,0,fy-.12+q*.24,-l*.6);bx(w*1.5,.04,.06,A,0,fy-.12+q*.24,l*.6);bx(.06,.04,l*1.2,A,-w*.75,fy-.12+q*.24,0);bx(.06,.04,l*1.2,A,w*.75,fy-.12+q*.24,0)});
   if(X.has('spores'))for(let k=0;k<7;k++){const a=k*2.4;bx(.06,.06,.06,AG,Math.sin(a)*w*.8,fy+Math.sin(k*1.7)*.35,Math.cos(a)*l*.8)}
   if(X.has('flame')){bx(w*.7,.25,l*.7,AG,0,fy+h/2+.12,0);bx(w*.4,.22,l*.4,mGlo('#fff4a0'),0,fy+h/2+.3,0);bx(.1,.15,.1,AG,.1,fy+h/2+.48,0)}
   if(X.has('props'))[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{bx(.2,.04,.04,dk(C),a*(w/2+.06),fy+h/2-.02,b*l*.4);bx(.24,.02,.24,mTrn(col0(A),.5),a*(w/2+.18),fy+h/2+.04,b*l*.4)});
   face(fy+(wh?.02:.08),-l/2-.012,wh?.18:.13,wh?.04:.05);hat(fy+h/2+h*.24,0,w,fy+.08);top=fy+h/2+.3;r=Math.min(.6,w*.55)}
  else{// snail: soft body, shell on the back, eyes on stalks
   bx(.3,.16,.8,C,0,.08,0,1);bx(.26,.26,.2,C,0,.2,-.32);
   [-1,1].forEach(k=>{bx(.03,.22,.03,C,k*.07,.42,-.36);bx(.08,.08,.08,'#f4f4f0',k*.07,.55,-.36);bx(.045,.045,.02,'#111111',k*.07,.55,-.405)});
   bx(.1,.03,.02,'#7a2a3a',0,.16,-.425);
   bx(.44,.42,.44,A,0,.37,.12,1);[-1,1].forEach(k=>{bx(.02,.28,.28,dk(A),k*.225,.37,.12);bx(.025,.12,.12,A,k*.23,.37,.12)});top=.6;r=.35}
  hh=top*S;r*=S}
 else {// golem: huge, made of pale stone-metal with green vines, long swinging arms
  const GV=GLK[bio]||{},ir=GV.ir||['#c8c4bc','metal'],dk=GV.dk||['#a09a90','metal'],vn=GV.vn||['#4a8a32','fur'];
  [-1,1].forEach(k=>{limb(.36,.95,.36,ir,k*.26,.95,0,legs);bx(.38,.1,.38,dk,k*.26,.05,0)});
  bx(.62,.22,.4,dk,0,1.02,0,1);// hips
  bx(1.05,.85,.62,ir,0,1.55,0,1);bx(.9,.06,.64,dk,0,1.3,0);bx(.5,.5,.03,dk,0,1.6,-.32);// chest with plate
  [[.3,1.7],[-.35,1.45],[.1,1.25],[-.2,1.85]].forEach(([a,b])=>bx(.16,.22,.03,vn,a,b,-.33));bx(.2,.3,.03,vn,.4,1.5,.32);
  [-1,1].forEach(k=>{const a=limb(.3,1.35,.3,ir,k*.68,1.9,0,arms);kid(a,.36,.34,.36,dk,0,-1.3,0);kid(a,.32,.22,.32,vn,0,-.45,-.01)});
  headG=grp(0,2.0,-.05);bx(.48,.48,.46,ir,0,2.22,-.08,1);bx(.5,.08,.2,dk,0,2.36,-.26);bx(.12,.24,.14,dk,0,2.08,-.36);// head, brow, long nose
  [-1,1].forEach(k=>{bx(.11,.09,.02,GV.eye?mGlo(GV.eye):'#efe8dc',k*.13,2.26,-.315);bx(.06,.07,.025,'#2a2420',k*.13,2.255,-.32);bx(.025,.025,.03,'#ffffff',k*.13-.02,2.28,-.325)});// calm dark eyes
  bx(.2,.25,.03,vn,-.12,2.3,.15);ung();r=.95;hh=3.5}
 // soft shading: darker near the ground and on faces looking down, so bodies look round
 g.updateMatrixWorld(true);const v3=new THREE.Vector3(),n3=new THREE.Vector3(),nm=new THREE.Matrix3();
 g.traverse(o=>{if(!o.isMesh)return;const ge=o.geometry,P=ge.attributes.position,NN=ge.attributes.normal,col=new Float32Array(P.count*3);nm.getNormalMatrix(o.matrixWorld);
  for(let q=0;q<P.count;q++){v3.fromBufferAttribute(P,q).applyMatrix4(o.matrixWorld);n3.fromBufferAttribute(NN,q).applyMatrix3(nm).normalize();
   let k=.6+.4*Math.min(1,Math.max(0,v3.y/(hh*.8)));if(n3.y<-.5)k*=.7;else if(n3.y>.5)k=Math.min(1.08,k*1.1);col[q*3]=col[q*3+1]=col[q*3+2]=k}
  ge.setAttribute('color',new THREE.BufferAttribute(col,3))});
 return{g,legs,arms,lids,wings,head:headG,tail:tailG,i,r,hh,x:0,y:0,z:0,vy:0,ang:rnd()*6,tm:0,go:false,ph:0,ground:false,hc:0,bo:rnd()*4,t:0}}
function spawnMob(i,x,y,z,vk){if(mobs.length>=60){scene.remove(mobs[0].g);mobs.shift()}VVAR=vk||'';const m=buildMob(i,i===9||i===10?colInfo(Math.floor(x),Math.floor(z)).b:undefined);VVAR='';m.vk=vk||'';m.x=x;m.y=y;m.z=z;m.g.position.set(x,y,z);scene.add(m.g);mobs.push(m)}
const hitE=(px,py,pz,r,h)=>{for(let x=Math.floor(px-r);x<=Math.floor(px+r);x++)for(let y=Math.floor(py);y<=Math.floor(py+h);y++)for(let z=Math.floor(pz-r);z<=Math.floor(pz+r);z++)if(solid(x,y,z))return true;return false};
// natural spawning: animals on grass, frogs near water, jelly on candy; at night skeletons, zombies, spiders
let spT=0;const NAT_MAX=26,HOST_MAX=10,isNight=()=>Math.sin(tod/PER*Math.PI*2)<0;
function natSpawn(dt){spT-=dt;if(spT>0)return;spT=1.2;
 // villages fill up with villagers (one per lot, up to 8) and get one golem guard
 {const vv=vill(Math.floor(p.x/VC),Math.floor(p.z/VC));if(vv&&Math.hypot(p.x-vv.x,p.z-vv.z)<70){
  const near=mobs.filter(m=>(m.i===9||m.i===10)&&Math.hypot(m.x-vv.x,m.z-vv.z)<60),ng=near.filter(m=>m.i===10).length,kids=near.filter(m=>m.vk==='curly'||m.vk==='straight').length,nv=near.length-ng-kids;
  const wantG=ng<1&&!WS.rm.includes(10),wantV=nv<Math.min(8,vv.lots.length)&&!WS.rm.includes(9);
  // Manglisi village: one bald grown-up and two little girls (curly and straight hair) live there
  const dv=vv.kind==='dacha'&&!WS.rm.includes(9)?['bald','curly','straight','arshak'].find(k=>!near.some(m=>m.vk===k))||'':'';
  if(wantG||wantV||dv){const sp=wantG?[vv.x+3,vv.z+3]:dv==='arshak'?qAHome([vv.x,vv.z]):vv.spots[Math.floor(rnd()*vv.spots.length)],sx=Math.floor(sp[0]),sz=Math.floor(sp[1]);
   let sy=H-1;while(sy>0&&!get(sx,sy,sz))sy--;if(Math.hypot(sx-p.x,sz-p.z)>4){spawnMob(wantG?10:9,sx+.5,sy+1.1,sz+.5,wantG?'':dv);const m=mobs[mobs.length-1];m.nat=true;m.home=dv==='arshak'&&!wantG?qAHome([vv.x,vv.z]):[vv.x,vv.z];if(m.vk==='arshak')m.hr=5;return}}}}
 const a=rnd()*6.28,r=12+rnd()*24,x=Math.floor(p.x+Math.cos(a)*r),z=Math.floor(p.z+Math.sin(a)*r);
 let y=H-1;while(y>0&&!get(x,y,z))y--;const t=get(x,y,z);
 if(t===9||t===6||t===7||y>=H-3||t===XB.ice||LEAVES.has(t))return;
 const night=isNight(),bi=colInfo(x,z).b,nb=BNEW[bi]||{a:[],m:[]},one=L=>L[Math.floor(rnd()*L.length)];let kind;
 const hfull=()=>!WS.mon||mobs.filter(m=>m.nat&&MOBS[m.i][11]).length>=HOST_MAX*[.4,1,1.8][WS.mx];
 if(night&&rnd()<.55){if(hfull())return;const pool=(BMON[bi]!==undefined?[BMON[bi]]:[]).concat(nb.m);kind=pool.length&&rnd()<.6?one(pool):6+Math.floor(rnd()*3)}
 else if(!night&&nb.m.length&&rnd()<.15){if(hfull())return;kind=one(nb.m)}// the biome's newer monsters come out in the day too
 else{if(!WS.ani||mobs.filter(m=>m.nat&&!MOBS[m.i][11]).length>=NAT_MAX*[.4,1,1.8][WS.mx])return;
  if(t===XB.candy||night&&rnd()<.2)kind=5;
  else if(y<=SEA+2&&(t===1||t===5)&&rnd()<.5)kind=4;
  else if(t===XB.cheese)kind=11;
  else if(t===1||t===8)kind=Math.floor(rnd()*4);
  const pool=(BANI[bi]!==undefined?[BANI[bi]]:[]).concat(nb.a);if(pool.length&&(kind===undefined||rnd()<.55))kind=one(pool);
  if(kind===undefined)return}
 if(WS.rm.includes(kind))return;
 const n=kind===4||kind===5||kind===9?1:kind>=6?1+Math.floor(rnd()*2):2+Math.floor(rnd()*3);
 for(let i=0;i<n;i++){const sx=x+.5+(rnd()-.5)*.6,sz=z+.5+(rnd()-.5)*.6;spawnMob(kind,sx,y+1.2,sz);mobs[mobs.length-1].nat=true}}
const hurtEl=document.getElementById('hurt');let hurtT=0;
function updateMobs(dt){const night=isNight();hurtT-=dt;
 for(let q=mobs.length-1;q>=0;q--){const m=mobs[q],s=MOBS[m.i],host=s[11];let sp=s[9];m.tm-=dt;
 // monsters vanish in daylight (only the ones that spawned on their own)
 if(host&&m.nat&&!night&&!s[8]&&rnd()<dt*.4){burst(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),3);scene.remove(m.g);mobs.splice(q,1);continue}
 if(m.nat&&(!WS.mon&&MOBS[m.i][11]||WS.rm.includes(m.i)))m.dead=true;
 if(m.dead){burst(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),3);scene.remove(m.g);mobs.splice(q,1);if(m.hp<=0)qKill(m);continue}// beaten by a golem or lava: quests count it too
 const ddx=p.x-m.x,ddz=p.z-m.z,dist=Math.hypot(ddx,ddz);
 if(m.nat&&dist>90){scene.remove(m.g);mobs.splice(q,1);continue}
 if(m.ta===undefined)m.ta=m.ang;m.stk=(m.stk||0)-dt;
 // stuck inside a block (spawned in leaves, a block placed on it...): float up instead of struggling
 if(hitE(m.x,m.y,m.z,m.r*.8,m.hh*.9)){m.y+=3*dt;m.vy=0;m.g.position.set(m.x,m.y,m.z);continue}
 m.atk=(m.atk||0)-dt;m.swing=Math.max(0,(m.swing||0)-dt);
 // golem: hunts monsters near it and throws them in the air
 let prey=null;if(m.i===10){let bd=14;for(const o of mobs)if(!o.dead&&MOBS[o.i][11]){const d=Math.hypot(o.x-m.x,o.z-m.z);if(d<bd){bd=d;prey=o}}}
 if(prey){const ox=prey.x-m.x,oz=prey.z-m.z,od=Math.hypot(ox,oz);m.ta=Math.atan2(-ox,-oz);m.go=od>m.r+prey.r+.3;sp*=1.5;m.tm=.5;
  if(od<m.r+prey.r+.9&&m.atk<=0){m.atk=1.1;m.swing=.45;snd(90,.15);prey.hp=(prey.hp??MHP[prey.i])-4;prey.hitT=4;prey.vy=11;const k=1.2/Math.max(od,.1);if(!hitE(prey.x+ox*k,prey.y,prey.z+oz*k,prey.r,prey.hh)){prey.x+=ox*k;prey.z+=oz*k}if(prey.hp<=0)prey.dead=true}}
 else if(host&&dist<16&&mode==="survival"&&!dead){m.ta=Math.atan2(-ddx,-ddz);m.go=dist>.8;sp*=1.25;m.tm=.5;
  if(dist<m.r+.6&&Math.abs(p.y-m.y)<1.6&&hurtT<=0){hurtT=1;const k=.9/Math.max(dist,.1);if(!hit(p.x+ddx*k,p.y,p.z))p.x+=ddx*k;if(!hit(p.x,p.y,p.z+ddz*k))p.z+=ddz*k;p.vy=5;hurt(Math.max(1,Math.round((MDMG[m.i]||2)*[.5,1,1.6][WS.dif])))}}
 else if(m.run){const rx=m.run[0]-m.x,rz=m.run[1]-m.z;m.ta=Math.atan2(-rx,-rz);m.go=Math.hypot(rx,rz)>.6;sp=m.rsp||sp;m.tm=.3}// races to a flag (a quest)
 else if(m.fol){m.ta=Math.atan2(-ddx,-ddz);m.go=dist>2.2;if(dist>6)sp*=2.2;else sp*=1.3;m.tm=.3}// follows you (a quest animal)
 else if(m.tm<0){m.tm=1.5+rnd()*3;m.go=rnd()<.65;if(m.go)m.ta=m.ang+(rnd()-.5)*2.4;
  // villagers and golems stay in their village
  if(m.home&&Math.hypot(m.x-m.home[0],m.z-m.home[1])>(m.hr||22)){m.go=true;m.ta=Math.atan2(-(m.home[0]-m.x),-(m.home[1]-m.z))}}
 // turn smoothly toward the target direction (no more spinning on the spot)
 let da=m.ta-m.ang;da=Math.atan2(Math.sin(da),Math.cos(da));const ts=3*dt;m.ang+=Math.abs(da)<ts?da:Math.sign(da)*ts;
 const v=m.go&&Math.abs(da)<1.2?sp:0,dx=-Math.sin(m.ang)*v*dt,dz=-Math.cos(m.ang)*v*dt;let blocked=false;
 // lava: mobs walk around it (lava-biome mobs don't mind it) and burn when they fall in
 const fp=m.i>=40&&NM[m.i-40]&&NM[m.i-40].b==='lava',lavaAt=(X,Y,Z)=>get(Math.floor(X),Math.floor(Y),Math.floor(Z))===XB.lava,inLv=lavaAt(m.x,m.y+.3,m.z);
 const aX=m.x-Math.sin(m.ang)*(m.r+.35),aZ=m.z-Math.cos(m.ang)*(m.r+.35),lvA=!fp&&!inLv&&v>0&&(lavaAt(aX,m.y+.3,aZ)||lavaAt(aX,m.y-.5,aZ));if(lvA&&m.stk<=0&&!host){m.stk=1;m.ta=m.ang+Math.PI*(.7+rnd()*.6)}
 if(inLv&&!fp){m.lvT=(m.lvT||0)+dt;if(m.lvT>.5){m.lvT=0;m.hp=(m.hp??MHP[m.i])-3;m.hitT=4;if(m.hp<=0)m.dead=true}}
 if(!lvA){if(!hitE(m.x+dx,m.y,m.z,m.r,m.hh))m.x+=dx;else blocked=true;
 if(!hitE(m.x,m.y,m.z+dz,m.r,m.hh))m.z+=dz;else blocked=true}
 if(blocked&&m.ground&&v){if(!hitE(m.x-Math.sin(m.ang)*.4,m.y+1.1,m.z-Math.cos(m.ang)*.4,m.r,m.hh))m.vy=8;// a single step: hop up
  else if(!host&&m.stk<=0){m.stk=1.5;m.ta=m.ang+Math.PI*(.6+rnd()*.8)}}// a wall: pick a new way once, then walk
 if(get(Math.floor(m.x),Math.floor(m.y+.3),Math.floor(m.z))===9||inLv)m.vy=Math.min(m.vy+20*dt,2);else m.vy-=26*dt;
 if(s[10]&&m.ground&&m.go)m.vy=s[10];
 const ny=m.y+m.vy*dt;if(hitE(m.x,ny,m.z,m.r,m.hh)){if(m.vy<0)m.ground=true;m.vy=0}else{m.y=ny;m.ground=false}
 if(m.y<-10){m.y=H;m.vy=0}
 const sl8=m.i===8||m.i===21||m.i===37;m.ph+=dt*v*(sl8?14:7);const sw=m.go?1:0;
 m.legs.forEach((l,k)=>l.rotation.x=sw*Math.sin(m.ph+(k%3?0:Math.PI))*(sl8?.35:.7));
 m.arms.forEach((l,k)=>l.rotation.x=m.swing>0?1.7*Math.sin(m.swing/.45*Math.PI):(l.base||0)+sw*Math.sin(m.ph+(k?Math.PI:0))*(l.base?.15:m.i===10?.35:.6));
 // alive: looking around (animals sometimes bend down to graze), wagging tails, blinking, breathing
 m.t+=dt;
 if(m.head){if((m.hlT=(m.hlT||0)-dt)<0){m.hlT=1.2+rnd()*3;m.hy=(rnd()-.5)*(m.i===8?.4:1.1);m.hx=(rnd()-.5)*.4;if(m.i<4&&rnd()<.3)m.hx=-.7}
  const h=m.head.rotation,q=Math.min(1,dt*4);h.y+=((m.go?0:m.hy)-h.y)*q;h.x+=((m.go?Math.sin(m.ph*2)*.06:m.hx)-h.x)*q}
 if(m.wings.length)m.wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(m.t*32)*.6);
 if(m.tail)m.tail.rotation.y=Math.sin(m.t*(m.go?10:3))*.4;
 if(m.lids.length){const b=(m.t+m.bo)%3.7<.13;for(const l of m.lids)l.visible=b}
 m.g.scale.y=(m.sc||1)*(1+Math.sin(m.t*2.2+m.bo)*.012);
 m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.ang}}
// pixel icons for hearts and steaks (9x9)
function pix(rows,pal,pe){const c=document.createElement('canvas');c.width=c.height=9;const x=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,i)=>{const q=pe&&i>=5?pe:pal;if(ch!=='.'&&q[ch]){x.fillStyle=q[ch];x.fillRect(i,y,1,1)}}));return c.toDataURL()}
const HEART=['.kk...kk.','krrk.krrk','krwrkrrrk','krrrrrrrk','.krrrrrk.','..krrrk..','...krk...','....k....'],
 STEAK=['...kkkkk.','..kbbbbbk','.kbfbbbbk','kbbbbbfbk','kbbfbbbbk','kbbbbbbk.','.kbbbbk..','.kwwkk...','kwwk.....'],
 PR={k:'#3a0808',r:'#e02828',w:'#ffd0d0'},PS={k:'#2a1206',b:'#9a5428',f:'#e8c8a0',w:'#f0ece0'},PE={k:'#1a1a1a',r:'#4a4a4a',w:'#4a4a4a',b:'#4a4a4a',f:'#4a4a4a'};
const ICO={hF:pix(HEART,PR),hH:pix(HEART,PR,PE),hE:pix(HEART,PE),sF:pix(STEAK,PS),sH:pix(STEAK,PS,PE),sE:pix(STEAK,PE)};ICO.steak=ICO.sF;ICO[300]=ICO.sF;
ICO[301]=pix(['.........','..s...s..','.sSs.sSs.','..s...s..','....s....','...sSs...','.s..s..s.','sSs...sSs','.s.....s.'],{s:'#d8b860',S:'#8a6a28'});
ICO[302]=pix(['.........','..kkkkk..','.kblbblbk','kbbbbbbbk','kblbblbbk','kbbbbbbbk','kddddddk.','.kkkkkk..','.........'],{k:'#5a2a0a',b:'#c8843a',l:'#f0c880',d:'#8a4a1a'});
// biome food: pictures and names made from each biome's colours
const ADJ=(a,g)=>g==='m'?a:a.endsWith('ний')?a.slice(0,-2)+(g==='f'?'яя':'ее'):a.slice(0,-2)+(g==='f'?'ая':'ое');
const GRAIN=k=>k?400+k:XB.wheat,BREAD=k=>k?420+k:302,PIE=k=>440+k,COOK=k=>460+k,INAME={300:'Мясо',301:'Семена',302:'Хлеб'},FOOD={300:8,302:6};
{const dk=(c,s)=>'#'+new THREE.Color(c).multiplyScalar(s).getHexString();
 CROPS.forEach(([b,a,st,ear,dough,fr],k)=>{const rb=b==='rainbow',D=rb?'#f0d040':dough;
  if(k){ICO[GRAIN(k)]=pix(['..e.e.e..','.eEeeEee.','..eeEee..','...sss...','...rrr...','...sss...','..s.s.s..','.s..s..s.','.........'],{e:rb?'#40a0f0':ear,E:rb?'#e04040':dk(ear,.75),s:st,r:'#8a5a2a'});ITEMC[GRAIN(k)]=ear;INAME[GRAIN(k)]=ADJ(a,'f')+' пшеница';
   ICO[BREAD(k)]=pix(['.........','..kkkkk..','.kblbblbk','kbbbbbbbk','kblbblbbk','kbbbbbbbk','kddddddk.','.kkkkkk..','.........'],{k:dk(D,.45),b:D,l:rb?'#ff80c0':fr,d:dk(D,.7)});ITEMC[BREAD(k)]=D;INAME[BREAD(k)]=ADJ(a,'m')+' хлеб';FOOD[BREAD(k)]=6}
  ICO[PIE(k)]=pix(['.........','....c....','..aaaaa..','.aaaaaaa.','.mmmmmmm.','.lllllll.','.mmmmmmm.','.kkkkkkk.','.........'],{c:'#e02040',a:rb?'#ff80c0':fr,m:D,l:rb?'#40a0f0':'#fff4e8',k:dk(D,.5)});ITEMC[PIE(k)]=fr;INAME[PIE(k)]=ADJ(a,'n')+' пирожное';FOOD[PIE(k)]=5;
  ICO[COOK(k)]=pix(['.........','..kkkkk..','.kmmdmmk.','kmdmmmmdk','kmmmmdmmk','kmmdmmmmk','.kmmmdmk.','..kkkkk..','.........'],{k:dk(D,.5),m:D,d:rb?'#e04040':fr==D?dk(fr,.6):fr});ITEMC[COOK(k)]=D;INAME[COOK(k)]=ADJ(a,'n')+' печенье';FOOD[COOK(k)]=2})}
