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
function school(c,W,H){
  const x=W*schoolX(W,H),u=unit(W,H),top=H*.97-u*10.4,warm=['255,206,128','255,222,164','255,190,108'];
  const glow=(gx,gy,gr,a)=>{const q=c.createRadialGradient(gx,gy,0,gx,gy,gr);q.addColorStop(0,'rgba(255,204,130,'+a+')');q.addColorStop(.4,'rgba(255,190,120,'+a*.3+')');q.addColorStop(1,'rgba(255,180,110,0)');c.fillStyle=q;c.fillRect(gx-gr,gy-gr,gr*2,gr*2);};
  c.save();c.translate(x,0);c.scale(1.5,1);glow(0,H*.9,20*u,.2);c.restore(); // 학교 둘레의 옅은 불빛
  c.fillStyle='#0A0A1B';c.fillRect(x-23*u,top,46*u,14*u);c.fillRect(x-4*u,top-3.4*u,8*u,17*u);c.fillRect(x-19*u,top-1*u,3*u,1*u);c.fillRect(x+13*u,top-1.3*u,4*u,1.3*u);
  c.strokeStyle='rgba(176,140,214,.3)';c.lineWidth=Math.max(1,.1*u);c.beginPath(); // 하늘빛이 닿는 지붕 가장자리
  c.moveTo(x-23*u,top);c.lineTo(x-4*u,top);c.lineTo(x-4*u,top-3.4*u);c.lineTo(x+4*u,top-3.4*u);c.lineTo(x+4*u,top);c.lineTo(x+23*u,top);
  c.moveTo(x-27*u,H*.97);c.lineTo(x-27*u,top-3*u);c.stroke();
  for(let f=0;f<3;f++)for(let i=0;i<40;i++){const wx=x-22.2*u+i*1.12*u;if(Math.abs(wx+.4*u-x)<4.7*u)continue;
    const room=i>>2,on=grid(room*7+3,f*13+5)>.36,b=on?.5+.5*grid(room+50,f+9):.07;c.fillStyle='rgba('+warm[room*3+f&1?0:(room+f)%3]+','+b*(.82+.18*grid(i,f+30))+')';c.fillRect(wx,top+(1.1+f*2.35)*u,.86*u,1.25*u);}
  for(let f=1;f<3;f++){c.fillStyle='rgba(255,214,146,.62)';c.fillRect(x-2.6*u,top+(1.1+f*2.35)*u,5.2*u,1.1*u);}
  c.fillStyle='#FFE9BE';c.beginPath();c.arc(x,top-.5*u,1.25*u,0,7);c.fill();glow(x,top-.5*u,4*u,.35);
  c.strokeStyle='#1B1430';c.lineWidth=.2*u;c.beginPath();c.moveTo(x,top-1.3*u);c.lineTo(x,top-.5*u);c.lineTo(x+.6*u,top-.2*u);c.stroke();
  [-31,-25.5,25.5,31].forEach(q=>{c.fillStyle='#0A0A1B';c.fillRect(x+q*u-.08*u,top+5*u,.16*u,8*u);c.fillStyle='#FFE3B0';c.beginPath();c.arc(x+q*u,top+5*u,.26*u,0,7);c.fill();glow(x+q*u,top+5*u,4*u,.45);});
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
    for(let x=0;x<=W;x+=1){const u=x/H,y=a[1]-a[2]*(fbm(u*a[3]+a[4],a[4],5)-.15),f=u*95+a[4],fir=(1-Math.abs((f%1)*2-1))*(.35+.65*grid(Math.floor(f),7))*step(.3,.6,noise(u*7,a[4])); // 뾰족한 나무 끝
      l.lineTo(x,(y-a[5]*(fir+.5*noise(u*260,3)))*H);}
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
