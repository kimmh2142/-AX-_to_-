let listener = null;
let videos = samples,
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
const canEmbed=()=>/^https?:$/.test(location.protocol)&&!native&&window.self===window.top
function openOfficial(i){
 if(locked())return finish()
 if(i!==undefined)selected=i
 const id=videos[selected]?.id
 if(!id||videos[selected].local)return
 stop();poster()
 openLink(watchURL(id))
}
function cinemaNav(tab){
 return '<div class="screenNav">'+[['official','공식 영상'],['cam','우리 아이 홈캠'],['sample','저장 클립']].map(([id,t])=>`<button id="tab-${id}" aria-pressed="${tab===id}" onclick="switchScreen('${id}')">${t}</button>`).join('')+'</div>'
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
 const off=mode==='official'
 videos=off?cinemaItems:shuffle(samples);selected=0
 $('#hall').innerHTML=`
 <div class="row"><b id="watch">${displayTime(S.seconds)} / 15:00</b><small>오늘 앱 안에서 본 시간</small></div><progress max="900" value="${S.seconds}"></progress>
 ${locked()?'<section>오늘은 여기까지! 내일 다시 만나요.</section>':`
 <div id="stage"></div>
 <div id="filmTitle"></div>
 <div class="row tools"><button class="primary" id="watchNow" onclick="play()">▶ 재생</button><button onclick="stop();poster()">정지</button><button onclick="shell()">🐚 조개</button></div>
 ${off?`<a id="direct52" class="ytlink" target="_blank" rel="noopener" onclick="if(native){event.preventDefault();openOfficial()}else{stop();poster()}">YouTube에서 직접 보기 ↗</a><small id="note52"></small>`:''}
 <div class="row title"><h3>${off?'공식 채널 추천':'저장된 시연 클립'}</h3><button id="reshuffle" onclick="${off?'theater()':"switchScreen('sample')"}">다시 뽑기 ↻</button></div>
 <div class="queue52">${videos.map((v,i)=>`<button data-film="${i}" onclick="watchFilm(${i})"><img src="${off?(cachedThumbs.includes(v.id)?media(v.id+'.jpg'):'https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg'):media('poster.jpg')}" alt="" onerror="this.onerror=null;this.src=art(52)"><span>${esc(v.title)}<small>${off?'SEALOOK Official':'시연 클립 · 4초 반복'}</small></span><b>▶</b></button>`).join('')}</div>
 ${off?'<a href="'+channelURL+'" class="ytlink" target="_blank" rel="noopener">공식 채널 영상 전체 보기 ↗</a><small>앱 밖에서 시청한 시간은 집계되지 않아요.</small>':'<small>제공된 인트로로 만든 시연 클립이에요.</small>'}`}
 ${demoButton()}`
 if(!locked())poster()
}
function activate(){
 const v=videos[selected]
 $('#filmTitle').textContent=v.title
 all('[data-film]').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===selected)))
 if(v.local)return
 $('#direct52').href=watchURL(v.id)
 $('#watchNow').textContent=canEmbed()?'▶ 재생':'▶ YouTube'
 $('#note52').textContent=canEmbed()?'재생이 제한되면 위 링크로 같은 영상을 열어 주세요.':'저장한 HTML과 앱에서는 YouTube로 바로 연결해요.'
}
function poster(){
 if(!$('#stage'))return
 activate()
 const v=videos[selected]
 $('#stage').innerHTML=`<button class="cover" onclick="play()"><img alt="" src="${v.local?media('poster.jpg'):(cachedThumbs.includes(v.id)?media(v.id+'.jpg'):'https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg')}" onerror="this.onerror=null;this.src=art(52)"><b>▶ ${v.local?'시연 클립 재생':'공식 영상 재생'}</b></button>`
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
  if (v.local) {
    const film = document.createElement("video");
    film.playsInline = true;
    film.loop = true;
    film.controls = true;
    film.disablePictureInPicture = true;
    for(const ext of ['mp4','webm']){
      const source=document.createElement('source')
      source.type='video/'+ext
      source.src=media(v.id+'.'+ext)
      film.append(source)
    }
    player = {
      destroy: () => {
        film.onpause = film.onplaying = null;
        film.pause();
        film.replaceChildren();
        film.load();
      },
      getCurrentTime: () => film.currentTime,
    };
    film.onplaying = () => {
      if (token === run) {
        clock = performance.now();
        playing = true;
      }
    };
    film.onpause = () => {
      if (token === run) {
        tick();
        playing = false;
      }
    };
    $("#stage").replaceChildren(film);
    film.play().catch(() => {
      if (token === run) toast("영상의 재생 버튼을 눌러 주세요.");
    });
    return;
  }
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
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&page==='theater'){
  if(cinemaMode==='cam')$('#petcam')?.pause()
  else{stop();poster()}
 }
})
function homeCamera(){
 const name=esc(S.name)
 $('#hall').innerHTML=`<div class="camHead"><div><small>HOME CAM　/　가상 홈캠</small><h2>${name}의 레이저 타임</h2></div><span>시뮬레이션</span></div>
 <div class="lens" id="lens"><video aria-label="고양이가 청록색 씰룩 모양 빛을 쫓는 가상 홈캠" id="petcam" muted playsinline loop preload="auto"></video>
 <div class="stamp"><b id="camTag"></b><time id="camClock"></time></div>
 <div id="camNotice"></div><button type="button" id="camSound" aria-pressed="false" onclick="camAudio()">효과음 켜기</button>
 </div>
 <div class="lensTools"><button id="camPlay" onclick="camPower()">Ⅱ 일시 정지</button><button id="camZoom" onclick="zoomCam()">확대 1.5×</button><button onclick="fullCam()">전체 화면</button></div>
 <div class="angles"><button id="living" onclick="angle('living')"><img alt="" src="${media('living.jpg')}"><b>01　거실</b></button><button id="corner" onclick="angle('corner')"><img alt="" src="${media('corner.jpg')}"><b>02　놀이 매트</b></button></div>
 <section class="motionNote"><b id="activity">놀이 장면 준비 중</b><p>움직이는 씰룩 빛을 따라 노는 12초짜리 3D 영상이에요. 실제 카메라 연결 없이 반복 재생돼요.</p></section>
 <button class="wide" onclick="switchScreen('official')">공식 영상으로 돌아가기</button>`
 const film=$('#petcam')
 function update(){
   if(!film.isConnected)return
   $('#camClock').textContent=new Date().toLocaleTimeString('ko-KR',{hour12:false})
   const t=film.currentTime%3
   $('#activity').textContent=film.paused?'화면을 멈췄어요':t>=2.35?'✨ 빛이 반짝이며 흩어져요':t>=1.81?'🐾 앞발로 씰룩을 톡!':t<.72?'🫧 씰룩이 나타났어요!':'🐾 움직이는 빛을 따라가요'
   $('#camPlay').textContent=film.paused?'▶ 재생':'Ⅱ 일시 정지'
 }
 film.onplaying=()=>{if(film.isConnected)$('#camNotice').textContent='';update()}
 film.onpause=update;film.ontimeupdate=update
 interval=setInterval(update,1000)
 player={destroy:()=>{film.pause();film.replaceChildren();film.removeAttribute('src');film.load()}}
 angle('living')
}
function angle(id){
 const v=$('#petcam')
 const t=v.currentTime||0
 const resume=!v.dataset.angle||!v.paused
 if(v.dataset.angle===id&&v.readyState>=2)return
 v.dataset.angle=id
 $('#camNotice').textContent='화면 연결 중…'
 $('#camTag').textContent=id==='living'?'CAM 01 • 거실':'CAM 02 • 놀이 매트'
 for(const k of ['living','corner'])$('#'+k).setAttribute('aria-pressed',String(id===k))
 v.poster=media(id+'.jpg')
 v.replaceChildren()
 for(const ext of ['mp4','webm']){
  const source=document.createElement('source');source.type='video/'+ext;source.src=media(id+'.'+ext);v.append(source)
 }
 v.onloadedmetadata=()=>{if(t>0)v.currentTime=t%v.duration}
 v.onloadeddata=()=>{if(v.isConnected)$('#camNotice').textContent=''}
 v.load()
 if(resume)v.play().catch(()=>{if(v.isConnected&&v.dataset.angle===id)$('#camNotice').textContent='아래 재생 버튼을 눌러 주세요.'})
}
function camAudio(){
 const v=$('#petcam'),btn=$('#camSound')
 v.muted=!v.muted
 btn.setAttribute('aria-pressed',String(!v.muted))
 btn.textContent=v.muted?'효과음 켜기':'효과음 끄기'
}
function camPower(){
 const v=$('#petcam');if(v.paused)v.play().catch(()=>toast('지원되는 브라우저에서 열어 주세요.'));else v.pause()
}
function zoomCam(){
 const zoom=$('#lens').classList.toggle('zoom52');$('#camZoom').textContent=zoom?'원래 크기':'확대 1.5×'
}
async function fullCam(){
 const lens=$('#lens')
 try{if(lens.requestFullscreen)await lens.requestFullscreen();else $('#petcam').webkitEnterFullscreen()}catch{toast('이 기기에서는 확대 버튼을 이용해 주세요.')}
}
