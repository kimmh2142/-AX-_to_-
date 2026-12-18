// Personal files stay in memory only and are released when leaving the hill.
let hillSession=null
function closeHill(){
  if(hillSession)hillSession.urls.forEach(u=>URL.revokeObjectURL(u))
  hillSession=null
  hillMusic?.pause()
}
function star(){
  if(!S.star)return go('rest')
  const audio=hillMusic=new Audio(media('hill.wav'))
  audio.loop=true;audio.volume=.28
  const state=hillSession={urls:[],items:[],index:0,angle:0,zoom:1,pet:'assets/companion.png'}
  const name=esc(S.name)
  for(const r of S.records)state.items.push({image:r.photo,title:r.date,text:r.daily_summary_ko})
  for(const l of S.letters)state.items.push({title:l.date+' · '+l.occasion,text:l.letter})
  for(const t of S.tickets)state.items.push({title:t.date+' · 관람 티켓',text:t.title})
  const sample={image:'assets/cat-poster.jpg',title:'미리보기',text:'함께한 날의 사진을 골라 나만의 포토북을 만들어 보세요.'}
  const items=()=>state.items.length?state.items:[sample]
  $('#view').innerHTML=`
    <div class="hillTitle"><small>STARLIGHT HILL</small><h1>${name}의 별빛 언덕</h1>
    <button id="music" onclick="musicControl()">♫ 음악 켜기</button></div>
    <div class="hillNav"><button id="bookTab">포토북</button><button id="worldTab">3D 추억 공간</button></div>
    <div id="bookPanel">
      <article id="onBook"></article>
      <div class="bookNav"><button id="prevPage" aria-label="이전 장">‹</button><span id="pageNo"></span><button id="nextPage" aria-label="다음 장">›</button></div>
      <div id="bookStrip"></div>
      <div class="hillActions"><button id="addPages">사진 추가</button><button id="printPages">인쇄 · PDF 저장</button></div>
      <input hidden type="file" id="albumInput" accept="image/*" multiple>
      <p class="onHint">추가한 사진은 이 공간을 떠나면 사라져요. 간직하려면 PDF로 저장하세요.</p>
    </div>
    <div id="worldPanel" hidden>
      <div class="hillRoom" id="hillRoom" tabindex="0" aria-label="사진을 좌우로 돌려 보는 3D 공간">
        <div class="roomBackdrop"></div><div class="roomGlow"></div>
        <div id="orbit"></div>
        <img id="companion" src="assets/companion.png" alt="고양이 예시" draggable="false">
        <button id="roomFull" aria-label="전체화면 전환">⛶</button>
        <div class="worldTools"><button id="turnL" aria-label="왼쪽으로 회전">‹</button><span id="worldLabel"></span><button id="turnR" aria-label="오른쪽으로 회전">›</button></div>
      </div>
      <p class="onHint">좌우로 밀어 공간을 돌리거나 액자를 눌러 사진을 열어 보세요. 처음 보이는 고양이는 실사 예시예요.</p>
      <div class="hillActions"><button id="petChoice">우리 아이 사진</button><button id="roomLight">별밤으로</button><button id="near">가까이</button></div>
      <input id="petInput" type="file" accept="image/*" hidden>
      <small>배경이 투명한 PNG를 넣으면 우리 아이가 방 안에 있는 것처럼 보여요. 일반 사진은 초상 액자에 담겨요.</small>
      <details class="onHint"><summary>사진 정보</summary>Heikki Siltala / catza.net · <a href="https://commons.wikimedia.org/wiki/File:EUR_cat_transparent.png" target="_blank" rel="noopener">EUR cat transparent</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></details>
    </div>
    <div class="hillActions exitHill"><button onclick="go('rest')">쉼터</button><button onclick="toggle('star',false)">동의 해제</button></div>
    <div id="printHill"></div>`
  audio.onplay=audio.onpause=()=>{if($('#music'))$('#music').textContent=audio.paused?'♫ 음악 켜기':'♫ 음악 끄기'}
  const room=$('#hillRoom'),portrait=$('#companion')
  const photoSrc=r=>r.image||media('art49.jpg')
  const leaf=r=>`<img src="${esc(photoSrc(r))}" alt="추억 사진"><small>${esc(r.title)}</small><p>${esc(r.text||'')}</p>`
  function select(i){
    const a=items()
    state.index=(i+a.length)%a.length
    $('#onBook').innerHTML=leaf(a[state.index])
    $('#pageNo').textContent=(state.index+1)+' / '+a.length
    $('#prevPage').disabled=$('#nextPage').disabled=a.length<2
    $('#bookStrip').innerHTML=a.map((r,j)=>`<button aria-label="${j+1}쪽" aria-pressed="${j===state.index}"><img src="${esc(photoSrc(r))}" alt=""></button>`).join('')
    all('#bookStrip button').forEach((b,j)=>b.onclick=()=>select(j))
    $('#bookStrip').scrollLeft=Math.max(0,state.index*65-90)
    $('#printPages').disabled=!state.items.length
  }
  function panel(world){
    $('#bookPanel').hidden=world;$('#worldPanel').hidden=!world
    $('#bookTab').setAttribute('aria-pressed',String(!world))
    $('#worldTab').setAttribute('aria-pressed',String(world))
    if(world){state.angle=0;renderOrbit()}
  }
  function renderOrbit(){
    const a=items(),count=Math.max(5,Math.min(10,a.length))
    const radius=Math.min(room.clientWidth*.36,280)
    $('#orbit').replaceChildren()
    for(let k=0;k<count;k++){
      const idx=(state.index+k)%a.length
      const b=document.createElement('button')
      b.className='memoryFrame';b.dataset.slot=k
      const empty=k>=a.length
      const img=new Image()
      img.src=empty?media(k%2?'space.webp':'ocean.webp'):photoSrc(a[idx])
      img.draggable=false;img.alt=empty?'배경 전환':a[idx].title
      b.append(img)
      b.onclick=()=>{
        if(dragged)return
        if(empty){$('#roomLight').click();return}
        if(document.fullscreenElement===room)document.exitFullscreen()
        room.classList.remove('fillScreen')
        select(idx);panel(false)
      }
      $('#orbit').append(b)
    }
    function draw(){
      const rad=state.angle*Math.PI/180
      room.style.setProperty('--pan',Math.sin(rad)*26+'px')
      all('.memoryFrame').forEach((b,k)=>{
        const a=rad+k*2*Math.PI/count,z=Math.cos(a)
        b.style.transform=`translate(-50%,-50%) translate3d(${radius*Math.sin(a)}px,${z*22}px,${z*radius}px) rotateY(${-Math.sin(a)*28}deg)`
        b.style.opacity=.65+.35*z
      })
      const nearest=((Math.round(-state.angle*count/360)%count)+count)%count
      $('#worldLabel').textContent=nearest>=items().length?'별빛 풍경':items()[(state.index+nearest)%items().length].title
    }
    state.turn=deg=>{state.angle+=deg;draw()}
    state.step=360/count;draw()
  }
  let last=null,dragged=false,startX
  room.onpointerdown=e=>{last=startX=e.clientX;dragged=false}
  room.onpointermove=e=>{
    if(last==null)return
    if(Math.abs(e.clientX-startX)>5){dragged=true;room.setPointerCapture(e.pointerId)}
    if(dragged)state.turn((e.clientX-last)*.62)
    last=e.clientX
  }
  room.onpointerup=room.onpointercancel=()=>{last=null}
  room.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')state.turn(e.key==='ArrowLeft'?state.step:-state.step)}
  $('#turnL').onclick=()=>state.turn(state.step)
  $('#turnR').onclick=()=>state.turn(-state.step)
  $('#roomFull').onclick=()=>expandMedia(room)
  $('#roomLight').onclick=e=>e.target.textContent=room.classList.toggle('night')?'거실로':'별밤으로'
  $('#near').onclick=e=>e.target.textContent=room.classList.toggle('near')?'멀리':'가까이'
  $('#petChoice').onclick=()=>$('#petInput').click()
  $('#addPages').onclick=()=>$('#albumInput').click()
  for(const id of ['petInput','albumInput'])$('#'+id).onchange=async e=>{
    const files=Array.from(e.target.files).slice(0,24)
    e.target.value=''
    for(const file of files){
      if(!file.type.startsWith('image/')||file.size>25000000){toast('25MB 이하의 사진을 골라 주세요.');continue}
      const u=URL.createObjectURL(file),img=new Image()
      state.urls.push(u);img.src=u
      try{await img.decode()}catch{toast('사진을 열 수 없어요.');continue}
      if(hillSession!==state)return
      if(id==='petInput'){
        portrait.src=u;portrait.alt=S.name
        portrait.classList.toggle('framed',!['image/png','image/webp'].includes(file.type))
      }else state.items.push({image:u,title:new Date(file.lastModified).toLocaleDateString('ko-KR'),text:S.name+'의 하루'})
    }
    if(id==='albumInput')select(state.items.length-1)
  }
  $('#bookTab').onclick=()=>panel(false)
  $('#worldTab').onclick=()=>panel(true)
  $('#prevPage').onclick=()=>select(state.index-1)
  $('#nextPage').onclick=()=>select(state.index+1)
  $('#printPages').onclick=async()=>{
    $('#printHill').innerHTML=state.items.map(r=>'<article><h2>'+name+'의 별빛 언덕</h2>'+leaf(r)+'</article>').join('')
    await Promise.all(all('#printHill img').map(im=>im.decode().catch(()=>{})))
    if(hillSession===state)window.OnDevice?OnDevice.printBook():printBook()
  }
  select(0);panel(false)
}
