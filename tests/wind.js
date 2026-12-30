// Wind drift tests. Run: node tests/wind.js [older index.html to compare the other guns with]
const fs=require("fs"),path=require("path"),assert=require("assert");
function load(file){ // the real calculation code, cut out of the page and run with stand-in inputs
 const s=fs.readFileSync(file,"utf8"),cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"not found: "+a);return s.slice(i,j)};
 const F={wk:1.35,ws:0,wd:0,an:45,cf:0,hc:false,r2:false},MP={imp:[]};
 const code=cut("const W=[","for(const x of W)x.s=")+cut("function windParams()","/* wind trend")+cut("function ballistics()","/* where the gun can");
 const api=new Function("F","MP",`const mode="map",rad=Math.PI/180,num=k=>+F[k],$=k=>({checked:F[k]}),pos=(d,a)=>({e:d*Math.sin(a*rad),n:d*Math.cos(a*rad)});${code};return {W,solve,ballistics}`)(F,MP);
 return {...api,F,MP,run(name,d,az,o={},dh=0){Object.assign(F,{wk:1.35,ws:0,wd:0,an:45,cf:0,hc:false,r2:false},o);const a=az*Math.PI/180,w=api.W.find(x=>x.n===name);assert(w,name);
  return api.solve({e:0,n:0},0,{e:d*Math.sin(a),n:d*Math.cos(a)},dh,w,api.ballistics())}};
}
const P=load(path.join(__dirname,"..","index.html")),near=(a,b,t,m)=>assert(Math.abs(a-b)<=t,`${m}: ${a} instead of ${b}`);
const SC="Storm Cannon",RA="Tempest Cannon RA-2";let r;

r=P.run(SC,892,172.3,{ws:20.8,wd:121});
near(r.az,183.9,.1,"azimuth");near(r.R,783,1,"distance");near(r.drift,201,1,"drift");
near(r.drift,20.8*r.d/81,.01,"drift belongs to the dialled distance");
console.log(`ok  Storm Cannon example: ${r.az.toFixed(1)}° / ${r.R.toFixed(0)} m, drift ${r.drift.toFixed(0)} m`);

r=P.run(SC,892,172.3,{wd:121});near(r.az,172.3,1e-9,"azimuth");near(r.R,892,1e-9,"distance");console.log("ok  no wind returns the target itself");
assert.strictEqual(P.run(SC,892,172.3,{ws:20.8,wd:121,wk:3}).drift,P.run(SC,892,172.3,{ws:20.8,wd:121}).drift);console.log("ok  wind factor does not touch the Storm Cannon");

const ball=(d,ws,wk=1.35)=>wk*ws/3.6*Math.sqrt(2*d/9.8);
r=P.run(RA,450,30,{ws:14,wd:200});near(r.drift,ball(r.d,14),1.5,"RA-2 keeps the normal rule");
r=P.run(RA,450,30,{ws:14,wd:200,r2:true});near(r.drift,14*r.d/81,.01,"RA-2 with the setting on");console.log("ok  RA-2 changes only with its own setting");

P.MP.imp=[{x:100,y:0,ax:0,ay:0,d:275}];r=P.run(SC,892,172.3,{ws:20.8,wd:121});assert.strictEqual(r.D.src,"wind");
assert.strictEqual(P.run("Niska-Rycker Mk. IX Skycaller",300,10).D.src,"impacts");
P.MP.imp=[{x:100,y:0,ax:0,ay:0,d:450,lr:true}];r=P.run(SC,900,0);assert.strictEqual(r.D.src,"impacts");near(r.drift,100*r.d/450,.5,"measured drift grows with distance");
assert.strictEqual(P.run("Niska-Rycker Mk. IX Skycaller",300,10).D.src,"wind");P.MP.imp=[];console.log("ok  impacts only calibrate guns with the same wind rule");

if(process.argv[2]){const O=load(process.argv[2]);let n=0;
 for(const w of P.W)if(w.n!==SC)for(const d of [w.mn,(w.mn+w.mx)/2,w.mx])for(const az of [0,95,233])for(const ws of [0,5.2,14,25])for(const wd of [0,121,276])for(const dh of [-20,0,15])for(const hc of [true,false])for(const imp of [[],[{x:40,y:9,ax:3,ay:1,d:275}]]){
  P.MP.imp=imp;O.MP.imp=imp;const a=P.run(w.n,d,az,{ws,wd,hc},dh),b=O.run(w.n,d,az,{ws,wd,hc},dh);assert.deepStrictEqual(a,b,w.n);n++}
 console.log(`ok  ${n} shots with the other ${P.W.length-1} weapons are identical to the older version`)}
