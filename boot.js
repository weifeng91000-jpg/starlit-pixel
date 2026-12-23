'use strict'
const canvas=document.getElementById('battle')
const splash=document.getElementById('splash')
const theater=document.getElementById('video-theater')
const vidEl=document.getElementById('story-video')
const vtBadge=document.getElementById('vt-badge')
const vtTitle=document.getElementById('vt-title')
const vtLine=document.getElementById('vt-line')

window.storyVideoOpen=false
window.closeStoryVideo=function(){
 if(!theater)return
 theater.classList.remove('open')
 theater.setAttribute('aria-hidden','true')
 if(vidEl){vidEl.pause();vidEl.removeAttribute('src');vidEl.load()}
 window.storyVideoOpen=false
 if(canvas)canvas.focus()
}
window.playStoryVideo=function(file,badge,title,line){
 if(!theater||!vidEl)return false
 const key='videos/'+file
 const src=(window.media&&window.media[key])?window.media[key]:key
 vtBadge.textContent=badge||'★ 剧情视频节点'
 vtTitle.textContent=title||'春宵侍寝实录'
 vtLine.textContent=line||''
 vidEl.src=src
 vidEl.currentTime=0
 theater.classList.add('open')
 theater.setAttribute('aria-hidden','false')
 window.storyVideoOpen=true
 const p=vidEl.play()
 if(p&&p.catch)p.catch(()=>{})
 return true
}
if(theater){
 document.getElementById('vt-close')?.addEventListener('click',()=>window.closeStoryVideo())
 document.getElementById('vt-replay')?.addEventListener('click',()=>{if(vidEl){vidEl.currentTime=0;vidEl.play()}})
 theater.addEventListener('click',e=>{if(e.target===theater)window.closeStoryVideo()})
 window.addEventListener('keydown',e=>{if(window.storyVideoOpen&&e.key==='Escape'){e.preventDefault();window.closeStoryVideo()}})
}

function failure(error){
 console.error(error)
 splash.removeAttribute('aria-hidden')
 splash.classList.remove('off')
 splash.querySelector('p').textContent='加载失败，请使用支持 WebGL 2 的桌面或移动浏览器打开。'+String(error||'')
}
window.addEventListener('duel-ready',()=>{
 splash.setAttribute('aria-hidden','true')
 splash.classList.add('off')
 canvas.focus()
},{once:true})
async function run(){
 const probe=document.createElement('canvas').getContext('webgl2')
 if(!probe){
  failure('（当前环境未开启 WebGL 2）')
  return
 }
 // Store only the regular campaign in Godot's IndexedDB-backed user://.
 // Disposable roam previews must never write to an open campaign's filesystem.
 const disposable=window.motionScene||new URLSearchParams(location.search).get('screen')==='roam'
 const progEl=splash.querySelector('progress')
 const tipEl=splash.querySelector('p')
 const engine=new Engine({canvas,executable:'web/duel',canvasResizePolicy:window.motionScene?0:2,persistentPaths:disposable?[]:['/userfs'],focusCanvas:true,
  onExit:()=>failure('Godot 已退出'),
  onProgress:(loaded,total)=>{
   const mb=(loaded/1048576).toFixed(1)
   if(total>0){
    if(progEl)progEl.value=loaded/total
    const pct=Math.min(100,Math.round(loaded*100/total))
    if(tipEl)tipEl.textContent=`正在载入 16 名变装士、迷宫地图与像素特效资源… ${pct}% (${mb} / ${(total/1048576).toFixed(1)} MB)`
   }else if(loaded>0&&tipEl){
    tipEl.textContent=`正在载入 16 名变装士、迷宫地图与像素特效资源… 已下载 ${mb} MB`
   }
  }
 })
 await Promise.all([engine.init('web/duel'),engine.preloadFile(window.media?.['duel.pck']||'web/duel.pck?v=2','duel.pck')])
 await engine.start({args:['--main-pack','duel.pck']})
}
run().catch(failure)
