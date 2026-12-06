// Cube engine: 27 cubies, layer moves (including wide and slice moves) and canvas drawing.
// It never touches the DOM, so it also runs under Node (see test/cube.test.js).
const W=340,H=210,F=30,I=[1,0,0,0,1,0,0,0,1],YEL='#ffd500',GRAY='#8794a5',PLASTIC='#14171b';
// move table: name -> [axis, layers, clockwise sign], CSS coordinates (x right, y down, z toward viewer)
const MV={R:[0,[1],1],L:[0,[-1],-1],U:[1,[-1],-1],D:[1,[1],1],F:[2,[1],1],B:[2,[-1],-1],
  r:[0,[0,1],1],l:[0,[-1,0],-1],u:[1,[-1,0],-1],d:[1,[0,1],1],f:[2,[0,1],1],b:[2,[-1,0],-1],
  M:[0,[0],-1],E:[1,[0],1],S:[2,[0],1]};
// outer faces: [axis, direction, colour]
const FC=[[0,1,'#ff7a00'],[0,-1,'#d90f1f'],[1,-1,YEL],[1,1,'#f5f5f0'],[2,1,'#12a64a'],[2,-1,'#1457d9']];

const mul=(A,B)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return r};
const ap=(A,v)=>[0,1,2].map(i=>A[i*3]*v[0]+A[i*3+1]*v[1]+A[i*3+2]*v[2]);
const Rm=(a,t)=>{const c=Math.cos(t),s=Math.sin(t);return a==0?[1,0,0,0,c,-s,0,s,c]:a==1?[c,0,s,0,1,0,-s,0,c]:[c,-s,0,s,c,0,0,0,1]};
const parse=s=>s.split(' ').map(t=>[t[0],t[1]=='2'?2:t[1]=="'"?-1:1]);
const inv=s=>parse(s).reverse().map(([f,n])=>f+(n==2?'2':n==1?"'":'')).join(' ');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
const rad=Math.PI/180;
const VF=mul(Rm(0,-30*rad),Rm(1,-40*rad));   // top, front, right
const VB=mul(Rm(0,-30*rad),Rm(1,140*rad));   // top, back, left
const VO=mul(Rm(0,-34*rad),Rm(1,-38*rad));   // OLL and PLL cube
const V_SINGLE=[{t:'c',V:VF,cx:170,cy:108,K:33}];
const V_DUAL=[{t:'c',V:VF,cx:100,cy:106,K:23,label:'Trước-phải'},{t:'c',V:VB,cx:250,cy:106,K:23,label:'Sau-trái'}];
const V_PLAN=[{t:'c',V:VO,cx:92,cy:108,K:27},{t:'p',cx:264,cy:102}];
// sticker colours per mode: F2L greys the last layer, OLL shows yellow or grey on it, PLL shows real colours
const scol=(cd,c,a,d,col)=>cd.mode=='f2l'?(c.ll?GRAY:col):cd.mode=='oll'?(!c.ll?col:(a===1&&d===-1?YEL:GRAY)):col;

function quad(ctx,vw,f,h,fill,stroke,lw){
  ctx.beginPath();
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j],k)=>{
    const w=ap(vw.V,[0,1,2].map(t=>f.ct[t]+(f.u[t]*i+f.v[t]*j)*h)),s=F/(F-w[2]);
    ctx[k?'lineTo':'moveTo'](vw.cx+vw.K*w[0]*s,vw.cy+vw.K*w[1]*s);
  });
  ctx.closePath();ctx.lineWidth=lw;
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
}
function faces(cd,Q,set){
  const fs=[];
  for(const c of cd.cubies){
    const q=Q&&set.has(c),M=q?mul(Q,c.m):c.m,P=q?ap(Q,c.p):c.p;
    for(const [a,d,col] of FC){
      const b=(a+1)%3,e=(a+2)%3,n=[M[a]*d,M[3+a]*d,M[6+a]*d];
      fs.push({n,ct:[P[0]+n[0]/2,P[1]+n[1]/2,P[2]+n[2]/2],u:[M[b],M[3+b],M[6+b]],v:[M[e],M[3+e],M[6+e]],
        col:c.p0[a]===d?scol(cd,c,a,d,col):null,pr:cd.mode=='f2l'&&c.pr});
    }
  }
  return fs;
}
function cube(ctx,vw,fs){
  const vis=[];
  for(const f of fs){
    const vc=ap(vw.V,f.ct),vn=ap(vw.V,f.n);
    if(-vn[0]*vc[0]-vn[1]*vc[1]+vn[2]*(F-vc[2])>0)vis.push([vc[2],f]); // facing the camera
  }
  vis.sort((p,q)=>p[0]-q[0]);
  for(const [,f] of vis){
    quad(ctx,vw,f,.5,PLASTIC,PLASTIC,1);
    if(f.col){quad(ctx,vw,f,.43,f.col,f.col,2.2);if(f.pr)quad(ctx,vw,f,.485,null,'#fff',2.2)}
  }
  if(vw.label){ctx.fillStyle='#b9c4d1';ctx.font='600 12px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText(vw.label,vw.cx,H-8)}
}
// top-down plan: top face 3x3 plus the top row of the four side faces (front at the bottom)
function plan(cd,vw){
  const ctx=cd.ctx,s=30,g=3,t=9,cx=vw.cx,cy=vw.cy,w=s-4;
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(cx-64,cy-64,128,128);
  const R=(x,y,ww,hh,col)=>{ctx.fillStyle=ctx.strokeStyle=col;ctx.lineWidth=2;ctx.fillRect(x,y,ww,hh);ctx.strokeRect(x,y,ww,hh)};
  for(const c of cd.cubies){
    if(c.p[1]!==-1)continue;
    for(const [a,d,col] of FC){
      if(c.p0[a]!==d)continue;
      const nx=c.m[a]*d,ny=c.m[3+a]*d,nz=c.m[6+a]*d,k=scol(cd,c,a,d,col),x=c.p[0],z=c.p[2];
      if(ny<-.5)R(cx+x*s-w/2,cy+z*s-w/2,w,w,k);
      else if(nz>.5)R(cx+x*s-w/2,cy+1.5*s+g,w,t,k);
      else if(nz<-.5)R(cx+x*s-w/2,cy-1.5*s-g-t,w,t,k);
      else if(nx>.5)R(cx+1.5*s+g,cy+z*s-w/2,t,w,k);
      else if(nx<-.5)R(cx-1.5*s-g-t,cy+z*s-w/2,t,w,k);
    }
  }
  ctx.fillStyle='#b9c4d1';ctx.font='600 12px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('Nhìn từ trên',cx,H-8);
}
function draw(cd,Q,set){
  const ctx=cd.ctx;let fs=null;
  ctx.clearRect(0,0,W,H);ctx.lineJoin='round';
  for(const vw of cd.views){
    if(vw.t=='p'){plan(cd,vw);continue}
    fs=fs||faces(cd,Q,set);cube(ctx,vw,fs);
  }
}

function commit(cd,ax,L,A){
  const Q=Rm(ax,A).map(Math.round);
  for(const c of cd.cubies)if(L.includes(c.p[ax])){c.m=mul(Q,c.m).map(Math.round);c.p=ap(Q,c.p).map(Math.round)}
}
function applySync(cd,s){for(const [f,n] of parse(s)){const [ax,L,sg]=MV[f];commit(cd,ax,L,sg*n*Math.PI/2)}}
const resetCube=cd=>cd.cubies.forEach(c=>{c.p=[...c.p0];c.m=I});
// F2L only: does any sticker of the pair face the back or the left (hidden in the front-right view)?
function needBack(cd){
  for(const c of cd.cubies)if(c.pr)for(const [a,d] of FC)if(c.p0[a]===d){
    if(c.m[a]*d<-.5||c.m[6+a]*d<-.5)return true;
  }
  return false;
}

// slow turning: 0.65 s per quarter turn, 1 s per half turn
function turn(cd,f,n,g){
  const [ax,L,sg]=MV[f],A=sg*n*Math.PI/2,set=new Set(cd.cubies.filter(c=>L.includes(c.p[ax])));
  return new Promise(res=>{
    const t0=performance.now(),D=n==2?1000:650;
    const step=now=>{
      if(g!==cd.gen)return res();
      const t=Math.max(0,Math.min(1,(now-t0)/D));
      draw(cd,Rm(ax,A*ease(t)),set);
      if(t<1)requestAnimationFrame(step);else{commit(cd,ax,L,A);draw(cd);res()}
    };
    requestAnimationFrame(step);
  });
}

export function newCube(mode, alg) {
  const cubies = [];
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++)
    cubies.push({ p0: [x, y, z], p: [x, y, z], m: I, ll: y === -1, pr: x === 1 && z === 1 && y >= 0 }); // ll: last layer, pr: the F2L corner and edge
  return { mode, alg, gen: 0, views: V_PLAN, cubies, ctx: null, keysA: null };
}
export { W, H, I, parse, inv, sleep, V_SINGLE, V_DUAL, V_PLAN, draw, applySync, resetCube, needBack, turn };
