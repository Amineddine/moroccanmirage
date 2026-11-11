import fs from 'fs';
const Z=+process.argv[2]||8;
const [W,S,E,N]=[-11.6,28.0,-0.7,36.1];
const tx=lon=>Math.floor((lon+180)/360*2**Z);
const ty=lat=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**Z)};
const jobs=[];for(let x=tx(W);x<=tx(E);x++)for(let y=ty(N);y<=ty(S);y++)jobs.push([x,y]);
fs.mkdirSync(`tiles/${Z}`,{recursive:true});
let i=0;async function worker(){while(i<jobs.length){const [x,y]=jobs[i++];const f=`tiles/${Z}/${x}_${y}.png`;if(fs.existsSync(f))continue;const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));}}
await Promise.all([1,2,3,4,5,6].map(worker));
console.log(jobs.length,'tiles', 'x',tx(W),tx(E),'y',ty(N),ty(S));
