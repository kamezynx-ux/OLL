const shapes=[[[0,0],[0,1],[0,2],[1,2]]]
for(let i=1;i<4;i++) shapes.push(shapes[i-1].map(([x,y])=>[Math.max(...shapes[i-1].map(p=>p[1]))-y,x]))
const cells=([x,y,r])=>shapes[r].map(([a,b])=>[x+a,y+b])
const hard = [
  [[6,3,2],[6,4,0],[5,2,1],[5,0,3],[4,4,2],[3,1,2],[3,3,0],[2,0,0],[1,3,2],[0,0,2]],
  [[5,1,0],[5,0,2],[2,2,3],[2,0,0],[5,4,2],[4,5,2],[3,4,0],[1,4,2],[1,5,0],[0,0,2]],
  [[0,2,3],[2,1,2],[1,4,1],[2,4,3],[4,3,2],[4,0,0],[6,3,0],[6,2,2],[1,0,1],[0,0,0]],
  [[3,5,1],[4,5,3],[2,5,0],[4,3,3],[1,4,1],[0,4,0],[1,2,3],[3,1,2],[0,2,1],[5,0,0]],
  [[3,3,2],[3,4,0],[1,3,2],[1,4,0],[3,6,3],[5,3,0],[5,2,2],[2,1,3],[1,1,1],[0,0,1]],
  [[3,2,1],[2,2,0],[4,3,1],[5,4,1],[4,5,3],[2,5,2],[0,3,2],[0,0,0],[0,6,3],[0,4,0]],
  [[1,2,1],[1,0,3],[0,0,1],[2,3,1],[0,2,0],[3,3,3],[4,0,0],[5,1,2],[4,4,3],[5,5,3]],
  [[4,1,2],[3,2,2],[2,1,0],[3,0,1],[0,1,2],[2,4,2],[2,5,0],[0,4,2],[4,5,1],[4,6,3]],
  [[3,2,3],[3,4,1],[2,2,1],[2,4,0],[4,4,3],[5,1,2],[0,3,2],[0,4,0],[4,0,1],[1,1,1]],
  [[0,5,3],[1,4,1],[0,3,1],[1,1,3],[3,5,1],[2,0,1],[4,2,0],[5,2,1],[4,0,3],[4,5,3]]
]
const normal=[[[0,0,0],[1,0,2],[3,1,0]],[[1,0,3],[0,0,1],[0,2,1]],[[1,1,0],[1,0,2],[0,2,0],[3,1,0]],[[1,1,2],[0,2,2],[2,0,2],[0,3,0]],[[1,1,0],[1,0,2],[0,2,0],[0,4,3],[3,2,0]],[[2,2,2],[1,3,2],[1,1,1],[0,2,0],[0,0,1]],[[2,0,2],[0,1,3],[1,3,3],[4,0,2],[4,2,0],[0,3,1]],[[1,1,1],[0,1,0],[2,1,3],[0,3,3],[3,3,1],[4,0,2]],[[1,2,1],[3,3,0],[4,2,0],[4,1,2],[0,0,3],[0,2,0],[0,4,3]],[[2,2,0],[2,1,2],[4,1,0],[4,3,3],[4,0,2],[1,0,1],[0,2,2],[0,3,0]],[[1,5,3],[4,5,1],[0,3,2],[5,2,0],[3,0,2],[1,0,2],[5,1,2],[0,0,0],[2,3,1]],[[0,2,2],[0,3,0],[0,0,3],[2,3,1],[2,1,3],[2,4,3],[5,0,1],[5,4,3],[5,3,1],[5,1,3]]]
.filter((_,i)=>i!==1&&i!==5)
const $=id=>document.getElementById(id)
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
for(const [id,d] of Object.entries({
 prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',

 undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',
 reset:'M4 9a8.5 8.5 0 1 1 0 7M4 3v6h6',
 home:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z'
})) $(id).insertAdjacentHTML('afterbegin',icon(d))
let dark=false
try{dark=localStorage.projectLTheme==='dark'}catch{}
function applyTheme(){
 document.documentElement.classList.toggle('dark',dark)
 document.querySelector('meta[name="theme-color"]').content=dark?'#0b211e':'#fffefa'
 $('theme').innerHTML=icon(dark?'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1':'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z')
 $('theme').title=dark?'ライトモードに切り替え':'ダークモードに切り替え'
 $('theme').setAttribute('aria-pressed',dark)
}
$('theme').onclick=()=>{
 dark=!dark;applyTheme()
 try{localStorage.projectLTheme=dark?'dark':'light'}catch{}
}
applyTheme()
$('guide').onclick=()=>$('help').click()
const green='var(--green)'
const board=$('board'),field=$('field'),modal=$('modal')
const num=n=>String(n+1).padStart(2,'0')
const crown='<svg class="crown" role="img" aria-label="クリア済み" viewBox="0 0 24 24"><path d="M2 6l5 5 5-8 5 8 5-5-2 11H4zM4 20h16v2H4z"/></svg>'
// Grow a connected solution inside an 8x8 box with a one-cell border.
const neighbors=[1,-1,10,-10]
const candidates=[]
for(let x=1;x<=8;x++)for(let y=1;y<=8;y++)for(let r=0;r<4;r++){
 const p=[x,y,r],points=cells(p)
 if(points.every(([a,b])=>a<=8&&b<=8))candidates.push({p,tiles:points.map(([a,b])=>a+10*b)})
}
function enclosed(mask){
 const outside=new Set([0])
 for(const k of outside)for(const d of neighbors){
  const n=k+d
  if(n>=0&&n<100&&!mask.has(n))outside.add(n)
 }
 return mask.size+outside.size<100
}
const signature=puzzle=>puzzle.flatMap(cells).map(String).sort().join(';')
function newBatch(previous=[]){
 const seen=new Set(previous.map(signature)),batch=[]
 const types=Array.from({length:10},(_,i)=>i<5)
 while(batch.length<10){
  const hole=types.splice(Math.floor(Math.random()*types.length),1)[0]
  const count=3+Math.floor(Math.random()*8)
  for(;;){
   const mask=new Set(),path=[]
   while(path.length<count){
    let best=-1,pick
    for(const option of candidates){
     if(option.tiles.some(t=>mask.has(t)))continue
     let edges=0
     for(const t of option.tiles)for(const d of neighbors)if(mask.has(t+d))edges++
     if(mask.size&&!edges)continue
     const score=edges+Math.random()*(hole?6:2)
     if(score>best){best=score;pick=option}
    }
    if(!pick)break
    path.push(pick.p)
    pick.tiles.forEach(t=>mask.add(t))
   }
   if(path.length!==count||enclosed(mask)!==hole)continue
   const left=Math.min(...path.map(p=>p[0])),top=Math.min(...path.map(p=>p[1]))
   const puzzle=path.map(([x,y,r])=>[x-left,y-top,r])
   const key=signature(puzzle)
   if(seen.has(key))continue
   seen.add(key);batch.push(puzzle);break
  }
 }
 return batch
}
// HARD 11–20: the ten unique-solution EXPERT puzzles.
hard.push(
 [[4,3,1],[2,0,1],[3,2,1],[3,0,3],[3,5,1],[0,2,2],[5,3,3],[6,0,0],[0,3,0],[2,2,0]],
 [[0,0,0],[0,2,3],[2,5,3],[1,3,3],[5,0,0],[1,5,1],[3,2,2],[1,0,1],[5,3,0],[2,0,3]],
 [[1,1,2],[3,2,0],[3,0,1],[1,2,0],[4,2,1],[2,5,1],[5,4,1],[5,2,3],[0,4,0],[4,0,3]],
 [[2,2,2],[3,0,3],[4,3,1],[2,0,1],[5,3,3],[2,3,0],[4,1,3],[5,5,1],[2,5,3],[0,1,2]],
 [[2,6,1],[2,1,1],[5,5,2],[0,2,2],[3,1,3],[2,3,0],[4,4,1],[0,0,1],[3,3,1],[3,6,3]],
 [[2,5,1],[3,0,3],[1,0,0],[6,3,0],[2,3,3],[2,0,1],[4,2,2],[1,2,3],[3,5,3],[0,2,0]],
 [[3,5,3],[1,2,3],[6,3,0],[0,2,1],[0,4,2],[2,0,3],[2,5,1],[5,6,3],[2,3,3],[4,2,2]],
 [[0,2,2],[2,2,0],[3,1,0],[3,0,2],[2,4,3],[4,5,3],[0,0,3],[5,0,2],[5,2,0],[0,3,0]],
 [[2,4,2],[5,2,2],[3,3,2],[2,2,1],[5,3,0],[4,6,1],[0,3,2],[0,4,0],[2,0,3],[2,5,0]],
 [[3,1,0],[0,3,0],[2,4,3],[0,2,2],[0,0,3],[4,5,3],[5,2,0],[3,0,2],[2,2,0],[1,6,1]]
)
const modes={normal,hard,auto:[]}
let level,mode,levels,won,ctx,muted=false
const progress={normal:{level:0,won:[]},hard:{level:0,won:[]},auto:{level:0,won:[],total:0,batch:[],draft:[]}}
try{
 const old=JSON.parse(localStorage.projectL)
 muted=old.muted
 if(old.progress)Object.assign(progress,old.progress)
 else progress.normal={level:old.level,won:old.won}
 if((old.version||0)<3){
  const previous=progress.hard
  previous.completed=false
  if(previous.won.length===10)previous.level=10
 }
 if(!old.version){
  const ids=[0,2,3,4,6,7,8,9,10,11],p=progress.normal
  p.won=p.won.map(i=>ids.indexOf(i)).filter(i=>i>=0)
  p.level=Math.max(0,ids.findIndex(i=>i>=p.level))
 }
}catch{}
const auto=progress.auto
function finishRun(){
 auto.last=auto.total
 auto.best=Math.max(auto.best||0,auto.total)
 Object.assign(auto,{level:0,won:[],total:0,draft:[],active:false})
}
// Reloading also opens the menu. Retire any run saved by the previous session.
if(auto.active||auto.total){finishRun();save()}
function save(){
 if(mode)Object.assign(progress[mode],{level,won})
 try{localStorage.projectL=JSON.stringify({version:3,progress,muted})}catch{}
}
function menu(){
 drag=null;preview=null;$('ghost').innerHTML=''
 $('game').hidden=true;$('menu').hidden=false
 $('record').textContent='LAST SCORE '+(auto.last??0)
 for(const name of Object.keys(modes)){
  const button=$(name),count=progress[name].won.length
  if(name!=='auto'&&count===modes[name].length)progress[name].completed=true
  if(progress[name].completed&&!button.querySelector('.crown')){
   button.querySelector('b').insertAdjacentHTML('beforeend',crown)
  }
  button.querySelector('small').textContent=name==='auto'?'HIGH SCORE '+(auto.best||0):num(count-1)+' / '+modes[name].length
  button.querySelector('progress').value=count
  button.onclick=()=>{
   $('menu').hidden=true;$('game').hidden=false
   if(mode===name&&name!=='auto'){render();return}
   if(name==='auto'){
    modes.auto=auto.batch=newBatch(auto.batch)
    auto.active=true
   }
   mode=name;levels=modes[name]
   won=progress[name].won
   start(progress[name].level)
  }
 }
}
$('home').onclick=()=>{
 const warning=mode==='auto'
  ? '<p>ここで連続クリア記録が終了します。<br>SCORE '+auto.total+'<br>次回は新しい問題で0から始まります。</p>'
  : ''
 popup('<h2>メニューに戻りますか？</h2>'+warning+'<button class="primary" id="continueGame">プレイを続ける</button><button id="leaveGame">メニューに戻る</button>')
 $('continueGame').onclick=()=>modal.close()
 $('leaveGame').onclick=()=>{
  modal.close()
  if(mode==='auto'){finishRun();mode=null;save()}
  menu()
 }
}
function tone(freq=440){
 if(muted||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 const now=ctx.currentTime
 // A short overtone gives each note a soft, percussive attack.
 for(const [ratio,volume,duration] of [[1,.11,.26],[2,.035,.085]]){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.value=freq*ratio
  g.gain.setValueAtTime(0,now)
  g.gain.linearRampToValueAtTime(volume,now+.005)
  g.gain.exponentialRampToValueAtTime(.0001,now+duration)
  o.connect(g).connect(ctx.destination)
  o.start(now);o.stop(now+duration)
 }
}
const melody=[440,523.25,440, 440,523.25,440, 440,523.25,440, 493.88,440,392]
const melodyResetMs=3000
let noteIndex=0,lastNoteAt=0
function pieceSound(){
 if(muted)return
 const now=performance.now()
 if(now-lastNoteAt>=melodyResetMs)noteIndex=0
 tone(melody[noteIndex])
 lastNoteAt=now
 noteIndex=(noteIndex+1)%melody.length
}
function speaker(){
 $('sound').innerHTML=icon('M3 9h4l5-4v14l-5-4H3z '+(muted?'M16 10l5 5m0-5-5 5':'M16 9q3 3 0 6M19 6q6 6 0 12'))
 $('sound').setAttribute('aria-pressed',!muted)
}
$('sound').onclick=()=>{muted=!muted;speaker();tone();save()}
speaker()
let target,options,width,height,size,placed,rotation,preview,drag
const occupied=()=>new Set(placed.flatMap(cells).map(String))
const fits=(p,set)=>cells(p).every(c=>!set.has(String(c)))
function updateStage(){
 const generated=mode==='auto'
 $('stage').innerHTML='<span>'+(generated?'ENDLESS':mode.toUpperCase())+(won.includes(level)?crown:'')+'</span>'+num(level)
 $('prev').disabled=generated&&level===0
 $('next').disabled=generated&&!won.includes(level)
 $('streak').hidden=!generated
 $('streak').textContent='SCORE '+auto.total+'　・　今回 '+auto.won.length+' / 10'
}
function start(i){
 if(mode==='auto'&&(i<0||i>won.length||i>=10))return
 level=(i+levels.length)%levels.length
 placed=[];rotation=0;preview=null
 target=levels[level].flatMap(cells)
 width=Math.max(...target.map(c=>c[0]))+1
 height=Math.max(...target.map(c=>c[1]))+1
 const mask=new Set(target.map(String))
 options=[]
 for(let x=0;x<width;x++)for(let y=0;y<height;y++)for(let r=0;r<4;r++){
  const p=[x,y,r]
  if(cells(p).every(c=>mask.has(String(c))))options.push(p)
 }
 if(mode==='auto'&&level===won.length)placed=auto.draft.slice()
 updateStage()
 save();render()
}
function tile(x,y,s,color,outline=false){
 return '<div class="cell '+(outline?'preview':color?'block':'')+'" style="left:'+(x*s+1)+'px;top:'+(y*s+1)+'px;width:'+(s-2)+'px;height:'+(s-2)+'px;--color:'+color+'"></div>'
}
function piece(s,r=rotation){
 const w=r%2?3:2
 return '<div style="position:relative;width:'+s*w+'px;height:'+s*(5-w)+'px">'+shapes[r].map(([x,y])=>tile(x,y,s,green)).join('')+'</div>'
}
function paint(){
 const colors=new Map()
 placed.forEach((p,i)=>cells(p).forEach(c=>colors.set(String(c),green)))
 const marked=new Set(preview?cells(preview).map(String):[])
 board.innerHTML=target.map(([x,y])=>{
  const k=String([x,y])
  return tile(x,y,size,marked.has(k)?green:colors.get(k),marked.has(k))
 }).join('')
}
function render(msg){
 if(mode==='auto'&&level===won.length&&placed.length<levels[level].length){
  auto.draft=placed.slice();save()
 }
 size=Math.floor(Math.min(78,field.clientWidth/(width+.08),field.clientHeight/(height+.20)))
 board.style.width=width*size+'px';board.style.height=height*size+'px'
 paint()
 choices.forEach((b,r)=>{
  b.setAttribute('aria-pressed',rotation===r)
  b.innerHTML=piece(Math.min(18,Math.floor((b.clientHeight-8)/3)),r)
 })
 $('score').innerHTML='<span>PIECES</span>'+placed.length+' / '+levels[level].length
 $('undo').disabled=$('reset').disabled=!placed.length
 $('note').textContent=msg||'向きを選んでタップ、またはそのままドラッグ'
}
function popup(html){
 modal.innerHTML=html
 modal.showModal()
}
function place(p){
 preview=null;placed.push(p);render();pieceSound()
 if(placed.length===levels[level].length){
  const fresh=!won.includes(level)
  if(fresh){
   won.push(level)
   if(mode==='auto'){auto.total++;auto.draft=[]}
  }
  if(mode==='auto'&&won.length===10){
   modes.auto=auto.batch=newBatch(levels)
   levels=auto.batch
   won=auto.won=[]
   start(0)
   popup('<h2>'+crown+' 10問クリア！</h2>SCORE '+auto.total+'<button class="primary">新しい10問へ</button>')
   modal.lastChild.onclick=()=>modal.close()
   return
  }
  const complete=mode!=='auto'&&fresh&&won.length===levels.length
  if(complete)progress[mode].completed=true
  updateStage();save()
  const finished=placed
  setTimeout(()=>{
   if($('game').hidden||placed!==finished||placed.length!==levels[level].length||modal.open)return
   if(complete){
    popup('<h2>'+crown+' 全問クリア！</h2><p>'+mode.toUpperCase()+' 全'+levels.length+'問をクリアしました。<br>もう一度、最初から遊びますか？</p><button class="primary">もう一度遊ぶ</button><button>メニューに戻る</button>')
    modal.querySelector('.primary').onclick=()=>{modal.close();won=[];start(0)}
    modal.lastChild.onclick=()=>{modal.close();mode=null;menu()}
    return
   }
   popup('<h2>'+crown+' STAGE '+num(level)+' クリア！</h2>'+won.length+' / '+levels.length+' ステージ達成'+(mode==='auto'?'　SCORE '+auto.total:'')+'<button class="primary">次のステージへ</button><button>盤面を見る</button>')
   modal.querySelector('.primary').onclick=()=>{modal.close();start(level+1)}
   modal.lastChild.onclick=()=>modal.close()
   $('note').textContent='クリア！ 上の矢印で次のステージへ'
  },220)
 }
}


function removePiece(i){
 placed.splice(i,1);preview=null;render();pieceSound()
}
$('undo').onclick=()=>removePiece(-1)
$('reset').onclick=()=>{if(placed.length)pieceSound();if(mode==='auto'&&level===won.length)auto.draft=[];start(level)}
$('prev').onclick=()=>start(level-1)
$('next').onclick=()=>start(level+1)
$('stage').onclick=()=>{
 popup('<h2>ステージ選択</h2><nav>'+levels.map((_,i)=>'<button '+(mode==='auto'&&i>won.length?'disabled':'')+' class="'+(won.includes(i)?'done':'')+'">'+num(i)+(won.includes(i)?crown:'')+'</button>').join('')+'</nav><button class="primary">閉じる</button>')
 modal.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{modal.close();if(i!==level)start(i)})
 modal.lastChild.onclick=()=>modal.close()
}
function guideBoard(count,secondIndex=1){
 const tiles=normal[0].map((piece,i)=>cells(piece).map(([x,y])=>
  '<rect x="'+(20*x)+'" y="'+(20*y)+'" width="18" height="18" fill="var('+(i===0?'--green':count===2&&i===secondIndex?'--guide-second':'--pale')+')"/>'
 ).join('')).join('')
 return '<figure><svg aria-hidden="true" viewBox="0 0 98 78">'+tiles+'</svg><figcaption>'+count+'個目</figcaption></figure>'
}
$('help').onclick=()=>{
 popup(`<article class="instructions">
 <h2>HOW TO PLAY</h2>
 <p>L字ピースで薄緑のマスをすべて埋めよう。</p>
 <div class="example">${guideBoard(1)}<span aria-hidden="true">→</span>${guideBoard(2)}</div>
 <ol>
  <li>画面下の4つから向きを選びます。</li>
  <li>空きマスをタップするか、ピースをドラッグして置きます。</li>
  <li>置いたピースはタップで外せます。</li>
  <li>同じ向きのピースは何度も使えます。</li>
 </ol>
 <div class="example" role="img" aria-label="左に置いたL字と同じ向きでもう1個、右に置く例">${guideBoard(1)}<span aria-hidden="true">→</span>${guideBoard(2,2)}</div>
 <details><summary>ENDLESSモードについて</summary>
  <ol>
   <li>3〜10ピースの問題を順番に解きます。クリアすると次の問題に進めます。</li>
   <li>10問クリアするたびに問題が入れ替わり、連続クリア数は引き継がれます。解き直しは加算されません。</li>
   <li>メニューに戻ると連続記録が終了します。次回は新しい問題で始まります。</li>
  </ol>
 </details>
 </article><button class="primary">閉じる</button>`)
 modal.lastChild.onclick=()=>modal.close()
}
function point(e){
 const b=board.getBoundingClientRect()
 return [(e.clientX-b.left)/size,(e.clientY-b.top)/size]
}
function dragCenter(e){
 if(e.pointerType!=='touch')return e
 const halfHeight=size*(rotation%2?2:3)/2
 return {clientX:e.clientX,clientY:e.clientY-halfHeight-12,touch:true}
}
function nearest(e,tap){
 const [x,y]=point(e),set=occupied()
 let result=null,min=tap?Infinity:1.24
 for(const p of options){
  if(p[2]!==rotation||!fits(p,set))continue
  if(tap&&!cells(p).some(([a,b])=>a===Math.floor(x)&&b===Math.floor(y)))continue

  const w=rotation%2?3:2
  // Keep the snapped preview clear of the fingertip too.
  if(e.touch&&(p[1]+(5-w)/2-y)*size>12)continue
  const d=Math.hypot(p[0]+w/2-x,p[1]+(5-w)/2-y)
  if(d<min){min=d;result=p}
 }
 return result
}
function down(e){
 if(drag||e.button!==0)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,tray:e.currentTarget!==field,time:e.timeStamp}
 if(drag.tray)drag.orientation=choices.indexOf(e.currentTarget)
 e.currentTarget.setPointerCapture(e.pointerId)
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch'?10:6))return
 if(!drag.moved&&drag.tray){rotation=drag.orientation;preview=null;render()}
 drag.moved=true
 const center=dragCenter(e)
 preview=nearest(center,false);paint()
 const g=$('ghost')
 g.innerHTML=preview?'':piece(size)
 g.style.transform='translate('+center.clientX+'px,'+center.clientY+'px) translate(-50%,-50%)'
}
function up(e){
 if(!drag||drag.id!==e.pointerId)return
 const {moved,tray,time,orientation}=drag;drag=null;$('ghost').innerHTML=''
 if(e.type==='pointercancel'){preview=null;paint();return}
 if(!moved&&e.pointerType==='touch'&&e.timeStamp-time>=500)return
 if(!moved&&tray){rotation=orientation;preview=null;render();return}
 if(!moved){
  const k=String(point(e).map(Math.floor))
  const i=placed.findIndex(p=>cells(p).map(String).includes(k))
  if(i>=0){removePiece(i);return}
 }
 const p=nearest(moved?dragCenter(e):e,!moved)
 if(p)place(p)
 else{preview=null;render('向きや位置を変えてみよう')}
}
const choices=[...document.querySelectorAll('.choice')]
for(const [r,b] of choices.entries())b.onclick=e=>{if(e.detail===0){rotation=r;render()}}
for(const el of [field,...choices]){
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=down;el.onpointermove=move;el.onpointerup=el.onpointercancel=up
}
menu()
new ResizeObserver(()=>!$('game').hidden&&render($('note').textContent)).observe(field)

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
// Some touch browsers still zoom on a second tap. Cancel the native gesture,
// preserving the second button action without duplicating pointer-based play.
let lastTap=null
const clearTap=()=>{lastTap=null}
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1)clearTap()
},{capture:true,passive:true})
for(const type of ['touchmove','touchcancel']){
 document.addEventListener(type,clearTap,{capture:true,passive:true})
}
document.addEventListener('touchend',e=>{
 if(e.touches.length||e.changedTouches.length!==1)return clearTap()
 const {clientX:x,clientY:y}=e.changedTouches[0]
 const time=e.timeStamp
 const repeat=lastTap&&time-lastTap.time<450&&Math.hypot(x-lastTap.x,y-lastTap.y)<50
 lastTap={x,y,time}
 const pointerControl=e.target.closest('#field,.choice')
 if(!e.cancelable||(!pointerControl&&!repeat))return
 e.preventDefault()
 if(pointerControl)return
 const button=e.target.closest('button')
 if(button&&button.contains(document.elementFromPoint(x,y)))button.click()
},{capture:true,passive:false})
document.addEventListener('dblclick',e=>e.preventDefault(),true)



