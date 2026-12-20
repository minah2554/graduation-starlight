// 실행: node tests/check.js  (비속어 거르기, 엑셀 저장, 보안 규칙을 확인)
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const box={location:{search:'',protocol:'https:'},URLSearchParams,document:{addEventListener(){}},window:{}};
vm.createContext(box);vm.runInContext(read('common.js')+';this.x={CONFIG,isBad,shown,nameOf,paper};',box);
const {CONFIG,isBad,shown,nameOf,paper}=box.x;

['시발','시 발','시1발','ㅅㅂ','새끼','FUCK','병.신'].forEach(t=>assert(isBad(t),'걸러야 함: '+t));
['다시 발표하자','시발점','새끼손가락 걸고 약속','고마워 사랑해','신발 끈','수고했어 진짜'].forEach(t=>assert(!isBad(t),'통과해야 함: '+t));
assert.strictEqual(nameOf({anon:true,from:'김하늘'}),'익명의 졸업생');
assert(!paper({to:0,text:'<img src=x>',from:'비밀이름',anon:true}).match(/<img|비밀이름/),'글은 글자로만, 익명 이름은 화면에 넣지 않음');
assert(!shown({text:'안녕',from:'병신',anon:false}));

const admin=read('admin/index.html'),src=admin.slice(admin.indexOf('const cell='),admin.indexOf("$('#csv')"));
vm.runInContext(src+';this.csv=csv;',box);
const out=box.csv([{id:'1-2-1',ts:0,to:0,text:'=1+1,"안녕"',from:'@가',anon:true}]);
assert(out.startsWith('\ufeff')&&out.includes('"\'=1+1,""안녕"""')&&out.includes('"\'@가"'));

/* Firebase 규칙을 흉내 내어 확인. 실제 서버에서는 게시한 뒤 ?room=test 로 다시 확인할 것 */
String.prototype.matches=function(r){return r.test(this);};
const rules=JSON.parse(read('database.rules.json').replace(/TEACHER_UID/g,'T')).rules;
const at=(d,p)=>p.reduce((v,k)=>v==null||typeof v!=='object'?null:(v[k]===undefined?null:v[k]),d);
const snap=(d,p)=>({val:()=>{const v=at(d,p);return v;},exists:()=>at(d,p)!=null,child:q=>snap(d,p.concat(String(q).split('/'))),hasChildren:a=>{const v=at(d,p);return v!=null&&typeof v==='object'&&(a||['']).every(k=>!a||v[k]!=null);},
  isNumber:()=>typeof at(d,p)==='number',isString:()=>typeof at(d,p)==='string',isBoolean:()=>typeof at(d,p)==='boolean'});
const NOW=1000;
let query={orderByKey:false,startAt:null};
function run(exp,v,p,old,neu,auth){if(typeof exp==='boolean')return exp;const n=Object.keys(v);
  try{return !!new Function('auth','now','root','data','newData','query',...n,'return '+exp)(auth,NOW,snap(old,[]),snap(old,p),snap(neu,p),query,...n.map(k=>v[k]));}catch(e){return false;}}
const next=(node,k,v)=>{if(node&&node[k]!==undefined&&k[0]!=='.')return [node[k],v];const w=node&&Object.keys(node).find(q=>q[0]==='$');return w?[node[w],Object.assign({},v,{[w]:k})]:[null,v];};
function allow(kind,p,auth,old,neu){let n=rules,v={};for(let i=0;;i++){if(n&&n[kind]!==undefined&&run(n[kind],v,p.slice(0,i),old,neu,auth))return true;if(i===p.length)return false;[n,v]=next(n,p[i],v);}}
function valid(p,auth,old,neu){
  const one=(n,v,q)=>at(neu,q)==null||!n||n['.validate']===undefined||run(n['.validate'],v,q,old,neu,auth);
  let n=rules,v={};for(let i=0;i<p.length;i++){if(!one(n,v,p.slice(0,i)))return false;[n,v]=next(n,p[i],v);}
  const deep=(n,v,q)=>{if(!one(n,v,q))return false;const d=at(neu,q);return d==null||typeof d!=='object'||Object.keys(d).every(k=>{const [a,b]=next(n,k,v);return deep(a,b,q.concat(k));});};
  return deep(n,v,p);}
function write(old,p,val,auth){const neu=JSON.parse(JSON.stringify(old));p=p.split('/');let d=neu;p.slice(0,-1).forEach(k=>{d=d[k]=d[k]||{};});if(val===null)delete d[p[p.length-1]];else d[p[p.length-1]]=val;
  return allow('.write',p,auth,old,neu)&&valid(p,auth,old,neu);}
const readOk=(p,auth,d)=>allow('.read',p.split('/'),auth,d||{},{});
const K='abcdefgh12345678',ok={to:0,text:'고마워',from:'김하늘',anon:false,ts:NOW,k:K},A='rooms/graduation/letters/',T={uid:'T'},X={uid:'남'};
const full={rooms:{graduation:{letters:{'1-1-1':ok}}}},shut={rooms:{graduation:{public:{open:false}}}};
const yes=(v,m)=>assert.strictEqual(v,true,m),no=(v,m)=>assert.strictEqual(v,false,m);
yes(write({},A+'1-1-1',ok,null),'학생이 글을 보냄');
Object.keys(CONFIG.classes).forEach(c=>{const n=CONFIG.classes[c];for(let i=1;i<=n;i++)yes(write({},A+c+'-'+i+'-'+CONFIG.perPerson,ok,null),c+'-'+i);
  no(write({},A+c+'-'+(n+1)+'-1',ok,null),'없는 번호');no(write({},A+c+'-0-1',ok,null),'0번');no(write({},A+c+'-1-'+(CONFIG.perPerson+1),ok,null),'네 통째');});
no(write({},A+'5-1-1',ok,null),'없는 반');no(write({},'rooms/other/letters/1-1-1',ok,null),'다른 방');
yes(write({},'rooms/test/letters/1-1-1',ok,null),'시험용 방');
yes(write(full,A+'1-1-1',ok,null),'같은 글 다시 보내기');
no(write(full,A+'1-1-1',Object.assign({},ok,{text:'바꿔치기'}),null),'이미 보낸 글 고치기');
no(write(full,A+'1-1-1',null,null),'학생이 지우기');no(write(full,'rooms/graduation/letters',null,null),'학생이 모두 지우기');
no(write(shut,A+'1-1-1',ok,null),'접수를 닫은 뒤');
[{text:'가'},{text:'가'.repeat(61)},{from:''},{from:'가'.repeat(11)},{to:4},{to:.5},{anon:'예'},{ts:1},{k:'짧음'},{photo:'x'}].forEach(b=>no(write({},A+'1-1-1',Object.assign({},ok,b),null),JSON.stringify(b)));
no(write({},A+'1-1-1','글자만',null));
yes(readOk('rooms/graduation/public/open',null),'접수 여부는 누구나');
[null,X].forEach(u=>{no(readOk('rooms/graduation/letters',u),'글 읽기');yes(readOk('rooms/graduation/control',u));no(readOk('rooms/graduation/tvkey',u,'열쇠'));no(write({},'rooms/graduation/tvkey','0'.repeat(33),u));no(readOk('rooms',u));no(write({},'rooms/graduation/control/final',true,u));no(write({},'rooms/graduation/public/open',false,u));});
yes(readOk('rooms/graduation/letters',T));yes(write(full,A+'1-1-1',null,T));yes(write(full,'rooms/graduation/letters',null,T));yes(write({},'rooms/graduation/control/final',true,T));yes(write({},'rooms/graduation/public/open',false,T));
const key='0'+'a1'.repeat(16),locked={rooms:{graduation:{tvkey:key}}},LP='rooms/graduation/letters';
yes(write({},'rooms/graduation/tvkey',key,T),'교사가 큰 화면 열쇠를 만듦');
[[key,true,locked,true],[key,false,locked,false],['0틀림',true,locked,false],[null,true,locked,false],[null,true,{},false],[null,false,{},false],[key,true,{},false]].forEach(x=>{query={startAt:x[0],orderByKey:x[1]};assert.strictEqual(readOk(LP,null,x[2]),x[3],'열쇠로 읽기 '+JSON.stringify(x));});
query={startAt:key,orderByKey:true};no(readOk('rooms/test/letters',null,locked),'다른 방의 열쇠');no(readOk('rooms/graduation',null,locked));
console.log('모두 통과');
