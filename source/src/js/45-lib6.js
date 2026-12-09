/* ================= v6: my library — stickers, images, sounds, saved elements & backgrounds (all projects) ================= */
TABS.splice(TABS.findIndex(t=>t[0]==='brand'),0,['lib','লাইব্রেরি','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V5a2 2 0 0 1 2-2h3v18H6a2 2 0 0 1-2-1.5z"/><path d="M9 3h4v18H9z"/><path d="m14 4.5 3.5-1 4 15.5-3.5 1z"/></svg>']);
TAB_TIPS.lib='নিজের স্টিকার, ছবি, সাউন্ড, রাখা এলিমেন্ট — সব প্রজেক্টে';
function renderLeft(){const L=$('#lp');L.innerHTML='';({media:leftMedia,caption:leftCaption,text:leftText,rec:leftRec,el:leftEl,bg:leftBg,snd:leftSnd,tpl:leftTpl,brand:leftBrand,trash:leftTrash,lib:leftLib})[UI.tab](L);}
const LIBK={image:['🖼','ছবি/স্টিকার'],audio:['🔊','সাউন্ড'],combo:['⭐','এলিমেন্ট'],bg:['🎨','ব্যাকগ্রাউন্ড']};
function libIdx(){PREFS.lib=PREFS.lib||[];return PREFS.lib;}
function libInit(){$('#fLib').onchange=async e=>{const fs=[...e.target.files];e.target.value='';let n=0;for(const f of fs){const k=kindOf(f);if(k!=='image'&&k!=='audio'){toast('শুধু ছবি বা সাউন্ড: '+f.name);continue;}await libAddFile(f,k);n++;}if(n){toast(`📚 ${bn(n)}টি লাইব্রেরিতে রাখা হলো`);if(UI.tab==='lib')renderLeft();}};}
async function thumbOf(blob,kind){if(kind!=='image')return '';try{const url=URL.createObjectURL(blob);const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');const s=160/Math.max(im.width,im.height);c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/png');}catch(e){return '';}}
async function libAddFile(f,k,name){const id=uid();await idbPut('kv','lib:'+id,{meta:{name:name||f.name,mime:f.type,kind:k},blob:f});libIdx().unshift({id,name:name||f.name,kind:k,t:Date.now(),thumb:await thumbOf(f,k)});savePrefs();}
async function libSaveAsset(assetId){const a=A[assetId];if(!a)return;await libAddFile(a.blob,a.kind==='video'?'image':a.kind,a.name);toast('📚 লাইব্রেরিতে রাখা হলো — অন্য প্রজেক্টেও পাবে');}
function previewThumb(clips,t){try{const tmp=newProject();tmp.W=P.W;tmp.H=P.H;tmp.ratio=P.ratio;tmp.brand=P.brand;tmp.fonts=P.fonts;const vt=tmp.tracks.filter(x=>x.kind==='visual');const pvt=P.tracks.filter(x=>x.kind==='visual');
  tmp.clips=clips.map(c=>{const d=deep(c);const i=Math.max(0,pvt.findIndex(x=>x.id===c.track));d.track=vt[Math.min(i,vt.length-1)].id;return d;});
  const cv2=document.createElement('canvas');const q=180/Math.max(P.W,P.H);cv2.width=Math.round(P.W*q);cv2.height=Math.round(P.H*q);const g=cv2.getContext('2d');withP(tmp,()=>{tmp.bg='#0B1020';renderFrame(g,t,q);});return cv2.toDataURL('image/jpeg',.75);}catch(e){console.warn(e);return '';}}
async function libSaveSelection(kind){const sel=[...UI.sel].map(clipById).filter(c=>c&&c.type!=='audio'&&!(c.type==='caption'&&c.link));
  if(kind==='bg'){const bg=sel.find(c=>c.type==='color')||P.clips.find(c=>c.type==='color'&&c.start<=UI.t&&c.start+c.dur>UI.t);if(!bg)return toast('আগে একটা ব্যাকগ্রাউন্ড বেছে নাও');
    const name=prompt('ব্যাকগ্রাউন্ডের নাম:','আমার ব্যাকগ্রাউন্ড');if(!name)return;const id=uid();await idbPut('kv','lib:'+id,{clip:deep(bg)});libIdx().unshift({id,name,kind:'bg',t:Date.now(),css:bgCss(bg)});savePrefs();toast('⭐ ব্যাকগ্রাউন্ড রাখা হলো');if(UI.tab==='lib')renderLeft();return;}
  if(!sel.length)return toast('আগে প্রিভিউ বা টাইমলাইনে এক বা একাধিক জিনিস বেছে নাও (Ctrl/Shift চেপে একাধিক)');
  const name=prompt('এলিমেন্টের নাম (যেমন: লোয়ার থার্ড, সাবস্ক্রাইব কার্ড):',clipName(sel[0]));if(!name)return;
  const ids=[...new Set(sel.map(c=>c.asset).filter(Boolean))];const assets=ids.filter(i=>A[i]).map(i=>({meta:{id:i,kind:A[i].kind,name:A[i].name,mime:A[i].mime},blob:A[i].blob}));
  const pvt=P.tracks.filter(x=>x.kind==='visual');const t0=Math.min(...sel.map(c=>c.start));const clips=sel.map(c=>Object.assign(deep(c),{_ti:Math.max(0,pvt.findIndex(x=>x.id===c.track))}));
  const id=uid();await idbPut('kv','lib:'+id,{clips,assets,t0});libIdx().unshift({id,name,kind:'combo',t:Date.now(),thumb:previewThumb(sel,Math.max(...sel.map(c=>Math.min(c.start+c.dur-0.05,c.start+Math.min(c.dur*0.6,2.5)))))});savePrefs();
  toast(`⭐ "${name}" লাইব্রেরিতে রাখা হলো — যেকোনো প্রজেক্টে এক চাপে বসবে`);if(UI.tab==='lib')renderLeft();}
async function libInsert(it){const rec=await idbGet('kv','lib:'+it.id);if(!rec)return toast('ফাইলটা পাওয়া যায়নি');
  if(it.kind==='image'||it.kind==='audio'){const f=new File([rec.blob],rec.meta.name||it.name,{type:rec.meta.mime||rec.blob.type});const [id]=await addFiles([f]);if(!id)return;
    if(it.kind==='audio'){addAssetToTL(id,UI.t,null,'sfx');toast('🔊 SFX ট্র্যাকে বসল');}
    else{const a=A[id];const w=a&&a.w&&a.h?Math.min(.6,.45*(a.w/a.h<1?a.w/a.h*1.6:1)):.4;addClip({type:'overlay',sub:'image',asset:id,track:pickTrack('visual'),start:UI.t,dur:4,w,x:.5,y:.5,scale:1,opacity:1,tin:'pop',tout:'fade',tdur:.4});toast('🖼 প্লেহেডে বসল — টেনে জায়গামতো নাও');}return;}
  if(it.kind==='bg'){const vt=P.tracks.filter(t=>t.kind==='visual');const tk=vt[vt.length-1].id;const full=!P.clips.some(c=>c.track===tk);addClip(Object.assign(deep(rec.clip),{id:uid(),track:tk,start:full?0:UI.t,dur:full?Math.max(5,projDur()):5}),{free:!full});toast('🎨 ব্যাকগ্রাউন্ড বসল');return;}
  if(it.kind==='combo'){const map={};for(const x of rec.assets||[]){const nid=uid();const meta=Object.assign({},x.meta,{id:nid,added:Date.now()});try{await loadAsset(meta,x.blob);await idbPut('assets',nid,{meta,blob:x.blob});map[x.meta.id]=nid;P.assetOrder=(P.assetOrder||[]).concat(nid);}catch(e){console.warn(e);}}
    const vt=P.tracks.filter(t=>t.kind==='visual');const ns=new Set();for(const c of rec.clips){const d=deep(c);d.id=uid();if(d.asset)d.asset=map[d.asset]||d.asset;d.track=vt[Math.min(d._ti||0,vt.length-1)].id;delete d._ti;d.start=UI.t+(c.start-rec.t0);P.clips.push(d);ns.add(d.id);}
    UI.sel=ns;commit();renderAll();draw();toast(`⭐ "${it.name}" বসল`);}}
function leftLib(L){head(L,'আমার লাইব্রেরি','নিজের স্টিকার, ছবি, সাউন্ড আর বানানো এলিমেন্ট এখানে রাখো — সব প্রজেক্টে পাবে। ক্লিক করলে প্লেহেডে বসে।');
  const top=document.createElement('div');top.className='grid2';top.style.marginBottom='10px';
  const b1=document.createElement('button');b1.className='btn sm';b1.textContent='＋ ছবি / সাউন্ড রাখো';b1.onclick=()=>$('#fLib').click();
  const b2=document.createElement('button');b2.className='btn sm';b2.textContent='⭐ বাছাই করা এলিমেন্ট রাখো';b2.onclick=()=>libSaveSelection('combo');
  const b3=document.createElement('button');b3.className='btn sm';b3.textContent='⭐ ব্যাকগ্রাউন্ড রাখো';b3.onclick=()=>libSaveSelection('bg');
  const b4=document.createElement('button');b4.className='btn sm';b4.textContent='⭐ এই ডিজাইন টেমপ্লেট করো';b4.onclick=saveAsTemplate;top.append(b1,b2,b3,b4);L.appendChild(top);
  UI.lf=UI.lf||'all';const ch=document.createElement('div');ch.className='chips';ch.style.margin='4px 0 12px';ch.innerHTML=[['all','সব'],['image','🖼 ছবি/স্টিকার'],['audio','🔊 সাউন্ড'],['combo','⭐ এলিমেন্ট'],['bg','🎨 ব্যাকগ্রাউন্ড']].map(([k,l])=>`<button class="chip ${UI.lf===k?'on':''}" data-k="${k}">${l}</button>`).join('');ch.onclick=e=>{const k=e.target.dataset.k;if(k){UI.lf=k;renderLeft();}};L.appendChild(ch);
  const items=libIdx().filter(x=>UI.lf==='all'||x.kind===UI.lf);
  if(!items.length){L.insertAdjacentHTML('beforeend',`<div class="empty">এখনো কিছু নেই।<br>লোগো, স্টিকার, নিজের সাউন্ড ইফেক্ট রাখো — অথবা কোনো লেখা/কার্ড বেছে <b>⭐ বাছাই করা এলিমেন্ট রাখো</b> চাপো।</div>`);return;}
  const g=document.createElement('div');g.className='lib';
  for(const it of items){const t=document.createElement('div');t.className='tile';const th=it.thumb?`<img src="${it.thumb}" style="object-fit:contain">`:it.css?`<div style="width:100%;height:100%;background:${it.css}"></div>`:`<span style="font-size:30px">${LIBK[it.kind][0]}</span>`;
    t.innerHTML=`<div class="th">${th}<span class="bd">${LIBK[it.kind][0]}</span></div><div class="nm" title="${esc(it.name)}">${esc(it.name)}</div>`;
    const x=document.createElement('button');x.className='hidex';x.textContent='✕';x.title='মুছো (ট্র্যাশ থেকে ফেরানো যাবে)';x.onclick=e=>{e.stopPropagation();binPrefItem('lib',it,it.name);renderLeft();};t.appendChild(x);
    t.onclick=()=>{if(it.kind==='audio'){showMenu([['＋ SFX ট্র্যাকে বসাও',()=>libInsert(it)],['▶ শুনে দেখো',async()=>{const r=await idbGet('kv','lib:'+it.id);if(r){const au=new Audio(URL.createObjectURL(r.blob));au.play();}}]],{clientX:t.getBoundingClientRect().left+20,clientY:t.getBoundingClientRect().bottom});return;}libInsert(it);};g.appendChild(t);}
  L.appendChild(g);}
function inspLib6(R,c){if(c.type==='caption'&&c.link)return;const row=document.createElement('div');row.className='chips';row.style.margin='-4px 0 12px';
  const b=document.createElement('button');b.className='btn xs';b.textContent='📚 লাইব্রেরিতে রাখো';b.title='এটা (একই চেহারায়) পরে যেকোনো প্রজেক্টে এক চাপে বসাতে';
  b.onclick=()=>{if((c.type==='image'||c.type==='audio')&&A[c.asset])libSaveAsset(c.asset);else if(c.type==='color')libSaveSelection('bg');else libSaveSelection('combo');};row.appendChild(b);
  const ref=R.querySelector('details.grp');R.insertBefore(row,ref||null);}
