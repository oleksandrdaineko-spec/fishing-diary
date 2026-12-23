/* Види риб: параметри поведінки та малюнки збоку (голова ліворуч) */
const FISH={
 jurel:{n:'Ставрида',es:'jurel',len:[14,40],a:.0085,b:3,min:15,depth:[.5,.32],spd:[1.1,.6],jig:1.2,pull:.45,run:.5,sizes:[1.3,1,.35],cols:{pearl:1.2,blue:1,green:1,pink:1.3,black:.6},loc:{m14:1.4,ali:1,gab:.6},time:{dawn:1.2,day:.4,dusk:1.4,night:1.6},rig:{sink:1.1,float:.7,sinkb:1.2},tip:'Сутінки й ніч, порт. Маленький раглу, пів води, повільна проводка з ривками.'},
 bonito:{n:'Боніто',es:'bonito',len:[34,70],a:.0095,b:3.05,min:40,depth:[.12,.22],spd:[2.4,.55],jig:.8,pull:1,run:1.3,sizes:[.5,1,1.3],cols:{pearl:1.3,blue:1.4,green:.8,pink:.8,black:.4},loc:{m14:1.2,ali:.6,gab:.3},time:{dawn:1.6,day:1,dusk:.9,night:.05},rig:{sink:.7,float:1.3,sinkb:1.3},tip:'Світанок і день з Muelle 14. Дальній закид бомбарди, швидка проводка під поверхнею.'},
 denton:{n:'Дентон',es:'dentón',len:[26,82],a:.013,b:3.03,min:35,depth:[.95,.2],spd:[.9,.5],jig:1.8,pull:1.05,run:.9,sizes:[.3,.8,1.5],cols:{pearl:1,blue:1.1,green:.7,pink:1.4,black:.7},loc:{m14:1,ali:.7,gab:.12},time:{dawn:1.4,day:.8,dusk:1.2,night:.15},rig:{sink:1.5,float:.05,sinkb:.6},tip:'Рідкісний трофей біля дна. Важке грузило, великий раглу, повільно з ривками. Бережися зачепів.'},
 palometa:{n:'Паломета',es:'palometa blanca',len:[17,46],a:.012,b:2.97,min:20,depth:[.1,.18],spd:[1.8,.55],jig:.9,pull:.75,run:1,sizes:[1.4,1.1,.4],cols:{pearl:1.5,blue:1.1,green:.8,pink:1,black:.4},loc:{m14:.6,ali:1.1,gab:1.6},time:{dawn:1.2,day:1.3,dusk:1,night:.05},rig:{sink:.6,float:1.5,sinkb:1},tip:'День на Сан-Габріель. Плаваюча бомбарда, малий перлинний раглу, середня або швидка проводка вгорі.'},
 lubina:{n:'Сібас',es:'lubina',len:[24,84],a:.0095,b:3.02,min:36,depth:[.4,.35],spd:[1,.5],jig:1,pull:.8,run:.7,sizes:[.6,1.2,1.2],cols:{pearl:1,blue:.8,green:1.3,pink:.7,black:1.4},loc:{m14:.8,ali:1.2,gab:1.2},time:{dawn:1.4,day:.25,dusk:1.3,night:1.5},rig:{sink:.9,float:1.1,sinkb:1.2},tip:'Ніч і сутінки біля берега. Чорний або зелений раглу, повільна рівна проводка.'}
};
{
 const curve=(c,p,first)=>{first?c.moveTo(p[0][0],p[0][1]):c.lineTo(p[0][0],p[0][1]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],d=p[i+1],e=p[i+2]||d;c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}};
 // профілі у відсотках довжини: спина та черево
 const S={
  jurel:{top:[[3,1],[10,-6],[24,-11],[40,-12],[60,-8.5],[78,-3],[86,-1.6]],bot:[[86,1.6],[78,3],[60,8],[40,11],[22,10],[9,6],[3,1]],g:['#1d4f58','#4f8f92','#dfeeea','#f8fbf6'],fin:'#c9cfae',tail:[86,99,13,91]},
  bonito:{top:[[2,1],[12,-7],[28,-12.5],[42,-13],[62,-9],[80,-3],[89,-1.3]],bot:[[89,1.3],[80,3],[62,9],[42,12.5],[25,11],[10,6],[2,1]],g:['#13294d','#2f5b86','#cfdde2','#f4f7f5'],fin:'#3c5069',tail:[88,97,16,91]},
  denton:{top:[[3,4],[8,-7],[17,-17],[30,-21],[46,-18],[64,-11],[78,-5],[85,-3.6]],bot:[[85,3.6],[76,5],[60,11],[44,15],[27,16],[13,12],[3,4]],g:['#5d6d92','#b08aa0','#eac2b8','#f7e6dc'],fin:'#dd8b80',tail:[84,99,15,91]},
  palometa:{top:[[4,0],[9,-9],[20,-17],[36,-20.5],[52,-17],[68,-9],[80,-3],[85,-1.8]],bot:[[85,1.8],[80,3],[68,9],[52,17],[36,19.5],[20,16],[9,9],[4,0]],g:['#6d8a92','#bccfd2','#f0f5f3','#ffffff'],fin:'#d7dfd9',tail:[84,99,19,89]},
  lubina:{top:[[2,2],[10,-5],[22,-11],[36,-13],[54,-10.5],[72,-6],[84,-4]],bot:[[84,4],[72,6],[54,10],[36,12],[20,10.5],[9,7],[2,2]],g:['#3f4f57','#8b9c9f','#dfe5e0','#fbfaf4'],fin:'#97a29c',tail:[83,98,12,94]}};
 window.drawFish=(cv,k,W=1000)=>{
  const c=cv.getContext('2d'),s=S[k],u=W/100;cv.width=W;cv.height=W*.62;c.scale(u,u);c.translate(0,31);c.lineJoin='round';
  const fin=(p,col=s.fin,rays=7)=>{c.beginPath();curve(c,p,1);c.closePath();c.fillStyle=col;c.globalAlpha=.92;c.fill();c.globalAlpha=.3;c.strokeStyle='#1a2328';c.lineWidth=.22;c.save();c.clip();const A=p[0],B=p[p.length-1];for(let i=0;i<=rays;i++){const x=A[0]+(B[0]-A[0])*i/rays,y=A[1]+(B[1]-A[1])*i/rays;const up=(p[1][1]<y?-1:1);c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+up*17);c.stroke()}c.restore();c.globalAlpha=1};
  // хвіст
  const [tx,te,th,tn]=s.tail;c.beginPath();c.moveTo(tx-2,-1.6);c.quadraticCurveTo(tx+5,-th*.5,te,-th);c.quadraticCurveTo(tn+1.5,-th*.35,tn,0);c.quadraticCurveTo(tn+1.5,th*.35,te,th);c.quadraticCurveTo(tx+5,th*.5,tx-2,1.6);c.closePath();
  const tg=c.createLinearGradient(0,-th,0,th);if(k=='palometa'){['#15191c','#cfd8d4','#cfd8d4','#15191c'].forEach((q,i)=>tg.addColorStop([0,.4,.6,1][i],q))}else{tg.addColorStop(0,s.fin);tg.addColorStop(1,s.fin)}c.fillStyle=tg;c.fill();
  c.strokeStyle='#1a232855';c.lineWidth=.22;for(let i=-4;i<=4;i++){if(!i)continue;c.beginPath();c.moveTo(tx,i*.3);c.lineTo(te-Math.abs(4-Math.abs(i))*1.6,i*th/4.4);c.stroke()}
  // плавці за тілом
  if(k=='jurel'){fin([[30,-10],[33,-19],[41,-15],[45,-11]]);fin([[47,-11],[51,-16.5],[62,-10.5],[84,-2]],s.fin,14);fin([[52,9],[56,14.5],[66,8.5],[84,2]],s.fin,12)}
  if(k=='bonito'){fin([[27,-11.5],[30,-19],[44,-15],[58,-10]],'#263d58',14);fin([[60,-9],[63,-15],[69,-7]],'#263d58',4);fin([[64,8],[68,14.5],[73,6]],'#8b9aa5',4);for(let i=0;i<7;i++){const x=71+i*2.4,y=-6.4+i*.75;fin([[x,y],[x+1,y-2],[x+2,y+.6]],'#263d58',1);if(i)fin([[x+1.5,-y],[x+2.5,2-y],[x+3.5,-y-.6]],'#8b9aa5',1)}}
  if(k=='denton'){const p=[[25,-19.5]];for(let i=0;i<10;i++){p.push([28+i*3.4,-27+i*.9+(i%2)*1.5])}p.push([67,-17],[72,-8]);fin(p,'#d98f8c',16);fin([[55,12],[57,18.5],[66,14.5],[72,6.5]],'#dd8b80',8);fin([[28,15],[33,24],[41,15]],'#e39a86',5)}
  if(k=='palometa'){fin([[42,-19],[48,-29],[54,-19],[66,-10],[82,-2.4]],s.fin,12);fin([[43,18],[49,28],[55,18],[67,9.5],[82,2.4]],s.fin,12);c.fillStyle='#14181b';for(const q of[-1,1]){c.beginPath();c.ellipse(48.6,q*25.6,2.3,3.6,-q*.35,0,7);c.fill()}}
  if(k=='lubina'){const p=[[31,-12]];for(let i=0;i<7;i++)p.push([33+i*2.6,-20+i*.9+(i%2)*1.4]);p.push([53,-10.5]);fin(p,s.fin,9);fin([[56,-10],[59,-17],[66,-13],[71,-6]],s.fin,8);fin([[58,9],[61,15],[69,10],[72,6]],s.fin,8);fin([[30,11],[34,18],[41,11.5]],'#c9c8b8',5)}
  if(k=='jurel'||k=='bonito')fin([[29,10],[32,16],[37,10.5]],'#dfe2d4',4);
  // тіло
  const body=()=>{c.beginPath();curve(c,s.top,1);curve(c,s.bot);c.closePath()};
  const H=Math.max(...s.bot.map(p=>p[1])),g=c.createLinearGradient(0,-H*1.1,0,H);s.g.forEach((q,i)=>g.addColorStop([0,.3,.58,1][i],q));body();c.fillStyle=g;c.fill();
  c.save();body();c.clip();
  // луска
  c.lineWidth=.16;for(let y=-24;y<24;y+=1.25)for(let x=24+(Math.round(y/1.25)&1)*.8;x<86;x+=1.6){c.strokeStyle=y<-2?'#ffffff22':'#4a5c6022';c.beginPath();c.arc(x,y,.85,-1.2,1.2);c.stroke()}
  if(k=='bonito'){c.strokeStyle='#0c1c38cc';c.lineWidth=.85;for(let i=0;i<9;i++){const y=-12.5+i*1.55;c.beginPath();c.moveTo(27+i*2,y+3.6);c.quadraticCurveTo(50+i*1.5,y+1,80,-7+i*.8);c.stroke()}}
  if(k=='jurel'){c.strokeStyle='#8c9a86';c.lineWidth=1.1;c.setLineDash([.5,.35]);c.beginPath();c.moveTo(23,-6);c.bezierCurveTo(38,-6,42,-.2,54,0);c.lineTo(87,0);c.stroke();c.setLineDash([]);c.fillStyle='#ffe9a066';c.fillRect(24,-1.5,60,1)}
  if(k=='denton'){for(let i=0;i<70;i++){const x=26+(i*37%53),y=-17+(i*23%21);c.fillStyle=i%3?'#3b62b066':'#27385a77';c.beginPath();c.arc(x,y,.42,0,7);c.fill()}}
  if(k=='palometa'){c.fillStyle='#262d31cc';[[31,-6],[38,-5.6],[45,-4.8],[52,-3.6],[59,-2.4]].forEach(([x,y],i)=>{c.beginPath();c.ellipse(x,y,1-.1*i,1.5-.17*i,0,0,7);c.fill()})}
  if(k=='lubina'||k=='palometa'||k=='denton'){c.strokeStyle='#33414655';c.lineWidth=.4;c.beginPath();c.moveTo(22,-H*.42);c.quadraticCurveTo(50,-H*.42,86,0);c.stroke()}
  const gl=c.createLinearGradient(0,-H*.35,0,H*.35);gl.addColorStop(0,'#fff0');gl.addColorStop(.5,'#ffffff66');gl.addColorStop(1,'#fff0');c.fillStyle=gl;c.fillRect(0,-H*.35,90,H*.7);
  // зябра
  const gx=k=='denton'?25:22;c.strokeStyle='#25323877';c.lineWidth=.55;c.beginPath();c.moveTo(gx-2,-H*.62);c.quadraticCurveTo(gx+4,0,gx-3,H*.7);c.stroke();c.lineWidth=.35;c.beginPath();c.moveTo(gx-6,-H*.35);c.quadraticCurveTo(gx-2,H*.1,gx-7,H*.55);c.stroke();
  if(k=='jurel'||k=='lubina'){c.fillStyle='#161d21cc';c.beginPath();c.ellipse(gx,-H*.36,1.2,1.5,0,0,7);c.fill()}
  c.restore();body();c.strokeStyle='#17242a88';c.lineWidth=.35;c.stroke();
  // грудний плавець, рот, око
  const fy=k=='denton'?3:1.5;fin([[gx+2,fy-1.5],[gx+10,fy-1],[gx+15,fy+3],[gx+7,fy+4],[gx+2,fy+2]],k=='denton'?'#e79c86':k=='bonito'?'#40546a':'#cdd3c4',4);
  const m=s.top[0],ml={jurel:6,bonito:10,denton:9,palometa:4,lubina:10}[k];c.strokeStyle='#2a2f33';c.lineWidth=.55;c.beginPath();c.moveTo(m[0],m[1]);c.quadraticCurveTo(m[0]+ml*.5,m[1]+1,m[0]+ml,m[1]+(k=='denton'?1.6:2.4));c.stroke();
  if(k=='denton'){c.fillStyle='#fff';for(const x of[4.6,6])  {c.beginPath();c.moveTo(x-.5,4.3);c.lineTo(x+.5,4.4);c.lineTo(x,6.2);c.fill()}}
  const e={jurel:[11.5,-2.2,2.5],bonito:[12,-2,1.7],denton:[16.5,-7,2.3],palometa:[11.5,-3.6,2.2],lubina:[13,-3.2,1.9]}[k];
  c.fillStyle=k=='denton'?'#e5b75c':'#e8e2bd';c.beginPath();c.arc(...e,0,7);c.fill();c.fillStyle='#0b0f12';c.beginPath();c.arc(e[0],e[1],e[2]*.6,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(e[0]-.5,e[1]-.6,e[2]*.18,0,7);c.fill();
  return cv};
}
const COLS={pearl:['Перламутр','#f3efe6','#c9d6dc'],blue:['Синій','#3b83c9','#dcebf2'],green:['Зелений','#4c9a4c','#e9efc4'],pink:['Рожевий','#f08bab','#fbe3e6'],black:['Чорний','#23222a','#7c2030']};
/* раглу: силіконовий вугор з хвостиком-веслом, голова праворуч у (x,y) */
function drawRaglou(c,x,y,L,col,t=0,dir=1){
 const n=16,p=[];for(let i=0;i<=n;i++){const q=i/n;p.push([x-dir*q*L,y+Math.sin(t*9-q*6)*L*.055*q])}
 const w=q=>L*(q<.12?.035+q*.35:q<.72?.077-(q-.12)*.075:q<.84?.032:.032+(q-.84)*.38*(1-(q-.84)/.32));
 const g=c.createLinearGradient(0,y-L*.08,0,y+L*.08);g.addColorStop(.25,COLS[col][1]);g.addColorStop(.75,COLS[col][2]);
 c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]-w(i/n)));for(let i=n;i>=0;i--)c.lineTo(p[i][0],p[i][1]+w(i/n));c.closePath();c.fillStyle=g;c.fill();
 c.strokeStyle='#cfd6d8';c.lineWidth=Math.max(1,L*.018);c.beginPath();c.moveTo(x-dir*L*.42,y);c.lineTo(x-dir*L*.5,y-L*.09);c.arc(x-dir*L*.45,y-L*.1,L*.05,dir>0?Math.PI:0,dir>0?-.3:Math.PI+.3,dir<0);c.stroke();
 c.fillStyle='#111';c.beginPath();c.arc(x-dir*L*.07,y-L*.02,Math.max(1,L*.017),0,7);c.fill()}
