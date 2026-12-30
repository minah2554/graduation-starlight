/* 인터넷이 없는 강당에서 틀 영상 만들기. 크롬, ffmpeg, Node 22 이상 필요
   node tools/video.js            _private/큰화면주소.txt 의 주소로 실제 편지를 읽어 만듦
   node tools/video.js sample     예시 편지로 시험
   뒤에 1920x1080 처럼 크기를 붙일 수 있음. 기본은 LED 비율(7:3) 2520x1080
   큰 화면(tv)을 가상 시계로 한 장면씩 넘기며 찍어, 컴퓨터가 느려도 끊기지 않음
   난수 씨앗이 같아 크롬 여러 개가 똑같은 영상을 구간만 나눠 동시에 찍고, 나중에 이어 붙임 */
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{spawn,spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),FPS=30,END=15000,FADE=2500,GB=2**30,JOBS=Math.max(1,Math.min(4,os.cpus().length>>2,Math.floor((os.freemem()-2*GB)/(1.3*GB)))), // 크롬 하나가 1.2GB쯤 씀. 2GB는 남겨 둠
  sleep=ms=>new Promise(r=>setTimeout(r,ms));
const args=process.argv.slice(2),SAMPLE=args.includes('sample'),[W,H]=(args.find(a=>/^\d+x\d+$/.test(a))||'2520x1080').split('x').map(Number);
const MUSIC=path.join(ROOT,'더윈드-다시 만나.m4a'),OUT=path.join(ROOT,'영상');
const CHROME=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&fs.existsSync(p));

async function letters(){
  if(SAMPLE){const t=['3년 동안 함께 웃어 줘서 고마워. 고등학교에 가서도 자주 만나자!','선생님, 포기하지 않게 잡아 주셔서 감사합니다.','아침마다 깨워 주시고 도시락 싸 주셔서 고맙습니다. 사랑해요.','그동안 정말 수고했어. 앞으로도 잘할 수 있을 거야.','급식 먹으러 뛰어가던 날들이 제일 그리울 것 같아.','처음 교실에 들어왔을 때는 많이 떨렸는데 선생님 덕분에 하루하루가 즐거웠습니다. 오래 기억할게요!','엄마 아빠, 저 졸업해요!'];
    return Object.fromEntries(Array.from({length:19},(_,i)=>['1-'+(i+1)+'-1',{to:[0,1,2,3,0,1,2][i%7],text:t[i%7],from:'예시'+(i+1),anon:i%6===4,k:'s'+i,ts:i+1}]));}
  const f=path.join(ROOT,'_private','큰화면주소.txt');
  if(!fs.existsSync(f))throw new Error('관리 화면의 [큰 화면 주소 복사]로 복사한 주소를 _private/큰화면주소.txt 에 붙여 넣어 주세요.');
  const u=new URL(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim()),room=u.searchParams.get('room')==='test'?'test':'graduation';
  const db=fs.readFileSync(path.join(ROOT,'common.js'),'utf8').match(/databaseURL:'([^']+)'/)[1];
  const r=await fetch(db+'/rooms/'+room+'/letters.json?orderBy='+encodeURIComponent('"$key"')+'&startAt='+encodeURIComponent(JSON.stringify(u.hash.slice(1))));
  if(!r.ok)throw new Error('편지를 읽지 못했어요('+r.status+'). 큰 화면 주소를 다시 복사해 주세요.');
  return await r.json()||{};
}

// 페이지 안에서 도는 가상 시계: 타이머, 화면 그리기, CSS 움직임이 모두 __tick으로만 흐름
function clock(){
  let rs=20270108;Math.random=()=>{rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  let now=0,id=0,timers=[],raf=[];const seen=new WeakMap(),ch=new MessageChannel();let wake;ch.port1.onmessage=()=>wake();
  const flush=()=>new Promise(r=>{wake=r;ch.port2.postMessage(0);});
  performance.now=()=>now;
  window.setTimeout=(fn,ms,...a)=>{timers.push({id:++id,t:now+Math.max(0,+ms||0),fn,a});return id;};
  window.clearTimeout=i=>{timers=timers.filter(x=>x.id!==i);};
  window.requestAnimationFrame=fn=>{raf.push(fn);return ++id;};
  window.__tick=async dt=>{
    const to=now+dt;
    for(;;){const d=timers.filter(x=>x.t<=to).sort((a,b)=>a.t-b.t||a.id-b.id)[0];if(!d)break;timers=timers.filter(x=>x!==d);now=Math.max(now,d.t);d.fn(...d.a);await flush();}
    now=to;const q=raf;raf=[];q.forEach(f=>f(now));
    for(const a of document.getAnimations()){if(!seen.has(a)){a.pause();seen.set(a,now);}
      const c=now-seen.get(a);if(c>=a.effect.getComputedTiming().endTime)a.finish();else a.currentTime=c;}
  };
}

function serve(){
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
  const s=http.createServer((q,r)=>{
    let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
    const f=path.join(ROOT,p),ext=path.extname(f);
    if(!f.startsWith(ROOT+path.sep)||!types[ext]||!fs.existsSync(f)){r.writeHead(404);return r.end();}
    let b=fs.readFileSync(f);
    if(p==='/tv/index.html'){const a=b.toString('utf8'),c=a.replace(/^bigScreen\(.*$/m,'');if(a===c)throw new Error('tv/index.html 의 시작 줄이 바뀌었어요. tools/video.js 도 맞춰 주세요.');b=c;} // 서버에 연결하지 않고 아래에서 편지를 직접 넣음
    r.writeHead(200,{'Content-Type':types[ext]});r.end(b);});
  return new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok(s)));
}
const done=p=>new Promise((ok,no)=>{p.on('error',no);p.on('close',c=>c?no(new Error('ffmpeg 오류 '+c)):ok());});

// 크롬 하나를 열어 시작 직전까지 준비. frame(i)는 다음 장면으로 넘기고 [읽은 편지 수, 축하 문구가 다 떴는지]를 돌려줌
async function openPage(home,port_,data){
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+home,'--no-first-run','--hide-scrollbars','--mute-audio','--force-color-profile=srgb','--disable-gpu-vsync','--disable-frame-rate-limit','about:blank'],{stdio:'ignore'});
  let ws;const close=()=>{if(ws)ws.close();chrome.kill();};
  try{
    const pf=path.join(home,'DevToolsActivePort');for(let i=0;!fs.existsSync(pf);i++){if(i>150)throw new Error('크롬이 열리지 않아요.');await sleep(100);}
    await sleep(300);const port=fs.readFileSync(pf,'utf8').split('\n')[0],tab=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page');
    ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=()=>no(new Error('크롬 연결 실패'));});
    let n=0;const wait=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data),w=wait.get(m.id);if(w){wait.delete(m.id);m.error?w[1](new Error(m.error.message)):w[0](m.result);}};
    ws.onclose=e=>wait.forEach(w=>w[1](new Error('크롬과 연결이 끊겼어요('+e.code+' '+e.reason+', 크롬 종료 '+chrome.exitCode+').')));
    const send=(method,params={})=>new Promise((ok,no)=>{wait.set(++n,[ok,no]);ws.send(JSON.stringify({id:n,method,params}));});
    const run=async s=>{const r=await send('Runtime.evaluate',{expression:s,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception||{}).description||r.exceptionDetails.text);return r.result.value;};
    await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+clock+')()'});
    await send('Page.navigate',{url:'http://127.0.0.1:'+port_+'/tv/'});
    for(let i=0;!await run('location.pathname==="/tv/"&&document.readyState==="complete"');i++){if(i>300)throw new Error('화면이 열리지 않아요.');await sleep(100);}
    // 글꼴을 모두 받은 뒤 시작. 편지에 쓰인 글자를 넣어야 그 글자의 글꼴 조각까지 받음
    const total=await run(`(async()=>{
      const D=${JSON.stringify(data)},txt=Object.values(D).map(l=>l.text+nameOf(l)).join('')+TO.join('')+document.body.textContent;
      const got=await Promise.all(["30px 'Nanum Pen Script'","30px 'Gowun Dodum'","30px Cafe24ClassicType"].map(f=>document.fonts.load(f,txt)));
      if(got.some(g=>!g.length))throw new Error('글꼴을 받지 못했어요. 인터넷 연결을 확인해 주세요.');
      await loadPen();buildArt();
      setFinal=()=>{const v=want||auto;if(v===final)return;final=v;if(v)buildArt();document.body.classList.toggle('final',v);}; // 글꼴을 기다리지 않아야 크롬마다 똑같이 흘러감
     $('.bar').style.display='none';
      const v=document.createElement('div');v.id='veil';v.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;background:#000;z-index:99';document.body.appendChild(v);
      old=()=>[]; // 한 번 나온 편지는 다시 나오지 않게
      window.OFF={paused:false,final:false,qr:false,open:false};control(OFF);sync({});
      setTimeout(()=>sync(D),2500); // 빈 밤하늘에서 시작해 편지가 학교에서 떠오름
      window.__read=0;const s0=show;show=async b=>{await s0(b);__read+=b.length;};
      return sorted(D).filter(shown).length;})()`);
    const frame=()=>run('(async()=>{await __tick('+1000/FPS+');if(__read>='+total+'&&!showing&&!want){OFF.final=true;control(OFF);}return [__read,want&&g===1];})()');
    return {total,frame,send,run,close};
  }catch(e){close();throw e;}
}
// from부터 to 앞까지의 장면을 찍어 file로 저장
async function shoot(home,port,data,from,to,stop,file,tell){
  const p=await openPage(home,port,data);let ff;
  try{
    ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-threads','2','-crf','18',file],{stdio:['pipe','inherit','inherit']});
    const enc=done(ff);enc.catch(()=>{});
    for(let i=0;i<to;i++){
      await p.frame();if(i<from)continue;
      const ms=i/FPS*1000;await p.run('$("#veil").style.opacity='+Math.max(0,1-ms/FADE,1-(stop-ms)/FADE));
      const shot=await p.send('Page.captureScreenshot',{format:'jpeg',quality:93});
      if(ff.exitCode!==null)throw new Error('ffmpeg가 멈췄어요.');
      if(!ff.stdin.write(Buffer.from(shot.data,'base64')))await Promise.race([new Promise(r=>ff.stdin.once('drain',r)),enc]);
      tell();
    }
    ff.stdin.end();await enc;
  }finally{p.close();if(ff&&ff.exitCode===null)ff.kill();}
}

(async()=>{
  if(!CHROME)throw new Error('크롬을 찾지 못했어요.');
  if(spawnSync('ffmpeg',['-version']).status!==0)throw new Error('ffmpeg를 찾지 못했어요.');
  if(!fs.existsSync(MUSIC))throw new Error('음악 파일이 없어요: '+MUSIC);
  const data=await letters(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'starlight-')),srv=await serve(),port=srv.address().port;
  fs.mkdirSync(OUT,{recursive:true});
  const out=path.join(OUT,'졸업식_별빛방명록_'+(SAMPLE?'시험_':'')+W+'x'+H+'.mp4');
  try{
    // 먼저 찍지 않고 끝까지 넘겨 길이를 잼
    const p=await openPage(path.join(dir,'len'),port,data);let n=0,stop=Infinity;
    try{
      if(!p.total)throw new Error('보여 줄 편지가 없어요.');
      const cut=Object.keys(data).length-p.total;console.log('편지 '+p.total+'통'+(cut?' (비속어로 걸러진 글 '+cut+'통 제외)':'')+', '+W+'x'+H);
      for(;n/FPS*1000<stop;n++){const s=await p.frame();if(s[1]&&stop===Infinity)stop=n/FPS*1000+END;}
    }finally{p.close();}
    const sec=n/FPS;console.log('길이 '+(sec/60|0)+'분 '+Math.round(sec%60)+'초. 크롬 '+JOBS+'개로 찍는 중');
    const each=FPS*20,parts=[];for(let i=0;i<n;i+=each)parts.push([i,Math.min(n,i+each),path.join(dir,'p'+String(i).padStart(7,'0')+'.mp4')]); // 20초씩 나눔
    let shot=0,next=0;const t0=Date.now(),tell=()=>{if(++shot%(FPS*20)===0)console.log(Math.min(100,Math.round(shot/n*100))+'%, '+Math.round((Date.now()-t0)/1000)+'초 지남');};
    await Promise.all(Array.from({length:JOBS},async()=>{
      while(next<parts.length){const i=next++,q=parts[i];
        for(let k=1;;k++)try{await shoot(path.join(dir,'c'+i+'_'+k),port,data,q[0],q[1],stop,q[2],tell);break;}
        catch(e){console.log(i+1+'번째 구간 다시 찍기: '+e.message);if(k===3){next=parts.length;throw e;}}}
    }));
    const list=path.join(dir,'list.txt');fs.writeFileSync(list,parts.map(q=>"file '"+q[2].replace(/\\/g,'/')+"'").join('\n'));
    // 음악은 영상 길이만큼 되풀이하고 끝에서 줄어듦
    await done(spawn('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',list,'-stream_loop','-1','-i',MUSIC,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-af','afade=t=out:st='+(sec-4)+':d=4','-t',sec,'-movflags','+faststart',out],{stdio:'inherit'}));
    console.log('완성: '+out);
  }finally{
    srv.close();await sleep(800);
    try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:300});}catch(e){}
  }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
