/* Сцена: реальні берег, рельєф, будівлі та супутниковий знімок Аліканте. x — схід, z — південь, y — вгору, метри */
const Scene=(()=>{
 const W=window.WORLD,T=THREE;
 const dec=(s)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Int16Array(a.buffer)};
 const SPOTS={
  ali:{n:'Аліканте',x:742,z:-760.5,h:10,y:2.3,wet:3,rock:1,near:[.62,.57,.49],note:'Кам’яний мол біля пляжу Постігет, просто під замком Санта-Барбара.',depth:d=>Math.min(9,1.4+d*.1)},
  gab:{n:'Сан-Габріель',x:-1961,z:794,h:84,y:1,wet:13,rock:0,near:[.74,.64,.48],note:'Мілкий піщаний пляж на південь від порту. На сході видно термінали й замок.',depth:d=>Math.min(7,.35+d*.055)},
  m14:{n:'Muelle 14',x:-316,z:763,h:2,y:2.6,wet:1,rock:1,near:[.6,.58,.54],note:'Порт: кінець зовнішнього молу за круїзним терміналом. У житті доступ може бути обмежений: спитай в адміністрації порту.',depth:d=>Math.min(14,3.5+d*.24)}};
 const V=(...a)=>new T.Vector3(...a),C=h=>new T.Color(h);
 const TIMES={
  dawn:{n:'Світанок',sun:[.95,.13,.28],zen:'#4d7fae',hor:'#f6c3a0',glow:'#ff9a5a',sunc:'#ffb27a',si:2.1,amb:1.15,sky:'#a9bbd8',deep:'#0d3a4c',shal:'#3f8f8c',night:0},
  day:{n:'День',sun:[.35,.8,.5],zen:'#1f6fc0',hor:'#bcdcec',glow:'#ffffff',sunc:'#fff3dc',si:2.7,amb:1.5,sky:'#cfe3f2',deep:'#06435e',shal:'#2ba7a3',night:0},
  dusk:{n:'Захід',sun:[-.93,.11,.1],zen:'#3f5688',hor:'#f2a27c',glow:'#ff7a3c',sunc:'#ff9560',si:2,amb:1.05,sky:'#a99cc4',deep:'#15344f',shal:'#3f7f86',night:.35},
  night:{n:'Ніч',sun:[.5,.5,.55],zen:'#050d1f',hor:'#22304d',glow:'#9db4dc',sunc:'#9fb6e6',si:.45,amb:.42,sky:'#4c628c',deep:'#03121d',shal:'#0c3540',night:1}};
 const cv=document.getElementById('view');
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.autoClear=false;
 const S=new T.Scene(),VS=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.5,90000);cam.rotation.order='YXZ';
 const vcam=new T.PerspectiveCamera(58,1,.02,30);
 S.fog=new T.FogExp2(0xffffff,.000036);
 const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight(0xffffff,0x8a7a62,1);S.add(sun,sun.target,hemi);
 const vsun=new T.DirectionalLight(0xffffff,2),vh=new T.HemisphereLight(0xffffff,0x8a7a62,1.2);VS.add(vsun,vh);
 const tl=new T.TextureLoader(),tex=(u,srgb)=>{const t=tl.load(u);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 const sat=tex(W.sat,1),dist=tex(W.dist);
 const [X0,X1,Z0,Z1]=W.b;
 // берег: відстань і «чи суша»
 const rings=[];W.land.forEach(p=>[p.o,...p.h].forEach(r=>rings.push(r.p)));
 const segs=[];for(const p of rings)for(let i=0,n=p.length;i<n;i+=2)segs.push([p[i],p[i+1],p[(i+2)%n],p[(i+3)%n]]);
 const isLand=(x,z)=>{let c=false;for(const[a,b,d,e]of segs)if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c;return c};
 const coast=(x,z)=>{let m=1e12;for(const[a,b,d,e]of segs){const u=d-a,v=e-b,l=u*u+v*v||1,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l)),q=x-a-t*u,w=z-b-t*v,k=q*q+w*w;if(k<m)m=k}return Math.sqrt(m)};
 // матеріал землі: супутник здалеку, пісок/бетон поруч
 const gu={uP:{value:new T.Vector2()},uN:{value:new T.Color()}};
 const NOISE='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
 const noflip=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
 const ground=new T.MeshLambertMaterial({map:sat,side:T.DoubleSide});
 ground.onBeforeCompile=s=>{noflip(s);Object.assign(s.uniforms,gu);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=position;');
  s.fragmentShader='varying vec3 vW;uniform vec2 uP;uniform vec3 uN;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float dn=distance(vW.xz,uP);float g1=ns(vW.xz*.6)*.5+ns(vW.xz*4.)*.3+ns(vW.xz*22.)*.2;
  diffuseColor.rgb=mix(uN*(.62+.6*g1),diffuseColor.rgb*(.86+.28*g1),smoothstep(60.,420.,dn));if(vW.y<.25)diffuseColor.rgb*=.62;`)};
 const uvs=(x,z)=>[(x-X0)/(X1-X0),1-(z-Z0)/(Z1-Z0)];
 const mesh=(pos,uv,idx,mat,nor)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(idx)g.setIndex(idx);if(nor)g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));else g.computeVertexNormals();const m=new T.Mesh(g,mat);m.frustumCulled=false;S.add(m);return m};
 const PL=1.8;
 {// плато берега та схил до води
  const pos=[],uv=[],idx=[],nor=[],add=(x,y,z,n)=>{pos.push(x,y,z);uv.push(...uvs(x,z));nor.push(...n);return pos.length/3-1};
  for(const p of W.land){const v2=r=>{const a=[];for(let i=0;i<r.p.length;i+=2)a.push(new T.Vector2(r.p[i],r.p[i+1]));return a};
   const o=v2(p.o),h=p.h.map(v2),f=T.ShapeUtils.triangulateShape(o,h),b=pos.length/3;[o,...h].flat().forEach(q=>add(q.x,PL,q.y,[0,1,0]));f.forEach(t=>idx.push(b+t[0],b+t[1],b+t[2]));
   for(const[r,k]of[[o,p.o.k],...h.map((q,i)=>[q,p.h[i].k])]){const n=r.length,ar=T.ShapeUtils.area(r)>0?1:-1,hole=r!==o?-1:1,out=[];
    for(let i=0;i<n;i++){const a=r[(i+n-1)%n],c=r[(i+1)%n];let nx=(c.y-a.y),nz=-(c.x-a.x);const l=Math.hypot(nx,nz)||1;out.push([nx/l*ar*hole,nz/l*ar*hole])}
    for(let i=0;i<n;i++){const j=(i+1)%n,e=q=>[.4,18,3.5,7][k[q]];const A=r[i],B=r[j],oa=out[i],ob=out[j],dy=k[i]=='1'?.95:.35,nn=[oa[0]*(1-dy),dy,oa[1]*(1-dy)];
     const a=add(A.x,PL,A.y,nn),bb=add(B.x,PL,B.y,nn),c=add(A.x+oa[0]*e(i),-.6,A.y+oa[1]*e(i),nn),d=add(B.x+ob[0]*e(j),-.6,B.y+ob[1]*e(j),nn);idx.push(a,bb,c,bb,d,c)}}}
  mesh(pos,uv,idx,ground,nor)}
 const {nx,nz}=W,H0=dec(W.H),H=new Float32Array(nx*nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let s=0,n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const p=i+a,q=j+b;if(p<0||q<0||p>=nx||q>=nz)continue;const w=(a?1:2)*(b?1:2);s+=H0[q*nx+p]*w;n+=w}const c=H0[j*nx+i]/10;H[j*nx+i]=c<=0?c:Math.max(c*.3+s/n/10*.7,0)}
 const ht=(x,z)=>{const u=(x-X0)/(X1-X0)*(nx-1),v=(z-Z0)/(Z1-Z0)*(nz-1),i=Math.max(0,Math.min(nx-2,u|0)),j=Math.max(0,Math.min(nz-2,v|0)),a=u-i,b=v-j,k=j*nx+i;return Math.max(PL,(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+nx]*(1-a)+H[k+nx+1]*a)*b)};
 {const pos=[],uv=[],idx=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(X1-X0)*i/(nx-1),z=Z0+(Z1-Z0)*j/(nz-1);pos.push(x,H[j*nx+i],z);uv.push(...uvs(x,z));if(i&&j){const a=j*nx+i;if(Math.max(H[a],H[a-1],H[a-nx],H[a-nx-1])>0)idx.push(a-nx-1,a-1,a-nx,a-nx,a-1,a)}}mesh(pos,uv,idx,ground)}
 {const F=dec(W.F),{fx,fz}=W,[a0,a1,c0,c1]=W.fb,pos=[],col=[],idx=[];for(let j=0;j<fz;j++)for(let i=0;i<fx;i++){const h=F[j*fx+i]/4,x=a0+(a1-a0)*i/(fx-1),z=c0+(c1-c0)*j/(fz-1);pos.push(x,h<-150?-150:h,z);const t=Math.min(1,Math.max(0,h/900));col.push(.46-.14*t,.4-.08*t,.29-.03*t);if(i&&j){const a=j*fx+i;if(Math.max(F[a],F[a-1],F[a-fx],F[a-fx-1])>-60*4)idx.push(a-fx-1,a-1,a-fx,a-fx,a-1,a)}}
  const m=mesh(pos,null,idx,new T.MeshLambertMaterial({vertexColors:true}));m.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))}
 // будівлі
 const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
 const facade=lit=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,512,512);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const r=rnd(i*8+j+3),x=i*64,y=j*64;if(lit){if(r<.36){g.fillStyle=['#ffd08a','#ffb860','#fff0cf'][(r*30|0)%3];g.fillRect(x+16,y+14,32,30)}}else{g.fillStyle='#56636c';g.fillRect(x+16,y+14,32,34);if(r>.45){g.fillStyle='#c9c3b8';g.fillRect(x+6,y+40,52,12)}if(r<.4){g.fillStyle='#8d8f86';g.fillRect(x+16,y+14,32,14)}g.fillStyle='#0002';g.fillRect(x,y+60,64,4)}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 const wall=new T.MeshLambertMaterial({map:facade(0),vertexColors:true,side:T.DoubleSide,emissive:0xffffff,emissiveMap:facade(1),emissiveIntensity:0}),plain=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),fort=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0xc98a48,emissiveIntensity:0});wall.onBeforeCompile=plain.onBeforeCompile=fort.onBeforeCompile=noflip;
 {const B=dec(W.bld),A=()=>({p:[],n:[],c:[],u:[],i:[]}),w=A(),f=A(),ft=A(),PAL=[[.93,.9,.84],[.9,.83,.7],[.84,.74,.6],[.95,.94,.92],[.82,.66,.52],[.88,.8,.74]];
  let k=0,id=0;while(k<B.length){const n=B[k]&255,ind=B[k]>>8,h=B[k+1]/10,q=[];k+=2;let cx=0,cz=0;for(let i=0;i<n;i++,k+=2){q.push(new T.Vector2(B[k]/4,B[k+1]/4));cx+=B[k]/4/n;cz+=B[k+1]/4/n}id++;
   const g=ht(cx,cz),y0=g-7,y1=g+h;let c=PAL[rnd(id)*6|0];const s=.85+rnd(id+.5)*.2,cast=Math.hypot(cx-698,cz+1554)<190,t=cast?ft:ind||h<5.5?f:w;if(cast)c=[.82,.66,.46];let run=0;
   for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz)||1,o=t.p.length/3;for(const[p,y]of[[a,y0],[b,y0],[a,y1],[b,y1]]){t.p.push(p.x,y,p.y);t.n.push(dz/l,0,-dx/l);t.c.push(c[0]*s,c[1]*s,c[2]*s);t.u.push(0,(y-g)/3.1/8)}
    const st=(rnd(id+i)*8|0)/8,nw=Math.max(1,Math.round(l/3.4))/8,U=t.u.length;t.u[U-8]=st;t.u[U-6]=st+nw;t.u[U-4]=st;t.u[U-2]=st+nw;t.i.push(o,o+1,o+2,o+1,o+3,o+2)}
   const o=f.p.length/3,rc=cast?[.76,.62,.44]:ind?[.8,.8,.78]:h>13?[.72,.66,.6]:rnd(id+9)<.65?[.68,.4,.28]:[.78,.74,.68];q.forEach(p=>{f.p.push(p.x,y1,p.y);f.n.push(0,1,0);f.c.push(...rc)});T.ShapeUtils.triangulateShape(q,[]).forEach(t=>f.i.push(o+t[0],o+t[1],o+t[2]))}
  for(const l of W.cw)for(let i=0;i+3<l.length;i+=2){const[a,b,d,e]=l.slice(i,i+4),L=Math.hypot(d-a,e-b)||1,o=ft.p.length/3;for(const[x,z]of[[a,b],[d,e]]){const g=ht(x,z);ft.p.push(x,g-8,z,x,g+6.5,z);for(let q=0;q<2;q++){let nx=(e-b)/L,nz=-(d-a)/L;if(nx*(x-698)+nz*(z+1554)<0){nx=-nx;nz=-nz}ft.n.push(nx,0,nz);ft.c.push(.8,.64,.44)}}ft.i.push(o,o+2,o+1,o+2,o+3,o+1)}
  for(const[a,m]of[[w,wall],[f,plain],[ft,fort]]){const o=mesh(a.p,a.u.length&&a===w?a.u:null,a.i,m,a.n);o.geometry.setAttribute('color',new T.Float32BufferAttribute(a.c,3))}}
 // дерева, щогли, каміння
 const inst=(g,m,list,fn)=>{const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D();list.forEach((p,i)=>{d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);fn(d,p,i);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.frustumCulled=false;S.add(o);return o};
 {const t=dec(W.trees),a=[];for(let i=0;i<t.length;i+=2)a.push([t[i]/4,t[i+1]/4]);
  const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.strokeStyle='#6d563d';g.lineWidth=9;g.beginPath();g.moveTo(64,256);g.quadraticCurveTo(58,160,64,62);g.stroke();for(let i=0;i<17;i++){const an=-Math.PI*1.12+i/16*Math.PI*1.24;g.strokeStyle=i%2?'#3f6b34':'#2f5229';g.lineWidth=7;g.beginPath();g.moveTo(64,60);const x=64+Math.cos(an)*58,y=60+Math.sin(an)*44+18;g.quadraticCurveTo(64+Math.cos(an)*36,42+Math.sin(an)*36,x,y+8);g.stroke()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const pm=new T.MeshLambertMaterial({map:tx,alphaTest:.45,side:T.DoubleSide}),pg=new T.PlaneGeometry(6,12);pg.translate(0,6,0);
  for(const r of[0,Math.PI/2])inst(pg,pm,a,(d,p,i)=>{d.position.set(p[0],ht(p[0],p[1])-.2,p[1]);d.rotation.y=r+i;d.scale.setScalar(.6+rnd(i)*.5)})}
 {const a=[];for(let i=0;a.length<190&&i<3000;i++){const x=-90+rnd(i)*610,z=-890+rnd(i+.3)*500;if(!isLand(x,z)&&coast(x,z)<16&&coast(x,z)>3)a.push([x,z])}for(let i=0;i<400&&a.length<240;i++){const x=-1800+rnd(i+.1)*330,z=280+rnd(i+.7)*380;if(!isLand(x,z)&&coast(x,z)<18&&coast(x,z)>3)a.push([x,z])}
  const wh=new T.MeshLambertMaterial({color:0xf5f5f2});inst(new T.CylinderGeometry(.07,.1,13,4),wh,a,(d,p,i)=>{d.position.set(p[0],7,p[1]);d.scale.setScalar(.8+rnd(i)*.4)});inst(new T.SphereGeometry(1,8,5),wh,a,(d,p,i)=>{d.position.set(p[0],.3,p[1]);d.scale.set(1.5,1,5);d.rotation.y=rnd(i>>3)*3})}
 {const a=[];for(const p of W.land)for(const r of[p.o,...p.h])for(let i=0,n=r.k.length;i<n;i++){const j=(i+1)%n;if(r.k[i]!='2'||r.k[j]!='2')continue;const x=r.p[2*i],z=r.p[2*i+1],u=r.p[2*j]-x,v=r.p[2*j+1]-z,l=Math.hypot(u,v);for(let s=0;s<l;s+=1.15){const px=x+u*s/l,pz=z+v*s/l;let near=1e9;for(const q of[SPOTS.ali,SPOTS.m14])near=Math.min(near,Math.hypot(px-q.x,pz-q.z));if(near<260)for(let e=0;e<(near<60?3:1);e++)a.push([px,pz,-v/l,u/l,e,near])}}
  const g=new T.IcosahedronGeometry(1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const k=.78+.4*rnd(Math.round(P.getX(i)*9)*3.1+Math.round(P.getY(i)*9)*1.7+Math.round(P.getZ(i)*9));P.setXYZ(i,P.getX(i)*k,P.getY(i)*k*.75,P.getZ(i)*k)}g.computeVertexNormals();
  const col=C(0),o=inst(g,new T.MeshLambertMaterial({color:0xffffff,flatShading:true}),a,(d,p,i)=>{let s=isLand(p[0]+p[2]*2,p[1]+p[3]*2)?-1:1;const e=p[4]*1.3+rnd(i)*1.1;d.position.set(p[0]+p[2]*s*e,1.35-p[4]*.75-rnd(i+.4)*.35,p[1]+p[3]*s*e);d.rotation.set(rnd(i+.2)*6,rnd(i+.6)*6,rnd(i+.8)*6);d.scale.setScalar(.75+rnd(i+.9)*.65)});a.forEach((p,i)=>{const k=.38+rnd(i+.15)*.22-(p[4]==2?.16:0);o.setColorAt(i,col.setRGB(k*1.05,k*.98,k*.86))})}
 // вітрила і чайки
 const sails=[];{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,0,0,14,0,5,1,0, -.4,1,0,-.4,11,0,-3.5,1,0, -4,0,0,5,0,0,4.5,1.1,0,-4,0,0,4.5,1.1,0,-4.6,1.1,0],3));g.computeVertexNormals();for(const[x,z]of[[1700,700],[2300,-300],[600,2300],[-900,2600],[1500,-900]]){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));m.position.set(x,0,z);S.add(m);sails.push(m)}}
 const gulls=[];{for(let i=0;i<6;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xe9eef0,side:T.DoubleSide}));m.frustumCulled=false;S.add(m);gulls.push(m)}}
 // небо й вода
 const U={t:{value:0},sun:{value:V(0,1,0)},zen:{value:C(0)},hor:{value:C(0)},glow:{value:C(0)},deep:{value:C(0)},shal:{value:C(0)},sh:{value:90},night:{value:0},dist:{value:dist},b:{value:new T.Vector4(X0,Z0,X1-X0,Z1-Z0)},cp:{value:V(0,0,0)}};
 const SKY='uniform float t,night;uniform vec3 sun,zen,hor,glow;'+NOISE+`vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(hor,zen,pow(y,.42));float s=max(dot(d,sun),0.);c+=glow*(pow(s,6.)*.22*(1.-y)+pow(s,60.)*.35)*(1.-night*.7);return c;}`;
 const sm=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.9999;}',fragmentShader:SKY+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=sky(n);if(n.y>.01){vec2 p=n.xz/(n.y+.12)*1.5+t*.004;float f=ns(p)*.5+ns(p*2.3+4.)*.25+ns(p*5.1)*.14+ns(p*11.)*.08;f=smoothstep(.5,.78,f)*smoothstep(.01,.16,n.y);c=mix(c,mix(hor*1.12+.05,glow,max(dot(n,sun),0.)*.4),f*(.75-.55*night));if(night>.8){vec2 q=floor(n.xz/(n.y+.35)*170.);c+=step(.9972,h2(q))*(.5+.5*sin(t*2.+h2(q+3.)*40.))*.7*(1.-f);}}
  float s=dot(n,sun);c+=mix(vec3(3.,2.6,2.),vec3(.95),night)*smoothstep(night>.8?.99985:.99992,.99997,s);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});const dome=new T.Mesh(new T.SphereGeometry(10,32,24),sm);dome.frustumCulled=false;dome.renderOrder=-9;S.add(dome);
 const wm=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;uniform vec3 cp;void main(){w=vec3(position.x+cp.x,0.,position.z+cp.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:SKY+`varying vec3 w;uniform float sh;uniform vec3 cp,deep,shal;uniform sampler2D dist;uniform vec4 b;
 vec2 gr(vec2 p,float k){float e=.12;float a=ns(p);return vec2(ns(p+vec2(e,0))-a,ns(p+vec2(0,e))-a)/e*k;}
 void main(){vec3 v=cp-w;float D=length(v);v/=D;float fa=1./(1.+D*.012);vec2 p=w.xz;vec2 n=gr(p*.16+t*vec2(.18,.1),.34)+gr(p*.55+t*vec2(-.3,.42),.26)+gr(p*1.7+t*vec2(.7,-.5),.2*fa)+gr(p*5.+t*vec2(-1.1,1.3),.13*fa);n+=.05*cos(p.x*.35+p.y*.2+t*1.1)*vec2(.8,.5);n*=mix(.35,1.,sqrt(fa));
 vec3 N=normalize(vec3(-n.x,1.,-n.y));float F=.02+.98*pow(1.-max(dot(N,v),0.),5.);F=min(F,.82);vec3 r=reflect(-v,N);r.y=abs(r.y);
 vec2 uv=(p-b.xy)/b.zw;float q=1.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)q=texture2D(dist,vec2(uv.x,1.-uv.y)).r;float m=q*q*1500.;
 vec3 c=mix(shal,deep,smoothstep(0.,1.,sqrt(m/sh)));c*=.8+.5*max(N.x*sun.x+N.z*sun.z+.4,0.);c=mix(c,sky(normalize(r)),F);
 float s=max(dot(normalize(r),sun),0.);c+=glow*(pow(s,260.)*2.6+pow(s,40.)*.16)*(1.-night*.55);
 float fo=smoothstep(.62,.95,ns(p*.45+t*.25)*.6+ns(p*2.2-t*.3)*.5)*(1.-smoothstep(4.,26.,m))*(.7-.45*night);c=mix(c,vec3(.93)*(1.-night*.7),fo*.8);
 float city=night*smoothstep(1100.,60.,m)*pow(ns(vec2(atan(w.x-cp.x,w.z-cp.z)*90.,p.y*.08+t)),3.);c+=vec3(1.,.62,.28)*city*F*.9;
 float f=1.-exp(-pow(D*.00012,1.5));c=mix(c,hor,f);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
 {const pos=[],idx=[],N=48,rr=[0,3,8,20,50,130,350,900,2500,8000,30000,85000];rr.forEach((r,j)=>{for(let i=0;i<N;i++){const a=i/N*6.28318;pos.push(Math.cos(a)*r,0,Math.sin(a)*r);if(j){const i2=(i+1)%N,o=j*N;idx.push(o-N+i,o+i2,o+i,o-N+i,o-N+i2,o+i2)}}});mesh(pos,null,idx,wm)}
 // вудилище
 const rod=new T.Group();VS.add(rod);const RL=2.5,rg=new T.CylinderGeometry(.0022,.0085,1,7,24,true),rp=rg.attributes.position,base=rp.array.slice();
 const rm=new T.Mesh(rg,new T.MeshLambertMaterial({color:0x1d2a30}));rm.frustumCulled=false;rod.add(rm);
 const part=(g,c,x,y,z,rx=0,rz=0)=>{const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.rotation.set(rx,0,rz);rod.add(m);return m};
 part(new T.CylinderGeometry(.013,.014,.3,12),0x17191b,0,.02,0);part(new T.CylinderGeometry(.0135,.0135,.02,12),0xff6a3d,0,.18,0);
 part(new T.CylinderGeometry(.006,.006,.07,8),0x3b4449,0,.05,-.045,Math.PI/2);const spool=part(new T.CylinderGeometry(.028,.028,.04,20),0xd8dee0,0,.09,-.095);part(new T.CylinderGeometry(.024,.024,.028,20),0xd6f05a,0,.09,-.095);part(new T.CylinderGeometry(.031,.026,.045,20),0x2b3439,0,.045,-.095);
 const crank=new T.Group();crank.position.set(-.02,.04,-.095);rod.add(crank);{const a=new T.Mesh(new T.BoxGeometry(.006,.075,.009),new T.MeshLambertMaterial({color:0xaeb7ba}));a.position.set(-.028,.03,0);const k=new T.Mesh(new T.SphereGeometry(.012,10,8),new T.MeshLambertMaterial({color:0x17191b}));k.position.set(-.045,.066,0);const x=new T.Mesh(new T.CylinderGeometry(.004,.004,.04,6),a.material);x.rotation.z=1.57;x.position.x=-.012;crank.add(a,k,x)}
 const rings_=[];for(const t of[.28,.42,.55,.67,.78,.88,1]){const m=new T.Mesh(new T.TorusGeometry(.016*(1.25-t),.0016,6,14),new T.MeshLambertMaterial({color:0xaab3b6}));rod.add(m);rings_.push([t,m])}
 const RS={pitch:.55,yaw:-.12,bend:0,bx:0};let tip=V(0,0,0);
 const bendAt=t=>{const b=RS.bend*t*t*.9,y=RL*(t-RS.bend*RS.bend*.32*t*t*t);return[RS.bx*t*t*.5,y,-b*RL*.62]};
 const poseRod=()=>{cam.rotation.set(yaw.p,-yaw.h,0);cam.updateMatrixWorld(true);for(let i=0;i<rp.count;i++){const t=base[i*3+1]+.5,b=bendAt(t);rp.setXYZ(i,base[i*3]+b[0],b[1],base[i*3+2]+b[2])}rp.needsUpdate=true;rings_.forEach(([t,m])=>{const b=bendAt(t);m.position.set(b[0],b[1],b[2]-.016);m.rotation.x=1.57-RS.bend*t});
  const nar=cam.aspect<.8;rod.position.set(nar?.15:.3,nar?-.44:-.4,-.78);rod.rotation.set(-(1.57-RS.pitch)*1,0,RS.yaw,'YXZ');rod.updateMatrixWorld(true);tip=rod.localToWorld(V(...bendAt(1))).applyMatrix4(cam.matrixWorld)};
 // ліска, приманка, сплески
 const LN=26,lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(LN*3),3));const line=new T.Line(lg,new T.LineBasicMaterial({color:0xf3f7d8,transparent:true,opacity:.8}));line.frustumCulled=false;S.add(line);
 const setLine=(p,sag,on)=>{line.visible=on;if(!on)return;const a=lg.attributes.position;for(let i=0;i<LN;i++){const t=i/(LN-1);a.setXYZ(i,tip.x+(p.x-tip.x)*t,Math.max(.01,tip.y+(p.y-tip.y)*t-Math.sin(t*3.14159)*sag),tip.z+(p.z-tip.z)*t)}a.needsUpdate=true};
 const bob=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.1,14,10),new T.MeshBasicMaterial({color:0xff6a3d}));a.scale.set(.7,1.5,.7);const b=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:0xffffff}));b.position.y=.12;bob.add(a,b)}S.add(bob);bob.visible=false;
 const fts={},ftex=k=>fts[k]||(fts[k]=(()=>{const t=new T.CanvasTexture(drawFish(document.createElement('canvas'),k,700));t.colorSpace=T.SRGBColorSpace;return t})());
 const fish=new T.Mesh(new T.PlaneGeometry(1,.62,12,1),new T.MeshLambertMaterial({transparent:true,side:T.DoubleSide,alphaTest:.1}));fish.visible=false;S.add(fish);
 const PN=140,pg=new T.BufferGeometry(),pp=new Float32Array(PN*3),pv=[],pl=new Float32Array(PN);for(let i=0;i<PN;i++){pp[i*3+1]=-9;pv.push([0,0,0])}pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));const pts=new T.Points(pg,new T.PointsMaterial({color:0xf2fbff,size:.07,transparent:true,opacity:.85}));pts.frustumCulled=false;S.add(pts);let pi=0;
 const rip=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.RingGeometry(.92,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-1.5708;m.position.y=.03;S.add(m);rip.push({m,a:9})}let ri=0;
 const splash=(x,z,k=1)=>{for(let i=0;i<22*k;i++){const a=Math.random()*6.28,s=Math.random()*1.3*k;pv[pi]=[Math.cos(a)*s,1.5+Math.random()*2.6*k,Math.sin(a)*s];pg.attributes.position.setXYZ(pi,x,.05,z);pl[pi]=1;pi=(pi+1)%PN}ripple(x,z)};
 const ripple=(x,z)=>{const r=rip[ri=(ri+1)%6];r.m.position.set(x,.03,z);r.a=0};
 const yaw={h:0,p:0};let spot=SPOTS.ali,time=TIMES.day;
 const setSpot=k=>{spot=SPOTS[k];cam.position.set(spot.x,spot.y+1.65,spot.z);yaw.h=spot.h*Math.PI/180;yaw.p=.02;gu.uP.value.set(spot.x,spot.z);gu.uN.value.setRGB(...spot.near);U.sh.value={ali:170,gab:420,m14:45}[k]};
 const setTime=k=>{const t=time=TIMES[k],s=V(...t.sun).normalize();U.sun.value.copy(s);for(const q of['zen','hor','glow','deep','shal'])U[q].value.set(t[q]);U.night.value=t.night;S.fog.color.set(t.hor);for(const[l,h]of[[sun,hemi],[vsun,vh]]){l.color.set(t.sunc);l.intensity=t.si;h.color.set(t.sky);h.intensity=t.amb}hemi.groundColor.set(t.night>.8?'#3a3330':'#8a7a62');wall.emissiveIntensity=t.night>.8?1.1:t.night>.2?.35:0;fort.emissiveIntensity=t.night>.8?.55:0;sun.position.copy(s).multiplyScalar(100);sails.forEach(m=>m.material.color.set(t.night>.8?0x33405a:0xffffff));gulls.forEach(m=>m.visible=t.night<.8)};
 let ratio=Math.min(devicePixelRatio||1,2),slow=0;
 const size=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(ratio);R.setSize(w,h,false);for(const c of[cam,vcam]){c.aspect=w/h;c.fov=w<h?68:56;c.updateProjectionMatrix()}};addEventListener('resize',size);size();
 const frame=(dt,t,show)=>{U.t.value=t%5000;cam.rotation.set(yaw.p,-yaw.h,0);cam.updateMatrixWorld(true);U.cp.value.copy(cam.position);rod.visible=show;
  vsun.position.copy(U.sun.value).applyQuaternion(cam.quaternion.clone().invert());
  gulls.forEach((m,i)=>{const a=t*(.09+i*.013)+i*2,r=50+i*16,x=spot.x+Math.cos(a)*r+Math.sin(yaw.h)*60,z=spot.z+Math.sin(a)*r-Math.cos(yaw.h)*60,y=13+i*3+Math.sin(t*.4+i)*2,f=Math.sin(t*5+i*2)*.45*(Math.sin(t*.5+i)>0?1:.15),dx=-Math.sin(a),dz=Math.cos(a),q=m.geometry.attributes.position;
   [[0,0,.45],[0,0,-.4],[1.1,f,-.25],[0,0,.45],[0,0,-.4],[-1.1,f,-.25]].forEach((p,j)=>q.setXYZ(j,x+dx*p[2]+dz*p[0],y+p[1],z+dz*p[2]-dx*p[0]));q.needsUpdate=true});
  for(let i=0;i<PN;i++)if(pl[i]>0){pl[i]-=dt;const v=pv[i],a=pg.attributes.position;v[1]-=9*dt;a.setXYZ(i,a.getX(i)+v[0]*dt,a.getY(i)+v[1]*dt,a.getZ(i)+v[2]*dt);if(a.getY(i)<0||pl[i]<=0){a.setY(i,-9);pl[i]=0}}pg.attributes.position.needsUpdate=true;
  for(const r of rip){r.a+=dt;r.m.visible=r.a<2;r.m.scale.setScalar(.2+r.a*1.5);r.m.material.opacity=Math.max(0,.5-r.a*.25)}
  R.clear();R.render(S,cam);if(show){R.clearDepth();R.render(VS,vcam)}
  slow=dt>.034?slow+1:Math.max(0,slow-1);if(slow>50&&ratio>.8){ratio=Math.max(.75,ratio*.8);slow=0;size()}};
 setSpot('ali');setTime('day');
 return{SPOTS,TIMES,cv,cam,yaw,RS,poseRod,tip:()=>tip,setLine,bob,fish,ftex,splash,ripple,isLand,coast,setSpot,setTime,frame,crank,spool,get spot(){return spot},V}})();
