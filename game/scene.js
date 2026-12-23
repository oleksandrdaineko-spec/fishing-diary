/* Сцена: справжні фотографії місць, рухома вода поверх них, вудилище, ліска й сплески.
   x — праворуч, z — на глядача, y — вгору, метри; рибалка стоїть у (0,0), центр фото — напрям -z */
const Scene=(()=>{
 const T=THREE,V=(...a)=>new T.Vector3(...a),C=h=>new T.Color(h);
 // hf — скільки радіан по горизонту займає фото; hz — рядок горизонту; poly — контур води у частках кадру
 const SPOTS={
  ali:{n:'Аліканте',h:.05,y:2,rock:1,hf:2,w:3840,ht:2100,hz:0.4767,poly:[0.0,0.5261,0.0395,0.5165,0.1105,0.5011,0.1816,0.4857,0.2211,0.4837,0.5789,0.4789,0.8053,0.4751,1.0,0.4741,1,1,0,1],note:'Мол біля пляжу Постігет: попереду набережна, замок Санта-Барбара й Сьєрра-Гросса.',depth:d=>Math.min(9,1.6+d*.1)},
  gab:{n:'Сан-Габріель',y:1.7,rock:.4,hf:1.6,w:2880,ht:1900,hz:0.3263,pos:[
   {n:'Початок',h:.02,poly:[0,0.3641,0,0.3768,0.0651,0.4273,0.112,0.481,0.1703,0.5205,0.1693,0.5253,0.1755,0.5237,0.2068,0.5474,0.2536,0.5679,0.2995,0.5948,0.3703,0.6216,0.3714,0.6264,0.3745,0.6232,0.3807,0.6343,0.3859,0.6359,0.3901,0.6311,0.3943,0.6359,0.4026,0.6311,0.4547,0.6532,0.4682,0.6675,0.4818,0.6659,0.4839,0.669,0.4818,0.6722,0.4964,0.6769,0.4984,0.6817,0.5151,0.6927,0.5286,0.6927,0.587,0.7227,0.6234,0.7528,0.6755,0.7559,0.7057,0.7954,0.762,0.8254,0.7974,0.8507,0.8193,0.8807,0.8276,0.9171,0.8068,0.9502,0.8141,0.9882,0.8099,1,1,1,1,0.3294,0.3891,0.3294],depth:d=>Math.min(4.5,1.3+d*.035),loc:{lubina:1.5,palometa:1.3,jurel:.5,bonito:.08,denton:.05,calamar:.1},note:'Пірс Espigón Alberto Nieto López, початок біля гирла рамбли. Мілко: сібас і паломета.'},
   {n:'Середина',h:-.12,poly:[0,0.372,0,0.5711,0.0536,0.5964,0.0984,0.6232,0.1443,0.6422,0.1651,0.6469,0.1714,0.6532,0.1745,0.6517,0.1755,0.6564,0.1807,0.6548,0.188,0.6659,0.1953,0.6627,0.2068,0.6659,0.2109,0.6627,0.2651,0.6864,0.2755,0.6991,0.2828,0.7022,0.2859,0.6975,0.2932,0.7022,0.2911,0.7054,0.3057,0.7085,0.3089,0.7148,0.3255,0.7259,0.3401,0.7259,0.4005,0.7575,0.4391,0.7891,0.4932,0.7923,0.5245,0.8333,0.6068,0.8807,0.6214,0.8918,0.6411,0.9186,0.6526,0.9613,0.6339,0.9897,0.6307,1,1,1,1,0.3294,0.4776,0.331,0.1401,0.3626],depth:d=>Math.min(6,2+d*.045),loc:{lubina:1.2,palometa:1.5,jurel:.8,bonito:.25,denton:.15,calamar:.25},note:'Пірс Espigón Alberto Nieto López, середина. Паломета й сібас, у сутінках ставрида.'},
   {n:'Біля маяка',h:-.2,poly:[1,0.3294,0.5891,0.331,0.1891,0.3689,0,0.3815,0,0.7133,0.0203,0.7212,0.0401,0.7733,0.0672,0.7812,0.1026,0.8065,0.1297,0.8318,0.1484,0.8081,0.2068,0.8081,0.2339,0.8191,0.2484,0.8697,0.2922,0.8997,0.3401,0.9013,0.3641,0.9313,0.4328,0.9202,0.4495,0.9645,0.5172,1,1,1],depth:d=>Math.min(8,3+d*.06),loc:{lubina:1,palometa:1.3,jurel:1.2,bonito:.6,denton:.3,calamar:.5},note:'Пірс Espigón Alberto Nieto López, край біля маяка. Найглибше: ставрида, паломета, часом боніто й кальмар.'}]},
  m14:{n:'Muelle 14',h:.42,y:2.4,rock:1,hf:2.2,w:3200,ht:1440,hz:0.5507,poly:[0.2553,0.5745,0.3511,0.5745,0.5,0.5745,0.5053,0.5579,0.6809,0.5414,0.8511,0.5461,1.0,0.5532,1.0,1.0,0.7106,1.0,0.5957,0.8865,0.4894,0.7896,0.3723,0.6879,0.2787,0.6052],note:'Порт Аліканте, глибока вода. Вид з портової набережної: вільного фото з самого причалу 14 не знайшлося. У житті доступ туди може бути обмежений.',depth:d=>Math.min(14,3.5+d*.24)},
  ec:{n:'Кампельйо, хвилеріз',h:0,y:2.8,rock:1,hf:1.6,w:2880,ht:1910,hz:0.4408,poly:[0.0,0.4412,1.0,0.4412,1.0,0.9365,0.9474,0.9047,0.8947,0.8825,0.8421,0.8666,0.7684,0.8539,0.6737,0.8222,0.5895,0.7936,0.4737,0.7714,0.3474,0.7412,0.3158,0.7333,0.2526,0.7222,0.1579,0.6984,0.0632,0.6841,0.0,0.6809],note:'Східний хвилеріз порту Ель-Кампельйо, вид на місто. Місце кальмара: сутінки або ніч, пахаріта біля дна.',depth:d=>Math.min(11,2.6+d*.16)}};
 const TIMES={
  dawn:{n:'Світанок',sun:[.6,.35,-.5],sunc:'#ffcfa6',si:2.3,amb:1.5,sky:'#c3c9dd',spark:[1,.86,.7],k:.5,tint:'#efe0d6'},
  day:{n:'День',sun:[.35,.8,.5],sunc:'#fff3dc',si:2.8,amb:1.7,sky:'#d5e6f2',spark:[1,1,1],k:.4,tint:'#ffffff'},
  dusk:{n:'Захід',sun:[-.7,.3,-.5],sunc:'#ff9d68',si:2,amb:1,sky:'#a48fb4',spark:[1,.72,.42],k:.5,tint:'#c79a8e'},
  night:{n:'Ніч',sun:[-.3,.5,.6],sunc:'#b9c6e6',si:.7,amb:.45,sky:'#56688f',spark:[1,.8,.5],k:.16,tint:'#76829c'}};
 const cv=document.getElementById('view');
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.autoClear=false;
 const S=new T.Scene(),VS=new T.Scene(),BG=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.5,3000),vcam=new T.PerspectiveCamera(56,1,.02,30),flat=new T.Camera();
 const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight(0xffffff,0x8a7a62,1),vsun=sun.clone(),vh=hemi.clone();S.add(sun,hemi);VS.add(vsun,vh);
 let spot=SPOTS.ali,time=TIMES.day,sk='ali',tk='day';const yaw={h:0,p:0};
 const eye=()=>spot.y+1.65,kv=s=>s.w/s.hf/s.ht;
 // маска води: одна й та сама для шейдера й для ігрової логіки
 const MW=512,MH=320,masks={};
 const mask=k=>masks[k]||(masks[k]=(()=>{const s=spot,c=document.createElement('canvas');c.width=MW;c.height=MH;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,MW,MH);g.fillStyle='#fff';g.beginPath();for(let i=0;i<s.poly.length;i+=2)g.lineTo(s.poly[i]*MW,s.poly[i+1]*MH);g.fill();const d=g.getImageData(0,0,MW,MH).data,a=new Uint8Array(MW*MH);for(let i=0;i<a.length;i++)a[i]=d[i*4];const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;return{a,t}})());
 const wet=(h,D)=>{const u=.5+h/spot.hf,v=Math.min(.997,spot.hz+eye()/D*kv(spot));if(u<0||u>=1)return false;return mask(sk).a[(v*MH|0)*MW+(u*MW|0)]>127};
 const sc={},shoreAt=h=>{const q=Math.round(h*100),k=sk+q;if(sc[k]!=null)return sc[k];const lim=eye()*kv(spot)/(1-spot.hz);let D=Math.max(4,lim);while(D<60&&!wet(q/100,D))D+=.4;return sc[k]=D};
 const ang=(x,z)=>Math.atan2(x,-z),isLand=(x,z)=>!wet(ang(x,z),Math.max(Math.hypot(x,z),shoreAt(ang(x,z))-.5))||Math.hypot(x,z)<shoreAt(ang(x,z))-.6;
 const off=(x,z)=>isLand(x,z)?0:Math.max(.4,Math.hypot(x,z)-shoreAt(ang(x,z))+1);
 // тло: фото + рух води
 const px=new T.DataTexture(new Uint8Array([7,52,63,255]),1,1);px.needsUpdate=true;
 const U={t:{value:0},ph:{value:px},mk:{value:px},g:{value:new T.Vector4(2,.5,1,4)},v:{value:new T.Vector4(1,1,0,0)},lod:{value:0},spark:{value:V(1,1,1)},k:{value:.4},fade:{value:0}};
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 s;void main(){s=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 s;uniform float t,lod,k,fade;uniform sampler2D ph,mk;uniform vec4 g,v;uniform vec3 spark;
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 vec3 P(vec2 u){return textureLod(ph,vec2(u.x,1.-u.y),lod).rgb;}
 float M(vec2 u){return texture2D(mk,vec2(u.x,1.-u.y)).r;}
 vec2 toUv(vec2 w){return vec2(.5+atan(w.x,-w.y)/g.x,g.y+g.w/length(w)*g.z);}
 void main(){vec3 d=vec3(s.x*v.x,s.y*v.y,-1.);float c=cos(v.z),q=sin(v.z);d=vec3(d.x,d.y*c-d.z*q,d.y*q+d.z*c);
  float az=atan(d.x,-d.z)+v.w,te=d.y/length(d.xz);vec2 u=vec2(.5+az/g.x,g.y-te*g.z);vec3 o=P(u);float m=te<-.0006?smoothstep(.45,.9,M(u)):0.;
  if(m>0.){float D=g.w/-te;vec2 w=D*vec2(sin(az),-cos(az));float nr=1./(1.+D*.012);
   vec2 fl=vec2(.42,.3);float T=5.2,p0=t/T+ns(w*.22)*1.7,a=fract(p0),b=fract(p0+.5);
   vec2 j=(vec2(ns(w*.9+t*vec2(.5,.35)),ns(w*.9+31.-t*vec2(.4,.5)))-.5)*.26+(vec2(ns(w*3.1-t*vec2(.9,.6)),ns(w*3.1+17.+t*vec2(.7,.9)))-.5)*.08*nr;
   vec2 ua=toUv(w-fl*(a-.5)*T*.62+j),ub=toUv(w-fl*(b-.5)*T*.62+j);
   vec3 ca=mix(o,P(ua),smoothstep(.45,.9,M(ua))),cb=mix(o,P(ub),smoothstep(.45,.9,M(ub)));float wb=abs(2.*a-1.);vec3 r=mix(ca,cb,wb);
   float sw=(ns(w*vec2(.16,.3)+t*vec2(.16,.3))-.5)*.3+(ns(w*vec2(.7,1.2)+t*vec2(-.3,.7))-.5)*.2*nr;
   vec2 q1=w*vec2(3.2,5.6)+j*3.+t*vec2(.5,.9),q2=w*vec2(8.,14.)-t*vec2(1.1,1.5);float rg=(1.-abs(2.*ns(q1)-1.))*.6+(1.-abs(2.*ns(q2+ns(q1)*2.)-1.))*.4;r*=1.+sw+(rg-.62)*.75*smoothstep(34.,6.,D)*nr;
   float L=dot(r,vec3(.3,.6,.1)),gl=ns(w*2.3+t*vec2(.8,1.1))*ns(w*5.7-t*vec2(1.3,.9));gl=smoothstep(.6,.9,gl)*nr*(.35+L)*smoothstep(5.,24.,D)*(1.-smoothstep(30.,110.,D));
   r+=spark*gl*k;o=mix(o,r,m);}
  o+=(h2(gl_FragCoord.xy+fract(t)*61.)-.5)*.012;gl_FragColor=vec4(mix(vec3(.02,.12,.15),o,fade),1.);}`}));bg.frustumCulled=false;BG.add(bg);
 // вудилище
 const rod=new T.Group();VS.add(rod);const RL=2.5,rg=new T.CylinderGeometry(.0022,.0085,1,7,24,true),rp=rg.attributes.position,base=rp.array.slice();
 const rm=new T.Mesh(rg,new T.MeshPhongMaterial({color:0x12191d,specular:0x9fb4bd,shininess:70}));rm.frustumCulled=false;rod.add(rm);
 const part=(g,c,x,y,z,rx=0,rz=0)=>{const m=new T.Mesh(g,new T.MeshPhongMaterial({color:c,specular:0x8a979c,shininess:60}));m.position.set(x,y,z);m.rotation.set(rx,0,rz);rod.add(m);return m};
 part(new T.CylinderGeometry(.013,.014,.3,12),0x17191b,0,.02,0);part(new T.CylinderGeometry(.0135,.0135,.02,12),0xff6a3d,0,.18,0);
 part(new T.CylinderGeometry(.006,.006,.07,8),0x3b4449,0,.05,-.045,Math.PI/2);const spool=part(new T.CylinderGeometry(.028,.028,.04,20),0xd8dee0,0,.09,-.095);part(new T.CylinderGeometry(.024,.024,.028,20),0xd6f05a,0,.09,-.095);part(new T.CylinderGeometry(.031,.026,.045,20),0x2b3439,0,.045,-.095);
 const crank=new T.Group();crank.position.set(-.02,.04,-.095);rod.add(crank);{const a=new T.Mesh(new T.BoxGeometry(.006,.075,.009),new T.MeshLambertMaterial({color:0xaeb7ba}));a.position.set(-.028,.03,0);const k=new T.Mesh(new T.SphereGeometry(.012,10,8),new T.MeshLambertMaterial({color:0x17191b}));k.position.set(-.045,.066,0);const x=new T.Mesh(new T.CylinderGeometry(.004,.004,.04,6),a.material);x.rotation.z=1.57;x.position.x=-.012;crank.add(a,k,x)}
 const rings_=[];for(const t of[.28,.42,.55,.67,.78,.88,1]){const m=new T.Mesh(new T.TorusGeometry(.016*(1.25-t),.0016,6,14),new T.MeshLambertMaterial({color:0xaab3b6}));rod.add(m);rings_.push([t,m])}
 const RS={pitch:.55,yaw:-.12,bend:0,bx:0};let tip=V(0,0,0);
 const bendAt=t=>{const b=RS.bend*t*t*.9,y=RL*(t-RS.bend*RS.bend*.32*t*t*t);return[RS.bx*t*t*.5,y,-b*RL*.62]};
 const poseRod=on=>{lim(!on);cam.rotation.set(yaw.p,-yaw.h,0);cam.updateMatrixWorld(true);for(let i=0;i<rp.count;i++){const t=base[i*3+1]+.5,b=bendAt(t);rp.setXYZ(i,base[i*3]+b[0],b[1],base[i*3+2]+b[2])}rp.needsUpdate=true;rings_.forEach(([t,m])=>{const b=bendAt(t);m.position.set(b[0],b[1],b[2]-.016);m.rotation.x=1.57-RS.bend*t});
  const nar=cam.aspect<.8;rod.position.set(nar?.15:.3,nar?-.44:-.4,-.78);rod.rotation.set(-(1.57-RS.pitch)*1,0,RS.yaw,'YXZ');rod.updateMatrixWorld(true);tip=rod.localToWorld(V(...bendAt(1)));{const q=Math.tan(cam.fov*Math.PI/360)/Math.tan(vcam.fov*Math.PI/360);tip.x*=q;tip.y*=q}tip.applyMatrix4(cam.matrixWorld)};
 // ліска, приманка, сплески
 const LN=26,lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(LN*3),3));const line=new T.Line(lg,new T.LineBasicMaterial({color:0xf3f7d8,transparent:true,opacity:.8}));line.frustumCulled=false;S.add(line);
 const setLine=(p,sag,on)=>{line.visible=on;if(!on)return;const a=lg.attributes.position,py=Math.max(.01,p.y);for(let i=0;i<LN;i++){const t=i/(LN-1);a.setXYZ(i,tip.x+(p.x-tip.x)*t,Math.max(.01,tip.y+(py-tip.y)*t-Math.sin(t*3.14159)*sag),tip.z+(p.z-tip.z)*t)}a.needsUpdate=true};
 const bob=new T.Group();{const m=c=>new T.MeshPhongMaterial({color:c,specular:0xffffff,shininess:80}),a=new T.Mesh(new T.SphereGeometry(.05,16,12),m(0xff5a2c));a.scale.set(.8,2,.8);const b=new T.Mesh(new T.SphereGeometry(.041,14,10,0,6.3,0,1.6),m(0xffffff));b.scale.set(1,2.5,1);b.position.y=.01;const c=new T.Mesh(new T.CylinderGeometry(.006,.006,.16,6),m(0xdddddd));c.position.y=.15;bob.add(a,b,c)}S.add(bob);bob.visible=false;
 const fts={},ftex=k=>fts[k]||(fts[k]=(()=>{const t=new T.CanvasTexture(drawFish(document.createElement('canvas'),k,700));t.colorSpace=T.SRGBColorSpace;return t})());
 const fish=new T.Mesh(new T.PlaneGeometry(1,.62,12,1),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,alphaTest:.05}));fish.visible=false;S.add(fish);
 const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.4,'#fffc');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32);return new T.CanvasTexture(c)})();
 const PN=140,pg=new T.BufferGeometry(),pp=new Float32Array(PN*3),pv=[],pl=new Float32Array(PN);for(let i=0;i<PN;i++){pp[i*3+1]=-9;pv.push([0,0,0])}pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));const pts=new T.Points(pg,new T.PointsMaterial({map:dot,color:0xffffff,size:.11,transparent:true,opacity:.8,depthWrite:false}));pts.frustumCulled=false;S.add(pts);let pi=0;
 const rip=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.RingGeometry(.92,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-1.5708;m.position.y=.03;S.add(m);rip.push({m,a:9})}let ri=0;
 const splash=(x,z,k=1)=>{for(let i=0;i<22*k;i++){const a=Math.random()*6.28,s=Math.random()*1.3*k;pv[pi]=[Math.cos(a)*s,1.5+Math.random()*2.6*k,Math.sin(a)*s];pg.attributes.position.setXYZ(pi,x,.05,z);pl[pi]=1;pi=(pi+1)%PN}ripple(x,z)};
 const ripple=(x,z)=>{const r=rip[ri=(ri+1)%6];r.m.position.set(x,.03,z);r.a=0};
 // чорнило кальмара
 const inkM=new T.Mesh(new T.CircleGeometry(1,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float a;void main(){float r=length(u)*(1.+.18*sin(atan(u.y,u.x)*5.)+.1*sin(atan(u.y,u.x)*9.+2.));gl_FragColor=vec4(.02,.015,.02,a*smoothstep(1.,.1,r));}'}));inkM.rotation.x=-1.5708;inkM.visible=false;S.add(inkM);let inkA=9;
 const ink=(x,z)=>{inkM.position.set(x,.02,z);inkA=0;inkM.visible=true};
 // фото: завантаження за потреби
 const ld=new T.TextureLoader(),TX={},order=[];let want='',ready=false,onready=null;
 const load=k=>TX[k]||(TX[k]=new Promise((ok,no)=>ld.load(`photos/${k}.webp`,t=>{t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;ok(t)},undefined,()=>{delete TX[k];no(new Error(k))})));
 const show=()=>Promise.resolve().then(()=>{const k=sk+'_'+tk;if(want===k)return;want=k;ready=false;const s=spot,m=mask(sk).t;load(k).then(t=>{if(want!==k)return;U.ph.value=t;U.mk.value=m;U.g.value.set(s.hf,s.hz,kv(s),s.y+1.65);U.fade.value=0;ready=true;order.splice(order.indexOf(k)>=0?order.indexOf(k):order.length,1);order.push(k);while(order.length>3){const o=order.shift();TX[o]?.then(q=>q.dispose());delete TX[o]}size();onready?.(true)},()=>{if(want===k){want='';onready?.(false)}})});
 const setSpot=(k,i=0)=>{const b=SPOTS[k],p=b.pos&&(b.pos[i]||b.pos[0]);spot=p?{...b,...p,n:b.n}:b;sk=p?k+b.pos.indexOf(p):k;cam.position.set(0,eye(),0);yaw.h=spot.h;yaw.p=0;show();size()};
 const setTime=k=>{tk=k;const t=time=TIMES[k],s=V(...t.sun).normalize();for(const[l,h]of[[sun,hemi],[vsun,vh]]){l.color.set(t.sunc);l.intensity=t.si;h.color.set(t.sky);h.intensity=t.amb}sun.position.copy(s).multiplyScalar(100);U.spark.value.set(...t.spark);U.k.value=t.k;fish.material.color.set(t.tint);line.material.opacity=k==='night'?.45:.75;pts.material.color.set(t.tint);rip.forEach(r=>r.m.material.color.set(t.tint));show()};
 let ratio=Math.min(devicePixelRatio||1,2),slow=0,W=1,H=1;
 // поле зору підбираємо так, щоб кадр не виходив за межі фото
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(ratio);R.setSize(W,H,false);const as=W/H,k=kv(spot),up=Math.atan(spot.hz/k),dn=Math.atan((1-spot.hz)/k);
  const q=Math.min(Math.tan((as<.8?52:46)*Math.PI/360),Math.tan((up+dn)/2*.985),Math.tan(Math.min(1.45,spot.hf/2*.9))/as);cam.fov=Math.atan(q)*360/Math.PI;cam.aspect=vcam.aspect=as;vcam.fov=as<.8?68:56;cam.updateProjectionMatrix();vcam.updateProjectionMatrix();
  U.v.value.x=q*as;U.v.value.y=q;U.lod.value=Math.max(0,Math.log2(spot.w/spot.hf*q*2/(H*ratio)))};addEventListener('resize',size);
 const lim=menu=>{const k=kv(spot),f=cam.fov*Math.PI/360,lo=f-Math.atan((1-spot.hz)/k)+.004,hi=Math.atan(spot.hz/k)-f-.004;if(!menu)yaw.p=Math.max(lo,Math.min(Math.max(lo,hi),yaw.p));const a=Math.max(0,spot.hf/2-Math.atan(U.v.value.x)*1.05);yaw.h=Math.max(-a,Math.min(a,yaw.h))};
 const frame=(dt,t,on)=>{U.t.value=t%5000;cam.rotation.set(yaw.p,-yaw.h,0);cam.updateMatrixWorld(true);rod.visible=on;U.v.value.z=yaw.p;U.v.value.w=yaw.h;if(ready)U.fade.value=Math.min(1,U.fade.value+dt*2.4);
  vsun.position.set(...time.sun).normalize().applyQuaternion(cam.quaternion.clone().invert());
  for(let i=0;i<PN;i++)if(pl[i]>0){pl[i]-=dt;const v=pv[i],a=pg.attributes.position;v[1]-=9*dt;a.setXYZ(i,a.getX(i)+v[0]*dt,a.getY(i)+v[1]*dt,a.getZ(i)+v[2]*dt);if(a.getY(i)<0||pl[i]<=0){a.setY(i,-9);pl[i]=0}}pg.attributes.position.needsUpdate=true;
  for(const r of rip){r.a+=dt;r.m.visible=r.a<2;r.m.scale.setScalar(.2+r.a*1.1);r.m.material.opacity=Math.max(0,.34-r.a*.17)}
  if(inkM.visible){inkA+=dt;inkM.scale.setScalar(.5+Math.sqrt(inkA)*.9);inkM.material.uniforms.a.value=Math.max(0,.85-inkA*.16);if(inkA>5.3)inkM.visible=false}
  R.clear();R.render(BG,flat);R.render(S,cam);if(on){R.clearDepth();R.render(VS,vcam)}
  slow=dt>.034?slow+1:Math.max(0,slow-1);if(slow>50&&ratio>.8){ratio=Math.max(.75,ratio*.8);slow=0;size()}};
 return{SPOTS,TIMES,cv,cam,yaw,RS,poseRod,tip:()=>tip,setLine,bob,fish,ftex,splash,ripple,ink,isLand,off,shoreAt,setSpot,setTime,frame,crank,spool,get spot(){return spot},get ready(){return ready},get tint(){return time.tint},set onready(f){onready=f},V}})();
