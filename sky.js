/* 밤하늘, 학교, 축하 글씨 그리기. 큰 화면, 학생 화면, 포스터가 함께 씀 */
const R=Math.random,PI=Math.PI;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function starPath(c,x,y,r){c.moveTo(x,y-r);for(let i=0;i<4;i++){const a=i*PI/2;c.quadraticCurveTo(x+Math.cos(a-PI/4)*r*.14,y+Math.sin(a-PI/4)*r*.14,x+Math.cos(a)*r,y+Math.sin(a)*r);}}
// 별빛 색: 푸른 흰색, 흰색, 옅은 노랑, 옅은 주황. 실제 별의 온도 차이를 따름
const TINT=['190,208,255','236,240,255','255,244,224','255,218,184'];
const GLOW=TINT.map(c=>{const b=document.createElement('canvas');b.width=b.height=64;const k=b.getContext('2d'),q=k.createRadialGradient(32,32,0,32,32,32);
  [[0,1,1],[.07,.95,1],[.14,.42],[.28,.12],[.55,.03],[1,0]].forEach(a=>q.addColorStop(a[0],'rgba('+(a[2]?'255,255,255':c)+','+a[1]+')'));k.fillStyle=q;k.fillRect(0,0,64,64);return b;});
const tint=()=>{const q=R();return q<.4?0:q<.78?1:q<.93?2:3;};
const PERM=(()=>{let a=20270107;const o=new Float32Array(65536);for(let i=0;i<65536;i++){a=(a*1664525+1013904223)>>>0;o[i]=a/4294967296;}return o;})(); // 씨앗이 고정이라 새로고침해도 같은 하늘
const grid=(x,y)=>PERM[((x&255)<<8)|(y&255)];
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (grid(i,j)*(1-u)+grid(i+1,j)*u)*(1-v)+(grid(i,j+1)*(1-u)+grid(i+1,j+1)*u)*v;}
function fbm(x,y,o){let s=0,a=.5,n=0;while(o--){s+=a*noise(x,y);n+=a;x=x*2.03+17.3;y=y*2.03+9.1;a*=.52;}return s/n;}
const schoolX=(W,H)=>W/H<1.1?.5:.25; // 은하수가 시작되는 왼쪽 아래. 세로 화면에서는 가운데
const unit=(W,H)=>Math.min(H*.0115,W*.0145),roofY=(W,H)=>H*.97-unit(W,H)*10;
function school(c,W,H){ // 비스듬히 본 4층 교사. 단위는 u, 원점은 건물 아래 가운데
  const u=unit(W,H),poly=(k,p,f)=>{k.fillStyle=f;k.beginPath();p.forEach((a,i)=>i?k.lineTo(a[0],a[1]):k.moveTo(a[0],a[1]));k.closePath();k.fill();};
  // 원근이 있는 벽면: 가로 s(0~1), 높이 t(0~1)를 화면 위치로
  const face=(xl,hl,xr,hr)=>(s,t)=>{const a=(1-s)/hl,b=s/hr;return [(xl*a+xr*b)/(a+b),-t/(a+b)];};
  const box=(k,F,s0,s1,t0,t1,f)=>poly(k,[F(s0,t0),F(s1,t0),F(s1,t1),F(s0,t1)],f);
  const grad=(x0,y0,x1,y1,a)=>{const q=c.createLinearGradient(x0,y0,x1,y1);a.forEach((v,i)=>q.addColorStop(i/(a.length-1),v));return q;};
  const lit=document.createElement('canvas');lit.width=280;lit.height=88;const g=lit.getContext('2d');g.scale(4,4);g.translate(35,20); // 번지는 불빛만 따로 모음
  const M=face(-24,7,12.5,10.2),S=face(12.5,10.2,18,8.9);
  c.save();c.translate(W*schoolX(W,H),H*.963);c.scale(u,u);
  // 뒤쪽 체육관
  c.fillStyle='#120F24';c.beginPath();c.moveTo(16,1);c.lineTo(16,-4.4);c.quadraticCurveTo(23,-7.2,30,-4);c.lineTo(30,1);c.fill();
  for(let i=0;i<9;i++)poly(c,[[19+i*1.15,-3.9],[19.8+i*1.15,-3.9],[19.8+i*1.15,-3.3],[19+i*1.15,-3.3]],'rgba(120,108,168,'+(.08+.12*grid(i,91))+')');
  // 벽: 하늘빛이 닿는 위쪽은 조금 밝고 아래는 안개에 잠김
  box(c,M,0,1,-.1,1,grad(-24,0,12.5,0,['#1C1733','#241D3F']));box(c,S,0,1,-.1,1,'#110E22');
  box(c,M,0,1,.98,1.03,'rgba(146,118,186,.42)');box(c,S,0,1,.98,1.03,'rgba(110,90,150,.25)');
  for(let f=1;f<4;f++){box(c,M,0,1,f/4-.012,f/4+.01,'rgba(140,118,180,.13)');box(c,M,0,1,f/4-.03,f/4-.012,'rgba(4,4,16,.35)');}
  const N=11,T=7; // 교실 11칸, 계단실은 여덟째 칸
  for(let f=0;f<4;f++)for(let n=0;n<N;n++){if(n===T)continue;
    const on=grid(n*5+3,f*17+8)>.7,cool=grid(n+61,f+4)>.62,col=cool?'214,224,226':'255,206,142',lum=.45+.45*grid(n+20,f+33);
    for(let i=0;i<4;i++){const s0=(n+.09+i*.212)/N,s1=s0+.18/N,t0=(f+.3)/4,t1=(f+.77)/4,v=grid(n*4+i,f+50);
      if(!on){box(c,M,s0,s1,t0,t1,'rgba(116,106,172,'+(.07+.13*v)+')');continue;}
      const b=lum*(v>.82?.35:.8+.2*v); // 가끔 커튼을 친 창
      box(c,M,s0,s1,t0,t1,'rgba('+col+','+b*.62+')');box(c,M,s0,s1,t0+(t1-t0)*.45,t1,'rgba('+col+','+b*.5+')');box(g,M,s0,s1,t0,t1,'rgba('+col+','+b+')');
      box(c,M,(s0+s1)/2-.0006,(s0+s1)/2+.0006,t0,t1,'rgba(18,14,34,.7)');}}
  for(let f=0;f<4;f++)for(let i=0;i<2;i++)box(c,S,.22+i*.34,.4+i*.34,(f+.34)/4,(f+.72)/4,'rgba(116,106,172,'+(.05+.09*grid(i,f+70))+')');
  // 계단실과 현관
  const a=T/N,b=(T+1)/N;box(c,M,a,b,-.1,1.15,'#2A2247');box(c,M,a,b,1.13,1.17,'rgba(146,118,186,.4)');
  for(let f=0;f<8;f++){const v=.16+.2*grid(f,77);box(c,M,a+.026,b-.026,.2+f*.105,.29+f*.105,'rgba(255,206,142,'+v+')');box(g,M,a+.026,b-.026,.2+f*.105,.29+f*.105,'rgba(255,206,142,'+v*.6+')');}
  box(c,M,a-.012,b+.012,.15,.175,'#3A2F58');box(c,M,a+.012,b-.012,-.02,.15,'rgba(255,214,156,.6)');box(g,M,a,b,-.02,.15,'rgba(255,206,142,.9)');
  // 옥상: 물탱크, 실외기, 안테나
  box(c,M,.2,.255,1.06,1.16,'#1A1530');box(c,M,.2,.255,1.15,1.165,'rgba(146,118,186,.35)');box(c,M,.21,.215,1,1.06,'#1A1530');box(c,M,.24,.245,1,1.06,'#1A1530');
  [.42,.45,.48,.83,.855].forEach((s,i)=>box(c,M,s,s+.018,1.02,1.055+.012*(i%2),'#1A1530'));
  c.strokeStyle='rgba(60,50,90,.9)';c.lineWidth=.06;c.beginPath();[[.66,1.15,1.32],[.69,1.15,1.24]].forEach(q=>{c.moveTo.apply(c,M(q[0],q[1]));c.lineTo.apply(c,M(q[0],q[2]));});c.stroke();
  box(c,M,0,1,-.1,.5,grad(0,-5,0,0,['rgba(70,44,98,0)','rgba(70,44,98,.42)']));box(c,S,0,1,-.1,.5,grad(0,-5,0,0,['rgba(50,32,76,0)','rgba(50,32,76,.4)'])); // 낮게 깔린 안개
  // 길가 등: 간격을 고르지 않게
  [[-18.5,-2.5],[-5.6,-2.7],[15.4,-3.2],[26.5,-2.6]].forEach(p=>{c.fillStyle='#0B0A1A';c.fillRect(p[0]-.04,p[1],.08,-p[1]+1);c.fillStyle='#FFE2B2';c.beginPath();c.arc(p[0],p[1],.13,0,7);c.fill();g.fillStyle='rgba(255,200,126,1)';g.beginPath();g.arc(p[0],p[1],.5,0,7);g.fill();});
  // 앞마당 나무: 잎 뭉치를 겹쳐 가장자리가 고르지 않게
  [[-30,3.3],[-27,4.2],[-22.6,2.7],[-20.4,2],[-14.6,3.1],[-12.3,2.3],[-8,1.8],[-2.6,2.5],[-.8,1.7],[8.2,2.2],[10.4,3.1],[13.4,3.9],[17.6,2.6],[21.4,3.6],[23.4,2.6],[28.6,3.4],[31.6,4.3]].forEach((t,n)=>{
    c.fillStyle='#080716';c.fillRect(t[0]-.1,-t[1]*.5,.2,t[1]*.6+1);
    for(let j=0;j<150;j++){const q=grid(j,n*3+100)*6.3,d=Math.sqrt(grid(j,n*3+101)),y=Math.sin(q)*d,w=1-.35*Math.max(0,-y);
      c.fillStyle=y<-.25&&grid(j,n+200)>.6?'#171330':grid(j,n+201)>.5?'#0A0919':'#0D0B1E';
      c.beginPath();c.ellipse(t[0]+Math.cos(q)*d*t[1]*.42*w,-t[1]*.62+y*t[1]*.42,t[1]*(.04+.05*grid(j,n+202)),t[1]*(.03+.035*grid(j,n+203)),q,0,7);c.fill();}});
  // 불빛 번짐: 작은 그림을 키워 자연스럽게 흐림
  const small=document.createElement('canvas');small.width=47;small.height=15;const k=small.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(lit,0,0,47,15);
  c.globalCompositeOperation='lighter';c.imageSmoothingQuality='high';c.globalAlpha=.3;c.drawImage(lit,-35,-20,70,22);c.globalAlpha=.5;c.drawImage(small,-35,-20,70,22);
  c.restore();
}
const step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const SKY=[[0,4,6,20],[.35,9,13,46],[.62,23,22,74],[.8,58,36,104],[.9,112,66,142],[1,140,84,158]];
function paintSky(c,W,H,U,res){ // res: 성운을 계산할 가로 칸 수
  const w=Math.min(res||640,W|0),h=Math.max(1,Math.round(w*H/W)),asp=W/H,buf=document.createElement('canvas');buf.width=w;buf.height=h;
  const k=buf.getContext('2d'),im=k.createImageData(w,h),px=im.data,dens=new Float32Array(w*h);
  const ax=asp*.16,ay=1,bx=asp*.78,by=-.05,L=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/L,ny=(bx-ax)/L; // 은하수가 지나는 비스듬한 선
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i/w*asp,y=j/h,warp=fbm(x*2.1,y*2.1,3)-.5,d=(x-ax)*nx+(y-ay)*ny+warp*.34;
    const band=Math.exp(-d*d/.05),core=Math.exp(-d*d/.014),cl=fbm(x*3.4+5,y*3.4+2,5),fine=fbm(x*9+31,y*9+11,4);
    const dust=step(.47,.66,fbm(x*4.6+40+warp*2,y*4.6+70,5))*Math.exp(-(d-.02)*(d-.02)/.016); // 별빛을 가리는 어두운 먼지 띠
    let q=1;while(q<SKY.length-1&&y>SKY[q][0])q++;const A=SKY[q-1],B=SKY[q],m=Math.min(1,Math.max(0,(y-A[0])/(B[0]-A[0])));
    const lum=band*step(.3,.78,cl)*(.35+.95*fine)+core*fine*.45,pink=(.4+1.1*fine)*band*step(.48,.75,fbm(x*2.7+90,y*2.7+50,4)),low=step(.3,.95,y),side=.8+.45*fbm(x*1.3+60,y*1.3,2);
    const g=(1-.72*dust),n=(PERM[(i*251+j*7919)&65535]-.5)*5,o=(j*w+i)*4;
    px[o]=(mix(A[1],B[1],m)*side+lum*mix(48,118,low)+pink*56)*g+n;
    px[o+1]=(mix(A[2],B[2],m)*side+lum*mix(70,76,low)+pink*22)*g+n;
    px[o+2]=(mix(A[3],B[3],m)*side+lum*mix(142,128,low)+pink*66)*g+n;px[o+3]=255;
    dens[j*w+i]=(.3+.95*band*(.35+fine))*(1-.8*dust);}
  k.putImageData(im,0,0);c.imageSmoothingQuality='high';c.drawImage(buf,0,0,W,H);
  const N=Math.min(20000,W*H/921600*9500);c.globalCompositeOperation='lighter'; // 어두운 별은 많고 밝은 별은 드물게
  for(let i=0;i<N;i++){const x=R(),y=R()*.95;if(R()>dens[(y*h|0)*w+(x*w|0)])continue;
    const b=Math.pow(R(),13),e=1-.55*step(.7,.95,y);c.fillStyle='rgb('+TINT[tint()]+')';
    c.globalAlpha=(.12+.3*R()+.5*b)*e;c.beginPath();c.arc(x*W,y*H,(.28+.34*R()+.55*b)*Math.max(.8,U),0,7);c.fill();
    if(b>.6){const z=(2+5*b)*U;c.globalAlpha=.75*b*e;c.drawImage(GLOW[tint()],x*W-z,y*H-z,z*2,z*2);}}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
function paintLand(l,W,H){ // 산 능선: 먼 산은 옅게, 가까운 산은 검게. 학교는 둘째와 셋째 사이
  let layer=0;
  [['#1B1436',.95,.15,1.5,3,0],['#0B0A1C',.97,.13,1.1,40,.006],['#04050D',.985,.06,1.6,80,.011]].forEach(a=>{
    if(++layer===3)school(l,W,H);
    l.fillStyle=a[0];l.beginPath();l.moveTo(0,H);
    for(let x=0;x<=W;x+=1){const u=x/H,y=a[1]-a[2]*(fbm(u*a[3]+a[4],a[4],5)-.15),wood=(1.5*fbm(u*34+a[4],a[4],3)+.7*noise(u*120,a[4])+.35*noise(u*330,9)-.55)*step(.2,.6,noise(u*5,a[4])); // 크고 작은 나무가 섞인 숲 윤곽
      l.lineTo(x,(y-a[5]*wood)*H);}
    l.lineTo(W,H);l.fill();});
}
function drawTitle(k,S,X,Y){k.fillStyle=k.strokeStyle='#FFF0CF';k.lineJoin=k.lineCap='round';k.textAlign='center';k.textBaseline='middle';
  k.font=S+"px 'Nanum Pen Script', cursive";k.fillText('졸업을',X-S*.12,Y-S*.42);k.fillText('축하합니다',X,Y+S*.42);
    const a=S*.34,px=X+S*.16,py=Y-S*1.3;k.lineWidth=S*.026;k.beginPath();
    k.moveTo(px-a,py);k.lineTo(px,py-a*.42);k.lineTo(px+a,py);k.lineTo(px,py+a*.42);k.closePath();
    k.moveTo(px-a*.56,py+a*.22);k.lineTo(px-a*.56,py+a*.6);k.quadraticCurveTo(px,py+a*.95,px+a*.56,py+a*.6);k.lineTo(px+a*.56,py+a*.22);
    k.moveTo(px+a,py);k.lineTo(px+a,py+a*.55);k.lineTo(px+a*.9,py+a*.9);k.lineTo(px+a*1.1,py+a*.9);k.lineTo(px+a,py+a*.55);k.stroke();
}
function drawWish(k,S,X,Y){ // 아래 문구, 밑줄과 하트, 둘레의 별
  const s=S*.29,y=Y+S*1.12;k.font=s+"px 'Nanum Pen Script', cursive";k.fillText('빛나는 오늘,',X,y);k.fillText('더 빛날 내일을 응원합니다',X,y+s*1.1);
  const hw=k.measureText('더 빛날 내일을 응원합니다').width/2,hx=X+hw+s*.75,hy=y+s*.95,h=s*.42;
  k.lineWidth=S*.016;k.beginPath();k.moveTo(X-hw*.9,y+s*2.15);k.bezierCurveTo(X-hw*.3,y+s*1.65,X+hw*.5,y+s*2.2,hx,hy+h);
  k.bezierCurveTo(hx-h*1.5,hy,hx-h*.9,hy-h*1.1,hx,hy-h*.35);k.bezierCurveTo(hx+h*.9,hy-h*1.1,hx+h*1.5,hy,hx,hy+h);k.stroke();
  k.beginPath();[[-1.62,-.78,.15],[-1.36,-1.02,.07],[-1.42,-.46,.06],[1.5,-.62,.17],[1.3,-.96,.07],[1.78,-.9,.08]].forEach(q=>starPath(k,X+q[0]*S,Y+q[1]*S,q[2]*S));k.fill();
}
const loadPen=()=>document.fonts?document.fonts.load("100px 'Nanum Pen Script'",'졸업을축하합니다빛나는오늘,더빛날내일을응원합니다').catch(()=>{}):Promise.resolve();
