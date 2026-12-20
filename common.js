/* ===== 선생님이 바꾸는 곳 ===== */
const CONFIG={
  title:'졸업식 별빛 방명록',
  room:'graduation',
  classes:{1:21,2:22,3:21,4:21}, // 반: 마지막 번호. 바꾸면 database.rules.json의 번호 범위도 함께 바꿔야 함
  perPerson:3,                   // 한 사람이 보낼 수 있는 글 수. 규칙과 함께 바꾸기
  maxChars:60,
  cheerEvery:15,                 // 큰 화면에서 편지를 이만큼 읽을 때마다 축하 문구가 나옴
  // 비워 두면 연습 모드(같은 브라우저 안에서만 연결). 비밀번호와 로그인 이메일은 여기에 적지 않음
  firebase:{
    apiKey:'AIzaSyAM7qDta5ryxsGvIG5zpU5HFybaklsApik',
    authDomain:'graduation-starlight.firebaseapp.com',
    databaseURL:'https://graduation-starlight-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId:'graduation-starlight',
    appId:'1:973648113845:web:3e48ef0d13c0ca779b8efc'
  }
};
const VERSION='v2.4';

/* ===== 공통 도구 ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TO=['친구들에게','선생님께','부모님께','나에게'];
const ROOM=new URLSearchParams(location.search).get('room')==='test'?'test':CONFIG.room; // 시험용 방은 ?room=test
const ONLINE=!!CONFIG.firebase.databaseURL;
const page=p=>'../'+p+'/'+(location.protocol==='file:'?'index.html':'')+(ROOM==='test'?'?room=test':'');
const kind=l=>TO[l.to]?l.to:0;
const nameOf=l=>l.anon?'익명의 졸업생':l.from; // 큰 화면, PDF, 포스터는 반드시 이 이름만 씀
const CAP='<svg viewBox="0 0 54 42" aria-hidden="true"><path d="M3 15 27 4l24 11-24 11zM13 20v10q14 9 28 0V20M51 15v15M49 36l2-6 2 6"/></svg>';
// 별자리: 북두칠성, 카시오페이아, 백조자리, 오리온자리
const CON=[[[4,9],[17,6],[26,12],[36,17],[38,29],[54,31],[57,18]],[[3,9],[16,26],[29,14],[43,29],[56,8]],[[33,2],[31,13],[28,25],[25,37],[7,21],[19,17],[44,10],[57,5]],[[15,3],[41,6],[25,19],[30,20],[35,21],[18,36],[45,37]]]
 .map((pt,i)=>{const line=['0 1 2 3 4 5 6 3','0 1 2 3 4','0 1 2 3|4 5 1 6 7','0 2 5|1 4 6|2 3 4|0 1'][i].split('|').map(q=>'M'+q.split(' ').map(n=>pt[n].join(' ')).join('L')).join('');
  return '<svg viewBox="0 0 60 39" aria-hidden="true"><path fill="none" d="'+line+'"/>'+pt.map((c,n)=>'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+[1.9,1.3,1.6][(n+i)%3]+'"/>').join('')+'</svg>';});
const paper=l=>'<div class="paper p'+kind(l)+'"><p class="to">'+CAP+TO[kind(l)]+'</p><p class="tx">'+esc(l.text)+'</p><p class="fr">'+CON[kind(l)]+'<span>'+esc(nameOf(l))+'</span></p></div>';
const sorted=all=>Object.keys(all||{}).map(id=>Object.assign({},all[id],{id})).sort((a,b)=>(a.ts||0)-(b.ts||0));

/* ===== 비속어 거르기: 학생 화면과 큰 화면에서 두 번 검사 ===== */
const BAD=['시발','씨발','씨바','시바ㄹ','시빨','씨빨','쒸발','슈발','ㅅㅂ','ㅆㅂ','ㅆㅃ','병신','븅신','빙신','ㅂㅅ','ㅄ','개새','새끼','쌔끼','섀끼','쉐끼','새꺄','ㅅㄲ','좆','존나','졸라','ㅈㄴ','지랄','ㅈㄹ','닥쳐라','입닥쳐','아닥','뒈져','뒤져라','꺼져라','미친놈','미친년','ㅁㅊ','염병','엠창','느금','니애미','니에미','애미','애비','또라이','찐따','빡대가리','창녀','섹스','야동','ㅗㅗ','fuck','shit','bitch'];
const FINE=/시발점|새끼손|새끼발|졸라매/g; // 목록에 걸리지만 괜찮은 말
const SPLIT=BAD.filter(w=>w.length>1).map(w=>new RegExp('(^|\\s)'+w.split('').join('\\s+')+'(?=\\s|$)')); // "시 발"처럼 띄어 쓴 것. "다시 발표"는 걸리지 않음
function isBad(t){const s=String(t).toLowerCase().replace(/[^\sa-zㄱ-ㆎ가-힣]/g,'').replace(FINE,'');return BAD.some(w=>s.includes(w))||SPLIT.some(r=>r.test(s));}
const shown=l=>!isBad(l.text)&&(l.anon||!isBad(l.from));

/* ===== 저장 ===== */
// 화면 상태: open만 누구나 읽고, 나머지는 교사만 읽음
const STATE={open:true,paused:false,final:false,qr:true};
class FireDB{
  constructor(key){this.root=firebase.database().ref('rooms/'+ROOM);const l=this.root.child('letters');this.list=key?l.orderByKey().startAt(key):l;} // 열쇠는 0으로 시작해 모든 글(1-…~4-…)보다 앞이라 전부 읽힘
  letters(cb,fail){this.list.on('value',s=>cb(s.val()||{}),fail);}
  state(cb,fail){const s=Object.assign({},STATE);let a,b;const go=()=>{if(a&&b)cb(Object.assign({},s));};
    this.root.child('public').on('value',v=>{Object.assign(s,{open:STATE.open},v.val());a=1;go();},fail);
    this.root.child('control').on('value',v=>{Object.assign(s,{paused:false,final:false,qr:true},v.val());b=1;go();},fail);}
  set(k,v){return this.root.child((k==='open'?'public/':'control/')+k).set(v);}
  remove(id){return this.root.child('letters/'+id).remove();}
  async tvKey(){const r=this.root.child('tvkey'),v=(await r.once('value')).val();if(v)return v;const k='0'+newKey()+newKey();await r.set(k);return k;}
  clear(){return this.root.child('letters').remove();}
}
class DemoDB{ // 연습 모드: 이 브라우저 안에서만
  constructor(){this.key='starlight:'+ROOM;this.L=[];this.S=[];this.ch=('BroadcastChannel' in window)?new BroadcastChannel(this.key):null;if(this.ch)this.ch.onmessage=()=>this.emit();}
  get(k){try{return JSON.parse(localStorage.getItem(this.key+k))||{};}catch(e){return {};}}
  put(k,v){localStorage.setItem(this.key+k,JSON.stringify(v));this.emit();if(this.ch)this.ch.postMessage(1);return Promise.resolve();}
  emit(){this.L.forEach(f=>f(this.get('letters')));this.S.forEach(f=>f(Object.assign({},STATE,this.get('state'))));}
  letters(cb){this.L.push(cb);cb(this.get('letters'));}
  state(cb){this.S.push(cb);cb(Object.assign({},STATE,this.get('state')));}
  set(k,v){return this.put('state',Object.assign(this.get('state'),{[k]:v}));}
  add(id,l){const a=this.get('letters');if(a[id]&&a[id].k!==l.k)return false;a[id]=Object.assign({},l,{ts:Date.now()});this.put('letters',a);return true;}
  remove(id){const a=this.get('letters');delete a[id];return this.put('letters',a);}
  clear(){return this.put('letters',{});}
}

const newKey=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a,n=>(n%36).toString(36)).join('');};

/* ===== 학생 화면: 계속 연결하지 않고 필요할 때만 요청(동시 접속 수를 쓰지 않음) ===== */
async function rest(method,path,body){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
  try{return await fetch(CONFIG.firebase.databaseURL.replace(/\/$/,'')+'/rooms/'+ROOM+'/'+path+'.json'+(body?'?print=silent':''),{method,signal:ctl.signal,body:body&&JSON.stringify(body)});}
  finally{clearTimeout(t);}
}
async function isOpen(){
  if(!ONLINE)return Object.assign({},STATE,new DemoDB().get('state')).open;
  const r=await rest('GET','public/open');if(!r.ok)throw new Error('http '+r.status);return (await r.json())!==false;
}
// 결과: 'ok' | 'full'(모두 보냄) | 'closed'(받지 않음). 연결 문제는 예외.
// 같은 k로 다시 보내면 서버가 같은 글로 받아들여, 응답만 끊겼을 때 두 번 올라가지 않음
async function sendLetter(cls,num,letter){
  for(let i=1;i<=CONFIG.perPerson;i++){
    const id=cls+'-'+num+'-'+i;
    if(!ONLINE){if(!await isOpen())return 'closed';if(new DemoDB().add(id,letter))return 'ok';continue;}
    const r=await rest('PUT','letters/'+id,Object.assign({},letter,{ts:{'.sv':'timestamp'}}));
    if(r.ok)return 'ok';
    if(r.status!==401&&r.status!==403)throw new Error('http '+r.status);
  }
  return await isOpen()?'full':'closed';
}

/* ===== 교사 로그인: 비밀번호는 Firebase 서버가 확인하며 코드에는 없음 ===== */
const PREFIX='starlight-'; // Firebase 비밀번호는 6자 이상이어야 해서 앞에 붙임
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});
async function connect(names){
  for(const n of names)if(!(window.firebase&&(n==='app'||firebase[n])))await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-'+n+'-compat.js');
  if(!firebase.apps.length)firebase.initializeApp(CONFIG.firebase);
}
const offline='<h2>연결하지 못했어요</h2><p>인터넷 연결을 확인한 뒤 새로고침해 주세요.</p>';
// 큰 화면: 관리 화면이 만든 비밀 주소(#열쇠)로 열면 로그인이 필요 없음. 한 번 열면 그 브라우저가 기억함
const TVKEY='gs_tv_'+ROOM;
async function bigScreen(run){
  if(!ONLINE)return run(new DemoDB());
  const h=location.hash.slice(1),login=()=>teacher(db=>{db.tvKey().then(k=>localStorage.setItem(TVKEY,k)).catch(()=>{});run(db);},'처음 한 번만 로그인하면 이 컴퓨터에서는 다음부터 바로 열려요.');
  if(h){localStorage.setItem(TVKEY,h);history.replaceState(null,'',location.pathname+location.search);} // 강당 화면 주소창에 열쇠가 보이지 않게 지움
  const key=localStorage.getItem(TVKEY);if(!key)return login();
  try{await connect(['app','database']);}catch(e){const b=document.createElement('div');b.className='login';b.innerHTML=offline;document.body.appendChild(b);return;}
  const db=new FireDB(key);
  try{await db.list.once('value');}catch(e){localStorage.removeItem(TVKEY);return login();} // 바뀐 열쇠면 로그인으로
  run(db);
}
async function teacher(run,hint){
  if(!ONLINE)return run(new DemoDB(),null);
  const box=document.createElement('form');box.className='login';document.body.appendChild(box);
  try{await connect(['app','auth','database']);}catch(e){box.innerHTML=offline;return;}
  const auth=firebase.auth();let started=false;
  box.innerHTML='<h2>교사 로그인</h2>'+(hint?'<p>'+hint+'</p>':'')+'<label>이메일<input type="email" name="mail" autocomplete="username" required></label><label>비밀번호<input type="password" name="pw" autocomplete="current-password" required></label><button class="main">들어가기</button><p class="err" role="alert"></p>';
  box.mail.value=localStorage.getItem('gs_mail')||'';
  const err=$('.err',box),btn=$('button',box);
  box.onsubmit=async e=>{e.preventDefault();btn.disabled=true;err.textContent='확인하는 중…';
    try{await auth.signInWithEmailAndPassword(box.mail.value.trim(),PREFIX+box.pw.value);localStorage.setItem('gs_mail',box.mail.value.trim());err.textContent='';}
    catch(x){const c=String(x&&x.code);err.textContent=c.includes('too-many')?'시도가 너무 많았어요. 잠시 뒤 다시 해 주세요.':c.includes('network')?'인터넷 연결을 확인해 주세요.':c.includes('operation-not-allowed')?'Firebase에서 이메일/비밀번호 로그인을 켜 주세요.':'이메일이나 비밀번호가 달라요.';}
    btn.disabled=false;box.pw.value='';};
  auth.onAuthStateChanged(u=>{box.hidden=!!u;if(u&&!started){started=true;run(new FireDB(),async()=>{localStorage.removeItem('gs_mail');localStorage.removeItem(TVKEY);await auth.signOut();location.reload();});}else if(!u&&started)location.reload();});
}
const denied=e=>alert('저장된 글을 읽거나 바꿀 수 없어요. 교사 계정으로 로그인했는지, 보안 규칙을 게시했는지 확인해 주세요.\n('+((e&&e.code)||e)+')');

document.addEventListener('DOMContentLoaded',()=>{
  const f=$('footer');if(f)f.innerHTML='© 2026 MINARI STUDIO. All rights reserved.<span class="sep">|</span><br>Graduation Starlight Web App '+VERSION;
});
