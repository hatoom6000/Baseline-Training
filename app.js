const starter=`Upper A
Incline dumbbell press 3x6-8
Lat pulldown 3x6-8
Seated cable row 3x6-8
Cable fly 2x6-8
Preacher curl 2x6-8
Triceps pushdown 2x6-8

Lower A
Box jump 3x3
Trap bar deadlift 3x6-8
Reverse lunge 3x6-8
Standing calf raise 3x8
Pallof press 3x8

Upper B
Bench press 3x6-8
Pull-up 3x6-8
Kettlebell shoulder press 3x6-8
Chest-supported row 3x6-8
Lateral raise 3x8
Hammer curl 2x6-8

Lower B
Lateral bound 3x4
Romanian deadlift 3x6-8
Step-up 3x6-8
Hip thrust 3x6-8
Seated calf raise 3x8
Dead bug 3x8`
function parse(t){
 let days=[],d
 for(let raw of t.split('\n')){
 let line=raw.trim().replace(/^(?:[-\u2022*#]+|\d+[.)])\s*/,'').replace(/[\u2013\u2014]/g,'-')
 if(!line)continue
 let m=line.match(/^(.+?)\s*(?:[-:]\s*)?(\d+)\s*(?:sets?\s*)?[x\u00d7]\s*(\d+)(?:\s*-\s*(\d+))?(?:\s*reps?)?$/i)
 if(!m){
 if(/\d\s*[x\u00d7]|\b(sets?|reps?)\b/i.test(line)||d&&!d.ex.length)throw Error('Check this line: '+raw)
 d={name:line.replace(/:$/,'').trim(),ex:[]};days.push(d)
 }else{
 let [,name,n,a,b]=m
 if(!d||!name.trim()||+n<1||+n>30||+a<1||+(b||a)>999||+(b||a)<+a)throw Error('Check day heading and sets: '+raw)
 d.ex.push({name:name.trim(),n:+n,target:a+(b?'-'+b:'')})
 }}
 if(!d?.ex.length||days.some(x=>!x.name))throw Error('Add a day title and at least one exercise per day.')
 return days
}
const $=q=>document.querySelector(q),key='baseline.v1',esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let prior
try{prior=JSON.parse(localStorage.getItem(key)||'null')}catch{$('#notice').textContent='Storage unavailable. Session only.'}
let s=prior||{plan:starter,next:0,history:[],rest:90},page='Train',choice='',metric='Top weight',audio
function save(){try{localStorage.setItem(key,JSON.stringify(s));window.queueSync?.()}catch{alert('Unable to save locally. Keep this page open and free up browser storage.')}}
const btn=(label,action,c='')=>'<button class="'+c+'" onclick="'+action+'">'+label+'</button>',date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),sets=w=>w.ex.flatMap(e=>e.rows.filter(r=>r.done)),volume=rs=>Math.round(rs.reduce((v,r)=>v+r.kg*r.reps,0)*100)/100
function go(p){page=p;render();scrollTo(0,0)}
function last(name){return s.history.flatMap(w=>w.ex).find(e=>e.name===name&&e.rows.some(r=>r.done))?.rows.filter(r=>r.done)||[]}
function start(i){
 let d=parse(s.plan)[i]
 s.active={...d,i,time:Date.now(),ex:d.ex.map(e=>({...e,rows:Array.from({length:e.n},(_,j)=>({kg:last(e.name)[j]?.kg??'',reps:e.target.split('-')[0]}))}))}
 save();go('Train')
}
function finish(discard){
 let w=s.active,n=sets(w).length
 if(!discard&&!n)return alert('Check at least one set first.')
 if(!confirm(discard?'Discard this workout?':'Save '+n+' checked sets and finish? Unchecked sets will be omitted.'))return
 if(!discard){w.end=Date.now();w.ex.forEach(e=>e.rows=e.rows.filter(r=>r.done));s.history.unshift(w);const days=parse(s.plan),i=days.findIndex(d=>d.name===w.name);s.next=i<0?0:(i+1)%days.length}
 delete s.active;s.until=0;save();tick();go(discard?'Train':'History')
}
function rest(sec){s.until=sec?Date.now()+sec*1000:0;save();tick()}
let lastAlarm=0; function tick(){
 let el=$('.timer'),n=Math.ceil((s.until-Date.now())/1000)
 if(!s.until){el.innerHTML='';return}
 if(n<=0&&s.until>0&&lastAlarm!==s.until){lastAlarm=s.until;if(audio&&n>=-2){let o=audio.createOscillator(),g=audio.createGain();g.gain.value=.08;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.35)}}
 el.innerHTML='<b>'+(n>0?'Rest '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Rest complete')+'</b>'+btn('+15 s','rest('+Math.max(0,n)+'+15)')+btn(n>0?'Skip':'Close','rest(0)')
}
function check(i,j){
 let r=s.active.ex[i].rows[j]
 if(!r.done&&(!Number.isInteger(+r.reps)||+r.reps<1||+r.reps>999||r.kg===''||!Number.isFinite(+r.kg)||+r.kg<0))return alert('Enter kg (0 for bodyweight) and whole reps from 1 to 999.')
 r.done=!r.done
 if(r.done){try{audio??=new AudioContext();audio.resume()}catch{}rest(+s.rest)}else rest(0)
 render()
}
function swap(i){
 let e=s.active.ex[i]
 if(e.rows.some(r=>r.done))return alert('Uncheck completed sets before swapping.')
 let name=prompt('Substitute for this session only. Enter an exercise name:',e.name)
 if(name?.trim()&&name.trim()!==e.name){e.name=name.trim();e.rows.forEach((r,j)=>r.kg=last(e.name)[j]?.kg??'');save();render()}
}
const options=(list,val)=>list.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('')
const pad=n=>String(n).padStart(2,'0'),count=d=>d.ex.reduce((sum,e)=>sum+e.n,0)
const paths={Train:'M2 10v4m3-8v12m3-10v8m0-4h8m0-4v8m3-10v12m3-8v4',Plan:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',Progress:'M3 18l6-7 4 4 8-10m-7 0h7v7',History:'M3 4v6h6M4 9a9 9 0 1 1 0 7m8-9v6l4 2',arrow:'M4 12h16m-6-6 6 6-6 6',check:'m5 12 5 5L20 6',swap:'M3 8h17l-4-4M21 16H4l4 4',down:'m6 9 6 6 6-6',clock:'M12 2a10 10 0 1 1-.01 0M12 7v6l3 2'}
function icon(k){return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[k]}"/></svg>`}
const court=`<svg class="court" viewBox="0 0 300 240" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><g transform="rotate(-23 150 120)"><path d="M-12 232H314M5 232v-48a145 145 0 0 1 290 0v48M85 232V100h130v132M120 207h60"/><circle cx="150" cy="100" r="65"/><path d="M108 200a42 42 0 0 1 84 0"/><circle cx="150" cy="194" r="12" stroke="#b595ff" stroke-width="4"/></g></svg>`
let selected=null
function home(days){
 let i=selected??s.next,d=days[i],rs=s.history.flatMap(sets)
 return `<div class="row heading"><h1>Training</h1><span>${new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</span></div>
 <div class="layout"><div>
 <div class="feature">${court}<div><small>${i===s.next?'Up next':'Selected'} &nbsp; / &nbsp; Day ${pad(i+1)}</small>
 <h2>${esc(d.name)}</h2><p>${d.ex.length} exercises &nbsp; &middot; &nbsp; ${count(d)} sets</p>
 ${btn('Start workout '+icon('arrow'),`selected=null;start(${i})`,'primary')}</div></div>
 <div class="row bar"><h3>Workout split</h3>${btn('Edit plan',"go('Plan')",'link')}</div>
 ${days.map((day,j)=>`<button class="day ${j===i?'chosen':''}" aria-pressed="${j===i}" onclick="selected=${j};render()"><span>${pad(j+1)}</span><b>${esc(day.name)}</b><span>${count(day)} sets</span>${icon('arrow')}</button>`).join('')}
 </div><aside>
 <div class="row bar"><h3>${esc(d.name)}</h3><small>Sets &times; reps</small></div>
 ${d.ex.map(e=>`<div class="row line"><span>${esc(e.name)}</span><b>${e.n} &times; ${e.target}</b></div>`).join('')}
 <div class="row bar"><h3>All time</h3>${btn('History '+icon('arrow'),"go('History')",'link')}</div>
 <div class="stats">${[[s.history.length,'Sessions'],[rs.length,'Sets'],[volume(rs),'Kg lifted']].map(([n,l])=>`<div><b>${n.toLocaleString()}</b><span>${l}</span></div>`).join('')}</div>
 </aside></div>`
}
function session(w){
 const done=sets(w).length,total=w.ex.reduce((a,e)=>a+e.rows.length,0)
 return `<div class="row heading"><small>In session</small><span>${done} / ${total} sets</span></div>
 <div class="track"><div style="width:${100*done/total}%"></div></div>
 <div class="row title"><h1>${esc(w.name)}</h1><label>${icon('clock')} Rest <select aria-label="Rest time" onchange="s.rest=+this.value;save()">${[0,30,45,60,90,120,150,180,240].map(n=>`<option value="${n}" ${n===+s.rest?'selected':''}>${n?n+'s':'Off'}</option>`).join('')}</select></label></div>
 <p>Use 0 kg for bodyweight. Check a set to start rest.</p>`+w.ex.map((e,i)=>{
 let prev=last(e.name)
 return `<section><div class="row"><h3>${esc(e.name)}</h3>${btn(icon('swap')+'Swap','swap('+i+')','link')}</div><span>${e.n} sets &times; ${e.target} reps</span>
 <div class="set labels"><span>Set</span><span>Last</span><span>Kg</span><span>Reps</span><span>Log</span></div>
 ${e.rows.map((r,j)=>`<div class="set ${r.done?'logged':''}"><b>${j+1}</b><span>${prev[j]?prev[j].kg+' \u00d7 '+prev[j].reps:'\u2014'}</span>${['kg','reps'].map(k=>`<input aria-label="${k} set ${j+1}" type="number" min="0" step="any" inputmode="${k==='kg'?'decimal':'numeric'}" value="${esc(r[k])}" ${r.done?'disabled':''} oninput="s.active.ex[${i}].rows[${j}].${k}=this.value;save()">`).join('')}<button aria-label="Log set ${j+1}" aria-pressed="${!!r.done}" onclick="check(${i},${j})">${icon('check')}</button></div>`).join('')}
 ${btn('+ Add set',`s.active.ex[${i}].rows.push({kg:'',reps:''});save();render()`,'link')}</section>`
 }).join('')+'<div class="row end">'+btn('Discard','finish(true)','link')+btn('Finish workout','finish(false)','primary')+'</div>'
}
function importPlan(){
 let t=$('textarea').value
 try{
   const days=parse(t),nextName=parse(s.plan)[s.next]?.name
   selected=null
   s.next=Math.max(0,days.findIndex(d=>d.name===nextName))
   s.plan=t
   save()
   go('Train')
 }catch(e){$('#error').textContent=e.message}
}
function progress(){
 const names=[...new Set(s.history.flatMap(w=>w.ex.filter(e=>e.rows.length).map(e=>e.name)))].sort()
 if(!names.length)return '<h1>Progress</h1><p>Log your first workout to see weight, reps and volume by exercise.</p>'+btn('Go to training',"go('Train')",'primary')
 if(!names.includes(choice))choice=names[0]
 const points=s.history.slice().reverse().map(w=>[date(w.time),w.ex.filter(e=>e.name===choice).flatMap(e=>e.rows)]).filter(p=>p[1].length).slice(-20).map(([d,r])=>[d,metric==='Volume'?volume(r):metric==='Total reps'?r.reduce((n,x)=>n+ +x.reps,0):Math.max(...r.map(x=>+x.kg))])
 const max=Math.max(...points.map(p=>p[1])),unit=metric==='Total reps'?' reps':' kg',coords=points.map((p,i)=>[points.length===1?200:48+i*300/(points.length-1),150-134*p[1]/(max||1)])
 return `<h1>Progress</h1><div class="row wrap"><select aria-label="Exercise" onchange="choice=this.value;render()">${options(names,choice)}</select><select aria-label="Metric" onchange="metric=this.value;render()">${options(['Top weight','Volume','Total reps'],metric)}</select></div>
 <section class="chart"><small>Latest ${metric}</small><h2>${points.at(-1)[1]}${unit}</h2><span>Best in last ${points.length} &middot; ${max}${unit}</span>
 <svg width="100%" viewBox="0 0 360 164" role="img" aria-label="Last 20 sessions, oldest to newest">${[0,.5,1].map(f=>`<path stroke="#343039" stroke-dasharray="3 4" d="M48 ${150-f*134}h300"/><text fill="#aba4b8" font-size="11" y="${154-f*134}">${+(f*(max||1)).toFixed(2)}</text>`).join('')}<polyline points="${coords.join(' ')}" stroke="#b391ff" stroke-linejoin="round" fill="none" stroke-width="2.5"/>${coords.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===coords.length-1?5:3}" fill="#d7c4ff" stroke="#181320"><title>${points[i][0]} \u00b7 ${points[i][1]}${unit}</title></circle>`).join('')}</svg>
 <div class="row"><span>${points[0][0]}</span><span>${points.length>1?points.at(-1)[0]:'One session'}</span></div></section>`+points.reverse().map(([d,v])=>'<div class="row line">'+d+'<b>'+v+unit+'</b></div>').join('')
}
function historyPage(){
 return '<h1>History</h1><p>'+ (s.history.length?s.history.length+' sessions logged':'Your completed workouts will appear here.')+'</p>'+s.history.map(w=>`<details><summary><b>${esc(w.name)}</b> &nbsp; ${date(w.time)}<div class="row"><span>${sets(w).length} sets &middot; ${volume(sets(w)).toLocaleString()} kg lifted</span>${icon('down')}</div></summary>${w.ex.filter(e=>e.rows.length).map(e=>'<hr><b>'+esc(e.name)+'</b><p>'+e.rows.map(r=>r.kg+' kg \u00d7 '+r.reps).join(' &nbsp; / &nbsp; ')+'</p>').join('')}</details>`).join('')
}
function render(){
 $('nav').innerHTML=['Train','Plan','Progress','History'].map(p=>btn(icon(p)+p,"go('"+p+"')",page===p?'on':'')).join('')
 $('main').className=page==='Train'&&!s.active?'':'focus'
 $('main').innerHTML=page==='Train'?(s.active?session(s.active):home(parse(s.plan))):page==='Plan'?`<h1>Workout plan</h1><p>Paste your full split below. Use a heading for each day and one exercise per line, like Bench press 3x6-8.</p><textarea spellcheck="false" aria-label="Plan">${esc(s.plan)}</textarea><p id="error"></p>${s.active?'<p>Changes apply to future workouts. Your current sets stay as they are.</p>':''}${btn('Save plan','importPlan()','primary')}`:page==='Progress'?progress():historyPage()
}
render();tick();setInterval(tick,1000)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
