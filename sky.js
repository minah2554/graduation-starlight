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
let schoolSize=1; // 포스터에서는 글 자리를 넓히려고 작게 그림
const unit=(W,H)=>schoolSize*Math.min(H*.0115,W*.0145),roofY=(W,H)=>H*.97-unit(W,H)*10;
function school(c,W,H){ // 동화책 삽화처럼 그린 학교. 단위는 u, 원점은 건물 아래 가운데
  const u=unit(W,H),WARM='255,202,122';let seed=0;const rnd=()=>{seed++;return grid(seed*7,seed>>5);}; // 새로고침해도 같은 그림
  const lit=document.createElement('canvas');lit.width=320;lit.height=100;const g=lit.getContext('2d');g.scale(4,4);g.translate(40,22); // 번지는 불빛만 따로 모음
  const poly=(k,p,f)=>{k.fillStyle=f;k.beginPath();p.forEach((a,i)=>i?k.lineTo(a[0],a[1]):k.moveTo(a[0],a[1]));k.closePath();k.fill();};
  const hand=(p,f)=>{const o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])/1.3|0);for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n+(rnd()-.5)*.11,a[1]+(b[1]-a[1])*j/n+(rnd()-.5)*.11]);});poly(c,o,f);}; // 손으로 그은 듯 조금 흔들리는 가장자리
  const line=(p,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0]+(rnd()-.5)*.06,a[1]+(rnd()-.5)*.06):c.moveTo(a[0],a[1]));c.stroke();};
  const grad=(y0,y1,p,q)=>{const r=c.createLinearGradient(0,y0,0,y1);r.addColorStop(0,p);r.addColorStop(1,q);return r;};
  const face=(xl,hl,xr,hr)=>(s,t)=>{const a=(1-s)/hl,b=s/hr;return [(xl*a+xr*b)/(a+b),-t/(a+b)];}; // 원근이 있는 벽면
  const M=face(-11.5,7.6,17,5.2),G=face(-18.5,6.6,-11.5,7.6),ridge=face(-14.9,12.6,15.4,8.6);
  const roof=(s,t)=>{const p=M(s,.97),q=ridge(s,1);return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+.12*Math.sin(t*PI)];};
  const win=(F,s,t,w,h,on)=>{ // 위가 둥근 창
    const p=[F(s-w,t),F(s+w,t),F(s+w,t+h)];for(let i=1;i<7;i++){const a=i*PI/7;p.push(F(s+w*Math.cos(a),t+h+h*.34*Math.sin(a)));}p.push(F(s-w,t+h));
    const m=F(s,t+h*.6),top=F(s,t+h*1.34),r=Math.abs(top[1]-F(s,t)[1]);
    if(!on){poly(c,p,'rgba(112,118,190,.22)');return;}
    const q=c.createRadialGradient(m[0],m[1]+r*.2,0,m[0],m[1],r*.8);q.addColorStop(0,'rgba(255,232,178,'+on+')');q.addColorStop(1,'rgba(240,160,82,'+on*.85+')');poly(c,p,q);poly(g,p,'rgba('+WARM+','+on+')');
    line([F(s,t),F(s,t+h*1.3)],.09,'rgba(52,34,62,.8)');line([F(s-w,t+h*.55),F(s+w,t+h*.55)],.08,'rgba(52,34,62,.8)');};
  const dabs=(F,n,col,len)=>{for(let i=0;i<n;i++){const s=rnd(),t=.04+rnd()*.92,p=F(s,t),q=F(Math.min(1,s+len*(.4+rnd())),t);c.strokeStyle='rgba('+col+','+(.04+.1*rnd())+')';c.lineWidth=.1+.22*rnd();c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();}}; // 붓 자국
  const tree=(x,h,w,n)=>{line([[x+.2*h*.2,.8],[x,-h*.3],[x+.05*h,-h*.6]],h*.045,'#0A0818');
    for(let j=0;j<n;j++){const q=rnd()*6.3,d=Math.sqrt(rnd()),y=Math.sin(q)*d,k=w*(1-.45*Math.max(0,-y)),up=y<-.15&&Math.cos(q)>-.2&&rnd()>.5;
      c.fillStyle=up?(rnd()>.5?'#2A2556':'#211D47'):rnd()>.5?'#0F0D24':'#15122E';c.beginPath();c.ellipse(x+Math.cos(q)*d*h*k,-h*.6+y*h*.4,h*(.025+.035*rnd()),h*(.018+.025*rnd()),q,0,7);c.fill();}};
  c.save();c.translate(W*schoolX(W,H),H*.952);c.scale(u,u);

  [[-31,5.4,.3],[-23.5,9.6,.3],[22.6,6.4,.2],[33,5,.32]].forEach(t=>tree(t[0],t[1],t[2],260)); // 뒤쪽 나무
  // 작은 천문대
  hand([[25.4,1],[25.4,-3.2],[30.4,-3],[30.4,1]],grad(-3.2,1,'#2C2856','#1B1738'));
  c.fillStyle=grad(-6,-3,'#3A4580','#222750');c.beginPath();c.ellipse(27.9,-3.1,2.75,2.7,0,PI,0);c.fill();
  poly(c,[[28.5,-3.2],[28.75,-5.65],[29.3,-5.4],[29.5,-3.2]],'rgba(255,214,146,.75)');poly(g,[[28.5,-3.2],[28.75,-5.65],[29.3,-5.4],[29.5,-3.2]],'rgba('+WARM+',.6)');line([[25,-3.1],[30.8,-3]],.22,'#4A4A86');line([[29,-4.6],[30.6,-6.3]],.34,'#171433');
  // 먼 쪽 날개채
  hand([[15.6,1],[15.6,-5.3],[18.5,-9.6],[21.6,-5.1],[21.6,1]],grad(-9,1,'#37305F','#1D1839'));
  line([[15,-4.9],[18.5,-9.9],[22.2,-4.7]],.42,'#26305F');line([[18.6,-10],[22.3,-4.9]],.1,'rgba(176,182,240,.5)');
  // 본채: 벽과 지붕
  hand([M(0,-.1),M(1,-.1),M(1,1),M(0,1)],grad(-7.6,0,'#3A3264','#211B40'));dabs(M,150,'190,170,235',.05);
  hand([G(0,-.1),G(1,-.1),G(1,1),[-14.9,-12.3],G(0,1)],grad(-12,0,'#272149','#161230'));dabs(G,60,'150,130,205',.12);
  hand([roof(-.015,-.06),roof(1.01,-.06),roof(1,1),roof(0,1)],grad(-12.6,-5,'#34437F','#1D234C'));
  for(let r=0;r<9;r++)for(let i=0;i<46;i++){if(rnd()<.35)continue;const t=r/9+.03,p=roof((i+r%2*.5)/46.5,t),q=roof((i+.85+r%2*.5)/46.5,t);c.strokeStyle=rnd()>.5?'rgba(150,170,238,'+(.08+.16*rnd())+')':'rgba(10,10,34,.3)';c.lineWidth=.1;c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo((p[0]+q[0])/2,p[1]+.24,q[0],q[1]);c.stroke();} // 기와
  line([roof(0,1),roof(.5,1),roof(1,1)],.17,'rgba(186,196,246,.55)');line([[-19.4,-5.9],[-14.9,-12.7],[-11.1,-6.9]],.42,'#1A1E42');line([[-19.4,-6.1],[-14.9,-12.9]],.1,'rgba(150,150,214,.35)');
  // 굴뚝과 다락창
  hand([[8.6,-8.6],[8.6,-11.4],[9.9,-11.3],[9.9,-8.4]],'#2A2450');line([[8.3,-11.5],[10.2,-11.4]],.3,'#3B3468');
  [.12,.27,.66,.83].forEach((s,i)=>{const p=roof(s,.2),k=(1.15-.35*s)*(1+.08*(i%2)),x=p[0],y=p[1],F=(a,b)=>[x+(a-.5)*2.1*k,y-b*2*k];
    hand([F(0,-.05),F(1,-.05),F(1,.85),F(.5,1.6),F(0,.85)],'#332C5C');win(F,.5,.12,.2,.52,[.95,.9,0,.85][i]);line([F(-.18,.72),F(.5,1.72),F(1.18,.72)],.26*k,'#25305F');line([F(.5,1.76),F(1.18,.76)],.08,'rgba(180,190,246,.5)');});
  // 창: 켜진 곳과 꺼진 곳을 섞음
  for(let f=0;f<2;f++)for(let i=0;i<13;i++){if(i===5||i===6)continue;const on=rnd();win(M,(i+.5)/13,.1+f*.46,.0215,.22,on>.4?.28+.72*Math.pow((on-.4)/.6,.7):0);}
  [[.28,.12,1],[.7,.12,0],[.3,.58,.8],[.7,.58,.9]].forEach(q=>win(G,q[0],q[1],.085,.2,q[2]));win(G,.5,1.08,.08,.2,.85);
  [[17,-1,.8],[20.2,-1,0],[18.6,-4.4,.95]].forEach(q=>win((a,b)=>[q[0]+a,q[1]-b],0,0,.5,1.5,q[2]));
  // 종탑
  const L=M(.385,0)[0],Rr=M(.515,0)[0],X=(L+Rr)/2,T=(a,b)=>[L+(Rr-L)*a,-b*12.6];
  hand([[L-1.3,1],[L-1.3,-12.2],[L,-12.6],[L,1]],grad(-12,1,'#241E46','#15112D'));hand([T(0,-.08),T(1,-.08),T(1,.985),T(0,1)],grad(-12.6,1,'#453B74','#261F49'));dabs(T,70,'200,180,240',.2);
  line([[L-1.5,-9.2],[L,-9.4],[Rr+.2,-9.25]],.22,'#544A86');
  win(T,.5,.4,.14,.1,.9);win(T,.5,.58,.14,.08,.8);
  c.fillStyle='#FFE7B8';c.beginPath();c.ellipse(X,-10.9,1.05,1.12,0,0,7);c.fill();g.fillStyle='rgba('+WARM+',1)';g.beginPath();g.arc(X,-10.9,1.1,0,7);g.fill();line([[X,-11.7],[X,-10.9],[X+.5,-10.6]],.14,'#3A2A4A');c.strokeStyle='#2B2450';c.lineWidth=.2;c.beginPath();c.ellipse(X,-10.9,1.1,1.17,0,0,7);c.stroke();
  const tip=[X-.5,-19.6],spire=(x0,x1,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x0,-12.3);c.quadraticCurveTo((x0+tip[0]*2)/3,-14.3,tip[0],tip[1]);c.quadraticCurveTo((x1+tip[0]*2)/3,-14.5,x1,-12.5);c.closePath();c.fill();}; // 끝이 살짝 휜 뾰족지붕
  spire(L-2,Rr+.9,grad(-19,-12,'#4A5CA4','#28326A'));spire(L-2,L+.2,'#1B2249');
  for(let r=1;r<8;r++){const y=-12.6-r*.8,w=(Rr-L+1)*Math.pow(1-r/8.6,1.5);line([[X-.06*r-w*.3,y],[X-.06*r+w*.1,y+.12],[X-.06*r+w*.42,y]],.08,'rgba(170,186,246,.28)');}
  line([tip,[tip[0],-21]],.12,'#8E94CE');c.fillStyle='#FFF0CF';c.beginPath();starPath(c,tip[0],-21.2,.85);c.fill();
  win(T,.5,.0,.2,.15,1); // 현관
  hand([M(0,-.1),M(1,-.1),M(1,.3),M(0,.3)],grad(-2.4,.4,'rgba(84,52,120,0)','rgba(84,52,120,.5)')); // 낮게 깔린 안개
  [[-20.4,3.6,.4],[-16.6,2.1,.5],[-8.6,1.9,.5],[-3.4,1.6,.55],[7.4,1.9,.5],[12.6,2.7,.42],[23.6,3.3,.4]].forEach(t=>tree(t[0],t[1],t[2],150)); // 앞마당 나무
  // 불빛 번짐: 작은 그림을 키워 자연스럽게 흐림
  const small=document.createElement('canvas');small.width=54;small.height=17;const k=small.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(lit,0,0,54,17);
  c.globalCompositeOperation='lighter';c.imageSmoothingQuality='high';c.globalAlpha=.28;c.drawImage(lit,-40,-22,80,25);c.globalAlpha=.55;c.drawImage(small,-40,-22,80,25);
  c.restore();
}
function lamps(c,W,H){ // 앞쪽 언덕길의 가로등. 높이와 간격을 고르지 않게
  const u=unit(W,H);c.save();c.translate(W*schoolX(W,H),H*.972);c.scale(u,u);c.lineCap='round';
  const glow=(x,y,r,a,q)=>{c.save();c.translate(x,y);c.scale(1,q||1);const z=c.createRadialGradient(0,0,0,0,0,r);z.addColorStop(0,'rgba(255,208,134,'+a+')');z.addColorStop(.25,'rgba(255,190,116,'+a*.35+')');z.addColorStop(1,'rgba(255,170,100,0)');c.fillStyle=z;c.fillRect(-r,-r,r*2,r*2);c.restore();};
  [[-32,5.2,1],[-24.4,4.5,1],[-7,4.1,-1],[4.6,4.4,1],[14.4,4.8,-1],[24.6,5.4,-1],[32,4.6,-1]].forEach(p=>{const x=p[0],h=p[1],d=p[2],lx=x+d*1.15,ly=-h+.55;
    c.strokeStyle='#39345F';c.lineWidth=.2;c.beginPath();c.moveTo(x,.8);c.lineTo(x+.05,-h+.5);c.quadraticCurveTo(x+.1,-h-.35,x+d*.75,-h-.3);c.quadraticCurveTo(lx,-h-.2,lx,ly-.45);c.stroke();
    c.lineWidth=.34;c.beginPath();c.moveTo(x,.8);c.lineTo(x,0);c.stroke();
    c.fillStyle='#FFE9BC';c.beginPath();c.moveTo(lx-.24,ly-.3);c.lineTo(lx+.24,ly-.3);c.lineTo(lx+.34,ly+.35);c.lineTo(lx-.34,ly+.35);c.fill();c.strokeStyle='#39345F';c.lineWidth=.16;c.beginPath();c.moveTo(lx-.4,ly-.34);c.lineTo(lx+.4,ly-.34);c.stroke();
    c.globalCompositeOperation='lighter';glow(lx,ly,4.4,.6);glow(lx,.5,4.6,.2,.3);c.globalCompositeOperation='source-over';});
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
  lamps(l,W,H);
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
