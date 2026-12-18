const HOMECAM_VIDEO_URL = "assets/cat-playing.mp4";
let listener = null;
let videos = [],
  selected = 0,
  playing = false,
  player = null,
  interval,
  timeoutPlayer,
  clock = 0,
  carry = 0,
  run = 0;
function displayTime(n) {
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
function stop() {
  run++;
  playing = false;
  if (listener) {
    window.removeEventListener("message", listener);
    listener = null;
  }
  clearInterval(interval);
  clearTimeout(timeoutPlayer);
  try {
    player?.destroy();
  } catch {}
  player = null;
  if ($("#stage")) $("#stage").innerHTML = "";
}
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [a[i], a[n]] = [a[n], a[i]];
  }
  return a;
}
let cinemaItems=[],cinemaMode='official'
const channelURL='https://www.youtube.com/@sealookofficial/videos'
const watchURL=id=>'https://www.youtube.com/watch?v='+encodeURIComponent(id)
const canEmbed=()=>/^https?:$/.test(location.protocol)&&!native&&!window.OnDevice&&window.self===window.top
function openOfficial(i){
 if(locked())return finish()
 if(i!==undefined)selected=i
 const id=videos[selected]?.id
 if(!id)return
 stop();poster()
 openLink(watchURL(id))
}
function cinemaNav(tab){
 return '<div class="screenNav">'+[['official','공식 영상'],['cam','우리 아이 홈캠']].map(([id,t])=>`<button id="tab-${id}" aria-pressed="${tab===id}" onclick="switchScreen('${id}')">${t}</button>`).join('')+'</div>'
}
function validList(items){
 const dedup=new Map()
 for(const v of [...items,...channelList])if(/^[\w-]{11}$/.test(v.id)&&!dedup.has(v.id))dedup.set(v.id,{id:v.id,title:String(v.title)})
 return [...dedup.values()]
}
function theater(){
 cinemaItems=shuffle(validList(channelList)).slice(0,5)
 switchScreen('official')
 const sessionToken=run
 if(!locked()&&(S.url||session.yt))playlist().then(list=>{
 if(!list.mode||!list.items?.length||page!=='theater')return
 if(list.views!=null){S.views=list.views;save()}
 if(sessionToken!==run||cinemaMode!=='official')return
 cinemaItems=shuffle(validList(list.items)).slice(0,5)
 switchScreen('official')
 }).catch(()=>{})
}
function switchScreen(mode){
 stop();cinemaMode=mode
 const view=$('#view')
 view.innerHTML=heading('씰룩 극장','SEALOOK CINEMA')+cinemaNav(mode)+'<div id="hall"></div>'
 if(mode==='cam'){homeCamera();return}
 videos=cinemaItems;selected=0
 $('#hall').innerHTML=`
 <div class="row"><b id="watch">${displayTime(S.seconds)} / 15:00</b><small>오늘 앱 안에서 본 시간</small></div><progress max="900" value="${S.seconds}"></progress>
 ${locked()?'<section>오늘은 여기까지! 내일 다시 만나요.</section>':`
 <div id="stage"></div>
 <div id="filmTitle"></div>
 <div class="row tools"><button class="primary" id="watchNow" onclick="play()">▶ 재생</button><button onclick="stop();poster()">정지</button><button onclick="shell()">🐚 조개</button></div>
 <a id="direct52" class="ytlink" target="_blank" rel="noopener" onclick="if(native){event.preventDefault();openOfficial()}else{stop();poster()}">YouTube에서 직접 보기 ↗</a><small id="note52"></small>
 <div class="row title"><h3>공식 채널 추천</h3><button id="reshuffle" onclick="theater()">다시 뽑기 ↻</button></div>
 <div class="queue52">${videos.map((v,i)=>`<button data-film="${i}" onclick="watchFilm(${i})"><img src="${(cachedThumbs.includes(v.id)?media(v.id+'.jpg'):'https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg')}" alt="" onerror="this.onerror=null;this.src=art(52)"><span>${esc(v.title)}<small>SEALOOK Official</small></span><b>▶</b></button>`).join('')}</div>
 ${'<a href="'+channelURL+'" class="ytlink" target="_blank" rel="noopener">공식 채널 영상 전체 보기 ↗</a><small>앱 밖에서 시청한 시간은 집계되지 않아요.</small>'}`}
 ${demoButton()}`
 if(!locked())poster()
}
function activate(){
 const v=videos[selected]
 $('#filmTitle').textContent=v.title
 all('[data-film]').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===selected)))
 
 $('#direct52').href=watchURL(v.id)
 $('#watchNow').textContent=canEmbed()?'▶ 재생':'▶ YouTube'
 $('#note52').textContent=canEmbed()?'재생이 제한되면 위 링크로 같은 영상을 열어 주세요.':'저장한 HTML과 앱에서는 YouTube로 바로 연결해요.'
}
function poster(){
 if(!$('#stage'))return
 activate()
 const v=videos[selected]
 $('#stage').innerHTML=`<button class="cover" onclick="play()"><img alt="" src="${(cachedThumbs.includes(v.id)?media(v.id+'.jpg'):'https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg')}" onerror="this.onerror=null;this.src=art(52)"><b>▶ 공식 영상 재생</b></button>`
}
function watchFilm(i){
 selected=i;activate();play()
 $('#stage')?.scrollIntoView({block:'center',behavior:'smooth'})
}
function shell() {
  if (!playing) return toast("재생 중에 눌러 주세요.");
  const id = videos[selected].id;
  track("SHELL_CLICK", {
    video_id: id,
    video_ts_sec: Math.floor(player?.getCurrentTime?.() ?? S.progress[id] ?? 0),
  });
  toast("🐚 이 순간을 기록했어요.");
}
function tick() {
  if (locked()) return finish();
  const now = performance.now();
  if (playing && !document.hidden) carry += Math.max(0, now - clock);
  clock = now;
  const n = Math.floor(carry / 1000);
  if (!n) return;
  carry -= n * 1000;
  const v = videos[selected],
    before = S.progress[v.id] || 0;
  S.progress[v.id] = before + Math.min(n, 900 - S.seconds);
  S.seconds = Math.min(900, S.seconds + n);
  $("#watch").textContent = displayTime(S.seconds) + " / 15:00";
  $("progress").value = S.seconds;
  if (before < 180 && S.progress[v.id] >= 180) {
    S.tickets.push({ date: day(), title: v.title });
    track("TICKET", { video_id: v.id });
    toast("관람 티켓을 앨범에 담았어요!");
  }
  save();
  if (locked()) finish();
  else if (S.seconds % 10 === 0)
    proxy("/watch", { seconds: S.seconds }).then((r) => {
      if (r?.seconds > S.seconds) {
        S.seconds = r.seconds;
        save();
        if (locked() && page === "theater") finish();
      }
    });
}
function finish() {
  stop();
  void proxy("/watch", { seconds: 900 });
  toast("15분 관람을 마쳤어요. 함께 쉬어요.");
  switchScreen(cinemaMode);
}
function play() {
  stop();
  if (locked()) return finish();
  const token = run,
    v = videos[selected];
  clock = performance.now();
  interval = setInterval(tick, 150);
  if(!canEmbed()){openOfficial();return}
  const origin='https://www.youtube.com'
  const frame=document.createElement('iframe')
  frame.title=v.title
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen=true
  frame.width='100%';frame.height='100%'
  frame.src=origin+'/embed/'+v.id+'?'+new URLSearchParams({enablejsapi:1,autoplay:1,playsinline:1,rel:0,origin:location.origin})
  let position=0,attempt=0
  const post=msg=>frame.contentWindow?.postMessage(JSON.stringify(msg),origin)
  const subscribe=()=>{
    post({event:'listening',id:token})
    for(const name of ['onStateChange','onError'])post({event:'command',func:'addEventListener',args:[name]})
  }
  const retry=setInterval(()=>{if(++attempt>18)clearInterval(retry);else subscribe()},500)
  frame.onload=subscribe
  const help=()=>{if(token===run&&$('#note52'))$('#note52').textContent='연결이 지연되거나 재생이 제한됐어요. 위의 YouTube 직접 보기로 같은 영상을 여세요.'}
  timeoutPlayer=setTimeout(help,10000)
  player={destroy:()=>{clearInterval(retry);frame.remove()},getCurrentTime:()=>position}
  listener=e=>{
   if(token!==run||e.source!==frame.contentWindow||e.origin!==origin)return
   let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
   if(!d)return
   if(d.event==='onError'){clearTimeout(timeoutPlayer);help();return}
   if(d.event==='onReady'){clearInterval(retry)}
   if(Number.isFinite(d.info?.currentTime))position=Math.max(0,d.info.currentTime)
   const state=d.event==='onStateChange'?d.info:d.info?.playerState
   if(Number.isInteger(state)&&playing!==(state===1)){
    tick();if(token!==run)return
    playing=state===1
    if(playing){clearTimeout(timeoutPlayer);clearInterval(retry);$('#note52').textContent='공식 영상 재생 중'}
    else $('#note52').textContent='같은 영상을 YouTube에서도 볼 수 있어요.'
   }
  }
  window.addEventListener('message',listener)
  $('#stage').replaceChildren(frame)
}
function cameraTime(d = new Date()) {
  const two = x => String(x).padStart(2,'0')
  return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+' '+
    [d.getHours(),d.getMinutes(),d.getSeconds()].map(two).join(':')
}
async function expandMedia(el) {
  if (el.classList.contains('fillScreen')) return el.classList.remove('fillScreen')
  try {
    if (document.fullscreenElement) return await document.exitFullscreen()
    if (!window.OnDevice && el.requestFullscreen) return await el.requestFullscreen()
  } catch {}
  el.classList.add('fillScreen')
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') $('.fillScreen')?.classList.remove('fillScreen')
})
function homeCamera(){
  $('#hall').innerHTML=`
    <div class="onHeading"><h2>${esc(S.name)}의 놀이 시간</h2><span>홈캠 시연</span></div>
    <div id="lens" class="onCam">
      <video id="petcam" aria-label="고양이 놀이 홈캠 시연" autoplay loop muted playsinline preload="auto" poster="assets/cat-poster.jpg"></video>
      <div class="onTop"><div><b id="onLive">LIVE</b> 거실 씰룩캠 · CAM 01</div><time id="camClock"></time></div>
      <button id="camNotice" type="button">영상 준비 중</button>
      <div class="onBottom">
        <span id="activity" aria-live="polite">씰룩 연결 중</span>
        <button id="camPlay" aria-label="일시 정지">Ⅱ</button>
        <button id="camSound" aria-label="소리 켜기">${icon('volume-x')}</button>
        <button id="camSnap" aria-label="스냅샷 저장">${icon('camera')}</button>
        <button id="camFull" aria-label="전체화면 전환">⛶</button>
      </div>
    </div>
    <div class="onOptions"><button id="chooseFilm">내 영상 선택</button><button id="resetFilm">기본 영상</button></div>
    <input type="file" id="onFile" accept="video/*" hidden>
    <p class="onHint" id="onHint">실제 고양이 놀이를 담은 10초 반복 영상입니다. LIVE와 연동 상태는 시연용이며 녹화하지 않습니다.</p>
    <div id="onStill"></div>
    <details class="onHint"><summary>영상 정보</summary>Cat playing with a round track toy · Clément Bucco-Lechat · 10초 발췌 및 화면 크기 조정 · <a href="https://commons.wikimedia.org/wiki/File:Cat_playing_with_a_round_track_toy.webm" target="_blank" rel="noopener">원본</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></details>`
  const v=$('#petcam'),lens=$('#lens'),notice=$('#camNotice'),sound=$('#camSound'),playBtn=$('#camPlay')
  let url='',failed=false,resume=false,disposed=false,seq=0
  function state(){
    if(disposed)return
    const on=!v.paused&&!failed&&v.readyState>=2
    $('#onLive').textContent=on?'LIVE':failed?'OFF':'Ⅱ'
    lens.classList.toggle('running',on)
    $('#activity').textContent=failed?'연결 실패':on?(url?'내 영상 재생 중':'씰룩 재생 중 · 시연'):'재생 대기'
    playBtn.textContent=on?'Ⅱ':'▶'
    playBtn.setAttribute('aria-label',on?'일시 정지':'재생')
    sound.innerHTML=icon(v.muted?'volume-x':'volume-2')
    sound.setAttribute('aria-label',v.muted?'소리 켜기':'소리 끄기')
    sound.setAttribute('aria-pressed',String(!v.muted))
    $('#camSnap').disabled=v.readyState<2||failed
  }
  function message(text){notice.hidden=!text;notice.textContent=text}
  function failure(){if(disposed)return;failed=true;message('재생할 수 없어요 · 다시 시도');state()}
  function attempt(){
    const id=++seq
    v.play().catch(e=>{
      if(disposed||seq!==id||e.name==='AbortError')return
      if(e.name==='NotAllowedError'){message('눌러서 재생');state()}
      else failure()
    })
  }
  function loadVideo(){
    failed=false;message('영상 준비 중')
    v.muted=true;v.defaultMuted=true;v.playsInline=true
    const src=url||HOMECAM_VIDEO_URL
    v.crossOrigin=/^https?:/.test(src)?'anonymous':null
    v.src=src==='assets/cat-playing.mp4'&&!v.canPlayType('video/mp4; codecs="avc1.42E01E"')?'assets/cat-playing.webm':src
    v.load();attempt();state()
  }
  v.onplaying=()=>{failed=false;message('');state()}
  v.onpause=v.onloadeddata=v.onvolumechange=state
  v.onerror=failure
  notice.onclick=()=>failed?loadVideo():attempt()
  playBtn.onclick=()=>{if(failed)loadVideo();else if(v.paused)attempt();else v.pause()}
  sound.onclick=()=>{v.muted=!v.muted;if(!v.muted&&v.paused)attempt();state()}
  $('#camFull').onclick=()=>expandMedia(lens)
  $('#camSnap').onclick=()=>{
    if(v.readyState<2)return
    try{
      const c=document.createElement('canvas')
      c.width=v.videoWidth;c.height=v.videoHeight
      c.getContext('2d').drawImage(v,0,0)
      const data=c.toDataURL('image/jpeg',.94)
      const filename='SEALOOK-'+Date.now()+'.jpg'
      $('#onStill').innerHTML='<img alt="방금 캡처한 장면"><button>스냅샷 닫기</button>'
      $('#onStill img').src=data
      $('#onStill button').onclick=()=>$('#onStill').replaceChildren()
      if(window.OnDevice)OnDevice.savePhoto(data)
      else{const a=document.createElement('a');a.href=data;a.download=filename;a.click()}
      toast('스냅샷을 캡처했어요.')
    }catch{toast('영상 출처에서 캡처를 허용하지 않습니다.')}
  }
  function choose(file){
    if(url)URL.revokeObjectURL(url)
    url=file?URL.createObjectURL(file):''
    $('#onStill').replaceChildren()
    $('#onHint').textContent=file?'선택한 영상은 이 화면에서만 재생하며 서버에 보내지 않습니다.':'실사 10초 반복 영상입니다. LIVE 표시는 시연용입니다.'
    loadVideo()
  }
  $('#chooseFilm').onclick=()=>$('#onFile').click()
  $('#onFile').onchange=e=>{const f=e.target.files[0];if(f)choose(f);e.target.value=''}
  $('#resetFilm').onclick=()=>choose(null)
  const tickClock=()=>$('#camClock').textContent=cameraTime()
  tickClock();interval=setInterval(tickClock,1000)
  function visibility(){
    if(document.hidden){resume=!v.paused;v.pause()}
    else if(resume){resume=false;attempt()}
  }
  document.addEventListener('visibilitychange',visibility)
  player={destroy(){
    disposed=true;seq++
    document.removeEventListener('visibilitychange',visibility)
    v.onplaying=v.onerror=v.onpause=v.onloadeddata=v.onvolumechange=null
    v.pause();v.removeAttribute('src');v.load()
    if(url)URL.revokeObjectURL(url)
  }}
  loadVideo()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&page==='theater'&&cinemaMode!=='cam'){stop();poster()}
})
