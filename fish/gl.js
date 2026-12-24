// Спільне для всіх шейдерів: світло, вода, каустика, тіні
const T3=THREE,V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const seedR=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h2(a,b),h2(a+1,b),u),lerp(h2(a,b+1),h2(a+1,b+1),u),v)};
const fbm=(x,y,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(x,y);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/n};
const vn3=(x,y,z)=>{const c=Math.floor(z);let w=z-c;w=w*w*(3-2*w);return lerp(vn(x+c*37.7,y+c*17.3),vn(x+(c+1)*37.7,y+(c+1)*17.3),w)};
const fbm3=(x,y,z,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn3(x,y,z);n+=a;a*=.5;x=x*2.03+3.1;y=y*2.03+1.7;z=z*2.03+5.3}return s/n};

// Хвилі: однаково на процесорі й на відеокарті
const WV=[[.9,.42,.34,.15],[.28,.96,.61,.085],[-.72,.69,1.12,.045],[.97,-.22,1.95,.024],[.12,-.99,3.3,.012]].map(([x,z,k,a],i)=>[x*k,z*k,a,Math.sqrt(9.8*k),i*1.7]);
const waveH=(x,z,t)=>{let h=0;for(const w of WV)h+=w[2]*Math.sin(w[0]*x+w[1]*z-w[3]*t+w[4]);return h};
const f1=x=>{const s=(+x).toFixed(5);return s};
const WG='vec3 wv(vec2 p){vec3 r=vec3(0.);float a;'+WV.map(w=>`a=${f1(w[0])}*p.x+${f1(w[1])}*p.y-${f1(w[3])}*uT+${f1(w[4])};r+=vec3(${f1(w[2])}*sin(a),vec2(${f1(w[0]*w[2])},${f1(w[1]*w[2])})*cos(a));`).join('')+'return r;}';

const U={};for(const[k,v]of Object.entries({uT:0,uCam:V3(),uSun:V3(0,1,0),uSunA:V3(0,1,0),uSunC:V3(),uAmb:V3(),uGnd:V3(),uSig:V3(),uIn:V3(),uDeep:V3(),uSkyT:V3(),uSkyH:V3(),uCloud:V3(),uHaze:V3(),uCa:null,uNo:null,uSh:null,uSM:new T3.Matrix4(),uShOn:1,uPl:new T3.Vector4(),uNight:0,uSurge:new T3.Vector2(),uHt:null,uRock:null,uRkN:null,uWl:0,uUnd:1,uFp:0,uLamp:V3(),uOrb:new T3.Vector4(0,-99,0,0),uLh:0,uHq:1}))U[k]={value:v};
const MAPS=360; // розмір карти, м
const GL=`
uniform float uT,uNight,uWl,uShOn,uUnd;uniform vec3 uCam,uSun,uSunA,uSunC,uAmb,uGnd,uSig,uIn,uDeep,uSkyT,uSkyH,uCloud,uHaze;uniform sampler2D uCa,uNo,uSh,uHt,uRock,uRkN;uniform mat4 uSM;uniform vec4 uPl,uOrb;uniform vec3 uLamp;uniform float uLh,uHq;uniform vec2 uSurge;
float sat(float x){return clamp(x,0.,1.);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 hmap(vec2 p){return textureLod(uHt,p/${f1(MAPS)}+.5,0.);}
float caus(vec3 p,float ex){float d=max(0.,uWl-p.y);vec2 q=p.xz+uSun.xz/uSun.y*d;float l=clamp(d*.22,0.,2.6)+ex;
 float a=textureLod(uCa,q/5.3,l).r,b=textureLod(uCa,vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8)/8.1+.37,l).r;
 float c=min(a,b)*1.55+a*b*.12;c=mix(.72,c,.62)*(.42+.95*smoothstep(.34,.66,textureLod(uNo,q*.021+uT*.0016,0.).r));return mix(1.,c,smoothstep(0.,.6,d)*exp(-d*.022));}
float ramp(float l){return smoothstep(-.03,.26,l)*.60+smoothstep(.40,.62,l)*.40;}
vec3 inscat(vec3 d,float y){float u=d.y*.5+.5;vec3 c=mix(uDeep,uIn,smoothstep(.18,.98,u));float g=max(dot(d,uSun),0.);c+=uSunC*uIn*(.20*pow(g,5.)+.45*pow(g,28.));return c*exp(min(y,0.)*.05)*exp(min(y+13.,0.)*.13);}
float ar1(vec3 L,vec3 d,float D){vec3 q=L-uCam;float b=dot(q,d),h=sqrt(max(dot(q,q)-b*b,0.)+.05);return(atan((D-b)/h)-atan(-b/h))/h;}
vec3 air(vec3 d,float D){vec3 r=vec3(0.);if(uLamp.x>.16)r=uLamp*ar1(uPl.xyz,d,D)*.0009;if(uOrb.w>.01)r+=vec3(1.,.66,.26)*uOrb.w*ar1(uOrb.xyz,d,D)*.009;return r;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uSkyH,uSkyT,pow(y,.5));float g=max(dot(d,uSunA),0.);
 if(d.y>.015){vec2 q=d.xz/(d.y+.16)*.11+uT*.0012;float n=textureLod(uNo,q*.8,0.).r*.86+textureLod(uNo,q*1.9+.3,0.).r*.14;float cl=smoothstep(.53,.68,n)*smoothstep(.015,.16,d.y),c2=smoothstep(.60,.66,n+.05*sin(q.x*9.));c=mix(c,mix(mix(uSkyT,uCloud,.55),uCloud,c2),cl*.95);
  if(uNight>.01){vec2 s=d.xz/(d.y+.3)*70.;vec2 f=fract(s)-.5;float r=textureLod(uNo,floor(s)/256.+.5/256.,0.).a;c+=uNight*step(.965,r)*exp(-dot(f,f)*60.)*(1.-cl)*(.6+.4*sin(uT*3.+r*900.));}}
 c+=uSunC*(pow(g,1600.)*22.+pow(g,70.)*.22+pow(g,7.)*.10);return c;}
float fgw(float w){return w*w/(w+5.5);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float D=length(v);vec3 d=v/D;float a=uCam.y-uWl,b=p.y-uWl,f=a<0.?(b<0.?1.:a/(a-b)):(b<0.?b/(b-a):0.);float w=fgw(D*f);
 vec3 t=exp(-uSig*w);if(!(c.x+c.y+c.z<900.))c=uIn*.6;c=c*t+inscat(d,a<0.?a:b*.5)*(1.-exp(-(uSig*.30+.046)*w));if(f>.0)c+=air(d,D);
 return mix(c,uHaze,1.-exp(-D*(1.-f)*.0009));}
`;
const LIT=`
float shad(vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p+n*.05,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(q.xy);float o=max(e.x,e.y);if(o>.98)return 1.;float r=0.,a=ign(gl_FragCoord.xy)*6.283;vec2 k=vec2(cos(a),sin(a))*.0016;
 r+=step(s.z-.0009,textureLod(uSh,s.xy+k,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy-k,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy+vec2(-k.y,k.x)*1.7,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy+vec2(k.y,-k.x)*1.7,0.).r);
 if(uHq>.5){vec2 j=vec2(k.x-k.y,k.x+k.y)*.62;r+=step(s.z-.0009,textureLod(uSh,s.xy+j*2.2,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy-j*2.2,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy+vec2(-j.y,j.x)*2.8,0.).r)+step(s.z-.0009,textureLod(uSh,s.xy+vec2(j.y,-j.x)*2.8,0.).r);r*=.5;}
 return mix(r*.25,1.,smoothstep(.8,.98,o));}
vec3 datt(float d){return exp(-vec3(.066,.034,.030)*max(d,0.)-max(d-13.,0.)*.15);}
vec3 lamp(vec3 p,vec3 n){vec3 a=uPl.xyz-p;float d=dot(a,a);vec3 r=uLamp*max(dot(n,a)*inversesqrt(d+1e-4)*.6+.4,0.)/(1.+d*1.5);if(uOrb.w>.01){a=uOrb.xyz-p;d=dot(a,a);r+=vec3(1.,.66,.26)*uOrb.w*max(dot(n,a)*inversesqrt(d+1e-4)*.6+.4,0.)*1.6/(1.+d*.7);}return r;}
vec3 sr(vec3 c){return pow(max(c,vec3(0.)),vec3(2.15));}
vec3 lit(vec3 al,vec3 n,vec3 p,float ao,float wrap,float ex){al=sr(al);float d=uWl-p.y;float s=smoothstep(.05,.95,shad(p,n));float c=d>0.?caus(p,ex):1.;vec3 S=d>0.?uSun:uSunA;vec3 A=datt(d);
 float w=max(wrap,.16),l=max((dot(n,S)+w)/(1.+w),0.);l*=l*(1.4-.4*l);vec3 amb=mix(uGnd,uAmb,smoothstep(-.9,.9,n.y));if(d<0.)amb=mix(uGnd*.8,uSkyT*.42+uSkyH*.22,n.y*.5+.5);
 vec3 v=normalize(uCam-p);float ri=pow(1.-max(abs(dot(n,v)),0.),4.),hl=pow(max(dot(n,normalize(v+S)),0.),18.);
 vec3 aoc=pow(vec3(clamp(ao,0.,1.)),vec3(1.05,1.18,1.25));return al*(uSunC*A*(l*s)*c+amb*aoc*mix(A,vec3(1.),.35*exp(-max(d-12.,0.)*.2))+lamp(p,n))+uSunC*A*hl*s*c*.020+uAmb*A*ri*.10*ao;}
vec3 bump(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),q=cross(n,a);float e=dot(a,r);vec3 g=sign(e)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(e)*n-g+n*1e-10);}
vec3 env(vec3 r,vec3 p){vec3 c=inscat(r,p.y)*.8;float w=smoothstep(.45,.8,r.y);return p.y<uWl?mix(c,uSkyT*.9+uSunC*.12*caus(p+r*2.,1.),w*.8):mix(uGnd,sky(r),step(0.,r.y));}
vec3 triN(vec3 p,vec3 n,float k){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec2 x=(texture(uRkN,p.zy).xy-.5)*k,y=(texture(uRkN,p.xz).xy-.5)*k,z=(texture(uRkN,p.xy).xy-.5)*k;return normalize(vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z+n);}
vec4 triNH(vec3 p,vec3 n,float k){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 x=texture(uRkN,p.zy).xyz,y=texture(uRkN,p.xz).xyz,z=texture(uRkN,p.xy).xyz;float h=x.z*w.x+y.z*w.y+z.z*w.z;x=(x-.5)*k;y=(y-.5)*k;z=(z-.5)*k;return vec4(normalize(vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z+n),h);}
vec4 tri(sampler2D t,vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture(t,p.zy)*w.x+texture(t,p.xz)*w.y+texture(t,p.xy)*w.z;}
`;
// рослини біля самого об'єктива тануть і не затуляють Лумі
const NEARF='{float nd=distance(uCam,vP);if(nd<.95&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.30,.95,nd))discard;}';
// гілки між об'єктивом і Лумі розступаються
const NEARC='{vec3 q=vP-uCam,a=uPl.xyz-uCam;float L=length(a),t=dot(q,a)/max(L*L,1e-4);if(t>0.&&t<.88&&L<6.&&L>.2){float r=length(q-a*t)/(L*(.10+.25*t));if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.86,1.12,r))discard;}}';
const casters=[];
// Матеріал із парою для карти тіней
const mk=(o)=>{const u={...U,...(o.u||{})};const m=new T3.ShaderMaterial({uniforms:u,vertexShader:GL+(o.noise||'')+o.vs,fragmentShader:GL+LIT+o.fs,side:o.side??T3.FrontSide,defines:o.def||{}});
 if(o.cast!==false)m.userData.d=new T3.ShaderMaterial({uniforms:u,vertexShader:GL+o.vs,fragmentShader:GL+(o.sfs||'void main(){gl_FragColor=vec4(1.);}'),side:T3.DoubleSide,defines:{...(o.def||{}),SHD:1}});return m};
const OUT='gl_FragColor=vec4(fog(col,vP),distance(uCam,vP));';
const mesh=(g,m,cast)=>{const o=new T3.Mesh(g,m);o.frustumCulled=false;if(cast)casters.push(o);return o};
const inst=(g,m,list,cast)=>{const o=new T3.InstancedMesh(g,m,list.length);list.forEach((x,i)=>o.setMatrixAt(i,x));o.computeBoundingSphere();if(cast)casters.push(o);return o};
// розкладає рослини на ділянки: далеке не малюється взагалі
const CULL=[];const chunk=(g,m,list,cast,scene,far=30)=>{const C=new Map();for(const M of list){const e=M.elements,k=Math.round(e[12]/18)+'|'+Math.round(e[14]/18);(C.get(k)||C.set(k,[]).get(k)).push(M)}let o=null;for(const l of C.values()){o=inst(g,m,l,cast);scene.add(o);CULL.push({o,c:o.boundingSphere.center,r:o.boundingSphere.radius,far})}return o};
const cull=c=>{for(const k of CULL){const d=Math.hypot(k.c.x-c.x,k.c.y-c.y,k.c.z-c.z)-k.r,v=d<k.far;k.o.visible=v;k.o.userData.off=!v||d>19}};
const M4=(p,q,s)=>new T3.Matrix4().compose(p,q,s),QE=(x,y,z)=>new T3.Quaternion().setFromEuler(new T3.Euler(x,y,z));
// Гладкі нормалі для вершин, що збігаються
const smooth=g=>{const p=g.attributes.position,n=new Float32Array(p.count*3),m=new Map(),ix=g.index?g.index.array:null,N=ix?ix.length:p.count,a=V3(),b=V3(),c=V3();const K=i=>`${Math.round(p.getX(i)*2e3)},${Math.round(p.getY(i)*2e3)},${Math.round(p.getZ(i)*2e3)}`;const ky=Array.from({length:p.count},(_,i)=>K(i));
 for(let i=0;i<N;i+=3){const t=[0,1,2].map(j=>ix?ix[i+j]:i+j);a.fromBufferAttribute(p,t[0]);b.fromBufferAttribute(p,t[1]).sub(a);c.fromBufferAttribute(p,t[2]).sub(a);b.cross(c);for(const j of t){let v=m.get(ky[j]);if(!v)m.set(ky[j],v=V3());v.add(b)}}
 for(let i=0;i<p.count;i++){const v=m.get(ky[i])||V3(0,1,0);const l=v.length()||1;n[i*3]=v.x/l;n[i*3+1]=v.y/l;n[i*3+2]=v.z/l}g.setAttribute('normal',new T3.BufferAttribute(n,3));return g};
// Складання однієї сітки з частин {g, m(атриця), c(олір), h}
const merge=L=>{let n=0;L=L.map(o=>{const g=o.g.index?o.g.toNonIndexed():o.g;n+=g.attributes.position.count;return{...o,g}});const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),H=new Float32Array(n);let k=0;const v=V3(),q=new T3.Matrix3();
 for(const o of L){const p=o.g.attributes.position,nn=o.g.attributes.normal,M=o.m||new T3.Matrix4();q.getNormalMatrix(M);for(let i=0;i<p.count;i++,k++){v.fromBufferAttribute(p,i);const c=typeof o.c==='function'?o.c(v):o.c,h=typeof o.h==='function'?o.h(v):o.h||0;v.applyMatrix4(M);P.set([v.x,v.y,v.z],k*3);v.fromBufferAttribute(nn,i).applyMatrix3(q).normalize();N.set([v.x,v.y,v.z],k*3);C.set(c,k*3);H[k]=h}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('color',new T3.BufferAttribute(C,3));g.setAttribute('aH',new T3.BufferAttribute(H,1));return g};
// Шумова текстура, безшовна
{const N=256,d=new Uint8Array(N*N*4),r=seedR(5),tv=(x,y,f,s)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>h2((i%f+f)%f+s*91,(j%f+f)%f+s*53);return lerp(lerp(q(a,b),q(a+1,b),u),lerp(q(a,b+1),q(a+1,b+1),u),v)};
 const pts=Array.from({length:180},()=>[r(),r()]),cell=Array.from({length:12*12},()=>[]);pts.forEach(p=>cell[(p[1]*12|0)*12+(p[0]*12|0)].push(p));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N;let a=0,b=0,w=.5,f=4;for(let o=0;o<6;o++){a+=w*tv(u*f,v*f,f,o);w*=.55;f*=2}w=.5;f=16;for(let o=0;o<4;o++){b+=w*tv(u*f,v*f,f,o+9);w*=.6;f*=2}let m=9;const cx=u*12|0,cy=v*12|0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)for(const p of cell[((cy+y+12)%12)*12+(cx+x+12)%12]){let dx=Math.abs(p[0]-u),dy=Math.abs(p[1]-v);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);m=Math.min(m,dx*dx+dy*dy)}
  d.set([clamp((a/1.08-.5)*1.7+.5,0,1)*255,clamp((b/1.09-.5)*1.8+.5,0,1)*255,clamp(Math.sqrt(m)*13,0,1)*255,r()*255],(j*N+i)*4)}
 const t=new T3.DataTexture(d,N,N);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.uNo.value=t}
{const N=512,h=new Float32Array(N*N),tv=(x,y,f,s)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>h2((i%f+f)%f+s*71,(j%f+f)%f+s*37);return lerp(lerp(q(a,b),q(a+1,b),u),lerp(q(a,b+1),q(a+1,b+1),u),v)},im=U.uNo.value.image;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N;let a=0,w=.5,f=6;for(let o=0;o<6;o++){const n=tv(u*f,v*f,f,o);a+=w*(o<2?n:1-Math.abs(n*2-1));w*=.52;f*=2}const wo=im.data[(((j>>1)%256)*256+((i>>1)%256))*4+2]/255;h[j*N+i]=a*.9+.16*Math.min(1,wo*2.2)}
 const d=new Uint8Array(N*N*4),H=(i,j)=>h[((j+N)%N)*N+(i+N)%N];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;d[k]=clamp(.5-(H(i+1,j)-H(i-1,j))*3.2,0,1)*255;d[k+1]=clamp(.5-(H(i,j+1)-H(i,j-1))*3.2,0,1)*255;d[k+2]=clamp((H(i,j)-.35)*1.7,0,1)*255;d[k+3]=255}
 const t=new T3.DataTexture(d,N,N);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;U.uRkN.value=t}
