/* ================= v6: installable app (PWA) ================= */
const PWA={evt:null,reg:null,installed:false};
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true;
function pwaInit(){
  PWA.installed=isStandalone();
  if(PWA.installed){document.documentElement.classList.add('standalone');try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();PWA.evt=e;$('#bInstall').hidden=false;maybeInstallBar();});
  addEventListener('appinstalled',()=>{PWA.evt=null;PWA.installed=true;$('#bInstall').hidden=true;hideInstBar();toast('✓ Gen Z Studio ইনস্টল হয়েছে — হোম স্ক্রিন/ডেস্কটপ থেকে খোলো',4500);});
  if(!PWA.installed&&isIOS()&&location.protocol==='https:')$('#bInstall').hidden=false;
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    navigator.serviceWorker.register('sw.js').then(reg=>{PWA.reg=reg;
      const ask=()=>{if(reg.waiting&&navigator.serviceWorker.controller)updateBar(reg);};ask();
      reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed')ask();});});
      setInterval(()=>reg.update().catch(()=>{}),60*60*1000);}).catch(e=>console.warn('sw',e));
    let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!PWA.wantReload)return;reloaded=true;location.reload();});}
  // files opened with the app (desktop: double-click a .gzstudio file)
  if('launchQueue' in window)launchQueue.setConsumer(async lp=>{if(!lp.files||!lp.files.length)return;const fs=[];for(const h of lp.files){try{fs.push(await h.getFile());}catch(e){}}
    const pj=fs.find(f=>/\.(gzstudio|gztiming|json)$/i.test(f.name));if(pj)openProjectFile(pj);else if(fs.length){await addFiles(fs);setTab('media');}});
  handleUrlAction();}
async function handleUrlAction(){const q=new URLSearchParams(location.search);const a=q.get('do');if(!a)return;history.replaceState(null,'',location.pathname);
  if(a==='tpl')setTimeout(openGallery,300);if(a==='rec')setTimeout(()=>setTab('rec'),300);
  if(a==='share-recv'){try{const c=await caches.open('gzs-share');const keys=await c.keys();const fs=[];for(const k of keys){const r=await c.match(k);const b=await r.blob();const n=decodeURIComponent(r.headers.get('x-name')||'shared');fs.push(new File([b],n,{type:b.type}));await c.delete(k);}
    if(fs.length){const ids=await addFiles(fs);setTab('media');toast(`📥 ${bn(ids.length)}টি ফাইল এলো`);}}catch(e){console.warn(e);}}}
function updateBar(reg){let t=$('#updBar');if(!t){t=document.createElement('div');t.id='updBar';document.body.appendChild(t);}
  t.innerHTML='<span>🔄 নতুন সংস্করণ এসেছে</span><button class="btn xs pri" id="upNow">চালু করো</button><button class="btn xs" id="upLater">পরে</button>';t.classList.add('show');
  $('#upNow').onclick=async()=>{try{await autosave();}catch(e){}PWA.wantReload=true;if(reg.waiting)reg.waiting.postMessage('skip');else location.reload();};$('#upLater').onclick=()=>t.classList.remove('show');}
function maybeInstallBar(){if(PWA.installed)return;let seen=0;try{seen=+localStorage.getItem('gzs-instbar')||0;}catch(e){}if(Date.now()-seen<3*864e5)return;
  let b=$('#instBar');if(!b){b=document.createElement('div');b.id='instBar';b.innerHTML=`<img src="${LOGOS.gzt}" alt=""><div class="t"><b>Gen Z Studio ইনস্টল করো</b><small>হোম স্ক্রিন থেকে অ্যাপের মতো খুলবে, অফলাইনেও চলবে</small></div><button class="btn sm pri" id="ibGo">ইনস্টল</button><button class="btn ic sm" id="ibX">✕</button>`;document.body.appendChild(b);
    $('#ibGo').onclick=doInstall;$('#ibX').onclick=()=>{hideInstBar();try{localStorage.setItem('gzs-instbar',Date.now());}catch(e){}};}
  setTimeout(()=>b.classList.add('show'),1500);}
function hideInstBar(){const b=$('#instBar');if(b)b.classList.remove('show');}
async function doInstall(){if(PWA.installed||isStandalone())return toast('✓ অ্যাপ হিসেবেই চলছে');
  if(PWA.evt){PWA.evt.prompt();const r=await PWA.evt.userChoice.catch(()=>({}));if(r.outcome==='accepted'){PWA.evt=null;$('#bInstall').hidden=true;}hideInstBar();return;}
  const m=$('#mKeysB');let body='';
  if(location.protocol==='file:')body=`<p>এই ফাইলটা সরাসরি খোলা হয়েছে, তাই ইনস্টলের বোতাম আসছে না। ইনস্টল করতে Gen Z Studio-র <b>ওয়েব লিংকটা</b> Chrome-এ খোলো, তারপর ওপরের <b>📲 ইনস্টল</b> চাপো।</p><p class="hint">ফাইল হিসেবেও সব কাজ চলবে, অফলাইনেও — শুধু হোম স্ক্রিনে আইকন আসবে না।</p>`;
  else if(isIOS())body=`<ol style="line-height:2;padding-left:20px"><li>Safari-তে এই পেজটা খোলো</li><li>নিচের <b>শেয়ার</b> বোতাম (□↑) চাপো</li><li><b>"Add to Home Screen"</b> বেছে নাও</li><li>ডানে ওপরে <b>Add</b> চাপো</li></ol>`;
  else body=`<ol style="line-height:2;padding-left:20px"><li><b>মোবাইল (Chrome):</b> ওপরে ডানে <b>⋮</b> → <b>"Install app"</b> বা <b>"Add to Home screen"</b></li><li><b>কম্পিউটার (Chrome/Edge):</b> ঠিকানা-বারের ডান পাশের <b>⊕ ইনস্টল</b> আইকন, বা <b>⋮ → Cast, save and share → Install</b></li></ol><p class="hint">একবার ইনস্টল করলে হোম স্ক্রিন/ডেস্কটপ থেকে আলাদা অ্যাপের মতো খুলবে, ইন্টারনেট ছাড়াও চলবে। .gzstudio ফাইলে ডাবল-ক্লিক করলেও এটাই খুলবে।</p>`;
  m.innerHTML=`<h2>📲 অ্যাপ হিসেবে ইনস্টল <button class="btn ic sm mx" onclick="$('#mKeys').classList.remove('show')">✕</button></h2><div style="margin-top:10px;font-size:14px;line-height:1.7">${body}</div>`;$('#mKeys').classList.add('show');}
