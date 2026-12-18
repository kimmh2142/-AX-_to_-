function demoButton(){
 return '<button class="demoBtn" onclick="showDemo()"><span>▶</span> 앱 시연 영상 바로 보기 <small>00:57</small></button>'
}
function showDemo(){
 const intro=$('#intro')
 const resume=intro&&!intro.paused
 intro?.pause()
 if(page==="theater"&&cinemaMode!=="cam"){stop();poster()}
 hillMusic?.pause()
 popup('SEALOOK ON 사용법',`<div class="filters"><button id="demoVertical" onclick="showVersion('Vertical')">세로 영상</button><button id="demoWide" onclick="showVersion('Wide')">가로 영상</button></div>
 <div id="screen51"></div><p id="playHint" role="status"></p>
 <div class="row"><button onclick="replayDemo()">처음부터 재생</button><a id="saveDemo" download>MP4 저장 ↓</a></div>`)
 const dialog=$('#modal')
 dialog.classList.add('demoOpen')
 dialog.addEventListener('close',()=>{
 dialog.classList.remove('demoOpen')
 if(resume&&intro.isConnected)intro.play().catch(()=>{})
 },{once:true})
 showVersion(window.innerWidth<=600?'Vertical':'Wide')
}
function replayDemo(){
 const v=$('#demoFilm');if(!v)return;v.currentTime=0;v.play().catch(()=>{})
}
function showVersion(version){
 const screen=$('#screen51'),hint=$('#playHint')
 if(!screen)return
 const previous=$('#demoFilm')
 const offset=previous?.currentTime||0
 previous?.pause()
 for(const label of ['Wide','Vertical'])$('#demo'+label).classList.toggle('primary',version===label)
 const v=document.createElement('video')
 v.id='demoFilm';v.controls=true;v.playsInline=true;v.preload='auto'
 v.style.aspectRatio=version==='Wide'?'16/9':'9/16'
 const file='demo'+version
 $('#saveDemo').download='SEALOOK-'+version+'.mp4'
 $('#saveDemo').href=media(file+'.mp4')
 for(const ext of ['mp4','webm']){
 const src=document.createElement('source');src.type='video/'+ext;src.src=media(file+'.'+ext);v.append(src)
 }
 screen.replaceChildren(v)
 hint.textContent='영상을 준비하고 있어요…'
 v.onloadedmetadata=()=>{if(offset>0&&offset<v.duration-.2)v.currentTime=offset}
 v.onplaying=()=>{hint.textContent=''}
 v.onended=()=>{hint.textContent='다시 보려면 처음부터 재생을 누르세요.'}
 v.onerror=()=>{hint.textContent='이 브라우저에서는 MP4를 저장해 열어 주세요.'}
 v.play().catch(()=>{if(v.isConnected)hint.textContent='영상의 ▶ 버튼을 눌러 재생해 주세요.'})
}
