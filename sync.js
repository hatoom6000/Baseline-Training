(() => {
 const sessionKey='baseline.auth', baseKey='baseline.synced'
 let auth, busy=false, timer, conflict
 try { auth=JSON.parse(localStorage.getItem(sessionKey)) } catch {}
 const button=document.createElement('button'), panel=document.createElement('dialog')
 button.className='link'
 $('header').append(button)
 document.body.append(panel)
 panel.style.cssText='width:min(390px,94vw);border:1px solid #483768;border-radius:16px;background:#15131c;color:white;padding:22px'
 panel.innerHTML=`<div class="row"><h3>Device sync</h3><button id="closeSync">Close</button></div>
 <p id="status" role="status"></p>
 <form id="login">
 <p>Use the same training account on both devices.</p>
 <fieldset id="config"><legend>Supabase project</legend>
 <input required type="url" placeholder="Project URL" aria-label="Project URL" id="host">
 <input required placeholder="Publishable key" aria-label="Publishable key" id="pub"></fieldset>
 <input required type="email" placeholder="Email" autocomplete="username" id="email">
 <input required type="password" placeholder="Password" autocomplete="current-password" id="pass">
 <button class="primary">Sign in</button><button value="signup">Create account</button></form>
 <div id="connected"><p id="account"></p><button id="retry">Sync now</button>
 <div id="resolve"><p>Both copies changed. Choosing one replaces the other, including its history and active session. Download each copy first if you need both.</p>
 <button id="local">Keep this device</button><button id="remote">Use cloud copy</button></div>
 <button id="logout">Disconnect and keep local data</button></div>
 <button id="exportLog">Download device backup</button>
 <button id="importLog">Restore backup</button><input hidden type="file" accept=".json" id="backup">`
 panel.querySelectorAll('input,button').forEach(el=>el.style.margin='5px 0')
 const defaults={host:'https://weetsprcyskvhtctrcts.supabase.co',pub:'sb_publishable_7jyHEelGGJjkZza4Y6bbIQ_nxftbVrz'}
 for(const id of ['host','pub']) $('#'+id).value=defaults[id]||localStorage.getItem('baseline.'+id)||''
 $('#config').hidden=!!defaults.pub
 function status(label,message){
   button.textContent=label
   $('#status').textContent=message
   $('#login').hidden=!!auth
   $('#connected').hidden=!auth
   $('#resolve').hidden=!conflict
   $('#account').textContent=auth?.email||''
 }
 button.onclick=()=>panel.showModal()
 $('#closeSync').onclick=()=>panel.close()
 function download(data,name){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
   a.download='baseline-'+name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('#exportLog').onclick=()=>download(JSON.stringify(s),'device')
 $('#importLog').onclick=()=>$('#backup').click()
 function apply(data){
   const next=JSON.parse(data)
   parse(next.plan)
   if(!Array.isArray(next.history))throw Error()
   localStorage.setItem(key,data)
   s=next;selected=null;choice='';render();tick()
 }
 $('#backup').onchange=async e=>{
   try{
     const file=e.target.files[0]
     if(file&&confirm('Replace this device’s log with the backup?')){apply(await file.text());save()}
   }catch{alert('Could not restore this backup.')}
   e.target.value=''
 }
 async function request(config,path,method='GET',data){
   const headers={apikey:config.pub,'Content-Type':'application/json'}
   if(path.startsWith('/rest'))Object.assign(headers,{Authorization:'Bearer '+config.token,Prefer:'return=representation'})
   const response=await fetch(config.host+path,{method,headers,body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(15000)})
   if(!response.ok) throw Error(String(response.status))
   return response.json()
 }
 async function login(config,grant,data){
   const r=await request(config,'/auth/v1/token?grant_type='+grant,'POST',data)
   const next={host:config.host,pub:config.pub,uid:r.user.id,email:r.user.email,token:r.access_token,refresh:r.refresh_token,expires:r.expires_at}
   localStorage.setItem(sessionKey,JSON.stringify(next));auth=next
 }
 $('#login').onsubmit=async e=>{
   e.preventDefault()
   if(busy)return
   const host=$('#host').value.trim().replace(/\/$/,''),pub=$('#pub').value.trim()
   if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(host)||!pub.startsWith('sb_publishable_'))return status('Sync','Check your project URL and publishable key.')
   busy=true
   try{
     const credentials={email:$('#email').value.trim(),password:$('#pass').value}
     if(e.submitter?.value==='signup'){
       const result=await request({host,pub},'/auth/v1/signup','POST',credentials)
       if(!result.access_token){
         $('#pass').value=''
         return status('Sign in','Check your email for a confirmation link, then return here and sign in. If you already have an account, sign in directly.')
       }
     }
     await login({host,pub},'password',credentials)
     $('#pass').value=''
     localStorage.setItem('baseline.host',host);localStorage.setItem('baseline.pub',pub)
     status('Syncing','Checking for changes…')
   }catch{status('Sign in','Check your connection and training account details.')}
   finally{busy=false}
   sync()
 }
 $('#logout').onclick=()=>{
   if(busy)return
   auth=null;conflict=null;localStorage.removeItem(sessionKey)
   status('Sync','Disconnected. The local copy stays on this device.')
 }
 const snapshot=()=>JSON.stringify(s)
 const empty=JSON.stringify({plan:starter,next:0,history:[],rest:90})
 function remember(row){
   localStorage.setItem(baseKey,JSON.stringify({uid:auth.uid,revision:row.revision,payload:row.payload}))
 }
 async function sync(decision){
   if(!auth||busy||document.hidden)return
   busy=true
   try{
     if(auth.expires<Date.now()/1000+90)await login(auth,'refresh_token',{refresh_token:auth.refresh})
     const path='/rest/v1/training_logs',filter='?owner=eq.'+auth.uid
     const [row]=await request(auth,path+filter)
     const base=JSON.parse(localStorage.getItem(baseKey)||'null')
     const known=base?.uid===auth.uid?base:null
     const data=snapshot()
     if(decision&&conflict?.revision!==row?.revision)decision=null
     if(row&&row.payload!==data&&row.revision!==known?.revision){
       if(!decision&&data!==(known?.payload??empty)){
         conflict=row
         return status('Review','Choose a copy to continue. Cloud history contains '+JSON.parse(row.payload).history.length+' workouts.')
       }
       if(decision!=='local'){
         if(!decision&&(document.activeElement.matches('main input,main textarea')||($('main textarea')&&$('main textarea').value!==s.plan)))return status('Pending','Finish editing to receive changes.')
         apply(row.payload);remember(row)
       }
     }
     if(!row || (row.payload!==data&&(decision==='local'||row.revision===known?.revision))){
       const [saved]=row?await request(auth,path+filter+'&revision=eq.'+row.revision,'PATCH',{payload:data,revision:row.revision+1}):await request(auth,path,'POST',{owner:auth.uid,payload:data})
       if(!saved)throw Error('409')
       remember(saved)
     }else if(row.payload===data)remember(row)
     conflict=null
     status(snapshot()===JSON.parse(localStorage.getItem(baseKey)).payload?'Synced':'Pending','Last checked '+new Date().toLocaleTimeString())
   }catch(e){
     status('Pending',e.message==='404'?'Run setup.sql in Supabase SQL Editor to enable sync.':navigator.onLine?'Sync paused. Check the database setup or disconnect and sign in again.':'Offline. Changes stay here until reconnecting.')
   }finally{busy=false}
 }
 $('#local').onclick=()=>{if(conflict){download(conflict.payload,'cloud');sync('local')}}
 $('#remote').onclick=()=>{if(conflict){download(snapshot(),'device');sync('remote')}}
 $('#retry').onclick=()=>sync()
 window.queueSync=()=>{if(auth){clearTimeout(timer);button.textContent='Pending';timer=setTimeout(()=>sync(),750)}}
 status(auth?'Syncing':'Sync',auth?'Checking for changes…':'Saved on this device only.')
 addEventListener('online',()=>sync())
 document.addEventListener('visibilitychange',()=>sync())
 setInterval(()=>sync(),12000);sync()
})()
