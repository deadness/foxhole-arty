/* Worker: lines a screenshot of the in-game map up with our region maps, and finds the building icons in it.
   in : {bmp, dir, regions:[{id,x,y}]}   (x, y: region centres in world metres; dir: map style folder)
   out: {k:"prog",p} … {k:"done",s,cx,cy,score,second} s = screenshot px per metre, (cx,cy) = world position of the screenshot's centre */
const HEXW=2184,HEXH=2184*888/1024;
const pot=n=>{let p=1;while(p<n)p*=2;return p};
/* ---- FFT (radix 2, in place, square) ---- */
function mkFFT(N){const L=Math.log2(N)|0,rev=new Uint32Array(N),cs=new Float32Array(N/2),sn=new Float32Array(N/2);
 for(let i=0;i<N;i++){let r=0;for(let b=0;b<L;b++)if(i>>b&1)r|=1<<(L-1-b);rev[i]=r}
 for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=Math.sin(2*Math.PI*i/N)}
 const a=new Float32Array(N),b=new Float32Array(N);
 function line(sg){for(let h=1,st=N/2;h<N;h*=2,st/=2)for(let i=0;i<N;i+=2*h)for(let j=0,k=0;j<h;j++,k+=st){
   const p=i+j,q=p+h,wr=cs[k],wi=-sg*sn[k],xr=a[q]*wr-b[q]*wi,xi=a[q]*wi+b[q]*wr;a[q]=a[p]-xr;b[q]=b[p]-xi;a[p]+=xr;b[p]+=xi}}
 const tr=X=>{for(let y=0;y<N;y+=32)for(let x=y;x<N;x+=32)for(let j=y;j<y+32;j++)for(let i=x===y?j+1:x;i<x+32;i++){const p=j*N+i,q=i*N+j,t=X[p];X[p]=X[q];X[q]=t}};
 const rows=(R,I,sg,n)=>{for(let y=0;y<n;y++){const o=y*N;for(let i=0;i<N;i++){a[rev[i]]=R[o+i];b[rev[i]]=I[o+i]}line(sg);R.set(a,o);I.set(b,o)}};
 return (R,I,sg,used)=>{rows(R,I,sg,used||N);tr(R);tr(I);rows(R,I,sg,N)}} // result is transposed; a forward and an inverse undo it
/* ---- pictures ---- */
function gray(d,n){const g=new Float32Array(n);for(let i=0;i<n;i++)g[i]=0.3*d[i*4]+0.59*d[i*4+1]+0.11*d[i*4+2];return g}
function box(src,w,h,r){const t=new Float32Array(w*h),o=new Float32Array(w*h),k=1/(2*r+1);
 for(let y=0;y<h;y++){let s=0;const q=y*w;for(let x=-r;x<=r;x++)s+=src[q+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){t[q+x]=s*k;s+=src[q+Math.min(w-1,x+r+1)]-src[q+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s*k;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}
 return o}
/* what both pictures share: small-scale light and dark (roads, coasts, cliffs); fog, faction tint and intel circles are broad and drop out */
function feat(g,m,w,h,r){const gm=new Float32Array(w*h);for(let i=0;i<gm.length;i++)gm[i]=g[i]*m[i];
 const a=box(gm,w,h,r),b=box(m,w,h,r),f=new Float32Array(w*h);
 for(let i=0;i<f.length;i++)f[i]=m[i]>0.5&&b[i]>0.15?Math.max(-22,Math.min(22,g[i]-a[i]/b[i])):0;return f}
function scaled(src,w,h){const c=new OffscreenCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(src,0,0,w,h);return g.getImageData(0,0,w,h).data}
/* blue-green icon ink, black panels and white panel text: not map */
function shotMask(d,w,h){const m=new Float32Array(w*h);
 for(let i=0;i<m.length;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
  const ink=(b-r>45&&b<190)||(g-r>18&&g-b>8&&mx<135);
  m[i]=ink||mx<45||mn>246?0:1}
 return m}
async function run({bmp,dir,regions}){
 const T0=performance.now(),W=bmp.width,H=bmp.height;
 const imgs=(await Promise.all(regions.map(r=>fetch(dir+"/"+r.id+".jpg").then(x=>{if(!x.ok)throw 0;return x.blob()}).then(createImageBitmap).then(im=>({...r,im})).catch(()=>null)))).filter(Boolean);
 if(!imgs.length)throw Error("maps");
 const x0=Math.min(...imgs.map(r=>r.x))-HEXW/2,x1=Math.max(...imgs.map(r=>r.x))+HEXW/2,y0=Math.min(...imgs.map(r=>r.y))-HEXH/2,y1=Math.max(...imgs.map(r=>r.y))+HEXH/2;
 function world(mpp,ax,ay,w,h){const c=new OffscreenCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";
  for(const r of imgs){const px=(r.x-HEXW/2-ax)/mpp,py=(r.y-HEXH/2-ay)/mpp,rw=HEXW/mpp,rh=HEXH/mpp;if(px>w||py>h||px+rw<0||py+rh<0)continue;
   g.save();g.beginPath();[[0,.5],[.25,0],[.75,0],[1,.5],[.75,1],[.25,1]].forEach(([u,v],i)=>g[i?"lineTo":"moveTo"](px+u*rw,py+v*rh));g.closePath();g.clip();g.drawImage(r.im,px,py,rw,rh);g.restore()}
  const d=g.getImageData(0,0,w,h).data,m=new Float32Array(w*h);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>250?1:0;return {g:gray(d,w*h),m}}
 function shot(w,h,r){const f=scaled(bmp,w,h);
  // ink is judged at (up to) half size, where icons still have their colour, then shrunk: a cell mostly icon counts for nothing
  if(!shot.m){const mw=Math.min(W,1000),mh=Math.round(H*mw/W);shot.m=shotMask(scaled(bmp,mw,mh),mw,mh);shot.w=mw;shot.h=mh}
  const m=new Float32Array(w*h),n=new Float32Array(w*h);for(let y=0;y<shot.h;y++)for(let x=0;x<shot.w;x++){const q=Math.min(h-1,(y*h/shot.h)|0)*w+Math.min(w-1,(x*w/shot.w)|0);m[q]+=shot.m[y*shot.w+x];n[q]++}
  if(w>shot.w){for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=shot.m[Math.min(shot.h-1,(y*shot.h/h)|0)*shot.w+Math.min(shot.w-1,(x*shot.w/w)|0)]}
  else for(let i=0;i<m.length;i++)m[i]=n[i]&&m[i]/n[i]>0.6?1:0;
  return {f:feat(gray(f,w*h),m,w,h,r),m}}
 /* 1. coarse: every zoom, every place */
 const ext=Math.max(x1-x0,y1-y0),N=ext<7000?512:1024,mpp=Math.max(12,ext*1.24/N),R=4,fft=mkFFT(N),w0=world(mpp,x0,y0,N,N),fr=feat(w0.g,w0.m,N,N,R);
 const FR=fr.slice(),FI=new Float32Array(N*N);for(let i=0;i<FI.length;i++)FI[i]=fr[i]*fr[i];fft(FR,FI,1);
 // FR+iFI is the transform of ref + i·ref²: split by symmetry when used
 const best=[],Z=[];for(let v=700;v<9000;v*=1.02)Z.push(v); // metres across the screenshot
 const X=new Float32Array(N*N),Y=new Float32Array(N*N);let last=0;
 for(let zi=0;zi<Z.length;zi++){const tw=Math.round(Z[zi]/mpp),th=Math.round(tw*H/W);if(tw>=N||th>=N)break;
  const t=shot(tw,th,R);let e=0,ne=0;X.fill(0);Y.fill(0);for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const v=t.f[y*tw+x];X[y*N+x]=v;Y[y*N+x]=t.m[y*tw+x];e+=v*v;if(v)ne++}
  fft(X,Y,1,th);
  const PX=new Float32Array(N*N),PY=new Float32Array(N*N);
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){const p=v*N+u,q=((N-v)%N)*N+(N-u)%N;
   const tr=(X[p]+X[q])/2,ti=(Y[p]-Y[q])/2,mr=(Y[p]+Y[q])/2,mi=(X[q]-X[p])/2; // T, M
   const rr=(FR[p]+FR[q])/2,ri=(FI[p]-FI[q])/2,sr=(FI[p]+FI[q])/2,si=(FR[q]-FR[p])/2; // R, R²
   const ar=rr*tr+ri*ti,ai=ri*tr-rr*ti,br=sr*mr+si*mi,bi=si*mr-sr*mi;PX[p]=ar-bi;PY[p]=ai+br}
  fft(PX,PY,-1);const k=1/(N*N),need=tw*th*8; // places where the map under the picture is nearly empty can't be judged
  let bs=-1,bp=0;for(let p=0;p<N*N;p++){const en=PY[p]*k;if(en<need)continue;const c=PX[p]*k/Math.sqrt(e*en);if(c>bs){bs=c;bp=p}}
  let bx=bp%N,by=(bp/N)|0;if(bx>N*0.8+0)bx-=N;if(by>N*0.8)by-=N;
  best.push({c:bs,q:bs*Math.sqrt(ne),v:Z[zi],cx:x0+(bx+tw/2)*mpp,cy:y0+(by+th/2)*mpp});
  if(performance.now()-last>150){last=performance.now();postMessage({k:"prog",p:0.85*zi/Z.length})}}
 best.sort((a,b)=>b.q-a.q);const T1=performance.now();
 /* 2. fine: the best few, at finer and finer resolution, by hill climbing on zoom and place */
 const pick=[];for(const b of best){if(pick.length>=5)break;if(!pick.some(q=>Math.abs(q.v/b.v-1)<0.05&&Math.hypot(q.cx-b.cx,q.cy-b.cy)<200))pick.push(b)}
 function refine(b,mp,steps){ // screenshot sampled at mp m/px; compared with the world by bilinear lookup
  const tw=Math.round(b.v/mp),th=Math.round(tw*H/W),t=shot(tw,th,R),pad=Math.ceil(120/mp)+6,ax=b.cx-(tw/2+pad)*mp,ay=b.cy-(th/2+pad)*mp,ww=tw+2*pad,wh=th+2*pad,wd=world(mp,ax,ay,ww,wh),rf=feat(wd.g,wd.m,ww,wh,R);
  const pts=[];const sub=Math.max(1,Math.round(Math.sqrt(tw*th/60000)));for(let y=0;y<th;y+=sub)for(let x=0;x<tw;x+=sub)if(t.f[y*tw+x]!==0)pts.push(x,y);
  const sc=(v,cx,cy)=>{const z=v/(tw*mp),ox=(cx-ax)/mp-tw/2*z,oy=(cy-ay)/mp-th/2*z;let a=0,p2=0,q2=0,nn=0;
   for(let i=0;i<pts.length;i+=2){const fx=ox+(pts[i]+.5)*z-.5,fy=oy+(pts[i+1]+.5)*z-.5,ix=fx|0,iy=fy|0;if(ix<0||iy<0||ix+1>=ww||iy+1>=wh)continue;
    const o=iy*ww+ix,tx=fx-ix,ty=fy-iy,r=(rf[o]*(1-tx)+rf[o+1]*tx)*(1-ty)+(rf[o+ww]*(1-tx)+rf[o+ww+1]*tx)*ty;if(!wd.m[o])continue;const s=t.f[pts[i+1]*tw+pts[i]];a+=r*s;p2+=r*r;q2+=s*s;nn++}
   return p2&&q2?a/Math.sqrt(p2*q2)*Math.sqrt(nn/(pts.length/2)):0};
  let v=b.v,cx=b.cx,cy=b.cy,c=sc(v,cx,cy),d=mp*2,dv=mp*4/b.v;
  for(let n=0;n<steps&&d>mp*0.04;n++){let up=false;for(const [i,j,k] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const nv=v*(1+k*dv),nx=cx+i*d,ny=cy+j*d,q=sc(nv,nx,ny);if(q>c){c=q;v=nv;cx=nx;cy=ny;up=true}}
   if(!up){d/=2;dv/=2}}
  return {c,v,cx,cy}}
 let c2=pick.map(b=>refine(b,Math.max(3,b.v/600),60)).sort((a,b)=>b.c-a.c);postMessage({k:"prog",p:0.95});
 const f=refine(c2[0],Math.max(1.1,c2[0].v/1600),60),other=c2.find(q=>Math.hypot(q.cx-c2[0].cx,q.cy-c2[0].cy)>60);
 return {k:"done",s:W/f.v,cx:f.cx,cy:f.cy,score:f.c,mid1:c2[0].c,second:other?other.c:0,coarse:best.slice(0,4),mid:c2,ms:[T1-T0,performance.now()-T0].map(Math.round)}}
/* 3. icons: Warden ones are steel blue, Colonial ones dark green, both darker and stronger in colour than the ground around them
   (rivers are blue but lighter, coast tints are broad). Returns centres in screenshot px from its centre, per side. */
function icons(bmp,uiH){const W=bmp.width,H=bmp.height,u=(uiH||H)/1125,d=scaled(bmp,W,H),n=W*H,L=gray(d,n),lo=Math.round(17*u),bgL=box(L,W,H,lo),far=box(L,W,H,Math.round(40*u)),out={};
 for(const side of ["w","c"]){const C=new Float32Array(n);for(let i=0;i<n;i++)C[i]=side==="w"?d[i*4+2]-d[i*4]:d[i*4+1]-(d[i*4]+d[i*4+2])/2;
  // the ground's own colour: average over the neighbourhood, leaving out what already looks like an icon
  const c1=box(C,W,H,lo),k=new Float32Array(n),ck=new Float32Array(n);for(let i=0;i<n;i++){k[i]=C[i]<c1[i]+4?1:0;ck[i]=k[i]*C[i]}
  const a=box(ck,W,H,lo),b=box(k,W,H,lo),lk=new Float32Array(n);for(let i=0;i<n;i++)lk[i]=k[i]*L[i];const la=box(lk,W,H,lo);
  const m=new Float32Array(n),T=side==="w"?14:8;
  for(let i=0;i<n;i++){const bc=b[i]>0.02?a[i]/b[i]:c1[i],bl=b[i]>0.02?la[i]/b[i]:bgL[i];m[i]=C[i]-bc>T&&bl-L[i]>(side==="w"?12:10)&&far[i]>75&&C[i]>(side==="w"?24:9)?1:0}
  // centres: where a disc the size of an icon is fullest; neighbours closer than half an icon are the same one
  const r=Math.max(2,Math.round(3*u)),s=box(box(m,W,H,r),W,H,Math.max(1,Math.round(1.3*u))),c=[],rest=[];
  for(let y=r;y<H-r;y++)for(let x=r;x<W-r;x++){const v=s[y*W+x];if(v>0.74)rest.push([v,x,y]);if(v>0.4&&v>=s[y*W+x-1]&&v>s[y*W+x+1]&&v>=s[(y-1)*W+x]&&v>s[(y+1)*W+x])c.push([v,x,y])}
  const by=(p,q)=>q[0]-p[0],R=5.2*u,g=new Map(),P=[]; // then whatever the peaks left uncovered: rows of overlapping icons have no peak of their own each
  for(const [v,x,y] of c.sort(by).concat(rest.sort(by))){const gx=x/R|0,gy=y/R|0;let hit=false;for(let j=-1;j<2&&!hit;j++)for(let i=-1;i<2;i++)if((g.get((gx+i)+","+(gy+j))||[]).some(q=>Math.hypot(q[0]-x,q[1]-y)<R)){hit=true;break}
   if(hit)continue;const key=gx+","+gy;(g.get(key)||g.set(key,[]).get(key)).push([x,y]);P.push(x+.5-W/2,y+.5-H/2)}
  out[side]=P;if(icons.dbg)out["m"+side]=m}
 return out}
onmessage=e=>e.data.icons?postMessage({k:"icons",...icons(e.data.bmp,e.data.uiH)}):run(e.data).then(r=>postMessage(r)).catch(er=>postMessage({k:"fail",why:String(er&&er.stack||er)}));
