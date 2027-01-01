const T=THREE,$=i=>document.getElementById(i),fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),KEY='zarbalo1';
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const cam=new T.PerspectiveCamera(60,1,.1,100);function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
let S,scene=new T.Scene(),P,obs=[],acts=[],tw=[],anim=[],run=false,yaw=0,W={},recent=[],hintT;
// صدا
let AC,mi=0;function beep(f,d=.15,type='triangle',v=.08,at=0){if(!AC||S?.mute)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
const tune=(a,ty)=>a.forEach((f,i)=>beep(f,.25,ty,.1,i*.11));
function audio(){if(!AC){AC=new(window.AudioContext||webkitAudioContext)();setInterval(()=>{if(run)beep([220,262,330,294,349,330,262,247][mi++%8],.4,'sine',.035)},420)}AC.resume()}
// سازنده‌ها
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.7});
function M(g,c,x=0,y=0,z=0,p=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const B=(w,h,d,c,x,y,z,p)=>M(new T.BoxGeometry(w,h,d),c,x,y,z,p),C=(a,b,h,c,x,y,z,p)=>M(new T.CylinderGeometry(a,b,h,14),c,x,y,z,p),O=(r,c,x,y,z,p)=>M(new T.SphereGeometry(r,16,12),c,x,y,z,p);
function G(x=0,z=0,p=scene){const g=new T.Group();g.position.set(x,0,z);p.add(g);return g}
function person(kind,col,x,z,p=scene,v=-1){const g=G(x,z,p),u=g.userData,skin=v<0?0xf1c09a:[0xf1c09a,0xd99e78,0xffd3b0,0xb87a56][v%4],hc=v<0?0x27325a:[0x27325a,0xf2f2f2,0x6b2d5c,0x1f5f55,0x333333][v%5],hair=[0x2b1a10,0x111111,0x6b4020][Math.max(v,0)%3];
 u.legs=[-.15,.15].map(s=>{const l=G(s,0,g);l.position.y=.6;C(.11,.1,.55,0x27325a,0,-.28,0,l);B(.2,.12,.32,0x222222,0,-.55,.06,l);return l});
 C(.24,kind=='g'?.44:.3,.75,col,0,.95,0,g);
 u.arms=[-.34,.34].map(s=>{const a=G(s,0,g);a.position.y=1.25;C(.08,.07,.5,col,0,-.23,0,a);O(.08,skin,0,-.52,0,a);return a});
 O(.28,skin,0,1.62,0,g);[-.1,.1].forEach(s=>{O(.04,0x22140c,s,1.66,.26,g);O(.045,0xf29b9b,s*1.8,1.56,.22,g)});
 const mouth=M(new T.TorusGeometry(.07,.015,6,12,Math.PI),0x9b3030,0,1.54,.27,g);mouth.rotation.z=Math.PI;
 if(kind=='g'){M(new T.SphereGeometry(.33,18,14,Math.PI*.82,Math.PI*1.36),hc,0,1.64,0,g);C(.15,.4,.34,hc,0,1.24,0,g);M(new T.SphereGeometry(.31,16,8,0,7,0,.9),hc,0,1.66,0,g)}
 else if(kind=='b'){M(new T.SphereGeometry(.31,16,10,0,7,0,1.15),hair,0,1.66,-.02,g);if(v>=0&&v%3==2)[-.12,0,.12].forEach(x=>O(.1,hair,x,1.93,.08,g));B(.18,.08,.05,0xffffff,0,1.31,.24,g)}
 if(v>=0){if(v%3==1){[-.11,.11].forEach(x=>M(new T.TorusGeometry(.08,.012,6,16),0x222222,x,1.66,.3,g));B(.07,.015,.01,0x222222,0,1.66,.3,g)}g.scale.setScalar(.85+(v*7%5)*.05)}
 if(kind=='g'||kind=='b')B(.4,.45,.18,0xe8503a,0,1,-.34,g);
 return g}
function walk(g,t,on){g.userData.legs?.forEach((l,i)=>l.rotation.x=on?Math.sin(t*11+i*Math.PI)*.7:0);g.userData.arms?.forEach((l,i)=>l.rotation.x=on?-Math.sin(t*11+i*Math.PI)*.6:0)}
function guard(x,z){const g=person('',0x7a2e8e,x,z);g.scale.setScalar(1.25);C(0,.34,.5,0xcc3344,0,2.05,0,g);C(.04,.04,2,0x8b5a2b,.5,1,0,g);O(.12,0xffcf3f,.5,2.05,0,g);return g}
function wizard(x,y,z){const g=person('',0x3b1f8f,x,z);g.position.y=y;C(0,.4,.9,0x3b1f8f,0,2.3,0,g);C(.5,.5,.05,0x3b1f8f,0,1.86,0,g);O(.09,0xffcf3f,0,2.76,0,g);C(.22,0,.6,0xeeeeee,0,1.25,.22,g);O(.08,0xe86a5a,0,1.6,.31,g);return g}
function solid(x,z,r){const o={x,z,r};obs.push(o);return o}
// اتاق‌ها
const ROOMS=[['کتابخانه جادویی',0x8b5a2b,0xd9b98c,'books','تیرکمان'],['ساعت‌های عجیب',0x2f6f7a,0xbfe3df,'clocks','اهرم'],['اسباب‌بازی‌های زنده',0xd9577a,0xffe0a8,'toys','سنگ جادویی'],['آزمایشگاه جادو',0x3f8f4f,0xcfe8c0,'lab','معجون خواب'],['گنجینه',0xb8860b,0x7a5a3a,'gold','کلید رمزدار'],['تالار آینه‌ها',0x6a7fd1,0xdfe8ff,'mirrors','آینه جادو'],['دیگ‌های جادویی',0x5a3a7a,0x8a7aa0,'pots','تله توری'],['راهروی مرموز',0x2a2a4a,0x55556a,'dark','فانوس جادو'],['رصدخانه ستاره‌ها',0x1f3a6a,0x8fa8d8,'stars','گوی ستاره'],['تالار تاج و تخت',0x8a2433,0xd8b0a0,'throne','طبل جادویی']];
function prop(k,x,z,i){const g=G(x,z);solid(x,z,.8);const col=[0xe8503a,0x3fa7d6,0xffcf3f,0x59c26b][i%4];
 if(k=='books'){B(1.4,2.4,.5,0x6b3f1d,0,1.2,0,g);for(let r=0;r<3;r++)for(let j=0;j<6;j++)B(.15,.5,.1,[0xe8503a,0x3fa7d6,0xffcf3f,0x59c26b][(j+r)%4],-.55+j*.22,.5+r*.75,.28,g)}
 else if(k=='clocks'){B(.7,2,.5,0x8b5a2b,0,1,0,g);const f=C(.55,.55,.2,0xfff8e7,0,2.3,.2,g);f.rotation.x=Math.PI/2;const h=G(0,0,g);h.position.set(0,2.3,.33);B(.07,.4,.03,0x222222,0,.18,0,h);anim.push(t=>h.rotation.z=-t*(1+i))}
 else if(k=='toys'){B(.8,.8,.8,col,0,.4,0,g);const b=O(.38,0xffffff,0,1.2,0,g);anim.push(t=>b.position.y=1.2+Math.abs(Math.sin(t*3+i))*.5)}
 else if(k=='lab'||k=='pots'){if(k=='lab'){B(1.5,.15,.8,0x7a5a3a,0,.9,0,g);B(1.3,.9,.6,0x5a4030,0,.45,0,g);[-.4,0,.4].forEach((s,j)=>{C(.06,.18,.4,[0x59ff9a,0xff6ad5,0x6ac8ff][j],s,1.18,0,g)})}else{O(.65,0x222233,0,.65,0,g);const l=C(.52,.52,.12,0x66ff99,0,1.17,0,g);anim.push(t=>l.position.y=1.17+Math.sin(t*4+i)*.05)}}
 else if(k=='gold'){B(1.1,.7,.8,0x8b5a2b,0,.35,0,g);for(let j=0;j<12;j++)O(.13,0xffd23f,(j%4)*.25-.4,.75+(j>7)*.15,(j%3)*.2-.2,g)}
 else if(k=='mirrors'){B(1.2,2.4,.15,0xd4af37,0,1.2,0,g);const m=B(1,2.1,.17,0xcfefff,0,1.2,0,g);m.material.metalness=.9;m.material.roughness=.15}
 else if(k=='stars'){C(.1,.3,1,0x8899bb,0,.5,0,g);C(.2,.28,1.4,0xd4af37,0,1.3,0,g).rotation.x=.8;const s=M(new T.OctahedronGeometry(.25),0xfff36a,0,2.4,0,g);anim.push(t=>s.rotation.y=t*2)}
 else if(k=='throne'){B(1,.5,.9,0xa0283c,0,.25,0,g);B(1,1.8,.2,0xa0283c,0,1.2,-.4,g);[-.4,.4].forEach(s=>O(.15,0xffd23f,s,2.2,-.4,g))}
 else{C(.35,.45,2.6,0x44445a,0,1.3,0,g);const f=O(.2,0x7affff,0,2.8,0,g);f.material.emissive.set(0x33bbbb)}}
function cage(x,z,kid){const g=G(x,z);B(1.8,.1,1.8,0x555566,0,.05,0,g);B(1.8,.12,1.8,0x555566,0,2.4,0,g);
 for(let i=-2;i<=2;i++){[-.85,.85].forEach(s=>C(.04,.04,2.3,0xc0c4d0,s,1.2,i*.42,g));C(.04,.04,2.3,0xc0c4d0,i*.42,1.2,-.85,g)}
 const door=G(-.85,.85,g);for(let i=0;i<5;i++)C(.04,.04,2.3,0xffcf3f,i*.42,1.2,0,door);return{g,door,ob:solid(x,z,1.25)}}
const kid_=(i,x,z)=>person(S.g=='g'||i%2==0?'g':'b',[0x3b4a8a,0x5b3a7a,0x1f6f66,0x8a4a5a,0x44546a,0x7a5a2a,0x2a6a8a][i%7],x,z,scene,i);
function room(color,floor){scene=new T.Scene();obs=[];acts=[];tw=[];anim=[];scene.background=new T.Color(0x140c30);
 scene.add(new T.HemisphereLight(0xfff2dd,0x443366,.9));const l=new T.DirectionalLight(0xffffff,.8);l.position.set(5,12,6);l.castShadow=true;Object.assign(l.shadow.camera,{left:-14,right:14,top:14,bottom:-14});scene.add(l);
 for(let x=-4;x<5;x++)for(let z=-5;z<6;z++)B(2,.2,2,(x+z)&1?floor:new T.Color(floor).multiplyScalar(.85),x*2,-.1,z*2);
 B(18.4,4.5,.4,color,0,2.25,-11.2);[-9.2,9.2].forEach(x=>{B(.4,4.5,22,color,x,2.25,0);[-6,0,6].forEach(z=>{B(.45,1.6,1.1,0x9fd8ff,x,2.6,z);O(.14,0xffaa33,x*.95,2.6,z+2).material.emissive.set(0xff7700)})});B(18.4,.7,.4,color,0,.35,11.2);
 P=person(S.g,S.g=='g'?0x2f8f9d:0x4a6fc4,0,8.5);P.rotation.y=Math.PI;yaw=0}
function hint(s,ms=6000){const h=$('hint');h.textContent='🧚 '+s;h.style.display='block';clearTimeout(hintT);hintT=setTimeout(()=>h.style.display='none',ms);const f=W.fairy;if(f){f.visible=true;f.t=ms/1000}}
function fairy(){const f=G();O(.14,0xffb3f0,0,0,0,f).material.emissive.set(0xcc55aa);[-.2,.2].forEach(s=>O(.13,0xdff6ff,s,.08,0,f).scale.set(1,.6,.2));f.visible=false;f.t=0;W.fairy=f}
const ITEMS=[['سنگ',()=>new T.DodecahedronGeometry(.3),0x999999],['کتاب',()=>new T.BoxGeometry(.6,.15,.45),0xe8503a],['سیب',()=>new T.SphereGeometry(.25,12,10),0xcc2233],['توپ',()=>new T.SphereGeometry(.34,14,12),0x3fa7d6],['کدو',()=>new T.SphereGeometry(.33,8,6),0xff8c22],['بالش',()=>new T.BoxGeometry(.65,.3,.5),0xff9ad0],['قابلمه',()=>new T.CylinderGeometry(.3,.25,.35,12),0x666f80],['حلقه جادو',()=>new T.TorusGeometry(.28,.1,8,20),0xffcf3f]];
function blocked(a,b){const dx=b.x-a.x,dz=b.z-a.z;return obs.some(o=>{const k=((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz||1);return o.r&&k>0&&k<1&&Math.hypot(a.x+dx*k-o.x,a.z+dz*k-o.z)<o.r*.8})}
function caught(n){if(n>5){W.safe=4;P.position.set(0,0,8.5);tune([523,784]);return hint('آزاد شدی! نگهبان‌ها چند لحظه حواسشان نیست.')}ask(()=>caught(n+1),null,`🚨 نگهبان تو را گرفت! سؤال ${fa(n)} از ۵`)}
function build(){if(S.room>9)return finalRoom();const r=S.room,fl=r>>1,[name,wc,fc,k]=ROOMS[r];room(wc,fc);fairy();W.hold=null;W.safe=3;S.down||=[];
 [[-7.5,-8],[7.5,-8],[-7.5,0],[7.5,1],[-7.5,6],[7.5,7]].slice(0,4+r%3).forEach((p,i)=>prop(k,p[0],p[1],i));
 for(let i=0;i<r%4;i++){const x=-3+i*2.5,z=5-i;C(.4,.5,1.2,wc,x,.6,z);solid(x,z,.5)}
 const door=G(0,-10.9);B(2.6,3.4,.1,0x111111,0,1.7,0,door);const leaf=B(2.4,3.2,.2,0x9a6a3a,0,1.6,.15,door);
 const cx=r%2?4.5:-4.5,cg=cage(cx,-6),kid=kid_(r,cx,-6),free=()=>S.kids.includes(r);
 if(free()){cg.door.rotation.y=-2;cg.ob.r=0;kid.position.set(cx*.4,0,-4);leaf.position.x=2.2}
 const len=4+fl*.35,ang=.55,guards=[...Array([1,1,2,2,3][fl])].map((_,i)=>{const g=guard([0,-6,6][i],[-2,0,-3][i]);
  const cone=new T.Mesh(new T.CircleGeometry(len/1.25,24,-ang,ang*2).rotateZ(-Math.PI/2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffee55,transparent:true,opacity:.35,depthWrite:false}));cone.position.y=.06;g.add(cone);
  const o={g,cone,i,down:false,to:null,wait:0,age:0};if(S.down.includes(i))fall(o);return o});
 W.guards=guards;function fall(o){o.down=true;o.cone.visible=false;o.g.rotation.z=1.4;o.g.position.y=.4}
 anim.push(t=>{if(free()){kid.userData.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(2.4+Math.sin(t*6)*.4))}
  const dt=Math.min(.05,t-(W.lt||t));W.lt=t;W.safe-=dt;
  for(const o of guards){if(o.down||o.busy)continue;const g=o.g,p=g.position;o.age+=dt;
   if(o.wait>0){o.wait-=dt;g.rotation.y+=dt*1.8*(o.i%2?1:-1);walk(g,t,false)}else{
    if(!o.to||o.age>6||Math.hypot(o.to.x-p.x,o.to.z-p.z)<.4){o.to={x:Math.random()*16-8,z:Math.random()*14-9};o.age=0;if(Math.random()<.4)o.wait=1.2}
    const a=Math.atan2(o.to.x-p.x,o.to.z-p.z),v=(1.3+fl*.3)*dt;p.x+=Math.sin(a)*v;p.z+=Math.cos(a)*v;g.rotation.y=a;walk(g,t*.6,true);
    for(const b of obs){const x=p.x-b.x,z=p.z-b.z,l=Math.hypot(x,z);if(b.r&&l<b.r+.4&&l>0){p.x=b.x+x/l*(b.r+.4);p.z=b.z+z/l*(b.r+.4)}}}
   const q=P.position,d=Math.hypot(q.x-p.x,q.z-p.z),df=Math.atan2(q.x-p.x,q.z-p.z)-g.rotation.y,see=d<len&&Math.abs(Math.atan2(Math.sin(df),Math.cos(df)))<ang&&!blocked(p,q);
   o.cone.material.color.set(see?0xff3322:0xffee55);
   if(run&&W.safe<=0&&(see||d<1)){W.safe=99;beep(110,.5,'sawtooth');caught(1);break}}});
 const target=()=>guards.filter(o=>!o.down&&!o.busy).map(o=>[o,o.g.position.distanceTo(P.position)]).filter(a=>a[1]<9).sort((a,b)=>a[1]-b[1])[0]?.[0];
 acts.push({x:cx,z:-4.4,label:'باز کردن قفس',ok:()=>!free(),go:()=>ask(()=>{tune([150,200,600]);move(1,p=>cg.door.rotation.y=-2*p,()=>{cg.ob.r=0;
   move(1,p=>{kid.position.z=-6+2*p;walk(kid,p,p<1)},()=>move(1,p=>{kid.rotation.y=p<1?(cx<0?1.57:-1.57):0;kid.position.x=cx-cx*.6*p;walk(kid,p,p<1)},()=>{S.kids.push(r);S.cleared=Math.max(S.cleared,r+1);leaf.position.x=2.2;save();tune([523,659,784,1046]);hint('دوستت از در قفس بیرون آمد! در خروجی باز شد.')}))})})});
 acts.push({x:0,z:-10,label:'رفتن به اتاق بعد',ok:free,go:()=>{S.room++;S.down=[];save();build()}});
 acts.push({get x(){return P.position.x},get z(){return P.position.z},label:'پرتاب به نگهبان',ok:()=>W.hold&&target(),go:()=>{const o=target(),it=W.hold;
   const fly=hit=>{W.hold=null;o.busy=true;const a=it.m.position.clone(),b=o.g.position.clone().setY(1.8);if(!hit)b.x+=2.5;beep(700,.3,'sawtooth');
    move(.9,p=>{it.m.position.lerpVectors(a,b,p);it.m.position.y+=Math.sin(p*Math.PI)*2;it.m.rotation.x=p*12},()=>{o.busy=false;it.m.position.set(it.x,.35,it.z);
     if(hit){fall(o);S.down.push(o.i);save();tune([300,220,150]);hint('به هدف خورد! نگهبان از پا افتاد.')}else{beep(180,.4,'square');hint('خطا رفت! یک وسیله دیگر بردار و دوباره امتحان کن.')}})};
   ask(()=>fly(true),()=>fly(false),'جواب درست بده تا به هدف بخورد')}});
 [[-6,5],[6,4],[-2,2],[3,-1],[-7,-4],[7,-3],[1,6],[-3,-8]].forEach(([x,z],i)=>{const[n,geo,c]=ITEMS[(i+r)%8],it={m:M(geo(),c,x,.35,z),x,z};
  acts.push({x,z,r:1.3,label:'برداشتن '+n,ok:()=>!W.hold&&Math.hypot(it.m.position.x-x,it.m.position.z-z)<.1,go:()=>{W.hold=it;beep(500,.1)}})});
 anim.push(()=>{const h=W.hold;if(h&&!guards.some(o=>o.busy))h.m.position.set(P.position.x,2.35,P.position.z)});
 hint(free()?`اینجا ${name} است.`:`اینجا ${name} است. از نور جلوی نگهبان دوری کن! می‌توانی یواشکی به قفس برسی یا چیزی برداری و پرتاب کنی.`,8000);hud()}
function finalRoom(){room(0x241044,0x4a3a66);fairy();[-7,7].forEach(x=>[-8,3].forEach(z=>prop('dark',x,z,0)));
 const pot=G(3,-7);O(1.9,0x1c1c2c,0,1.5,0,pot);const soup=C(1.55,1.55,.2,0x66ff99,0,3.05,0,pot);soup.material.emissive.set(0x115533);solid(3,-7,2.1);
 B(3,.3,2.4,0x6b3f1d,0,4,-7);const lad=G(0,-5.6);[-.55,.55].forEach(x=>B(.12,4,.12,0xa9743f,x,2,0,lad));const rungs=[...Array(6)].map((_,i)=>B(1.2,.12,.14,0xd9a05b,0,.5+i*.62,0,lad));solid(0,-5.6,.7);
 const wz=wizard(0,4.15,-7),spoon=C(.07,.07,2.4,0xa9743f,1.4,4.6,-7);let n=S.ladder,won=S.won;
 const party=()=>{S.kids.forEach((k,i)=>{const p=kid_(k,-6+(i%5)*3,i<5?0:3);anim.push(t=>{p.position.y=Math.abs(Math.sin(t*5+i))*.5;p.userData.arms.forEach((a,j)=>a.rotation.z=j?2.6:-2.6)})})};
 const jail=()=>{scene.remove(lad,spoon);wz.position.set(-4,0,-6);wz.rotation.set(0,0,0);cage(-4,-6);party()};
 rungs.slice(0,n).forEach(m=>m.visible=false);
 anim.push(t=>{soup.rotation.y=t;if(S.won){wz.rotation.y=Math.sin(t*8)*.4}else{spoon.rotation.z=Math.sin(t*2)*.5;wz.userData.arms[1].rotation.x=-1.3+Math.sin(t*2)*.4}});
 if(won){jail();return hud()}
 acts.push({x:0,z:-4.4,label:'خراب کردن نردبان',ok:()=>!S.won,go:()=>ask(()=>{const m=rungs[n],y=m.position.y;tune([500,200],'square');move(.8,p=>{m.position.y=y*(1-p);m.rotation.z=p*5},()=>{m.visible=false;S.ladder=++n;lad.rotation.z=(n%2?1:-1)*n*.012;save();
   if(n<6)return hint(`آفرین! ${fa(6-n)} پله دیگر مانده.`);S.won=true;save();acts=[];
   move(2,p=>{lad.rotation.z=p*1.5;wz.position.set(3*p,4.15-p*1.9+Math.sin(p*Math.PI)*2,-7);wz.rotation.z=p*6},()=>{tune([200,150,100],'sawtooth');setTimeout(()=>{jail();tune([523,659,784,659,784,1046]);panel('<h2>🎉 پیروز شدی!</h2><p>ضربالو با شلپ افتاد توی دیگ و حالا در قفس است. هر ده دوستت آزادند!</p>',[['دیدن جشن',close],['صفحه شروع',menu]])},900)})})})});
 hint('هیس! ضربالو دارد دیگ را هم می‌زند. یواش برو پای نردبان؛ با شش جواب درست از کار می‌افتد.',9000);hud()}
function move(d,f,end){let e=0;tw.push(dt=>{e+=dt;const p=Math.min(1,e/d);f(p);if(p==1){end?.();return true}})}
// رابط
function panel(html,btns=[],cls=''){run=false;const c=$('card');c.className='card '+cls;c.innerHTML=html;const r=document.createElement('div');r.className='row';btns.forEach(([t,f,on])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(on)b.className='on';r.append(b)});c.append(r);$('scr').style.display='flex'}
function close(){$('scr').style.display='none';run=true}
function question(){const lv=Math.min(4,S.room>>1),max=[5,6,8,9,10][lv];let a,b,n=0;do{a=S.lo+Math.random()*(S.hi-S.lo+1)|0;b=1+Math.random()*max|0}while(recent.includes(a+'x'+b)&&++n<40);recent.push(a+'x'+b);if(recent.length>8)recent.shift();return[a,b]}
function ask(ok,no,title=''){const[a,b]=question(),set=new Set([a*b]);while(set.size<4){const v=a*b+(Math.random()*11|0)-5;if(v>0)set.add(v)}W.ans=()=>{close();ok()};
 const draw=msg=>{panel(`<h3>${title}</h3><div class="q">${fa(a)} × ${fa(b)} = ؟</div><p>${msg}</p>`,[...set].sort(()=>Math.random()-.5).map(v=>[fa(v),()=>{if(v==a*b){tune([660,880,1320]);W.ans()}else if(no){close();no()}else{beep(180,.35,'square');draw(`اشکالی ندارد، دوباره امتحان کن! ${fa(a)} دسته ${fa(b)}تایی را بشمار.`)}}]));$('card').lastChild.className='row ans'};draw('جواب درست کدام است؟')}
function hud(){const r=S.room;$('info').textContent=`آزاد شده: ${fa(S.kids.length)} از ۱۰ | `+(r>9?'طبقه ۵، برج ضربالو':`طبقه ${fa((r>>1)+1)}، ${ROOMS[r][0]}`)}
function save(){localStorage.setItem(KEY,JSON.stringify(S));hud()}
// طبقه پنجم: دو اتاق آخر و برج جادوگر
function map(){const ic=['📚','⏰','🧸','🧪','💰','🪞','🫕','🕯️','🔭','👑'],tx=(x,y,t,z=11)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="#3a2208">${t}</text>`;
 let h=`<polygon points="110,75 160,12 210,75" fill="#6b3fa0"/><rect x="118" y="72" width="84" height="52" fill="${S.room>9?'#ffe066':'#b9a06a'}" stroke="#5a3a15" stroke-width="3"/>`+tx(160,106,S.won?'⛓️🧙':'🧙',24);
 for(let f=0;f<5;f++){const w=220+(4-f)*18,y=124+(4-f)*66,l=160-w/2;h+=`<rect x="${l}" y="${y}" width="${w}" height="66" fill="#c9ad72" stroke="#5a3a15" stroke-width="3"/>`;
  for(let x=l;x<l+w-10;x+=22)if(f==4||x<l+14||x>l+w-30)h+=`<rect x="${x}" y="${y-8}" width="12" height="8" fill="#5a3a15"/>`;
  [0,1].forEach(j=>{const i=f*2+j,x=j?160-w/4:160+w/4;h+=`<path d="M${x-44} ${y+62}V${y+24}Q${x} ${y-8} ${x+44} ${y+24}V${y+62}Z" fill="${S.room==i?'#ffe066':S.cleared>i?'#9fe0a8':'#8f7a55'}" stroke="#5a3a15" stroke-width="2"/>`+tx(x,y+31,ic[i]+(S.kids.includes(i)?' 😊':' 🔒'),18)+tx(x,y+46,ROOMS[i][0].split(' ').slice(-2).join(' '),9)+tx(x,y+58,(S.room==i?'📍 اینجایی':S.cleared>i?'✅':''),9)});
  h+=tx(l-12,y+40,fa(f+1),16)}
 h+=`<rect x="10" y="454" width="300" height="8" fill="#4f7a35"/>`;
 panel(`<h3>🗺️ نقشه گنج قلعه</h3><svg viewBox="0 0 320 464" style="width:100%;max-height:62vh" direction="rtl">${h}</svg><p>نجات‌یافته: ${fa(S.kids.length)} از ۱۰</p>`,[['بستن',close]],'map')}
function pause(){panel('<h2>توقف</h2>',[['ادامه',close],[S.mute?'وصل صدا':'قطع صدا',()=>{S.mute=!S.mute;save();pause()}],['صفحه شروع',menu]])}
function start(){audio();$('hud').style.display='flex';$('joy').style.display='block';close();build()}
function menu(){$('hud').style.display=$('joy').style.display=$('act').style.display=$('hint').style.display='none';const old=JSON.parse(localStorage.getItem(KEY)||'null');
 panel('<h1>🏰 قلعه ضربالو</h1><p>ضربالوی بازیگوش ده دانش‌آموز را در قلعه‌اش نگه داشته. نجاتشان بده!</p>',[['بازی جدید',setup],...(old?[['ادامه بازی',()=>{S=old;start()},1]]:[])])}
function setup(g='g',lo=1,hi=5){const sel=(a,b)=>lo==a&&hi==b;panel(`<h3>شخصیت و جدول ضرب را انتخاب کن</h3><p>محدوده دلخواه: از <input id="lo" type="number" min="1" max="10" value="${lo}"> تا <input id="hi" type="number" min="1" max="10" value="${hi}"></p>`,
 [['👧 دختر',()=>setup('g',...rng()),g=='g'],['👦 پسر',()=>setup('b',...rng()),g=='b'],...[3,5,7,10].map(n=>[`جدول ۱ تا ${fa(n)}`,()=>setup(g,1,n),sel(1,n)]),['شروع ماجراجویی',()=>{const[a,b]=rng();S={g,lo:a,hi:b,room:0,cleared:0,kids:[],down:[],ladder:0,won:false,mute:false};save();start()}]])}
function rng(){const v=i=>Math.max(1,Math.min(10,Math.round(+$(i).value||1))),a=v('lo'),b=v('hi');return[Math.min(a,b),Math.max(a,b)]}
// کنترل
const K={};let J={x:0,y:0},near,drag,jid;
onkeydown=e=>{K[e.code]=1;if(!S||$('hud').style.display=='none')return;if(e.code=='Escape')run?pause():close();if(!run)return;if(e.code=='KeyE')near?.go();if(e.code=='KeyM')map()};onkeyup=e=>K[e.code]=0;
$('bm').onclick=map;$('bp').onclick=pause;$('act').onclick=()=>run&&near?.go();
const joy=$('joy'),jm=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-55)/45,y=(e.clientY-r.top-55)/45,d=Math.max(1,Math.hypot(x,y));J={x:x/d,y:y/d};$('knob').style.transform=`translate(${J.x*34}px,${J.y*34}px)`};
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);jm(e)};joy.onpointermove=e=>e.pointerId===jid&&jm(e);joy.onpointerup=joy.onpointercancel=()=>{jid=null;J={x:0,y:0};$('knob').style.transform=''};
const cv=R.domElement;cv.onpointerdown=e=>{drag=[e.pointerId,e.clientX];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag&&drag[0]==e.pointerId){yaw-=(e.clientX-drag[1])*.006;drag[1]=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>drag=null;
const clamp=T.MathUtils.clamp;let last=0,step=0;
R.setAnimationLoop(ms=>{if(!S||!P){R.render(scene,cam);return}const t=ms/1000,dt=Math.min(.05,t-last);last=t;
 if(run){let x=J.x+!!(K.KeyD||K.ArrowRight)-!!(K.KeyA||K.ArrowLeft),z=J.y+!!(K.KeyS||K.ArrowDown)-!!(K.KeyW||K.ArrowUp),d=Math.hypot(x,z),on=d>.15;
  if(on){if(d>1){x/=d;z/=d}const c=Math.cos(yaw),s=Math.sin(yaw),dx=x*c+z*s,dz=-x*s+z*c,p=P.position;p.x=clamp(p.x+dx*5*dt,-8.5,8.5);p.z=clamp(p.z+dz*5*dt,-10.2,10.4);
   for(const o of obs){const ox=p.x-o.x,oz=p.z-o.z,l=Math.hypot(ox,oz),m=o.r?o.r+.35:0;if(l<m&&l>0){p.x=o.x+ox/l*m;p.z=o.z+oz/l*m}}P.rotation.y=Math.atan2(dx,dz);if((step+=dt)>.3){step=0;beep(90,.06,'sine',.06)}}
  walk(P,t,on);const cur=tw;tw=[];cur.forEach(f=>{if(!f(dt))tw.push(f)});anim.forEach(f=>f(t));
  near=tw.length?null:acts.find(a=>a.ok()&&Math.hypot(P.position.x-a.x,P.position.z-a.z)<(a.r||2));$('act').style.display=near?'block':'none';if(near)$('act').textContent=near.label+' (E)';
  const f=W.fairy;if(f?.visible){f.position.set(P.position.x+.8,2.2+Math.sin(t*5)*.15,P.position.z);if((f.t-=dt)<0)f.visible=false}}
 const p=P.position;cam.position.set(clamp(p.x+Math.sin(yaw)*6,-8.6,8.6),4.2,clamp(p.z+Math.cos(yaw)*6,-10.6,13));cam.lookAt(p.x,1.2,p.z);R.render(scene,cam)});
window.Z={get S(){return S},get acts(){return acts},get P(){return P},get W(){return W},question};
menu();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
