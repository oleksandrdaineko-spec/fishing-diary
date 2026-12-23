/* Ігрова логіка: закид → проводка → підсічка → виведення */
{
const $=i=>document.getElementById(i),S=Scene,{SPOTS,TIMES,RS,V}=S,KEY='alicante-spinning-v1';
const RIGS={sink:['Грузило','Швидко тоне, шукає рибу біля дна'],float:['Бомбарда плаваюча','Тримає раглу вгорі'],sinkb:['Бомбарда тонуча','Далекий закид, повільно тоне']};
const WT=[10,20,30,40],SIZES=[['6,5 см',6.5],['8,5 см',8.5],['10,5 см',10.5]],SPD=[['Повільно',.9],['Середньо',1.6],['Швидко',2.5]];
let save={set:{spot:'ali',time:'dawn',rig:'sinkb',w:2,col:'pearl',size:1},bag:[],cast:0};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.set){save={...save,...s,set:{...save.set,...s.set}}}}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const cfg=save.set,rand=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),fmt=(n,d=0)=>n.toFixed(d).replace('.',',');
const weight=g=>g<1000?Math.round(g/5)*5+' г':fmt(g/1000,2)+' кг';
// звук
let ac,surf;const sound=()=>{if(ac)return ac.resume();try{ac=new(window.AudioContext||webkitAudioContext)();const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}const s=ac.createBufferSource();s.buffer=b;s.loop=true;surf=ac.createGain();surf.gain.value=.12;s.connect(surf).connect(ac.destination);s.start()}catch{ac=null}};
const tick=(f=2400,v=.03,l=.02,type='square')=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+l);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+l)};
const noise=(v=.2,l=.4,f=1200)=>{if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*l|0,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();q.type='bandpass';q.frequency.value=f;s.buffer=b;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start()};
// меню
const pick=(id,opts,key)=>{const f=$(id);f.querySelectorAll('button').forEach(b=>b.remove());opts.forEach(([v,label,sw])=>{const b=document.createElement('button');b.type='button';if(sw){const i=document.createElement('i');i.style.background=sw;b.append(i)}b.append(label);b.setAttribute('aria-pressed',cfg[key]===v);b.onclick=()=>{cfg[key]=v;store();menu();if(key==='spot')S.setSpot(v);if(key==='time')S.setTime(v)};f.append(b)})};
const menu=()=>{pick('f-spot',Object.entries(SPOTS).map(([k,s])=>[k,s.n]),'spot');pick('f-time',Object.entries(TIMES).map(([k,s])=>[k,s.n]),'time');pick('f-rig',Object.entries(RIGS).map(([k,r])=>[k,r[0]]),'rig');pick('f-w',WT.map((w,i)=>[i,w+' г']),'w');pick('f-col',Object.entries(COLS).map(([k,c])=>[k,c[0],`linear-gradient(${c[1]},${c[2]})`]),'col');pick('f-size',SIZES.map((s,i)=>[i,s[0]]),'size');$('spotnote').textContent=SPOTS[cfg.spot].note;rigPic()};
const canv=c=>{const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return[g,w,h]};
const bomb=(g,x,y,s,fl)=>{g.fillStyle=fl?'#ff6a3d':'#dff3f2';g.beginPath();g.ellipse(x,y,s*1.5,s*.62,0,0,7);g.fill();g.fillStyle=fl?'#fff':'#8fb7bb';g.beginPath();g.ellipse(x+s*.5,y,s*.85,s*.5,0,-1.57,1.57);g.fill();g.strokeStyle='#a9cbc9';g.lineWidth=2;g.beginPath();g.moveTo(x-s*1.5,y);g.lineTo(x-s*2.6,y);g.stroke()};
const lead=(g,x,y,s)=>{g.fillStyle='#8d999e';g.beginPath();g.moveTo(x-s*1.2,y);g.quadraticCurveTo(x,y-s*1.1,x+s*1.2,y);g.quadraticCurveTo(x,y+s*1.1,x-s*1.2,y);g.fill();g.fillStyle='#d2dadd';g.beginPath();g.ellipse(x,y-s*.25,s*.55,s*.12,0,0,7);g.fill()};
const rigPic=()=>{const[g,w,h]=canv($('rigpic'));if(!w)return;const L=SIZES[cfg.size][1]*10,y=h/2,s=8+cfg.w*2;g.strokeStyle='#d7e8e4';g.lineWidth=1;g.beginPath();g.moveTo(w,y);g.lineTo(L,y);g.stroke();drawRaglou(g,L+8,y,L,cfg.col,.1);const x=w-34;cfg.rig==='sink'?lead(g,x,y,s):bomb(g,x,y,s,cfg.rig==='float');g.fillStyle='#e8c35a';g.beginPath();g.arc(x-s*3,y,3,0,7);g.fill()};
addEventListener('resize',rigPic);
const dlg=$('dlg'),open=n=>{$('dlgc').replaceChildren(...n);if(!dlg.open)dlg.showModal();dlg.scrollTop=0},el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},btn=(x,c,f)=>{const b=el('button',x,c);b.onclick=f;return b};
const book=()=>{const g=el('div',null,'fishes');for(const[k,f]of Object.entries(FISH)){const d=el('div'),h=el('h3',`${f.n} (${f.es})`),best=save.bag.filter(b=>b.k===k).sort((a,b)=>b.g-a.g)[0];d.append(h,el('div',f.tip),el('div',`${best?`Рекорд: ${fmt(best.l,1)} см, ${weight(best.g)}. `:''}Мінімум у грі: ${f.min} см`,'muted'));g.append(drawFish(document.createElement('canvas'),k,500),d)}
 open([el('h2','Риби й поради'),el('p','Утримуй «Закид», відпусти на потрібній силі. Дай приманці затонути й утримуй «Крутити». Клюнуло: одразу натисни «Підсікай». Під час виведення не дай натягу дійти до червоного.'),g,el('p','Мінімальні розміри тут є ігровим правилом. Перед справжньою риболовлею перевір чинні норми й ліцензію.','muted'),el('p','Карта: © учасники OpenStreetMap, Overture Maps Foundation. Рельєф: Mapzen Terrain Tiles. Знімок: Copernicus Sentinel-2, липень 2026. Глибини й поведінка риби приблизні.','muted'),btn('Закрити','ghost',()=>dlg.close())])};
const bag=()=>{const L=save.bag,k=L.filter(b=>b.keep),n=[el('h2','Садок')];n.push(el('p',L.length?`Спіймано ${L.length}, залишено ${k.length} (${weight(k.reduce((a,b)=>a+b.g,0))}). Закидів: ${save.cast}.`:'Поки порожньо. Перша риба з’явиться тут.'));const g=el('div',null,'fishes');for(const b of L.slice(-40).reverse()){if(!FISH[b.k])continue;const d=el('div');d.append(el('h3',`${FISH[b.k].n}, ${fmt(b.l,1)} см`),el('div',`${weight(b.g)}, ${SPOTS[b.s]?.n||''}${b.keep?'':', відпущено'}`,'muted'));g.append(drawFish(document.createElement('canvas'),b.k,300),d)}n.push(g,btn('Закрити','ghost',()=>dlg.close()));open(n)};
$('b-book').onclick=book;$('b-bag').onclick=bag;
// стан
let st='menu',tm=0,hold=false,pw=0,spd=1,msgT=0,L=null,F=null,shadow=null,swing=0;
const msg=(t,s=4,hot=false)=>{const m=$('msg');m.textContent=t;m.className=hot?'hot':'';msgT=s};
const LABEL={ready:'Закид',power:'Відпусти!',swing:'Закид',fly:'Летить…',water:'Крутити',bite:'Підсікай!',snag:'Смикай!',fight:'Крутити'};
const go=s=>{st=s;tm=0;$('act').textContent=LABEL[s]||'';$('fight').hidden=s!=='fight';$('act').style.setProperty('--p','0%');$('jig').hidden=s==='fight';$('under').style.visibility=['water','bite','fight','snag'].includes(s)?'':'hidden'};
SPD.forEach(([n],i)=>{const b=el('button',n);b.onclick=()=>{spd=i;paintSpd()};$('spd').append(b)});const paintSpd=()=>[...$('spd').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===spd));paintSpd();
$('b-go').onclick=()=>{sound();$('setup').hidden=true;$('hud').hidden=false;S.yaw.p=.02;S.yaw.h=SPOTS[cfg.spot].h*Math.PI/180;go('ready');msg('Тягни екран, щоб прицілитись. Утримуй «Закид».',6)};
$('b-back').onclick=()=>{go('menu');L=F=null;S.fish.visible=false;S.bob.visible=false;hold=false;$('hud').hidden=true;$('setup').hidden=false;menu()};
const pos=()=>{const p=SPOTS[cfg.spot];return[p.x,p.z]};
const shore=(x,z)=>S.isLand(x,z)||S.coast(x,z)<S.spot.wet,off=(x,z)=>shore(x,z)?0:S.coast(x,z)-S.spot.wet;
const landing=()=>{ // точка падіння; якщо на суші, шукаємо воду далі по лінії
 const[px,pz]=pos(),h=S.yaw.h,g=WT[cfg.w],R=(cfg.rig==='sink'?30+g*.85:40+g*1.15)*(.3+.7*pw)*(1-cfg.size*.03)*rand(.96,1.03),dx=Math.sin(h),dz=-Math.cos(h);return{x:px+dx*R,z:pz+dz*R,dx,dz,R}};
const cast=()=>{const q=landing();save.cast++;store();L={x0:0,...q,d:q.R,h:S.yaw.h,y:0,out:false,off:0,jig:0,T:.9+q.R*.022};L.land=shore(L.x,L.z);go('swing')};
const down=()=>{if(hold)return;hold=true;sound();
 if(st==='ready'){pw=0;go('power')}
 else if(st==='bite'){F?hook():0}
 else if(st==='snag'){swing=1;tick(300,.06,.08,'triangle');const r=Math.random();if(r<.4){msg('Відчепилось! Продовжуй.',3);L.y+=.5;go('water');hold=false}else if(r>.9)lose('Зачеп: ліска порвалась. Ставимо нову приманку.')}};
const up=()=>{if(!hold)return;hold=false;if(st==='power')cast()};
const act=$('act');act.addEventListener('pointerdown',e=>{e.preventDefault();try{act.setPointerCapture(e.pointerId)}catch{}down()});for(const x of['pointerup','pointercancel','lostpointercapture'])act.addEventListener(x,up);act.addEventListener('contextmenu',e=>e.preventDefault());
const jig=()=>{if(st==='water'&&L.jig<=0){L.jig=1.1;swing=.7;tick(500,.03,.05,'triangle')}};$('jig').onclick=jig;
const keys={};addEventListener('keydown',e=>{if(st==='menu'||dlg.open)return;keys[e.code]=1;if(e.code==='Space'){e.preventDefault();if(!e.repeat)down()}if(e.repeat)return;if(e.code==='KeyE'||e.code==='ArrowUp')jig();if(/^Digit[123]$/.test(e.code)){spd=+e.code[5]-1;paintSpd()}});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='Space'){if(st!=='menu'&&!dlg.open)e.preventDefault();up()}});addEventListener('blur',()=>{up();for(const k in keys)keys[k]=0});
let dr=null;S.cv.addEventListener('pointerdown',e=>{dr=[e.clientX,e.clientY];S.cv.setPointerCapture(e.pointerId)});S.cv.addEventListener('pointermove',e=>{if(!dr)return;const k=.0032;S.yaw.h-=(e.clientX-dr[0])*k;S.yaw.p=cl(S.yaw.p+(e.clientY-dr[1])*k,-.5,.6);dr=[e.clientX,e.clientY]});for(const x of['pointerup','pointercancel'])S.cv.addEventListener(x,()=>dr=null);
const back=()=>{if(L&&L.h!=null)S.yaw.h=L.h};
const lose=t=>{back();S.fish.visible=false;S.bob.visible=false;L=F=shadow=null;hold=false;go('ready');msg(t,5)};
// клювання
const bell=(v,m,w)=>.05+.95*Math.exp(-(((v-m)/w)**2));
const rate=(k,dp,v)=>{const f=FISH[k],D=SPOTS[cfg.spot].depth(L.c);return f.loc[cfg.spot]*f.time[cfg.time]*f.rig[cfg.rig]*f.cols[cfg.col]*f.sizes[cfg.size]*bell(dp/D,...f.depth)*bell(v,...f.spd)*(L.jig>0?f.jig:1)*({denton:.45,bonito:.8}[k]||1)};
const bite=(v,dt)=>{const w=Object.keys(FISH).map(k=>[k,rate(k,-L.y,v)]),sum=w.reduce((a,b)=>a+b[1],0);
 L.hot=(L.hot||0)*.97+sum*.03;if(Math.random()<sum*.075/(1+sum*.45)*dt){let r=Math.random()*sum;for(const[k,q]of w){r-=q;if(r<=0){const f=FISH[k],l=cl(f.len[0]+(f.len[1]-f.len[0])*Math.pow(Math.random(),2.1-cfg.size*.35),...f.len),g=f.a*l**f.b*rand(.92,1.1);F={k,l,g,st:1,win:rand(.95,1.35)};go('bite');swing=1.3;msg('Клює!',9,true);tick(180,.12,.16,'triangle');navigator.vibrate?.(80);return}}}};
const hook=()=>{F.pull=0;F.pow=cl(FISH[F.k].pull*(.45+.85*Math.sqrt(F.g/2200)),.22,1.35);F.ph=0;F.slack=0;F.over=0;F.t=0;F.side=0;F.sv=0;F.T=.4;go('fight');noise(.12,.25,700);msg('Є! Відпускай котушку, коли риба тисне.',5)};
const drag=$('drag');const pd=()=>$('dragv').textContent=drag.value+'%';drag.oninput=pd;pd();
const card=()=>{const b=F,f=FISH[b.k],L0=save.bag.filter(q=>q.k===b.k),rec=!L0.some(q=>q.g>=b.g),ok=b.l>=f.min;back();S.fish.visible=false;S.bob.visible=false;L=F=null;hold=false;go('ready');msg('',0);tick(660,.05,.2,'sine');setTimeout(()=>tick(880,.05,.3,'sine'),130);
 let done=false;const end=k=>{if(done)return;done=true;save.bag.push({k:b.k,l:+b.l.toFixed(1),g:Math.round(b.g),s:cfg.spot,t:Date.now(),keep:k});if(save.bag.length>500)save.bag.shift();store();if(dlg.open)dlg.close();msg(k?'У садок. Закидай ще.':'Відпущено. Нехай росте.',4)};
 const r=el('div',null,'row');if(ok)r.append(btn('У садок','main',()=>end(true)));r.append(btn('Відпустити',ok?'ghost':'main',()=>end(false)));
 open([el('h2',`${f.n} (${f.es})`),drawFish(document.createElement('canvas'),b.k,1200),el('p',`${fmt(b.l,1)} см, ${weight(b.g)}`,'big'),el('p',(rec?(L0.length?'Новий рекорд виду! ':'Перша така риба! '):'')+(ok?'':`Менша за ігровий мінімум ${f.min} см, треба відпустити.`)),r]);dlg.addEventListener('close',()=>end(false),{once:true})};
// підводний переріз
const sonar=()=>{const[g,w,h]=canv($('sonar'));if(!w||!L)return;const[px,pz]=pos(),sp=SPOTS[cfg.spot],R=Math.max(L.R*1.08,30),D0=Math.max(4,sp.depth(60)*1.12),X=d=>14+d/R*(w-28),Y=y=>20-y/D0*(h-30),t=performance.now()/1000,nt=cfg.time==='night';
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,nt?'#0f4450':'#2f9aa0');bg.addColorStop(1,nt?'#031a24':'#07404f');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=nt?'#0b1c28':'#bfe3ea';g.beginPath();g.moveTo(0,0);for(let x=0;x<=w;x+=8)g.lineTo(x,18+Math.sin(x*.07+t*2)*1.6);g.lineTo(w,0);g.fill();
 g.fillStyle=sp.rock?'#3b4a45':'#b79d6c';g.beginPath();g.moveTo(0,h);L.prof.forEach((c,i)=>{const x=i/(L.prof.length-1)*R;g.lineTo(X(x),Y(-sp.depth(c))+(sp.rock?Math.sin(i*2.3)*2.5:0))});g.lineTo(w,h);g.fill();
 const lx=X(L.d),ly=Y(L.y);g.strokeStyle='#fff9';g.lineWidth=1;g.beginPath();g.moveTo(0,8);
 if(F&&st==='fight'){g.lineTo(lx,ly);g.stroke();const im=S.ftex(F.k).image,s=26+F.l*.6;g.save();g.translate(lx,ly);g.rotate(Math.sin(t*12)*.08);if(F.pull>.45)g.scale(-1,1);g.drawImage(im,-3,-s*.31,s,s*.62);g.restore()}
 else{const gap=26,bx=Math.max(12,lx-gap),by=cfg.rig==='float'?17:cfg.rig==='sink'?Math.min(ly+4,Y(-sp.depth(L.c))-3):ly-5;g.lineTo(bx,by);g.lineTo(lx,ly);g.stroke();cfg.rig==='sink'?lead(g,bx,by,5):bomb(g,bx,by,4.5,cfg.rig==='float');drawRaglou(g,lx,ly,16+cfg.size*5,cfg.col,t,-1);
  if(L.hot>.35){const a=cl((L.hot-.35)*.8,0,.6);g.globalAlpha=a;g.fillStyle='#021a20';for(let i=0;i<3;i++){const x=lx+44+i*17+Math.sin(t*1.3+i)*6,y=ly+Math.sin(t+i*2)*7;g.beginPath();g.ellipse(x,y,9,3.4,0,0,7);g.moveTo(x+8,y);g.lineTo(x+14,y-4);g.lineTo(x+14,y+4);g.fill()}g.globalAlpha=1}}
 g.fillStyle='#fff';g.font='600 13px "Sofia Sans",sans-serif';g.textAlign='right';g.fillText(`${fmt(L.d)} м, глибина ${fmt(Math.max(0,-L.y),1)} м`,w-8,h-7)};
// цикл
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=0,clk=0,rt=0;
const step=(dt,t)=>{tm+=dt;if(msgT>0&&(msgT-=dt)<=0){$('msg').textContent='';$('msg').className=''}
 const[px,pz]=pos();S.yaw.h+=((keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0))*dt*.9;swing=Math.max(0,swing-dt*3);
 let pitch=.62,bend=.05+swing*.35,sag=0,reel=0,on=false,lp=null;
 if(st==='power'){pw=.5-.5*Math.cos(tm*2.1);$('act').style.setProperty('--p',pw*100+'%');pitch=.62+Math.min(tm*3,.95);bend=.02}
 else if(st==='swing'){const q=Math.min(1,tm/.22);pitch=1.57-q*1.15;bend=.3*(1-q);if(q>=1){noise(.12,.5,2600);go('fly')}}
 else if(st==='fly'){const q=Math.min(1,tm/L.T),y=S.spot.y+1.5+(4*(L.R*.17))*q*(1-q)-(S.spot.y+1.5)*q*q;lp=V(px+L.dx*L.R*q,Math.max(.05,y),pz+L.dz*L.R*q);on=true;pitch=.45;sag=1.5*q;S.bob.visible=true;S.bob.position.copy(lp);
  if(q>=1){if(L.land){lose('Приманка впала на камені. Цілься у воду.');return}S.splash(L.x,L.z,.7);noise(.18,.5,900);L.c=off(L.x,L.z);L.prof=[];const R=Math.max(L.R*1.08,30);for(let i=0;i<=24;i++){const d=i/24*R,x=px+L.dx*d,z=pz+L.dz*d;L.prof.push(off(x,z))}L.y=-.1;go('water');msg(cfg.rig==='float'?'Крути рівно, приманка йде вгорі.':'Дай затонути, потім крути.',4)}}
 else if(st==='water'||st==='bite'||st==='snag'){on=true;L.jig=Math.max(0,L.jig-dt);reel=st==='water'&&hold?SPD[spd][1]:0;const v=reel+(L.jig>.6?1.6:0);L.d-=v*dt;L.x=px+L.dx*L.d;L.z=pz+L.dz*L.d;const isl=shore(L.x,L.z);L.c=off(L.x,L.z);const D=S.spot.depth(L.c),g=WT[cfg.w];
  if(st!=='snag'){const sink=cfg.rig==='sink'?.35+g*.022:cfg.rig==='sinkb'?.16+g*.009:.12,lift=v*(cfg.rig==='sink'?.34+g*0:cfg.rig==='sinkb'?.2:.5);L.y+=(lift-sink)*dt;L.y=cl(L.y,cfg.rig==='float'?-Math.min(1.3,D):-D,-.12)}
  if(st==='water'){const bot=-L.y>D-.12;if(bot&&v>0&&S.spot.rock&&L.d>9&&cfg.rig!=='float'&&Math.random()<.045*dt){go('snag');hold=false;swing=1;msg('Зачеп! Кілька разів натисни «Смикай!».',6,true)}
   else if(L.d<4.5||(isl&&L.d<30)){lose('Приманка порожня. Спробуй іншу глибину чи швидкість.')}
   else if(isl){lose('Ліска лягла на камені, приманку витягнуто.')}
   else if((v>0||cfg.rig==='sink'&&!bot)&&L.d<L.R-2)bite(v||.5,dt)}
  else if(st==='bite'){if(tm>F.win){F=null;go('water');msg('Зійшла. Підсікай швидше!',3)}else{L.d+=dt*.5;bend=.35+Math.sin(tm*34)*.14}}
  if(L){bend+=reel*.05+(st==='snag'?.3:0);sag=reel?.12:.7;const y=cfg.rig==='float'?.02:L.y;lp=V(L.x,y,L.z);S.bob.visible=y>-.25;S.bob.position.set(L.x,.02+Math.sin(t*2.2)*.05,L.z)}}
 else if(st==='fight'){on=true;const f=F;f.t+=dt;f.ph-=dt;if(f.ph<=0){f.ph=rand(.7,2.2);const r=Math.random();f.goal=r<.45+.2*f.st?rand(.6,1.15)*FISH[f.k].run**.4:r<.85?rand(.15,.4):-.25;f.sv=rand(-.24,.24);if(f.goal>.6&&L.d<30&&Math.random()<.35&&/lub|pal/.test(f.k)&&f.jump==null){f.jump=0;S.splash(L.x,L.z,1);noise(.25,.5,900)}}
  f.pull+=((f.goal*(.35+.65*f.st))-f.pull)*dt*3;const p=f.pull*f.pow,D=drag.value/100,raw=Math.max(0,p*.85+(hold?.3+.06*spd:.02)),slip=Math.max(0,raw-D);f.T+=(Math.min(raw,D+.05+slip*.12)-f.T)*dt*7;
  const inn=hold?(.7+spd*.55)*cl(1-slip*3.2,0,1):0;L.d+=(slip*5.5+(hold?0:Math.max(-1.2,p*1.5))-inn)*dt;f.st=Math.max(.05,f.st-dt*f.T*(.075/Math.sqrt(f.pow+.15)));if(slip>.02&&(rt-=dt)<0){tick(3100,.035,.015);rt=.045/(.4+slip*2)}reel=inn;
  f.side=cl(f.side+f.sv*dt*(.3+f.st),-.4,.4);let h=L.h+f.side;if(shore(px+Math.sin(h)*L.d,pz-Math.cos(h)*L.d)&&!shore(px+Math.sin(L.h)*L.d,pz-Math.cos(L.h)*L.d)){f.side*=.96;f.sv=-Math.sign(f.side)*.2;h=L.h+f.side}L.dx=Math.sin(h);L.dz=-Math.cos(h);L.x=px+L.dx*L.d;L.z=pz+L.dz*L.d;L.c=off(L.x,L.z);const DD=S.spot.depth(L.c),want=-DD*cl(FISH[f.k].depth[0]*(.4+.6*f.st),.05,.9)*cl(L.d/18,.08,1);L.y+=(want-L.y)*dt*1.5;
  if(!dr){let e=h-S.yaw.h;e=Math.atan2(Math.sin(e),Math.cos(e));S.yaw.h+=e*dt*1.6;S.yaw.p+=(-.05-S.yaw.p)*dt}
  f.slack=f.T<.07?f.slack+dt:0;f.over=f.T>.94?f.over+dt:0;
  $('ten').style.left=cl(f.T,0,1)*98+'%';$('tentxt').textContent=f.T>.85?'Зараз порве! Послаб':f.T<.09?'Слабина! Крути':slip>.03?'Фрикціон віддає ліску':'Натяг добрий';
  const s=f.l/100*1.25;S.fish.material.map!==S.ftex(f.k)&&(S.fish.material.map=S.ftex(f.k),S.fish.material.needsUpdate=true);let y=Math.max(L.y,-.6),rz=0;if(f.jump!=null){f.jump+=dt;const q=f.jump/.9;y=Math.max(0,4*q*(1-q)*.9);rz=(q-.5)*-2;if(q>=1){f.jump=null;S.splash(L.x,L.z,1.2);noise(.25,.5,900)}}
  S.fish.visible=f.jump!=null||L.d<16;S.fish.position.set(L.x,y+(f.jump==null?.22:0),L.z);S.fish.rotation.set(0,-S.yaw.h+Math.sin(t*9)*.2,rz+Math.sin(t*9)*.06);S.fish.scale.set(s*1.4,s*1.4,1);S.bob.visible=false;
  if(L.d<22&&Math.random()<dt*(1+f.pull*4))S.splash(L.x,L.z,.35);else if(Math.random()<dt*1.5)S.ripple(L.x,L.z);
  bend=.12+f.T*.85+Math.sin(t*21)*.03*f.pull;pitch=.95;sag=f.T<.1?1:0;RS.bx+=((f.side*1.2)-RS.bx)*dt*4;lp=V(L.x,Math.max(y+.1,.01),L.z);
  if(f.over>.55){lose('Ліска лопнула! Послаб фрикціон і не крути на ривках.');noise(.3,.12,3500)}else if(f.slack>2.3)lose('Слабина, риба виплюнула гачок. Тримай натяг.');else if(L.d>L.R+75)lose('Риба вимотала всю ліску. Затягни фрикціон.');else if(L.d<4.2||(L.d<30&&L.c<=0)){L.d=Math.max(L.d,4.2);if(f.pull<.75||f.st<.5)card();else L.d+=dt*2}}
 else S.bob.visible=false;
 if(reel){S.crank.rotation.x+=reel*dt*9;clk-=dt*reel;if(clk<0){tick(1900,.012,.01);clk=.09}}
 if(st!=='fight')RS.bx*=1-Math.min(1,dt*4);
 RS.pitch+=(pitch-RS.pitch)*Math.min(1,dt*(st==='swing'?30:7));RS.bend+=(cl(bend,0,1.05)-RS.bend)*Math.min(1,dt*12);
 return[lp,sag,on]};
const loop=ms=>{requestAnimationFrame(loop);const t=ms/1000,dt=Math.min(.05,t-last||.016),raw=t-last;last=t;const show=st!=='menu';if(!show){S.yaw.p=innerWidth<innerHeight?-.42:-.14;if(!dr)S.yaw.h=SPOTS[cfg.spot].h*Math.PI/180+(still?0:Math.sin(t*.06)*.22)}
 const r=dlg.open&&show?[null,0,false]:step(dt,t)||[null,0,false];S.poseRod();S.setLine(r[0]||V(0,0,0),r[1],!!r[0]&&r[2]&&show);S.frame(raw>.2?.016:raw,t,show);if(L&&L.prof&&show)sonar()};
if(!SPOTS[cfg.spot])cfg.spot='ali';if(!TIMES[cfg.time])cfg.time='dawn';
S.setSpot(cfg.spot);S.setTime(cfg.time);$('setup').hidden=false;menu();document.fonts?.ready.then(rigPic);go('menu');requestAnimationFrame(loop);
setTimeout(()=>$('load').hidden=true,350);
window.__game={get s(){return{st,L,F,tm}},cfg,down,up,save};
}
