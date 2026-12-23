// Світ: дно, скелі, мол із маяком, посидонія, горгонарії, човен, медузи
const T2=THREE.Vector2;let World_b=[];
const World=(()=>{
const PIER={a:[-58,-120],b:[-21,30]};// мол іде від берега на південь, на кінці маяк
const REEFS=[[26,2,13,4.2],[44,26,16,3.4],[-2,58,15,4.6],[60,-28,18,3.6],[12,-44,14,2.8],[-46,66,17,5],[84,44,20,5],[2,104,18,6]],WRECK=[25,45],ARCH=[8,30];
const segD=(x,z)=>{const[ax,az]=PIER.a,[bx,bz]=PIER.b,dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)};
const hgt=(x,z)=>{let y=-5.2-sst(-50,110,z)*6.5;y+=(fbm(x*.021+3,z*.021+8)-.5)*8+(fbm(x*.09,z*.09+40,3)-.5)*1.5;for(const[a,b,r,h]of REEFS){const d=Math.hypot(x-a,z-b)/r;if(d<2.4)y+=h*Math.exp(-d*d*1.4)*(.55+.9*fbm(x*.13+a,z*.13,3))}
 y+=3*Math.exp(-((segD(x,z)/8)**2));y-=sst(135,175,Math.hypot(x,z))*7;const w=Math.hypot(x-WRECK[0],z-WRECK[1]);y=lerp(y,-8.6,Math.exp(-w*w/70)*.85);return Math.min(y,-1.5)};
const reefM=(x,z)=>{let m=0;for(const[a,b,r]of REEFS)m=Math.max(m,1-sst(.35,.95,Math.hypot(x-a,z-b)/r+(fbm(x*.2,z*.2,3)-.5)*.7));return Math.max(m,1-sst(2,8,segD(x,z)+(fbm(x*.3,z*.3,2)-.5)*5))};
const grassM=(x,z,m)=>sst(.44,.53,fbm(x*.05+5,z*.05+2)+.10*(fbm(x*.3,z*.3,2)-.5))*(1-sst(.05,.4,m))*sst(5,9,Math.hypot(x-WRECK[0],z-WRECK[1])+(fbm(x*.4,z*.4,2)-.5)*4);
// карта висот
const HN=512,HD=new Float32Array(HN*HN*3);{const h=new Uint16Array(HN*HN*4),F=T3.DataUtils.toHalfFloat;for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=((i+.5)/HN-.5)*MAPS,z=((j+.5)/HN-.5)*MAPS,y=hgt(x,z),m=reefM(x,z),g=grassM(x,z,m),k=(j*HN+i);HD[k*3]=y;HD[k*3+1]=g;HD[k*3+2]=m;h[k*4]=F(y);h[k*4+1]=F(g);h[k*4+2]=F(m);h[k*4+3]=F(1)}
 const t=new T3.DataTexture(h,HN,HN,T3.RGBAFormat,T3.HalfFloatType);t.magFilter=t.minFilter=T3.LinearFilter;t.needsUpdate=true;U.uHt.value=t}
const samp=(x,z,c=0)=>{const u=clamp((x/MAPS+.5)*HN-.5,0,HN-1.01),v=clamp((z/MAPS+.5)*HN-.5,0,HN-1.01),a=u|0,b=v|0,s=u-a,t=v-b,q=(i,j)=>HD[(j*HN+i)*3+c];return lerp(lerp(q(a,b),q(a+1,b),s),lerp(q(a,b+1),q(a+1,b+1),s),t)};
const scene=new T3.Scene(),solids=[],LODS=[];const rnd=seedR(77);
// --- дно
{const n=300,g=new T3.PlaneGeometry(MAPS*.98,MAPS*.98,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,q=g.attributes.normal,v=V3();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=.7;p.setY(i,samp(x,z));v.set(samp(x-e,z)-samp(x+e,z),2*e,samp(x,z-e)-samp(x,z+e)).normalize();q.setXYZ(i,v.x,v.y,v.z)}
 scene.add(mesh(g,mk({cast:false,vs:'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',fs:`varying vec3 vP,vN;void main(){vec3 n=normalize(vN);vec4 H=hmap(vP.xz);float D=distance(uCam,vP),fd=exp(-D*.09);
 vec4 a=texture(uNo,vP.xz*.021),b=texture(uNo,vP.xz*.13),c=texture(uNo,vP.xz*.9),e=texture(uNo,vP.xz*3.7);
 // піщані брижі
 vec2 dr=normalize(vec2(.35,1.));float q=dot(vP.xz,dr)*13.+(a.r-.5)*26.+(b.r-.5)*7.,rp=sin(q+.55*sin(q)),amp=smoothstep(.25,.6,b.g*.4+a.g*.6)*(1.-H.g);
 vec3 al=mix(vec3(.54,.41,.25),vec3(.76,.61,.40),b.r*.6+c.g*.4);al*=.86+.14*rp*amp*fd;al*=.8+.4*e.g;al*=.80;al=mix(al,vec3(.86,.82,.74),step(.965,e.a)*step(.6,c.g)*fd*.8);
 n=normalize(n+vec3(dr.x,0.,dr.y)*(-cos(q+.55*sin(q))*.42*amp*fd));
 vec3 mat=mix(vec3(.10,.085,.05),vec3(.17,.15,.075),c.r)*(.6+.8*e.g);float gm=smoothstep(.12,.6,H.g+(c.g-.5)*.5);al=mix(al,mat,gm);
 float rk=smoothstep(.25,.6,H.b+(b.g-.5)*.55+(1.-vN.y)*.8);vec3 rc=texture(uRock,vP.xz*.36).rgb;float rl=dot(rc,vec3(.33));vec3 ra=mix(rc*vec3(.85,.9,.75),vec3(.12,.15,.05),smoothstep(.35,.75,b.r+c.g*.3)*.75);ra=mix(ra,vec3(.33,.13,.16),smoothstep(.62,.8,texture(uNo,vP.xz*.21+.4).r)*.6);al=mix(al,ra,rk);
 vec2 rn=texture(uRkN,vP.xz*.36).xy-.5;vec2 en=vec2(texture(uNo,vP.xz*3.7+vec2(.004,0.)).g-e.g,texture(uNo,vP.xz*3.7+vec2(0.,.004)).g-e.g);n=normalize(n+vec3(rn.x,0.,rn.y)*1.7*rk*exp(-D*.045)-vec3(en.x,0.,en.y)*1.6*fd*fd*(1.-rk));
 float ao=mix(1.,.55,gm)*mix(1.,.6+.5*rl,rk);vec3 col=lit(al,n,vP,ao,.0,0.);float dp=length((vP-uPl.xyz)*vec3(1.,.8,1.));col*=1.-.35*exp(-dp*dp*7.);${OUT}}`})))}
// --- брили
const rockG=(seed,det,boxy,flat=1)=>{const r=seedR(seed),g=new T3.IcosahedronGeometry(1,det),p=g.attributes.position,v=V3(),pl=Array.from({length:boxy?7:11},()=>{const n=V3(r()*2-1,r()*2-1,r()*2-1).normalize();return[n,.62+r()*.26]}),ao=new Float32Array(p.count),o=seed*7.3;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();if(boxy){const m=Math.pow(Math.abs(v.x)**7+Math.abs(v.y)**7+Math.abs(v.z)**7,1/7);v.multiplyScalar(.86/m)}for(const[n,c]of pl){const d=v.dot(n)-c*(boxy?1.3:1);if(d>0)v.addScaledVector(n,-d*.93)}
  const a=fbm3(v.x*1.7+o,v.y*1.7,v.z*1.7,3)-.5,b=fbm3(v.x*5+o,v.y*5+3,v.z*5,3)-.5;const k=1+a*(boxy?.22:.5)+b*.15;v.multiplyScalar(k);ao[i]=clamp(.72+a*.9+b*1.5,.25,1);v.y*=flat;p.setXYZ(i,v.x,v.y,v.z)}
 g.setAttribute('aO',new T3.BufferAttribute(ao,1));return smooth(g)};
const RVS=`attribute float aO;varying vec3 vP,vN,vL;varying float vO;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(M)*(normal/vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz))));vL=vP+M[3].xyz*3.7;vO=aO;gl_Position=projectionMatrix*viewMatrix*w;}`;
const rockM=mk({vs:RVS,fs:`varying vec3 vP,vN,vL;varying float vO;void main(){vec3 n0=normalize(vN);float D=distance(uCam,vP),fd=exp(-D*.045);vec3 q=vL*.27,q2=vL*1.05+.3;vec3 t=tri(uRock,q,n0).rgb,t2=tri(uRock,q2,n0).rgb;float l=dot(t,vec3(.33)),l2=dot(t2,vec3(.33));vec3 n=triN(q,n0,1.9*fd);n=triN(q2,n,1.5*fd);
 vec4 a=tri(uNo,vL*.13,n0),b=tri(uNo,vL*.5+.2,n0),c=tri(uNo,vL*2.3,n0);float y=vP.y-uWl;vec3 dry=mix(t,t*t2*2.6,.55);dry=mix(dry,vec3(dot(dry,vec3(.35,.5,.15))),.45)*vec3(1.28,1.20,1.06);vec3 al;
 float uw=smoothstep(.25,-.5,y+(b.r-.5)*.5);
 vec3 wet=mix(dry,vec3(dot(dry,vec3(.33))),.35)*vec3(.95,.92,.80);float turf=smoothstep(.05,.75,n.y*.8+(b.g-.5)*1.1+(a.r-.5)*1.5);wet=mix(wet,mix(vec3(.06,.075,.022),vec3(.27,.23,.07),c.g*(.4+l2*2.)),turf*.78);
 wet=mix(wet,mix(vec3(.34,.10,.17),vec3(.66,.34,.42),c.r)*(.55+l2),smoothstep(.55,.66,a.g*.45+b.r*.62)*(1.-turf*.35)*.85);
 wet=mix(wet,vec3(.90,.30,.04)*(.55+.8*c.g),smoothstep(.57,.63,b.r*.7+a.r*.35)*smoothstep(.45,-.25,n0.y)*.95);
 wet=mix(wet,vec3(.62,.60,.50),step(.80,c.a)*smoothstep(-2.2,-.2,y)*smoothstep(.45,.1,texture(uNo,vL.xz*1.9+vL.y).b)*.8);
 al=mix(dry*mix(.42,1.,smoothstep(.2,.9,y+b.r*.6)),wet,uw);
 float gb=smoothstep(.55,.1,abs(y+.05+(b.r-.5)*.5));al=mix(al,vec3(.05,.11,.02),gb*.7);
 float cav=smoothstep(.15,.6,tri(uRkN,q,n0).b)*.6+.4;
 float ao=vO*cav*mix(1.,smoothstep(-.3,1.1,vP.y-hmap(vP.xz).r)*.7+.3,uw);vec3 col=lit(al,n,vP,ao,.05,0.);
 vec3 v=normalize(uCam-vP),h=normalize(v+uSun);col+=uSunC*datt(-y)*pow(max(dot(n,h),0.),40.)*.12*(uw+gb)*l2*vO;${OUT}}`});
const UP=V3(0,1,0);
{const lod=(gs,list)=>{const m=new Map();for(const[k,x,z,M]of list){const c=k+'|'+Math.round(x/16)+'|'+Math.round(z/16);(m.get(c)||m.set(c,[]).get(c)).push(M)}for(const[c,l]of m){const k=+c.split('|')[0],a=inst(gs[k][0],rockM,l,1),b=inst(gs[k][1],rockM,l,1);scene.add(a,b);LODS.push({a,b,c:a.boundingSphere.center,r:a.boundingSphere.radius})}};const G2=(s,d,x,f)=>[rockG(s,d,x,f),rockG(s,3,x,f)],kinds=[G2(3,8,0,.8),G2(11,8,0,.62),G2(19,7,0,.9)],KL=[];
 const put=(x,z,s,sink=.3)=>{const y=samp(x,z)-s*sink*.6,k=rnd()*3|0,sc=V3(s*(.8+rnd()*.5),s*(.7+rnd()*.5),s*(.8+rnd()*.5)),q=QE((rnd()-.5)*.6,rnd()*6.28,(rnd()-.5)*.6);KL.push([k,x,z,M4(V3(x,y,z),q,sc)]);if(s>.45)solids.push({x,y,z,r:s*.86})};
 for(const[x,z,r,h]of REEFS){for(let i=0;i<34;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*r*.95;put(x+Math.cos(a)*d,z+Math.sin(a)*d,.35+rnd()**2.4*2.6)}for(let i=0;i<3;i++){const a=rnd()*6.28;put(x+Math.cos(a)*r*.3,z+Math.sin(a)*r*.3,2.6+rnd()*1.6,.2)}}
 for(let i=0;i<90;i++){const x=(rnd()-.5)*200,z=(rnd()-.5)*200;if(Math.hypot(x-WRECK[0],z-WRECK[1])>7&&Math.hypot(x,z)>5)put(x,z,.18+rnd()**3*1.1)}
 lod(kinds,KL);
 // мол: купа брил уздовж лінії
 const bk=[G2(31,7,1,1),G2(47,7,1,1),G2(53,7,0,.8)],BL=[];const[ax,az]=PIER.a,[bx,bz]=PIER.b,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L;
 for(let s=L-62;s<L+5;s+=1.35)for(let k=0;k<8;k++){const o=(k-3.5)*1.5+(rnd()-.5)*1.1,end=Math.max(0,s-L)*.9,ab=Math.hypot(o,end*1.6),x=ax+ux*s-uz*o,z=az+uz*s+ux*o,fl=samp(x,z),top=1.75-ab*.62;for(let y=top;y>fl-.4;y-=1.75){if(y<top-.1&&ab<2.6)break;const sz=1.0+rnd()*.55;BL.push([rnd()*3|0,x,z,M4(V3(x+(rnd()-.5)*.7,y+(rnd()-.5)*.4,z+(rnd()-.5)*.7),QE(rnd()*6,rnd()*6,rnd()*6),V3(sz*(.9+rnd()*.35),sz,sz*(.85+rnd()*.3)))]);solids.push({x,y,z,r:sz*1.0})}}
 lod(bk,BL);
 // арка
 const pts=[];for(let i=0;i<=8;i++){const a=Math.PI*i/8;pts.push(V3(-Math.cos(a)*4.6,Math.sin(a)*5-1.2,Math.sin(a*2)*.8))}const cv=new T3.CatmullRomCurve3(pts),g=new T3.TubeGeometry(cv,70,1.25,26,false),p=g.attributes.position,n=g.attributes.normal,v=V3(),w=V3(),ao=new Float32Array(p.count);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);w.fromBufferAttribute(n,i);const a=fbm3(v.x*.45+9,v.y*.45,v.z*.45,3)-.5,b=fbm3(v.x*1.6,v.y*1.6+7,v.z*1.6,3)-.5,t=1-clamp((v.y+1)/5.2,0,1);v.addScaledVector(w,a*2.2+b*.7+t*t*1.3);p.setXYZ(i,v.x,v.y,v.z);ao[i]=clamp(.75+a*.8+b*1.3,.3,1)}g.setAttribute('aO',new T3.BufferAttribute(ao,1));smooth(g);
 const o=mesh(g,rockM,1),by=samp(ARCH[0],ARCH[1]);o.position.set(ARCH[0],by,ARCH[1]);o.rotation.y=.35;o.updateMatrixWorld();scene.add(o);for(let i=0;i<=16;i++){const c=cv.getPoint(i/16).applyMatrix4(o.matrixWorld);solids.push({x:c.x,y:c.y,z:c.z,r:1.45+(c.y-by<1?.8:0)})}}
// --- посидонія: жмутки навколо камери
const grass=(n,S,w,seg,near,hs)=>{const g=new T3.InstancedBufferGeometry(),P=[],I=[],r=seedR(9);for(let b=0;b<4;b++){const a=r()*6.28,ox=(r()-.5)*.34*w,oz=(r()-.5)*.34*w,le=r(),hh=.6+r()*.5;for(let s=0;s<=seg;s++)for(const e of[-1,1])P.push(e,s/seg,a,ox*10,oz*10,le,hh);const k=b*(seg+1)*2;for(let s=0;s<seg;s++){const q=k+s*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
 const ib=new T3.InterleavedBuffer(new Float32Array(P),7);g.setAttribute('position',new T3.InterleavedBufferAttribute(ib,3,0));g.setAttribute('aB',new T3.InterleavedBufferAttribute(ib,4,3));g.setIndex(I);const o=new Float32Array(n*4),q=seedR(near?21:22);for(let i=0;i<n*4;i++)o[i]=q();g.setAttribute('iO',new T3.InstancedBufferAttribute(o,4));g.instanceCount=n;
 const m=mk({side:T3.DoubleSide,u:{uS:{value:S},uW:{value:.011*w},uR:{value:near?0:hs}},def:near?{NEAR:1}:{},vs:LIT.replace(/dFdx\(\w+\)/g,m=>m[5]==='h'?'0.':'vec3(0.)').replace(/dFdy\(\w+\)/g,m=>m[5]==='h'?'0.':'vec3(0.)').replace('ign(gl_FragCoord.xy)','.3').replace(/texture\(/g,'texture2D(').replace(/vec4 tri\([\s\S]*?\n/,'')+`
 attribute vec4 aB,iO;uniform float uS,uW,uR;varying vec3 vP,vC;varying float vT;void main(){vec2 c=uCam.xz,p=mod(iO.xy*uS-c,uS)-uS*.5;float R=length(p)/(uS*.5);p+=c;p+=aB.xy*.1;vec4 H=hmap(p);
 float k=smoothstep(.15,.65,H.g+(iO.z-.5)*.5)*smoothstep(1.,.8,R);
 #ifndef NEAR
 k*=smoothstep(uR-2.,uR+1.5,R*uS*.5);
 #endif
 float t=position.y,h=(.55+.65*iO.w)*aB.w*k*(.7+.5*H.g);float an=position.z+iO.z*6.283;vec2 d=vec2(cos(an),sin(an));
 vec4 nz=textureLod(uNo,p*.035-uT*vec2(.012,.018),0.);vec2 sw=uSurge*(.75+nz.r*.7)+(nz.rg-.5)*.5+.13*vec2(sin(uT*1.7+p.x*1.3+iO.z*6.),cos(uT*1.4+p.y*1.1+iO.w*6.));vec2 bd=d*(.12+.38*aB.z)+sw;
 vec3 q=vec3(p.x,H.r-.03,p.y);float bt=t*t;vec2 b2=bd*h*(bt*.9+.1*t);float dr=dot(bd,bd)*bt*.42*h;q+=vec3(b2.x,h*t-dr,b2.y);
 vec3 pv=q-uPl.xyz;float pd=length(pv*vec3(1.,.8,1.));vec2 pu=normalize(pv.xz+1e-3)*smoothstep(.75,.05,pd)*t*(.32+uPl.w*.06);q.xz+=pu;q.y-=length(pu)*.35;
 float wd=uW*(1.-.75*t*t*t)*step(.02,k)*(.8+.5*iO.z);vec2 sd=vec2(-d.y,d.x);q.xz+=sd*position.x*wd;
 vec3 n=normalize(vec3(d.x,.35+t*.5,d.y));vP=q;vT=t;float br=step(.86,fract(iO.z*7.3+aB.z*3.1));vec3 al=mix(vec3(.018,.040,.010),mix(vec3(.12,.21,.035),vec3(.24,.30,.07),iO.w),t*t*.9+.1*t);al=mix(al,vec3(.23,.15,.05)*(.3+t),br*.8);al=mix(al,vec3(.42,.38,.27),smoothstep(.75,1.,t)*fract(iO.w*13.)*.45);
 vec3 v=normalize(uCam-q);float dd=uWl-q.y;float s=shad(q+vec3(0.,.1,0.),vec3(0.));float ca=caus(q,1.);float ao=mix(.18,1.,t);
 vec3 L=uSunC*datt(dd)*s*ca*ao*(.35+.45*abs(dot(n,uSun))+.9*pow(max(dot(-v,uSun),0.),3.)*t)+mix(uGnd,uAmb,.75)*datt(dd)*ao;vC=al*L*1.35;
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fs:`varying vec3 vP,vC;varying float vT;void main(){vec3 col=vC;${OUT}}`,cast:false});
 const o2=mesh(g,m);o2.userData.full=n;return o2};
const grs=[grass(11000,17,1.35,5,1,0),grass(17000,74,4.2,3,0,7)];grs.forEach(g=>scene.add(g));
// --- рослини й дрібнота з кольором у вершинах
const flora=(o={})=>mk({side:T3.DoubleSide,u:{uSw:{value:o.sw||0}},vs:`attribute vec3 color;attribute float aH;uniform float uSw;varying vec3 vP,vN,vC;varying float vH;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);vec3 o=M[3].xyz;w.xz+=(uSurge*.8+.10*vec2(sin(uT*1.3+o.x*3.+aH*2.),cos(uT*1.1+o.z*2.+aH*2.)))*uSw*aH*aH;vP=w.xyz;vN=normalize(mat3(M)*normal);vC=color*(.8+.4*fract(o.x*7.7+o.z*3.1));vH=aH;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fs:`varying vec3 vP,vN,vC;varying float vH;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec4 c=texture(uNo,vP.xz*2.+vP.y*1.3);vec3 al=vC*(.75+.5*c.g);${o.fs||''}n=bump(n,vP,c.g*${f1(o.b??.02)}*exp(-distance(uCam,vP)*.1));vec3 col=lit(al,n,vP,${o.ao||'1.'},${f1(o.w??.3)},0.);vec3 v=normalize(uCam-vP);col+=al*uSunC*datt(uWl-vP.y)*pow(max(dot(-v,uSun),0.),3.)*${f1(o.t??0)};col+=uSunC*datt(uWl-vP.y)*pow(max(dot(n,normalize(v+(vP.y<uWl?uSun:uSunA))),0.),${f1(o.sp??30)})*${f1(o.s??.08)};${o.em||''}${OUT}}`});
const place=(g,m,n,f,cast)=>{const L=[];let t=0;while(L.length<n&&t++<n*60){const x=(rnd()-.5)*190,z=(rnd()-.5)*190,q=f(x,z);if(q)L.push(q)}const o=inst(g,m,L,cast);scene.add(o);return o};
// горгонарії
{const mkFan=(seed,c1,c2)=>{const r=seedR(seed),L=[];const go=(x,y,z,a,l,w,d)=>{const x2=x+Math.sin(a)*l,y2=y+Math.cos(a)*l,z2=z+(r()-.5)*l*.3,g=new T3.CylinderGeometry(w*.72,w,1,d>3?3:5,1,true),A=V3(x,y,z),B=V3(x2,y2,z2),q=new T3.Quaternion().setFromUnitVectors(UP,B.clone().sub(A).normalize());L.push({g,m:M4(A.clone().add(B).multiplyScalar(.5),q,V3(1,A.distanceTo(B)*1.06,1)),c:d>4?c2:c1,h:0,y:(y+y2)/2});if(d>6||w<.0035)return;const n=d<1?3:r()<.75?2:1;for(let i=0;i<n;i++)go(x2,y2,z2,a*.86+((n>1?i/(n-1)-.5:0)+(r()-.5)*.35)*(d<2?1.25:.85),l*(.8+r()*.22),w*.78,d+1)};go(0,-.05,0,0,.17,.032,0);const g=merge(L),p=g.attributes.position,h=g.attributes.aH;for(let i=0;i<p.count;i++)h.setX(i,Math.max(0,p.getY(i)));return g};
 const m=flora({sw:.35,w:.5,t:.8,b:.0,fs:'al*=1.1;'});for(const[s,a,b,n]of[[4,[.30,.02,.05],[.62,.05,.10],46],[8,[.55,.22,.02],[.95,.50,.06],30],[15,[.22,.03,.20],[.50,.12,.45],30]])place(mkFan(s,a,b),m,n,(x,z)=>samp(x,z,2)>.5&&samp(x,z)<-4&&segD(x,z)>5&&M4(V3(x,samp(x,z),z),QE((rnd()-.5)*.3,rnd()*6.28,(rnd()-.5)*.3),V3().setScalar(.75+rnd()*.9)),1)
 // зірвані рослини: кущі водоростей
 const T=[],r=seedR(3);for(let i=0;i<26;i++){const a=r()*6.28,l=.18+r()*.2,g=new T3.ConeGeometry(.018,l,4,3);g.translate(0,l/2,0);T.push({g,m:M4(V3((r()-.5)*.12,0,(r()-.5)*.12),QE((r()-.5)*1.5,a,(r()-.5)*1.5),V3(1,1,.5)),c:v=>v.y>l*.6?[.42,.30,.08]:[.13,.09,.03],h:v=>v.y*2.2})}
 place(merge(T),flora({sw:.4,w:.5,t:.6}),420,(x,z)=>{const m=samp(x,z,2);return m>.25&&M4(V3(x,samp(x,z)-.02,z),QE(0,rnd()*6.28,0),V3().setScalar(.7+rnd()*1.1))},0);
 // їжаки
 const S=[{g:new T3.SphereGeometry(.05,12,8),m:M4(V3(0,.03,0),QE(0,0,0),V3(1,.75,1)),c:[.03,.012,.03]}];for(let i=0;i<110;i++){const y=1-(i+.5)/110*1.55,R=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,d=V3(Math.cos(a)*R,y,Math.sin(a)*R),g=new T3.ConeGeometry(.0032,.075,3);g.translate(0,.08,0);S.push({g,m:M4(V3(0,.03,0),new T3.Quaternion().setFromUnitVectors(UP,d),V3(1,.8+r()*.4,1)),c:i%3?[.045,.015,.05]:[.10,.03,.09]})}
 place(merge(S),flora({s:.35,sp:18,b:0}),170,(x,z)=>samp(x,z,2)>.45&&M4(V3(x,samp(x,z)+.01,z),QE(0,rnd()*6,0),V3().setScalar(.9+rnd()*.7)),1);
 // зірки
 const g=new T3.CircleGeometry(1,60),p=g.attributes.position;g.rotateX(-Math.PI/2);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),q=Math.hypot(x,z)*(.36+.64*Math.pow(Math.abs(Math.cos(a*2.5)),2.2));p.setXYZ(i,Math.cos(a)*q*.17,i?.012:.055,Math.sin(a)*q*.17)}g.computeVertexNormals();
 place(merge([{g,c:v=>v.length()<.07?[.95,.30,.06]:[.85,.16,.04]}]),flora({b:.05}),46,(x,z)=>samp(x,z,1)<.2&&M4(V3(x,samp(x,z)+.015,z),QE(0,rnd()*6,0),V3().setScalar(.7+rnd()*.7)),0);
 // амфори
 const pr=[[0,0],[.05,.02],[.09,.14],[.15,.36],[.17,.55],[.145,.7],[.07,.8],[.05,.86],[.05,.95],[.075,.98],[.07,1],[.045,.97],[.04,.86]].map(p=>new T2(p[0],p[1]));const hd=s=>{const c=new T3.CatmullRomCurve3([V3(.05*s,.94,0),V3(.14*s,.93,0),V3(.17*s,.84,0),V3(.135*s,.70,0)]);return new T3.TubeGeometry(c,10,.014,6)};
 const am=merge([new T3.LatheGeometry(pr,26),hd(1),hd(-1)].map(g=>({g,c:[.46,.21,.10]}))),AM=flora({b:.05,fs:'al=mix(al,vec3(.20,.17,.08),smoothstep(.45,.7,texture(uNo,vP.xz*.9+vP.y).r)*.8);al=mix(al,vec3(.42,.16,.20),smoothstep(.62,.72,texture(uNo,vP.xz*.6-vP.y*.7).r)*.7);'});
 const sp=[[4.5,11],[21,38],[28,41.5],[24,50.5],[44,20],[-8,50],[13,-36],[57,-20]].map(([x,z],i)=>M4(V3(x,samp(x,z)+.1,z),QE(1.25+rnd()*.4,rnd()*6,(rnd()-.5)*.5),V3(1,1,1).multiplyScalar(1.15)));scene.add(inst(am,AM,sp,1))}
// --- човен «льяут»
{const L=[],W=[.56,.40,.24],N=36,M=18,P=[],Nn=[],Uu=[],I=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N,s=j/M*2-1,b=Math.pow(Math.sin(Math.PI*(u*.86+.08)),.62)*1.35,e=Math.abs(2*u-1),sh=.25+.55*e**2.4,a=Math.abs(s);const x=(u-.5)*7.6*(1+.06*a*(e**3)),y=-1.0*(1-Math.pow(a,2.3))*Math.pow(1-e**4,.8)+sh*a*a,z=Math.sign(s)*b*Math.pow(a,.62);P.push(x,y,z);Uu.push(u,j/M)}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const parts=[{g,c:[...W],h:.01}];const bx=(x,y,z,a,b,c,rx=0,ry=0,rz=0,col=W)=>parts.push({g:new T3.BoxGeometry(a,b,c,4,4,2),m:M4(V3(x,y,z),QE(rx,ry,rz),V3(1,1,1)),c:[...col],h:0});
 bx(0,-1.02,0,6.4,.2,.14);bx(3.75,.1,0,.2,1.5,.14,0,0,-.35);bx(-3.7,.05,0,.2,1.4,.14,0,0,.3);for(const x of[-2,-.4,1.3])bx(x,.02,0,.34,.06,2.5);for(let i=-5;i<=5;i++){for(const s of[-1,1])bx(i*.56,-.42,s*.78*(1-Math.abs(i)*.055),.07,.95,.06,s*.62)}
 parts.push({g:new T3.CylinderGeometry(.05,.085,4.6,9,6),m:M4(V3(.5,1.0,.5),QE(.75,0,-.35),V3(1,1,1)),c:[.30,.19,.10],h:0});
 const m=flora({b:.05,w:.1,ao:'.85',fs:`float pk=vP.y*9.+vP.x*1.2+vP.z*.6;al*=.62+.5*smoothstep(.0,.12,abs(fract(pk)-.5)*1.);al*=.7+.6*texture(uNo,vec2(vP.x*.35+vP.z*.3,pk*.3)).g;float al1=texture(uNo,vP.xz*.33+vP.y*.2).r;al=mix(al,vec3(.17,.19,.07),smoothstep(.46,.66,al1)*.7);al=mix(al,vec3(.55,.24,.28),smoothstep(.60,.70,texture(uNo,vP.zy*.5).r)*.7);al=mix(al,vec3(.9,.42,.08),smoothstep(.70,.76,texture(uNo,vP.xy*.6+.3).r)*.8);if(vH>.005&&texture(uNo,vP.xz*.21+vP.y*.31+.15).r>.70)discard;`});
 const o=mesh(merge(parts),m,1);o.position.set(WRECK[0],samp(...WRECK)+.62,WRECK[1]);o.rotation.set(.38,.9,.10);o.updateMatrixWorld();scene.add(o);for(let i=-3;i<=3;i++){const v=V3(i*1.05,-.5,0).applyMatrix4(o.matrixWorld);solids.push({x:v.x,y:v.y,z:v.z,r:.75})}}
// --- маяк, настил і рибалка на молі
const[bx,bz]=PIER.b,angler={tip:V3(),rod:null,bend:0};
{const L=[],cy=(x,y,z,a,b,h,c,s=20)=>L.push({g:new T3.CylinderGeometry(a,b,h,s,1),m:M4(V3(x,y,z),QE(0,0,0),V3(1,1,1)),c});const GN=[.02,.30,.12],WH=[.80,.80,.76],CO=[.42,.40,.36];cy(0,2.35,0,2.0,2.2,.7,CO,28);cy(0,3.2,0,.85,.95,1.2,WH);cy(0,4.6,0,.78,.85,1.6,GN);cy(0,6.0,0,.70,.78,1.2,WH);cy(0,6.7,0,1.0,.75,.16,GN);for(let i=0;i<10;i++){const a=i*.628;cy(Math.cos(a)*.93,7.0,Math.sin(a)*.93,.015,.015,.5,WH,5)}cy(0,7.15,0,.32,.34,.75,[.05,.6,.3],14);cy(0,7.65,0,.05,.42,.3,GN,14);
 const g=merge(L),o=mesh(g,flora({b:.012,w:.05,em:'if(vP.y>7.&&vC.g>.35&&vC.r<.1)col+=vec3(.1,1.,.45)*(.6+6.*uNight)*step(.72,fract(uT*.25));'}),1);o.position.set(bx,-.2,bz);o.updateMatrixWorld();scene.add(o);
 // рибалка
 const S=[],cap=(x,y,z,r,h,c,rx=0,rz=0)=>S.push({g:new T3.CapsuleGeometry(r,h,5,10),m:M4(V3(x,y,z),QE(rx,0,rz),V3(1,1,1)),c});const jean=[.05,.08,.16],coat=[.75,.22,.05],skin=[.55,.32,.2];cap(-.11,.42,0,.085,.62,jean);cap(.11,.42,.06,.085,.62,jean);cap(0,1.12,.02,.2,.42,coat);cap(-.23,1.18,.2,.06,.42,coat,1.1);cap(.23,1.12,.2,.06,.42,coat,1.25);cap(0,1.62,.03,.115,.06,skin);S.push({g:new T3.CylinderGeometry(.13,.14,.1,14),m:M4(V3(0,1.74,.03),QE(0,0,0),V3(1,1,1)),c:[.85,.82,.7]},{g:new T3.CylinderGeometry(.21,.21,.015,16),m:M4(V3(0,1.70,.07),QE(.1,0,0),V3(1,1,1)),c:[.85,.82,.7]});
 const a=mesh(merge(S),flora({b:.01}),1);const ax=bx+5.0,ay=1.75,az=bz-2.2;a.position.set(ax,ay,az);a.rotation.y=1.25;a.updateMatrixWorld();scene.add(a);const rg=new T3.CylinderGeometry(.004,.022,3.4,6,14);rg.translate(0,1.7,0);const rod=mesh(merge([{g:rg,c:[.03,.03,.04],h:v=>v.y/3.4}]),mk({u:{uB:{value:V3()}},vs:'attribute vec3 color;attribute float aH;uniform vec3 uB;varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz+=uB*aH*aH;vP=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}',fs:`varying vec3 vP,vN;void main(){vec3 col=lit(vec3(.04,.04,.05),normalize(vN),vP,1.,.2,0.);${OUT}}`}),1);
 rod.position.set(ax+.42*Math.sin(1.25),ay+1.2,az+.42*Math.cos(1.25));rod.rotation.set(0,1.25,0);rod.rotateX(.62);rod.updateMatrixWorld();scene.add(rod);angler.rod=rod;angler.yaw=1.25;angler.face=y=>{a.rotation.y=y;rod.position.set(ax+.42*Math.sin(y),ay+1.2,az+.42*Math.cos(y));rod.rotation.set(0,y,0);rod.rotateX(.62);rod.updateMatrixWorld();angler.base.set(0,3.4,0).applyMatrix4(rod.matrixWorld)};angler.base=V3(0,3.4,0).applyMatrix4(rod.matrixWorld);angler.tip.copy(angler.base);angler.pos=V3(ax,ay,az);solids.push({x:bx,y:2,z:bz,r:2.3})}
// --- буї
{const L=[{g:new T3.SphereGeometry(.42,20,14),c:[.95,.62,.03]},{g:new T3.CylinderGeometry(.06,.06,.3,8),m:M4(V3(0,-.5,0),QE(0,0,0),V3(1,1,1)),c:[.2,.2,.2]}];const g=merge(L),m=flora({b:.004,s:.3,sp:50});World_b=[];for(const[x,z]of[[14,4],[36,-14],[52,10],[-4,-22],[20,66]]){const o=mesh(g,m,1);o.position.set(x,0,z);scene.add(o);const y=samp(x,z),R=[];for(let k=0;k<(-y)/.16;k++)R.push({g:new T3.TorusGeometry(.055,.014,5,8),m:M4(V3(0,-k*.16,0),QE(0,k%2*1.57,0),V3(.7,1.5,1)),c:k%5?[.16,.09,.05]:[.12,.14,.05],h:0});const c=mesh(merge(R),flora({b:.02}));c.position.set(x,-.7,z);c.updateMatrixWorld();scene.add(c);World_b.push(o)}}
// --- медузи Cotylorhiza
const jel=[];{const L=[],yl=[.95,.52,.08],cr=[.85,.72,.42],r=seedR(6),pr=[];for(let i=0;i<=16;i++){const a=i/16*1.45;pr.push(new T2(Math.sin(a)*.30+.0001+(i>14?.012*(i-14):0),Math.cos(a)*.085-(i>13?.02*(i-13):0)))}L.push({g:new T3.LatheGeometry(pr,40),c:v=>{const q=Math.hypot(v.x,v.z);return q<.12?yl:q>.27?[.75,.62,.36]:cr},h:v=>Math.hypot(v.x,v.z)*3});L.push({g:new T3.SphereGeometry(.105,20,10,0,6.3,0,1.6),m:M4(V3(0,.055,0),QE(0,0,0),V3(1,.75,1)),c:[1,.45,.04],h:0});
 for(let i=0;i<120;i++){const a=r()*6.28,q=.03+Math.sqrt(r())*.19,l=.10+r()*.16,g=new T3.CylinderGeometry(.007,.012,l,5,2);L.push({g,m:M4(V3(Math.cos(a)*q,-.05-l/2,Math.sin(a)*q),QE((r()-.5)*.5,0,(r()-.5)*.5),V3(1,1,1)),c:[.70,.58,.40],h:0});L.push({g:new T3.SphereGeometry(.0125+r()*.006,7,5),m:M4(V3(Math.cos(a)*q*1.03,-.055-l,Math.sin(a)*q*1.03),QE(0,0,0),V3(1,.7,1)),c:r()<.6?[.42,.20,.80]:[.85,.85,.95],h:0})}
 const m=mk({side:T3.DoubleSide,vs:`attribute vec3 color;attribute float aH;varying vec3 vP,vN,vC;void main(){vec3 o=modelMatrix[3].xyz;float t=uT*2.2+o.x*3.,pu=sin(t),q=length(position.xz);vec3 p=position;p.xz*=1.+.13*pu*(position.y<-.05?.6:1.)*smoothstep(.03,.3,q);p.y+=-.05*pu*aH*aH+(position.y<-.05?.02*sin(t-1.+position.y*9.):0.);p.xz+=step(position.y,-.05)*.02*vec2(sin(uT+position.y*14.),cos(uT*1.2+position.y*12.));vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,fs:`varying vec3 vP,vN,vC;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float r=1.-abs(dot(n,v));vec3 col=lit(vC,n,vP,1.,.8,1.)*.75+vC*uSunC*datt(uWl-vP.y)*(.10+.35*pow(max(dot(-v,uSun),0.),2.))+vec3(.5,.65,.7)*uIn*r*r*1.2+vC*vec3(.25,.7,1.)*uNight*(.25+r);${OUT}}`});
 const g=merge(L);for(const[x,y,z,s]of[[6.5,-2.4,9,1],[11,-3.2,15,1.25],[-6,-2.1,22,.9],[17,-2.7,24,1.1],[-11,-3.4,6,1],[30,-3,30,1.3],[3,-2.6,44,1.1]]){const o=mesh(g,m,1);o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);jel.push({o,x,y,z,s,k:rnd()*9})}}
const update=(t,dt)=>{const cp=U.uCam.value;for(const o of LODS){const h=Math.hypot(o.c.x-cp.x,o.c.y-cp.y,o.c.z-cp.z)-o.r<15;o.a.visible=h;o.b.visible=!h;o.a.userData.off=!h;o.b.userData.off=h}for(const j of jel){j.o.position.set(j.x+Math.sin(t*.07+j.k)*2.2,j.y+Math.sin(t*.23+j.k)*.5+.05*Math.sin(t*2.2),j.z+Math.cos(t*.06+j.k)*2.2);j.o.rotation.set(.25*Math.sin(t*.2+j.k),t*.05,.25*Math.cos(t*.17+j.k))}for(const o of World_b){const h=waveH(o.position.x,o.position.z,t);o.position.y=h+.02;o.rotation.set(Math.sin(t*.9+o.position.x)*.18,0,Math.cos(t*.8+o.position.z)*.18)}};
// зіткнення: сітка куль
const cell=new Map(),ck=(x,z)=>(Math.floor(x/4)+500)*1000+Math.floor(z/4)+500;for(const s of solids){const R=s.r+1;for(let i=Math.floor((s.x-R)/4);i<=Math.floor((s.x+R)/4);i++)for(let j=Math.floor((s.z-R)/4);j<=Math.floor((s.z+R)/4);j++){const k=(i+500)*1000+j+500;(cell.get(k)||cell.set(k,[]).get(k)).push(s)}}
const near=(x,z)=>cell.get(ck(x,z))||[];
return{scene,samp,near,solids,update,grs,angler,jel,PIER,WRECK,ARCH,REEFS,segD}})();
