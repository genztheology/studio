'use strict';
/* ================= Gen Z Studio — core ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>Math.random().toString(36).slice(2,9);
const deep=o=>JSON.parse(JSON.stringify(o));
const BN='০১২৩৪৫৬৭৮৯';
const bn=n=>String(n).replace(/\d/g,d=>BN[d]);
function fmtT(t,dec=1){t=Math.max(0,t||0);const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(dec);}
function fmtSrt(t){t=Math.max(0,t);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60),ms=Math.round((t%1)*1000);const p=(n,l=2)=>String(n).padStart(l,'0');return `${p(h)}:${p(m)}:${p(s)},${p(Math.min(999,ms),3)}`;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT;function toast(m,ms=2200){const t=$('#toast');t.textContent=m;t.style.pointerEvents='';t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms);}
function busy(on,msg){$('#busy').style.display=on?'flex':'none';if(msg)$('#busyT').textContent=msg;}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);}
const safeName=s=>(s||'gen-z-studio').replace(/[\\/:*?"<>|]+/g,'-').trim()||'gen-z-studio';
const graphemes=s=>{try{return [...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(s)].map(x=>x.segment);}catch(e){return [...s];}};

/* ---------- fonts available in canvas ---------- */
const FONTS=[
 {n:'Anek Bangla',l:'Anek Bangla — বোল্ড ডিসপ্লে',g:'bn'},
 {n:'Noto Sans Bengali',l:'Noto Sans Bengali — পরিষ্কার',g:'bn'},
 {n:'Hind Siliguri',l:'Hind Siliguri — মসৃণ',g:'bn',web:1},
 {n:'Baloo Da 2',l:'Baloo Da 2 — গোলগাল, মজার',g:'bn',web:1},
 {n:'Tiro Bangla',l:'Tiro Bangla — ক্লাসিক সেরিফ',g:'bn',web:1},
 {n:'Noto Serif Bengali',l:'Noto Serif Bengali — বইয়ের মতো',g:'bn',web:1},
 {n:'Galada',l:'Galada — হাতের লেখা',g:'bn',web:1},
 {n:'Atma',l:'Atma — ক্যালিগ্রাফিক',g:'bn',web:1},
 {n:'Mina',l:'Mina — জ্যামিতিক',g:'bn',web:1},
 {n:'Amiri',l:'Amiri — আরবি নাসখ (কুরআন)',g:'ar',web:1},
 {n:'Noto Naskh Arabic',l:'Noto Naskh Arabic — আরবি পরিষ্কার',g:'ar',web:1},
 {n:'Reem Kufi',l:'Reem Kufi — আরবি কুফি',g:'ar',web:1},
 {n:'Aref Ruqaa',l:'Aref Ruqaa — আরবি রুকআ',g:'ar',web:1},
 {n:'Outfit',l:'Outfit — ইংরেজি মডার্ন',g:'en'},
 {n:'Plus Jakarta Sans',l:'Plus Jakarta Sans — ইংরেজি',g:'en'},
 {n:'Inter',l:'Inter — ইংরেজি পরিষ্কার',g:'en'},
 {n:'Poppins',l:'Poppins — ইংরেজি জনপ্রিয়',g:'en',web:1},
 {n:'Bebas Neue',l:'Bebas Neue — ইংরেজি পোস্টার',g:'en',web:1},
 {n:'Playfair Display',l:'Playfair Display — ইংরেজি এলিগ্যান্ট',g:'en',web:1},
];
const LOCAL_FONTS=[['Nirmala UI','bn'],['Shonar Bangla','bn'],['Vrinda','bn'],['SolaimanLipi','bn'],['Kalpurush','bn'],['Siyam Rupali','bn'],['Li Ador Noir','bn'],['AdorshoLipi','bn'],['Traditional Arabic','ar'],['Arabic Typesetting','ar'],['Sakkal Majalla','ar'],['Segoe UI','en']];
function fontInstalled(name,sample){const c=document.createElement('canvas').getContext('2d');const t=sample||'আমার সোনার বাংলা ابجد Abc';c.font='40px monospace';const a=c.measureText(t).width;c.font=`40px "${name}", monospace`;const b=c.measureText(t).width;c.font='40px serif';const a2=c.measureText(t).width;c.font=`40px "${name}", serif`;const b2=c.measureText(t).width;return a!==b||a2!==b2;}
async function detectFonts(){for(const [n,g] of LOCAL_FONTS){if(FONTS.find(f=>f.n===n))continue;if(fontInstalled(n))FONTS.push({n,l:n+' — তোমার কম্পিউটারের',g,local:1});}
  // try online fonts (silently): mark the ones that load
  await Promise.all(FONTS.filter(f=>f.web).map(f=>Promise.race([document.fonts.load(`700 30px "${f.n}"`,f.g==='ar'?'ابج':f.g==='bn'?'অআক':'Abc').then(r=>{f.ok=r.length>0;}).catch(()=>{}),sleep(6000)])));
  UI.fontsOnline=FONTS.some(f=>f.web&&f.ok);}
function fontOk(f){return !f.web||f.ok;}
const fontStack=(f,w)=>`${w||700} SZ "${resolveFont(f)}", "Anek Bangla", "Noto Sans Bengali", "Amiri", "Traditional Arabic", "Segoe UI", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
function cssFont(f,w,size){return fontStack(f,w).replace('SZ',Math.max(1,size).toFixed(1)+'px');}

/* ---------- state ---------- */
const RATIOS={'9:16':[1080,1920],'1:1':[1080,1080],'4:5':[1080,1350],'16:9':[1920,1080]};
let P=null;            // project
const A={};            // assets id -> {id,kind,name,mime,blob,url,dur,w,h,buf,peaks,el}
const UI={t:0,playing:false,sel:new Set(),zoom:60,snap:true,ripple:false,tab:'media',track:null,tap:null,capAsset:null,preview:'auto',dirty:false};

function newProject(){
  const tr=(kind,name,extra)=>Object.assign({id:uid(),kind,name,mute:false,hide:false,lock:false},extra||{});
  return {v:1,name:'নতুন প্রজেক্ট',ratio:'9:16',W:1080,H:1920,fps:30,bg:'#0B1020',
    duck:{on:true,level:0.25},markers:[],
    brand:{name:'Gen Z Theology',line:'সব আপডেট পাবেন Gen Z Theology অ্যাপে',sub:'চবি B2 · ইবি D ভর্তি প্রস্তুতি',price:'৳১৯৯ থেকে',badge:'ভর্তি চলছে',fb:'Gen Z Madrasah',tg:'@ToGenZMadrasah',phone:'01886262313',wa:'01410800313',disc:'ছবি প্রতীকী · প্রাতিষ্ঠানিক সম্পর্ক নেই · ভর্তির নিশ্চয়তা নয়',c1:'#A3E635',c2:'#53BDEB',dark:'#0D1326'},
    tracks:[tr('visual','লেখা ও ক্যাপশন'),tr('visual','এলিমেন্ট'),tr('visual','দৃশ্য / ভিডিও'),tr('audio','ভয়েস',{role:'voice'}),tr('audio','মিউজিক',{role:'music'}),tr('audio','SFX',{role:'sfx'})],
    clips:[]};
}
const trackById=id=>P.tracks.find(t=>t.id===id);
const clipById=id=>P.clips.find(c=>c.id===id);
const isAudioClip=c=>c.type==='audio';
function projDur(){let d=0;for(const c of P.clips){const s=clipSpan(c);d=Math.max(d,s[1]);}return Math.max(d,1);}
function clipSpan(c){if(c.type==='caption'&&c.link){const m=capMapped(c);if(m.length){const a=m[0].T,b=capEnd(c,m);return [a,b];}return [c.start,c.start+0.01];}return [c.start,c.start+c.dur];}

/* ---------- undo ---------- */
const HIST={u:[],r:[],last:null};
function snapshot(){return JSON.stringify(P);}
function commit(label){const s=snapshot();if(s===HIST.last)return;if(HIST.last)HIST.u.push(HIST.last);if(HIST.u.length>150)HIST.u.shift();HIST.r=[];HIST.last=s;markDirty();}
function undo(){if(!HIST.u.length)return toast('আর পেছনে যাওয়ার নেই');HIST.r.push(HIST.last);HIST.last=HIST.u.pop();P=JSON.parse(HIST.last);afterLoad();toast('↶ আগের অবস্থা');}
function redo(){if(!HIST.r.length)return;HIST.u.push(HIST.last);HIST.last=HIST.r.pop();P=JSON.parse(HIST.last);afterLoad();toast('↷ পরের অবস্থা');}
function afterLoad(){UI.sel=new Set([...UI.sel].filter(id=>clipById(id)));if(typeof markTrashedAssets==='function')markTrashedAssets();if(typeof renderRail==='function')renderRail();syncProjUI();renderTL();renderInspector();renderLeft();draw();markDirty();}

/* ---------- IndexedDB autosave ---------- */
const DB={db:null};
function idb(){return new Promise((res,rej)=>{if(DB.db)return res(DB.db);const r=indexedDB.open('genz-studio',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('assets');d.createObjectStore('kv');};r.onsuccess=()=>{DB.db=r.result;res(DB.db);};r.onerror=()=>rej(r.error);});}
async function idbPut(store,key,val){try{const d=await idb();await new Promise((res,rej)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put(val,key);tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});}catch(e){console.warn(e);}}
async function idbGet(store,key){try{const d=await idb();return await new Promise((res,rej)=>{const tx=d.transaction(store,'readonly');const r=tx.objectStore(store).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}catch(e){return null;}}
async function idbClear(store){try{const d=await idb();await new Promise(res=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).clear();tx.oncomplete=res;});}catch(e){}}
let saveTimer;
function markDirty(){UI.dirty=true;$('#saveSt').textContent='● সেভ হচ্ছে…';clearTimeout(saveTimer);saveTimer=setTimeout(autosave,250);}
addEventListener('pagehide',()=>{if(UI.dirty)autosave();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&UI.dirty)autosave();});
async function autosave(){try{await idbPut('kv','project',snapshot());$('#saveSt').textContent='✓ অটো-সেভ হয়েছে';UI.dirty=false;UI.saveErr=0;}catch(e){console.warn('autosave',e);$('#saveSt').textContent='⚠ সেভ হয়নি';if(!UI.saveErr||Date.now()-UI.saveErr>60000){UI.saveErr=Date.now();toast('⚠ অটো-সেভ হয়নি — ফোনের জায়গা কম হতে পারে। ফাইল → প্রজেক্ট ফাইল সেভ করে রাখো',5000);}}}

/* ================= assets & audio engine ================= */
let AC=null;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});AC.master=AC.createGain();AC.master.connect(AC.destination);AC.recDest=AC.createMediaStreamDestination();AC.master.connect(AC.recDest);}return AC;}

function kindOf(file){const t=(file.type||'').toLowerCase(),n=(file.name||'').toLowerCase();
  if(t.startsWith('image/')||/\.(png|jpe?g|webp|gif|svg|avif|bmp)$/.test(n))return 'image';
  if(t.startsWith('video/')||/\.(mp4|webm|mov|mkv|m4v)$/.test(n))return 'video';
  if(t.startsWith('audio/')||/\.(mp3|wav|ogg|opus|m4a|aac|flac|weba)$/.test(n))return 'audio';
  if(/\.(ttf|otf|woff2?)$/.test(n))return 'font';return null;}

async function addFiles(files){
  const ids=[];busy(true,'ফাইল যোগ হচ্ছে…');
  for(const f of files){const k=kindOf(f);if(!k){toast('এই ফাইল চেনা যায়নি: '+f.name);continue;}
    if(k==='font'){await addFont(f);continue;}
    const id=uid();const meta={id,kind:k,name:f.name,mime:f.type,added:Date.now()};
    try{await loadAsset(meta,f);await idbPut('assets',id,{meta,blob:f});ids.push(id);}catch(e){console.error(e);toast('খোলা যায়নি: '+f.name);}
  }
  busy(false);P.assetOrder=(P.assetOrder||[]).concat(ids);commit();renderLeft();return ids;}

async function loadAsset(meta,blob){
  const a=Object.assign({},meta,{blob,url:URL.createObjectURL(blob)});
  if(a.kind==='image'){const im=new Image();im.src=a.url;await im.decode();a.el=im;a.w=im.naturalWidth;a.h=im.naturalHeight;}
  else if(a.kind==='video'){const v=document.createElement('video');v.src=a.url;v.muted=true;v.playsInline=true;v.preload='auto';v.crossOrigin='anonymous';
    await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error('video'));});a.dur=v.duration;a.w=v.videoWidth;a.h=v.videoHeight;a.el=v;
    try{a.buf=await ac().decodeAudioData(await blob.arrayBuffer());a.peaks=peaksOf(a.buf);}catch(e){a.buf=null;}
    try{v.currentTime=Math.min(1,a.dur/3);await new Promise(r=>{v.onseeked=r;setTimeout(r,1500);});const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*a.h/a.w)||180;c.getContext('2d').drawImage(v,0,0,c.width,c.height);a.thumb=c.toDataURL('image/jpeg',.7);}catch(e){}}
  else if(a.kind==='audio'){a.buf=await ac().decodeAudioData(await blob.arrayBuffer());a.dur=a.buf.duration;a.peaks=peaksOf(a.buf);}
  A[a.id]=a;return a;}

async function restoreAssets(){
  try{const d=await idb();const all=await new Promise(res=>{const out=[];const tx=d.transaction('assets','readonly');const cur=tx.objectStore('assets').openCursor();cur.onsuccess=()=>{const c=cur.result;if(c){out.push(c.value);c.continue();}else res(out);};});
    for(const r of all){try{await loadAsset(r.meta,r.blob);}catch(e){console.warn('asset',e);}}}catch(e){console.warn(e);}
}
async function removeAsset(id){const used=P.clips.filter(c=>c.asset===id);toTrash({kind:'asset',label:'ফাইল: '+A[id].name,asset:id,clips:deep(used)});P.clips=P.clips.filter(c=>c.asset!==id);A[id].trashed=true;commit();renderAll();toast('ফাইল ট্র্যাশে গেল · ফেরানো যাবে');}

/* builtin logos */
const LOGO_IMG={};
function logoImg(k){if(!LOGO_IMG[k]){const im=new Image();im.src=LOGOS[k];im.onload=()=>draw();LOGO_IMG[k]=im;}return LOGO_IMG[k];}

/* custom fonts */
async function addFont(f){try{const name=f.name.replace(/\.(ttf|otf|woff2?)$/i,'');const ff=new FontFace(name,await f.arrayBuffer());await ff.load();document.fonts.add(ff);
  if(!FONTS.find(x=>x.n===name))FONTS.push({n:name,l:name+' (তোমার ফন্ট)'});await idbPut('kv','font:'+name,f);toast('ফন্ট যোগ হলো: '+name);renderInspector();}catch(e){toast('ফন্ট খোলা যায়নি');}}
async function restoreFonts(){try{const d=await idb();const keys=await new Promise(res=>{const tx=d.transaction('kv','readonly');const r=tx.objectStore('kv').getAllKeys();r.onsuccess=()=>res(r.result);});
  for(const k of keys)if(String(k).startsWith('font:')){const f=await idbGet('kv',k);const name=k.slice(5);try{const ff=new FontFace(name,await f.arrayBuffer());await ff.load();document.fonts.add(ff);FONTS.push({n:name,l:name+' (তোমার ফন্ট)'});}catch(e){}}}catch(e){}}

/* ---------- peaks ---------- */
const PK=200; // peaks per second
function peaksOf(buf){const sr=buf.sampleRate,n=Math.ceil(buf.duration*PK),step=sr/PK,out=new Float32Array(n);
  const chs=[];for(let c=0;c<buf.numberOfChannels;c++)chs.push(buf.getChannelData(c));
  for(let i=0;i<n;i++){let m=0;const a=Math.floor(i*step),b=Math.min(buf.length,Math.floor((i+1)*step));for(const d of chs)for(let j=a;j<b;j+=2){const v=Math.abs(d[j]);if(v>m)m=v;}out[i]=m;}return out;}

/* ---------- WSOLA time-stretch (pitch preserved) ---------- */
const STRETCH={};
function stretched(asset,speed){const key=asset.id+'@'+speed.toFixed(3);if(STRETCH[key])return STRETCH[key];
  const src=asset.buf,sr=src.sampleRate,N=Math.round(sr*0.04)&~1,Hs=N>>1,Ha=Hs*speed,tol=Math.round(sr*0.012);
  const len=src.length,outLen=Math.ceil(len/speed)+N,nch=src.numberOfChannels;
  const ins=[];for(let c=0;c<nch;c++)ins.push(src.getChannelData(c));
  const mono=new Float32Array(len);for(const d of ins)for(let i=0;i<len;i++)mono[i]+=d[i]/nch;
  const outs=[];for(let c=0;c<nch;c++)outs.push(new Float32Array(outLen));const norm=new Float32Array(outLen);
  const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=0.5-0.5*Math.cos(2*Math.PI*i/(N-1));
  let prevPos=0,k=0;
  for(let outPos=0;;outPos+=Hs,k++){
    const nominal=Math.round(k*Ha);if(nominal+N>=len)break;
    let best=nominal;
    if(k>0){const natural=prevPos+Hs;let bestC=-Infinity;const lo=Math.max(0,nominal-tol),hi=Math.min(len-N-1,nominal+tol);
      for(let p=lo;p<=hi;p+=2){let s=0;for(let i=0;i<N;i+=8)s+=mono[natural+i]*mono[p+i];if(s>bestC){bestC=s;best=p;}}}
    for(let c=0;c<nch;c++){const o=outs[c],d=ins[c];for(let i=0;i<N;i++)o[outPos+i]+=d[best+i]*win[i];}
    for(let i=0;i<N;i++)norm[outPos+i]+=win[i];
    prevPos=best;}
  const realLen=Math.max(1,Math.ceil(len/speed));const b=new AudioBuffer({length:realLen,numberOfChannels:nch,sampleRate:sr});
  for(let c=0;c<nch;c++){const o=outs[c],r=new Float32Array(realLen);for(let i=0;i<realLen;i++){const n=norm[i];r[i]=n>1e-3?o[i]/n:o[i];}b.copyToChannel(r,c);}
  STRETCH[key]=b;return b;}

/* ---------- scheduling ---------- */
function audioSources(){ // list of {clip, asset, track}
  const anySolo=P.tracks.some(t=>t.solo);const out=[];
  for(const c of P.clips){const tr=trackById(c.track);if(!tr||tr.mute||(anySolo&&!tr.solo))continue;
    if(c.type==='audio'){const a=A[c.asset];if(a&&a.buf)out.push({c,a,tr});}
    else if(c.type==='video'&&!c.mute){const a=A[c.asset];if(a&&a.buf&&!tr.hide)out.push({c,a,tr});}}
  return out;}
function voiceIntervals(){const iv=[];for(const c of P.clips){const tr=trackById(c.track);if(c.type==='audio'&&tr&&tr.role==='voice'&&!tr.mute)iv.push([c.start,c.start+c.dur]);}
  iv.sort((a,b)=>a[0]-b[0]);const m=[];for(const x of iv){if(m.length&&x[0]<=m[m.length-1][1]+0.6)m[m.length-1][1]=Math.max(m[m.length-1][1],x[1]);else m.push(x.slice());}return m;}

function scheduleAll(ctx,dest,t0,when,filterTrack){
  const nodes=[];const duckIv=P.duck&&P.duck.on?voiceIntervals():[];
  for(const {c,a,tr} of audioSources()){
    if(filterTrack&&tr.id!==filterTrack)continue;
    const s=c.start,e=c.start+c.dur;if(e<=t0+0.001)continue;
    const startTL=Math.max(s,t0),w=when+(startTL-t0);
    const speed=c.speed||1,pitch=c.pitch!==false;let buf,offset,rate;
    if(Math.abs(speed-1)>0.001&&pitch){buf=stretched(a,speed);offset=(c.in||0)/speed+(startTL-s);rate=1;}
    else{buf=a.buf;offset=(c.in||0)+(startTL-s)*speed;rate=speed;}
    if(offset>=buf.duration)continue;
    const src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;
    let node=src;
    if(c.clean){const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=85;const pk=ctx.createBiquadFilter();pk.type='peaking';pk.frequency.value=3200;pk.gain.value=3;pk.Q.value=0.8;
      const cp=ctx.createDynamicsCompressor();cp.threshold.value=-24;cp.ratio.value=3.5;cp.attack.value=0.005;cp.release.value=0.2;cp.knee.value=8;
      node.connect(hp);hp.connect(pk);pk.connect(cp);node=cp;}
    const g=ctx.createGain();node.connect(g);
    const vol=(c.vol??1)*(c.clean?1.25:1);
    // fades in timeline → ctx time
    const fi=c.fadeIn||0,fo=c.fadeOut||0,T=x=>when+(x-t0);
    const gv=x=>{let k=1;if(fi>0&&x<s+fi)k=Math.min(k,(x-s)/fi);if(fo>0&&x>e-fo)k=Math.min(k,(e-x)/fo);return vol*clamp(k,0,1);};
    g.gain.setValueAtTime(gv(startTL),w);
    if(fi>0&&startTL<s+fi)g.gain.linearRampToValueAtTime(gv(s+fi),T(s+fi));
    if(fo>0){const a0=Math.max(startTL,e-fo);g.gain.setValueAtTime(gv(a0),T(a0));g.gain.linearRampToValueAtTime(0,T(e));}
    let out=g;
    if(tr.role==='music'&&duckIv.length){const d=ctx.createGain();g.connect(d);out=d;const L=P.duck.level??0.25;
      const env=x=>{let v=1;for(const [p,q] of duckIv){let k=1;if(x>=p&&x<=q)k=L;else if(x>p-0.25&&x<p)k=1-(1-L)*(x-(p-0.25))/0.25;else if(x>q&&x<q+0.4)k=L+(1-L)*(x-q)/0.4;v=Math.min(v,k);}return v;};
      d.gain.setValueAtTime(env(startTL),w);const pts=[];for(const [p,q] of duckIv)pts.push(p-0.25,p,q,q+0.4);
      pts.filter(x=>x>startTL&&x<e).sort((x,y)=>x-y).forEach(x=>d.gain.linearRampToValueAtTime(env(x),T(x)));}
    out.connect(dest);
    const durBuf=Math.min(buf.duration-offset,(e-startTL)*rate);
    src.start(Math.max(w,ctx.currentTime),offset,Math.max(0.001,durBuf));nodes.push(src);
  }
  return nodes;}

let PLAYN=[],playRAF=0,playBase={ctx:0,t:0};
function play(){if(UI.playing)return;const ctx=ac();ctx.resume();
  if(UI.t>=projDur()-0.02)UI.t=0;
  const when=ctx.currentTime+0.06;PLAYN=scheduleAll(ctx,ctx.master,UI.t,when);playBase={ctx:when,t:UI.t};UI.playing=true;setPlayIcon();
  const loop=()=>{if(!UI.playing)return;const now=ctx.currentTime;UI.t=Math.max(playBase.t,playBase.t+(now-playBase.ctx));
    const end=UI.exportEnd??projDur();if(UI.t>=end){UI.t=end;stop();if(UI.onEnd){const f=UI.onEnd;UI.onEnd=null;f();}return;}
    syncVideos(true);draw();updatePlayhead();if(UI.onTick)UI.onTick(UI.t);playRAF=requestAnimationFrame(loop);};
  playRAF=requestAnimationFrame(loop);}
function stop(){if(!UI.playing)return;UI.playing=false;cancelAnimationFrame(playRAF);for(const n of PLAYN){try{n.stop();}catch(e){}}PLAYN=[];syncVideos(false);setPlayIcon();draw();updatePlayhead();}
function toggle(){UI.playing?stop():play();}
function restartPlay(){if(UI.playing){stop();play();}}
function seek(t){t=clamp(t,0,Math.max(projDur(),t));UI.t=t;if(UI.playing){stop();play();}else{syncVideos(false);draw();}updatePlayhead();}

/* video element sync */
const VEL={};
function videoEl(c){let v=VEL[c.id];const a=A[c.asset];if(!a)return null;if(!v||v._src!==a.url){v=document.createElement('video');v.src=a.url;v._src=a.url;v.muted=true;v.playsInline=true;v.preload='auto';v.addEventListener('seeked',()=>{if(!UI.playing)draw();});VEL[c.id]=v;}return v;}
function syncVideos(playing){
  for(const c of P.clips){if(c.type!=='video')continue;const v=videoEl(c);if(!v)continue;const sp=c.speed||1;const active=UI.t>=c.start&&UI.t<c.start+c.dur;
    const want=(c.in||0)+(UI.t-c.start)*sp;
    if(active&&playing){if(v.playbackRate!==sp)v.playbackRate=sp;if(Math.abs(v.currentTime-want)>0.25)v.currentTime=want;if(v.paused)v.play().catch(()=>{});}
    else{if(!v.paused)v.pause();if(active&&Math.abs(v.currentTime-want)>0.02)v.currentTime=want;else if(!active&&UI.t<c.start&&Math.abs(v.currentTime-(c.in||0))>0.05&&c.start-UI.t<2)v.currentTime=c.in||0;}}
}

/* ---------- mixdown & wav ---------- */
async function mixdown(filterTrack,sr=48000){const dur=projDur();const ctx=new OfflineAudioContext(2,Math.ceil(dur*sr),sr);scheduleAll(ctx,ctx.destination,0,0,filterTrack);return await ctx.startRendering();}
function wavBlob(buf){const nch=buf.numberOfChannels,sr=buf.sampleRate,len=buf.length,bps=2,size=44+len*nch*bps;const ab=new ArrayBuffer(size),dv=new DataView(ab);
  const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
  ws(0,'RIFF');dv.setUint32(4,size-8,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,nch,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*nch*bps,true);dv.setUint16(32,nch*bps,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,len*nch*bps,true);
  const ch=[];for(let c=0;c<nch;c++)ch.push(buf.getChannelData(c));let o=44;for(let i=0;i<len;i++)for(let c=0;c<nch;c++){const v=clamp(ch[c][i],-1,1);dv.setInt16(o,v<0?v*0x8000:v*0x7fff,true);o+=2;}
  return new Blob([ab],{type:'audio/wav'});}

/* ---------- speech detection (for silence cut / auto-timing) ---------- */
function speechRegions(asset,from,to,opt={}){const pk=asset.peaks;if(!pk)return[[from,to]];
  const a=Math.floor(from*PK),b=Math.min(pk.length,Math.ceil(to*PK));let mx=0;for(let i=a;i<b;i++)mx=Math.max(mx,pk[i]);
  const th=mx*Math.pow(10,(opt.db??-32)/20),minSil=opt.minSil??0.35,pad=opt.pad??0.08;
  // smooth
  const on=[];for(let i=a;i<b;i++){let m=0;for(let j=Math.max(a,i-2);j<=Math.min(b-1,i+2);j++)m=Math.max(m,pk[j]);on.push(m>th);}
  const regs=[];let st=-1;for(let i=0;i<on.length;i++){if(on[i]&&st<0)st=i;if(!on[i]&&st>=0){regs.push([st,i]);st=-1;}}if(st>=0)regs.push([st,on.length]);
  const merged=[];for(const r of regs){const s=from+r[0]/PK,e=from+r[1]/PK;if(merged.length&&s-merged[merged.length-1][1]<minSil)merged[merged.length-1][1]=e;else merged.push([s,e]);}
  return merged.filter(r=>r[1]-r[0]>0.06).map(r=>[Math.max(from,r[0]-pad),Math.min(to,r[1]+pad)]);}

/* ---------- synthesized SFX ---------- */
const SFX_LIST=[['pop','পপ','🫧'],['whoosh','হুশ','💨'],['chime','চাইম','🔔'],['ding','ডিং','✨'],['click','ক্লিক','🖱'],['rise','রাইজ','⬆'],['hit','বেস হিট','💥'],['notify','নোটিফিকেশন','📳']];
async function synthSfx(kind){const sr=48000,dur={pop:.25,whoosh:.7,chime:1.6,ding:1.2,click:.08,rise:1.2,hit:.9,notify:.6}[kind];const ctx=new OfflineAudioContext(2,Math.ceil(sr*dur),sr);const out=ctx.createGain();out.gain.value=.8;out.connect(ctx.destination);
  const osc=(type,f0,f1,t0,t1,g0,dec)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t1);const g=ctx.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(g0,t0+.005);g.gain.exponentialRampToValueAtTime(.0001,t0+dec);o.connect(g);g.connect(out);o.start(t0);o.stop(t0+dec+.05);};
  const noise=(t0,len,f0,f1,g0)=>{const b=ctx.createBuffer(1,Math.ceil(sr*len),sr);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ctx.createBufferSource();s.buffer=b;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(f0,t0);bp.frequency.exponentialRampToValueAtTime(f1,t0+len);const g=ctx.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(g0,t0+len*.5);g.gain.linearRampToValueAtTime(0,t0+len);s.connect(bp);bp.connect(g);g.connect(out);s.start(t0);};
  if(kind==='pop')osc('sine',900,260,0,.12,.9,.2);
  if(kind==='whoosh')noise(0,.65,300,4500,.9);
  if(kind==='chime'){osc('sine',1318,0,0,0,.35,1.5);osc('sine',1975,0,.08,0,.25,1.4);osc('sine',2637,0,.16,0,.15,1.2);}
  if(kind==='ding'){osc('sine',1760,0,0,0,.45,1.1);osc('triangle',3520,0,0,0,.08,.6);}
  if(kind==='click'){noise(0,.03,2000,4000,.8);osc('square',1800,600,0,.03,.2,.05);}
  if(kind==='rise'){noise(0,1.15,200,6000,.6);osc('sine',220,880,0,1.1,.15,1.15);}
  if(kind==='hit'){osc('sine',110,40,0,.5,1,.85);noise(0,.15,800,200,.5);}
  if(kind==='notify'){osc('sine',988,0,0,0,.4,.25);osc('sine',1319,0,.13,0,.4,.4);}
  const buf=await ctx.startRendering();return new File([wavBlob(buf)],`SFX ${kind}.wav`,{type:'audio/wav'});}

/* ================= rich elements: quiz, counter, audiogram, phone, confetti, ticker ================= */
const BN_L=['ক','খ','গ','ঘ'];
function rnd(i){const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x);}
function toBn(n){return String(n).replace(/\d/g,d=>BN[d]);}
function wrapText(g,text,maxW){return wrapLines(g,text,maxW);}

/* voice amplitude at time t (0..1) from active voice clips */
function voiceAmp(t,off=0){for(const c of P.clips){if(c.type!=='audio')continue;const tr=trackById(c.track);if(!tr||tr.mute||tr.role==='music'||tr.role==='sfx')continue;if(t<c.start||t>=c.start+c.dur)continue;const a=A[c.asset];if(!a||!a.peaks)continue;
  const src=(c.in||0)+(t-c.start)*(c.speed||1)+off;const i=Math.floor(src*PK);if(i<0||i>=a.peaks.length)return 0;let m=0;for(let j=i-2;j<=i+2;j++)if(j>=0&&j<a.peaks.length)m=Math.max(m,a.peaks[j]);return Math.min(1,m*(c.vol??1)*1.4);}return -1;}
function ampAt(t,j,n,demo){let v=voiceAmp(t,(j-n/2)*0.006);if(v<0){v=demo?0.35+0.3*Math.sin(t*7+j*0.7)*Math.sin(t*3.1+j*0.23)+0.2*rnd(Math.floor(t*12)+j):0.04+0.03*Math.sin(t*2+j*0.4);}return clamp(v,0,1);}

function drawAudiogram(g,c,t,f,cxp,cyp){const W=P.W,sc=W/1080;const R=(c.w??0.32)*W/2;const col=c.color||'#A3E635',col2=c.color2||'#53BDEB';const demo=!P.clips.some(x=>x.type==='audio');
  if((c.style||'ring')==='ring'){const N=72;g.save();
    // glow
    const gr=g.createRadialGradient(0,0,R*0.6,0,0,R*2.2);gr.addColorStop(0,hexA(col,.25));gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,R*2.2,0,6.283);g.fill();
    for(let j=0;j<N;j++){const a=j/N*Math.PI*2-Math.PI/2;const amp=ampAt(t,j%36,36,demo);const L=R*0.08+amp*R*0.75;const x1=Math.cos(a)*(R+12*sc),y1=Math.sin(a)*(R+12*sc),x2=Math.cos(a)*(R+12*sc+L),y2=Math.sin(a)*(R+12*sc+L);
      const lg=g.createLinearGradient(x1,y1,x2,y2);lg.addColorStop(0,col2);lg.addColorStop(1,col);g.strokeStyle=lg;g.lineWidth=Math.max(3,R*0.045);g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
    const pulse=1+0.04*ampAt(t,18,36,demo);g.fillStyle=c.plate||'#0D1326';g.beginPath();g.arc(0,0,R*pulse,0,6.283);g.fill();g.lineWidth=6*sc;g.strokeStyle=hexA(col,.8);g.stroke();
    const im=c.asset&&A[c.asset]?A[c.asset].el:logoImg(c.logo||'gzt');if(im&&im.naturalWidth){g.save();g.beginPath();g.arc(0,0,R*pulse-6*sc,0,6.283);g.clip();if(c.asset){const s=Math.max(2*R/im.naturalWidth,2*R/im.naturalHeight);g.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s);}else{const h=R*1.3,w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,-w/2,-h/2,w,h);}g.restore();}
    g.restore();setBox(c,cxp,cyp,(R*2+R*1.6)*f.s,(R*2+R*1.6)*f.s);}
  else{const N=c.bars||48,bw=(c.w??0.8)*W,h=(c.h??0.12)*P.H,gap=bw/N*0.35,wid=bw/N-gap;g.save();
    for(let j=0;j<N;j++){const amp=ampAt(t,j,N,demo);const hh=Math.max(wid,amp*h);const x=-bw/2+j*(wid+gap);const lg=g.createLinearGradient(0,-hh/2,0,hh/2);lg.addColorStop(0,col);lg.addColorStop(1,col2);g.fillStyle=lg;rrect(g,x,-hh/2,wid,hh,wid/2);g.fill();}
    g.restore();setBox(c,cxp,cyp,bw*f.s,h*f.s);}}

function drawQuiz(g,c,t,f,cxp,cyp){const W=P.W,sc=W/1080;const local=t-c.start;const acc=c.acc||'#A3E635',card=c.card||'#141C30',tx=c.tx||'#FFFFFF',onAcc=c.onAcc||'#11220A';
  const cw=W*(c.w??0.88);const opts=(c.opts||['','','','']).slice(0,4);const think=c.think??5;const optsIn=0.9,optsEnd=optsIn+0.25*opts.length;const reveal=optsEnd+think;const rv=ease((local-reveal)/0.5);
  g.font=cssFont(c.font||FH(),800,64*sc);const qLines=wrapLines(g,c.q||'প্রশ্ন',cw-90*sc);const qh=qLines.length*80*sc;
  const oh=118*sc,og=22*sc;const expl=c.expl||'';g.font=cssFont(c.font||FH(),600,40*sc);const eLines=expl?wrapLines(g,expl,cw-90*sc):[];const eh=eLines.length?eLines.length*54*sc+50*sc:0;
  const H=70*sc+qh+50*sc+opts.length*(oh+og)+20*sc+(local>reveal?eh*rv:0);let y=-H/2;
  // card
  g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=60*sc;g.shadowOffsetY=24*sc;g.fillStyle=card;rrect(g,-cw/2,y,cw,H,44*sc);g.fill();g.restore();g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=2;rrect(g,-cw/2,y,cw,H,44*sc);g.stroke();
  // badge + timer
  const bl=c.badge||'কুইজ';g.font=cssFont(c.font||FH(),800,38*sc);const bw=g.measureText(bl).width+50*sc;g.fillStyle=acc;rrect(g,-cw/2+44*sc,y-30*sc,bw,62*sc,31*sc);g.fill();g.fillStyle=onAcc;g.textAlign='center';g.textBaseline='middle';g.fillText(bl,-cw/2+44*sc+bw/2,y+2*sc);
  if(local>optsEnd-0.3&&local<reveal+0.4){const p=clamp((local-optsEnd)/think,0,1);const rx=cw/2-70*sc,ry=y;g.fillStyle=card;g.beginPath();g.arc(rx,ry,52*sc,0,6.283);g.fill();g.lineWidth=10*sc;g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(rx,ry,40*sc,0,6.283);g.stroke();
    g.strokeStyle=p>0.7?'#F87171':acc;g.lineCap='round';g.beginPath();g.arc(rx,ry,40*sc,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-p));g.stroke();g.fillStyle=tx;g.font=cssFont('Outfit',800,40*sc);g.fillText(toBn(Math.max(0,Math.ceil(think*(1-p)))),rx,ry+2*sc);}
  y+=70*sc;g.textAlign='left';g.font=cssFont(c.font||FH(),800,64*sc);g.fillStyle=tx;const qa=ease(local/0.5);g.globalAlpha*=1;qLines.forEach((l,i)=>{g.save();g.globalAlpha*=qa;g.fillText(l,-cw/2+45*sc,y+40*sc+i*80*sc+(1-qa)*20*sc);g.restore();});y+=qh+50*sc;
  opts.forEach((o,i)=>{const at=optsIn+i*0.25;const k=(local-at)/0.4;if(k<=0){y+=oh+og;return;}const correct=i===(c.ans??0);g.save();g.globalAlpha*=Math.min(1,k*2.5)*(rv>0&&!correct?1-0.6*rv:1);const dx=(1-ease(k))*60*sc;
    const x0=-cw/2+40*sc+dx,w=cw-80*sc;g.fillStyle=rv>0&&correct?mix('#1B2433',acc,rv):'rgba(255,255,255,.06)';rrect(g,x0,y,w,oh,oh/2);g.fill();g.lineWidth=3*sc;g.strokeStyle=rv>0&&correct?acc:'rgba(255,255,255,.12)';g.stroke();
    const cx=x0+oh/2,cy=y+oh/2;g.fillStyle=rv>0&&correct?onAcc:hexA(acc,.18);g.beginPath();g.arc(cx,cy,oh*0.36,0,6.283);g.fill();g.fillStyle=rv>0&&correct?acc:acc;g.font=cssFont(c.font||FH(),800,44*sc);g.textAlign='center';g.fillText(rv>0.5&&correct?'✓':(c.latin?'ABCD'[i]:BN_L[i]),cx,cy+2*sc);
    g.textAlign='left';g.fillStyle=rv>0&&correct?mix(tx,onAcc,rv):tx;let fs=50*sc;g.font=cssFont(c.font||FH(),700,fs);const maxw=w-oh-40*sc;const ww=g.measureText(o).width;if(ww>maxw){fs*=maxw/ww;g.font=cssFont(c.font||FH(),700,fs);}g.fillText(o,x0+oh+10*sc,cy+2*sc);g.restore();y+=oh+og;});
  if(local>reveal&&eLines.length){g.save();g.globalAlpha*=rv;g.fillStyle=hexA(acc,.12);rrect(g,-cw/2+40*sc,y,cw-80*sc,eh-10*sc,26*sc);g.fill();g.fillStyle=c.tx2||'#D5DCEA';g.font=cssFont(c.font||FH(),600,40*sc);g.textAlign='left';eLines.forEach((l,i)=>g.fillText(l,-cw/2+70*sc,y+44*sc+i*54*sc));g.restore();}
  setBox(c,cxp,cyp,cw*f.s,H*f.s);}

function drawCounter(g,c,t,f,cxp,cyp){const sc=P.W/1080;const local=t-c.start;const d=c.anim??1.8;const p=easeIO(local/d);const from=c.from??0,to=c.to??10;const v=Math.round(from+(to-from)*p);const txt=c.bnDigits===false?String(v):toBn(v);
  const S=(c.size||300)*sc;g.textAlign='center';g.textBaseline='middle';
  if(c.ring!==false){const R=S*0.85;g.lineWidth=S*0.06;g.strokeStyle='rgba(255,255,255,.1)';g.beginPath();g.arc(0,0,R,0,6.283);g.stroke();const gr=g.createLinearGradient(-R,-R,R,R);gr.addColorStop(0,c.color2||'#53BDEB');gr.addColorStop(1,c.color||'#A3E635');g.strokeStyle=gr;g.lineCap='round';g.beginPath();g.arc(0,0,R,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(p,0,1));g.stroke();}
  g.font=cssFont(c.font||'Outfit',800,S);const gr=g.createLinearGradient(0,-S/2,0,S/2);gr.addColorStop(0,'#FFFFFF');gr.addColorStop(1,c.color||'#A3E635');g.fillStyle=gr;g.save();g.shadowColor=hexA(c.color||'#A3E635',.5);g.shadowBlur=S*0.25;g.fillText(txt,0,-S*0.06);g.restore();
  if(c.label){g.font=cssFont(c.font||FH(),700,S*0.24);g.fillStyle=c.labelColor||'#D5DCEA';g.fillText(c.label,0,S*0.52);}
  setBox(c,cxp,cyp,S*1.9*f.s,S*1.9*f.s);}

function drawPhone(g,c,t,f,cxp,cyp){const W=P.W;const w=(c.w??0.5)*W,h=w*2.05,r=w*0.14,bz=w*0.035;const bob=c.bob===false?0:Math.sin((t-c.start)*1.6)*w*0.015;g.translate(0,bob);if(c.tilt)g.rotate(c.tilt*Math.PI/180);
  g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=w*0.18;g.shadowOffsetY=w*0.08;g.fillStyle='#0A0B0F';rrect(g,-w/2,-h/2,w,h,r);g.fill();g.restore();
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=w*0.006;rrect(g,-w/2+1,-h/2+1,w-2,h-2,r);g.stroke();
  const sx=-w/2+bz,sy=-h/2+bz,sw=w-bz*2,sh=h-bz*2;g.save();rrect(g,sx,sy,sw,sh,r-bz);g.clip();
  const a=c.asset&&A[c.asset];if(a&&a.el){const im=a.el;const s=Math.max(sw/a.w,sh/a.h)*(c.fit==='width'?0:1)||sw/a.w;const iw=a.w*s,ih=a.h*s;let oy=0;if(c.scroll&&ih>sh){oy=-(ih-sh)*easeIO((t-c.start)/Math.max(1,c.dur));}g.drawImage(im,sx+(sw-iw)/2,c.scroll?sy+oy:sy+(sh-ih)/2,iw,ih);}
  else{const gr=g.createLinearGradient(sx,sy,sx+sw,sy+sh);gr.addColorStop(0,'#131B2E');gr.addColorStop(1,'#0B1020');g.fillStyle=gr;g.fillRect(sx,sy,sw,sh);const lg=logoImg('gzt');if(lg.naturalWidth){const lw=sw*0.5,lh=lw*lg.naturalHeight/lg.naturalWidth;g.drawImage(lg,-lw/2,-lh/2-sh*0.05,lw,lh);}g.fillStyle='#A3E635';g.font=cssFont('Outfit',800,sw*0.07);g.textAlign='center';g.fillText('Gen Z Theology',0,sh*0.18);}
  g.restore();g.fillStyle='#0A0B0F';rrect(g,-w*0.14,-h/2+bz+w*0.025,w*0.28,w*0.075,w*0.04);g.fill();
  setBox(c,cxp,cyp,w*f.s,h*f.s);}

function drawConfetti(g,c,t,f,cxp,cyp){const W=P.W,H=P.H;const local=t-c.start;const N=c.n||160;const cols=c.cols||['#A3E635','#53BDEB','#F472B6','#FBBF24','#FFFFFF','#8B7CF6'];g.setTransform(CURQ,0,0,CURQ,0,0);g.globalAlpha=clamp(f.a,0,1);
  for(let i=0;i<N;i++){const r1=rnd(i),r2=rnd(i+99),r3=rnd(i+199),r4=rnd(i+299);let x,y;const tt=local-r4*0.4;if(tt<0)continue;
    if(c.mode==='rain'){x=r1*W+Math.sin(tt*2+i)*30;y=-50+((tt*(220+r2*260)+r3*H*1.2)%(H+100));}
    else{const ang=-Math.PI/2+(r1-0.5)*2.2,sp=(900+r2*1300)*W/1080;x=W/2+Math.cos(ang)*sp*tt+Math.sin(tt*3+i)*20;y=H*(c.y??0.55)+Math.sin(ang)*sp*tt+0.5*1600*tt*tt*(H/1920);}
    if(y>H+40)continue;const s=(10+r3*14)*W/1080;g.save();g.translate(x,y);g.rotate(tt*(3+r2*6)+i);g.scale(1,Math.abs(Math.sin(tt*5+i)));g.fillStyle=cols[i%cols.length];if(i%3===0){g.beginPath();g.arc(0,0,s*0.45,0,6.283);g.fill();}else g.fillRect(-s/2,-s*0.3,s,s*0.6);g.restore();}}

function drawTicker(g,c,t,f,cxp,cyp){const W=P.W,sc=W/1080;g.setTransform(CURQ,0,0,CURQ,0,0);g.globalAlpha=clamp(f.a,0,1);const h=(c.h||104)*sc,y=(c.barY??0.88)*P.H-h/2;
  g.fillStyle=c.bg||'rgba(10,14,24,.92)';g.fillRect(0,y,W,h);g.fillStyle=c.color||'#A3E635';g.fillRect(0,y,W,5*sc);
  g.font=cssFont(c.font||FH(),600,44*sc);g.textBaseline='middle';g.textAlign='left';const txt=(c.text||'')+'   ●   ';const tw=g.measureText(txt).width;const speed=(c.speed||170)*sc;const off=((t-c.start)*speed)%tw;
  g.save();g.beginPath();g.rect(0,y,W,h);g.clip();g.fillStyle=c.tx||'#FFFFFF';for(let x=W-off- tw*Math.ceil(W/tw);x<W+tw;x+=tw)g.fillText(txt,x+ (c.label?0:0),y+h/2+3*sc);g.restore();
  if(c.label){g.font=cssFont(c.font||FH(),800,42*sc);const lw=g.measureText(c.label).width+60*sc;g.fillStyle=c.color||'#A3E635';g.beginPath();g.moveTo(0,y);g.lineTo(lw,y);g.lineTo(lw+30*sc,y+h/2);g.lineTo(lw,y+h);g.lineTo(0,y+h);g.closePath();g.fill();g.fillStyle=c.onColor||'#11220A';g.fillText(c.label,30*sc,y+h/2+3*sc);}
  BOX[c.id]={x:0,y,w:W,h,cx:W/2,cy:y+h/2,rot:0};}

/* ================= canvas rendering ================= */
const cv=$('#cv'),cx=cv.getContext('2d'),ov=$('#ov'),ox=ov.getContext('2d');
const BOX={};
const ease=x=>1-Math.pow(1-clamp(x,0,1),3);
const easeIO=x=>{x=clamp(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const back=x=>{x=clamp(x,0,1);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
let RQ=0.5,CURQ=0.5; // render quality (canvas pixels per project px)

function sizeCanvas(q){RQ=q;const w=Math.round(P.W*q),h=Math.round(P.H*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const r=window.devicePixelRatio||1;const bw=$('#vbox').clientWidth,bh=$('#vbox').clientHeight;if(ov.width!==Math.round(bw*r)){ov.width=Math.round(bw*r);ov.height=Math.round(bh*r);}}
function fitStage(){const wrap=$('#vwrap');const aw=Math.max(40,wrap.clientWidth-36),ah=Math.max(40,wrap.clientHeight-36);const s=Math.min(aw/P.W,ah/P.H);const bw=Math.floor(P.W*s);$('#vbox').style.width=bw+'px';$('#vbox').style.height=Math.floor(P.H*s)+'px';const auto=Math.min(1,Math.max(0.2,bw*(window.devicePixelRatio||1)*1.15/P.W));sizeCanvas(UI.exporting?1:(UI.preview==='full'?1:auto));draw();}

/* ---- transitions shared by visual clips ---- */
function fx(c,t){const r={a:c.opacity??1,dx:0,dy:0,s:c.scale??1,blur:0,chars:1};const d=c.tdur??0.45;
  const span=clipSpan(c);const pi=d>0?(t-span[0])/d:1,po=d>0?(span[1]-t)/d:1;
  const IN=c.tin||'none',OUT=c.tout||'none';
  if(pi<1){const e=ease(pi);switch(IN){case'fade':r.a*=e;break;case'pop':r.a*=Math.min(1,pi*3);r.s*=0.4+0.6*back(pi);break;case'slideUp':r.a*=e;r.dy+=(1-e)*P.H*0.06;break;case'slideDown':r.a*=e;r.dy-=(1-e)*P.H*0.06;break;case'slideLeft':r.a*=e;r.dx+=(1-e)*P.W*0.18;break;case'slideRight':r.a*=e;r.dx-=(1-e)*P.W*0.18;break;case'zoom':r.a*=e;r.s*=0.75+0.25*e;break;case'blur':r.a*=e;r.blur=(1-e)*24;break;case'type':case'words':r.chars=clamp(pi,0,1);break;}}
  if((IN==='type'||IN==='words')&&pi>=1)r.chars=1;
  if(po<1){const e=ease(po);switch(OUT){case'fade':r.a*=e;break;case'pop':case'zoom':r.a*=e;r.s*=0.8+0.2*e;break;case'slideUp':r.a*=e;r.dy-=(1-e)*P.H*0.06;break;case'slideDown':r.a*=e;r.dy+=(1-e)*P.H*0.06;break;case'slideLeft':r.a*=e;r.dx-=(1-e)*P.W*0.18;break;case'slideRight':r.a*=e;r.dx+=(1-e)*P.W*0.18;break;case'blur':r.a*=e;r.blur=(1-e)*24;break;}}
  return fxExtra(c,t,r);}

function rrect(g,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);}

/* ---- main draw ---- */
function draw(){if(!P)return;renderFrame(cx,UI.t,RQ);drawOverlay();updateTC();}
function renderFrame(g,t,q){
  CURQ=q;g.setTransform(q,0,0,q,0,0);g.globalAlpha=1;g.filter='none';
  g.fillStyle=P.bg||'#000';g.fillRect(0,0,P.W,P.H);
  for(const k in BOX)delete BOX[k];
  const tracks=P.tracks.filter(tr=>tr.kind==='visual'&&!tr.hide);
  for(let i=tracks.length-1;i>=0;i--){const tr=tracks[i];
    const cl=P.clips.filter(c=>c.track===tr.id).sort((a,b)=>a.start-b.start);
    for(const c of cl){const sp=clipSpan(c);const extra=c.type==='caption'?0.5:0;if(t<sp[0]-0.001||t>=sp[1]+extra)continue;
      g.save();try{drawClip(g,c,t,q);}catch(e){console.warn(e);}g.restore();}}
  try{applyGrade(g,t,q);}catch(e){console.warn(e);}
}

function drawClip(g,c,t,q){
  if(c.type==='caption')return drawCaption(g,c,t);
  const f=fx(c,t);if(f.a<=0.002)return;
  if(c.type==='overlay'&&c.sub==='wa')return drawWA(g,c,t,f);
  g.globalAlpha=clamp(f.a,0,1);if(c.blend&&c.blend!=='normal')g.globalCompositeOperation=c.blend;const fl=[];if(f.blur>0.3)fl.push(`blur(${f.blur*q}px)`);if(f.hue)fl.push(`hue-rotate(${f.hue}deg)`);if(c.type!=='image'&&c.type!=='video'&&!(c.type==='overlay'&&['image','phone','logo'].includes(c.sub))&&c.flt6){const cf=cssFilter(c);if(cf)fl.push(cf);}if(c.type==='image'||c.type==='video'||(c.type==='overlay'&&['image','phone','logo'].includes(c.sub))){const cf=cssFilter(c);if(cf)fl.push(cf);}if(fl.length)g.filter=fl.join(' ');
  const cxp=(c.x??0.5)*P.W+f.dx,cyp=(c.y??0.5)*P.H+f.dy;
  g.translate(cxp,cyp);const rr=(c.rot||0)+(f.rot||0);if(rr)g.rotate(rr*Math.PI/180);g.scale(f.s*(f.sx||1)*(c.flipX?-1:1),f.s*(f.sy||1)*(c.flipY?-1:1));if(c.dsh&&c.type!=='color'){g.shadowColor=hexA(c.dshC||'#000000',c.dsh);g.shadowBlur=(c.dshB??40);g.shadowOffsetX=(c.dshX??0);g.shadowOffsetY=(c.dshY??18);}
  if(f.wipe!=null&&f.wipe<1){g.beginPath();g.rect(-P.W*0.75,-P.H*0.75,P.W*1.5*f.wipe,P.H*1.5);g.clip();}
  const local=t-c.start,prog=c.dur>0?local/c.dur:0;
  if(c.type==='color')return drawColor(g,c,prog,t);
  if(c.type==='image'||c.type==='video'){const a=A[c.asset];let src=null,iw=0,ih=0;
    if(c.type==='image'&&a){src=a.el;iw=a.w;ih=a.h;}
    if(c.type==='video'&&a){src=videoEl(c);iw=a.w;ih=a.h;}
    if(!src||!iw)return;
    if(c.chroma){const k=chromaFrame(src,iw,ih,c);if(k)src=k;}
    let w=P.W,h=P.H;const fit=c.fit||'cover';
    if(fit!=='fill'){const s=fit==='cover'?Math.max(P.W/iw,P.H/ih):Math.min(P.W/iw,P.H/ih);w=iw*s;h=ih*s;}
    let kz=1,kx=0,ky=0;const kb=c.kb||'none',e=easeIO(prog);
    if(kb==='in')kz=1+0.14*e;if(kb==='out')kz=1.14-0.14*e;if(kb==='left'){kz=1.12;kx=(0.5-e)*P.W*0.08;}if(kb==='right'){kz=1.12;kx=(e-0.5)*P.W*0.08;}if(kb==='up'){kz=1.12;ky=(0.5-e)*P.H*0.06;}
    g.scale(kz,kz);
    if(c.mask==='circle'){const r0=Math.min(w,h,P.W,P.H)/2;g.beginPath();g.arc(kx,ky,r0,0,6.283);g.clip();if(c.ring){g.save();g.lineWidth=c.ring;g.strokeStyle=c.ringC||'#A3E635';g.stroke();g.restore();}}
    else if(c.radius){rrect(g,-w/2+kx,-h/2+ky,w,h,c.radius*Math.min(w,h));g.clip();}
    if(c.shadowBox){g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=60;g.shadowOffsetY=20;}
    try{g.drawImage(src,-w/2+kx,-h/2+ky,w,h);}catch(e){}
    setBox(c,cxp,cyp,w*f.s*kz,h*f.s*kz);return;}
  if(c.type==='text')return drawText(g,c,t,f,cxp,cyp);
  if(c.type==='overlay')return drawOverlayClip(g,c,t,f,cxp,cyp,q,prog);
}
function setBox(c,x,y,w,h){BOX[c.id]={x:x-w/2,y:y-h/2,w,h,cx:x,cy:y,rot:c.rot||0};}

function drawColor(g,c,prog,t){const W=P.W,H=P.H;g.translate(-W/2,-H/2);
  let fill=c.c1||'#111';
  if(c.grad==='linear'){const an=(c.angle??135)*Math.PI/180,r=Math.hypot(W,H)/2,dx=Math.cos(an)*r,dy=Math.sin(an)*r;const gr=g.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy);gr.addColorStop(0,c.c1);gr.addColorStop(1,c.c2||c.c1);fill=gr;}
  if(c.grad==='radial'){const gr=g.createRadialGradient(W/2,H*0.35,0,W/2,H*0.35,Math.hypot(W,H)*0.6);gr.addColorStop(0,c.c2||c.c1);gr.addColorStop(1,c.c1);fill=gr;}
  if(c.grad==='mesh'){g.fillStyle=c.c1;g.fillRect(0,0,W,H);const bl=(x,y,r,col)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);};
    const k=t*0.25;bl(W*(0.25+0.1*Math.sin(k)),H*(0.2+0.06*Math.cos(k*1.3)),W*0.75,hexA(c.c2||'#53BDEB',.45));bl(W*(0.8+0.08*Math.cos(k*.9)),H*(0.75+0.05*Math.sin(k)),W*0.8,hexA(c.c3||'#A3E635',.30));}
  else{g.fillStyle=fill;g.fillRect(0,0,W,H);}
  if(c.pattern==='dots'){g.fillStyle='rgba(255,255,255,.045)';const s=46;for(let y=s/2;y<H;y+=s)for(let x=s/2;x<W;x+=s){g.beginPath();g.arc(x,y,2.2,0,6.283);g.fill();}}
  if(c.pattern==='grid'){g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1.5;const s=72;g.beginPath();for(let x=0;x<=W;x+=s){g.moveTo(x,0);g.lineTo(x,H);}for(let y=0;y<=H;y+=s){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();}
  if(c.pattern==='islamic'){g.strokeStyle='rgba(255,255,255,.055)';g.lineWidth=2;const s=120;for(let y=0;y<H+s;y+=s)for(let x=0;x<W+s;x+=s){g.save();g.translate(x,y);for(let i=0;i<2;i++){g.rotate(Math.PI/4*i);g.strokeRect(-s*0.28,-s*0.28,s*0.56,s*0.56);}g.restore();}}
  if(c.anim&&c.anim!=='none')drawBgAnim(g,c,t,W,H);
  if(c.vignette){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.hypot(W,H)*0.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,0,W,H);}
}
function hexA(h,a){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}

/* ---- text ---- */
function wrapLines(g,text,maxW){const out=[];for(const para of String(text).split('\n')){const words=para.split(/(\s+)/).filter(x=>x!=='');let line='';
  for(const w of words){const test=line+w;if(g.measureText(test.trim()).width>maxW&&line.trim()){out.push(line.trim());line=w.trimStart();}else line=test;}
  out.push(line.trim());}return out;}
function drawText(g,c,t,f,cxp,cyp){if(c._editing&&!UI.exporting){setBox(c,cxp,cyp,10,10);return;}const S=c.size||90;g.font=cssFont(c.font||FH(),c.weight||800,S);
  if('letterSpacing' in g)g.letterSpacing=(c.ls||0)+'px';
  const maxW=(c.boxW??0.86)*P.W;let lines=wrapLines(g,c.text||'',maxW);
  const lh=S*(c.lineH??1.25);const widths=lines.map(l=>g.measureText(l).width);const bw=(c.align==='left'||c.align==='right')?maxW:Math.max(1,...widths),bh=lh*lines.length;
  const al=c.align||'center';g.textAlign=al;g.textBaseline='middle';
  // reveal (typewriter / words)
  let reveal=null;if(f.chars<1){const full=lines.join('\n');const unit=c.tin==='words'?full.split(/(\s+)/):graphemes(full);const n=Math.floor(unit.length*f.chars);reveal=unit.slice(0,n).join('');}
  const pad=S*(c.bgPad??0.35),ax=al==='left'?-bw/2:al==='right'?bw/2:0;
  if(c.bg){g.save();g.globalAlpha*=c.bgA??1;g.fillStyle=c.bg;if(c.bgMode==='line'){lines.forEach((l,i)=>{const w=widths[i];const x0=al==='left'?-bw/2:al==='right'?bw/2-w:-w/2;rrect(g,x0-pad,-bh/2+i*lh+lh*0.05,w+pad*2,lh*0.92,(c.radius??0.3)*lh);g.fill();});}
    else{rrect(g,-bw/2-pad,-bh/2-pad*0.6,bw+pad*2,bh+pad*1.2,(c.radius??0.3)*S);g.fill();}g.restore();}
  let fill=c.color||'#fff';if(c.color2){const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,c.color);gr.addColorStop(1,c.color2);fill=gr;}if(c.tfx&&c.tfx!=='none')fill=tfxFill(g,c,fill,bw,bh,t)||fill;
  let shown=0;
  lines.forEach((l,i)=>{let txt=l;if(reveal!==null){const rem=reveal.length-shown;txt=rem<=0?'':l.slice(0,Math.max(0,rem));shown+=l.length+1;}
    if(!txt)return;const y=-bh/2+lh*(i+0.5);
    if(c.shadow){g.save();g.shadowColor=`rgba(0,0,0,${0.55*c.shadow})`;g.shadowBlur=S*0.35;g.shadowOffsetY=S*0.08;g.fillStyle=fill;g.fillText(txt,ax,y);g.restore();}
    if(c.glow){g.save();g.shadowColor=c.glowColor||c.color||'#A3E635';g.shadowBlur=S*0.6;g.fillStyle=fill;g.fillText(txt,ax,y);g.restore();}
    if(c.tfx&&c.tfx!=='none'&&textFx(g,c,txt,ax,y,S,fill,t,i))return;
    if(c.stroke){g.lineJoin='round';g.lineWidth=c.stroke*S*0.06;g.strokeStyle=c.strokeColor||'#000';g.strokeText(txt,ax,y);}
    g.fillStyle=fill;g.fillText(txt,ax,y);});
  if('letterSpacing' in g)g.letterSpacing='0px';
  setBox(c,cxp,cyp,(bw+pad*2)*f.s,(bh+pad)*f.s);}

/* ---- overlay elements ---- */
function drawOverlayClip(g,c,t,f,cxp,cyp,q,prog){const W=P.W,H=P.H,k=c.sub;
  if(k==='logo'||k==='image'){const im=k==='logo'?logoImg(c.logo||'gzt'):(A[c.asset]&&A[c.asset].el);if(!im||!im.naturalWidth)return;const w=(c.w??0.25)*W,h=w*im.naturalHeight/im.naturalWidth;
    if(c.plate){g.save();g.fillStyle=c.plate;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;rrect(g,-w/2-w*0.12,-h/2-w*0.12,w*1.24,h+w*0.24,w*0.22);g.fill();g.restore();}
    if(c.radius){rrect(g,-w/2,-h/2,w,h,c.radius*Math.min(w,h));g.clip();}
    g.drawImage(im,-w/2,-h/2,w,h);setBox(c,cxp,cyp,w*f.s,h*f.s);return;}
  if(k==='shape'){const w=(c.w??0.5)*W,h=(c.h??0.1)*H;let fill=c.color||'#A3E635';if(c.color2){const gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,c.color);gr.addColorStop(1,c.color2);fill=gr;}
    g.fillStyle=fill;if(c.shape==='circle'){g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,6.283);}else rrect(g,-w/2,-h/2,w,h,c.shape==='pill'?h/2:(c.radius??0.15)*Math.min(w,h));
    if(c.fillOn!==false)g.fill();if(c.strokeW){g.lineWidth=c.strokeW;g.strokeStyle=c.strokeC||'#fff';g.stroke();}setBox(c,cxp,cyp,w*f.s,h*f.s);return;}
  if(k==='blur'){const w=(c.w??0.4)*W,h=(c.h??0.08)*H;g.save();rrect(g,-w/2,-h/2,w,h,(c.radius??0.2)*Math.min(w,h));g.clip();g.setTransform(1,0,0,1,0,0);g.filter=`blur(${(c.amount??18)*q}px)`;g.globalAlpha=1;g.drawImage(g.canvas,0,0);g.filter='none';
    if(c.tint){g.fillStyle=hexA(c.tint,.25);g.fillRect(0,0,g.canvas.width,g.canvas.height);}g.restore();setBox(c,cxp,cyp,w*f.s,h*f.s);return;}
  if(k==='emoji'){const S=c.size||160;g.font=`${S}px "Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';
    const bob=c.bob?Math.sin(t*3)*S*0.06:0;g.fillText(c.text||'❤️',0,bob);setBox(c,cxp,cyp,S*1.2*f.s,S*1.2*f.s);return;}
  if(k==='progress'){const tot=projDur();const h=c.h??10,y=(c.barY??0.995)*H-cyp;g.translate(-cxp+W/2,0);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(-W/2,y-h/2,W,h);const gr=g.createLinearGradient(-W/2,0,W/2,0);gr.addColorStop(0,c.color||'#53BDEB');gr.addColorStop(1,c.color2||'#A3E635');g.fillStyle=gr;g.fillRect(-W/2,y-h/2,W*clamp(t/tot,0,1),h);return;}
  if(V3_SUBS.includes(k))return drawV3(g,c,t,f,cxp,cyp,q);
  if(k==='cta')return drawCTA(g,c,t,f,cxp,cyp);
  if(k==='quiz')return drawQuiz(g,c,t,f,cxp,cyp);
  if(k==='counter')return drawCounter(g,c,t,f,cxp,cyp);
  if(k==='audiogram')return drawAudiogram(g,c,t,f,cxp,cyp);
  if(k==='phone')return drawPhone(g,c,t,f,cxp,cyp);
  if(k==='confetti')return drawConfetti(g,c,t,f,cxp,cyp);
  if(k==='ticker')return drawTicker(g,c,t,f,cxp,cyp);
  if(k==='lower')return drawLower(g,c,t,f,cxp,cyp);
}
function drawCTA(g,c,t,f,cxp,cyp){const B=P.brand,W=Math.min(P.W,P.H*0.75)*(c.w??0.9);const k=W/972;
  g.font=cssFont(c.font||FH(),800,64*k);const lines=wrapLines(g,B.line||'',W*0.86);
  const lh=78*k,h=(140+70+lines.length*lh+100+120+(B.disc&&c.disc?60:0))*k/k;const H=h;
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=60*k;g.shadowOffsetY=20*k;const gr=g.createLinearGradient(0,-H/2,0,H/2);gr.addColorStop(0,'#141C30');gr.addColorStop(1,'#0B1020');g.fillStyle=gr;rrect(g,-W/2,-H/2,W,H,48*k);g.fill();g.restore();
  g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=2;rrect(g,-W/2,-H/2,W,H,48*k);g.stroke();
  let y=-H/2+50*k;const l1=logoImg('gzt'),l2=logoImg('gzm');const lh1=110*k;
  if(l1.naturalWidth&&l2.naturalWidth){const w1=lh1*l1.naturalWidth/l1.naturalHeight,w2=lh1*l2.naturalWidth/l2.naturalHeight,gap=24*k,tw=w1+w2+gap;g.drawImage(l1,-tw/2,y,w1,lh1);g.drawImage(l2,-tw/2+w1+gap,y,w2,lh1);}
  y+=lh1+40*k;g.textAlign='center';g.textBaseline='middle';
  g.font=cssFont(c.font||FH(),800,64*k);lines.forEach(l=>{g.fillStyle='#F5F7FF';g.fillText(l,0,y+lh/2);y+=lh;});
  g.font=cssFont(c.font||FH(),700,38*k);g.fillStyle='#AEB8D6';g.fillText(B.sub||'',0,y+30*k);y+=80*k;
  // pills
  g.font=cssFont(c.font||FH(),800,40*k);const p1=B.badge||'',p2=B.price||'';const w1=g.measureText(p1).width+60*k,w2=g.measureText(p2).width+60*k,ph=70*k,tw=w1+w2+20*k;
  g.fillStyle=B.c1||'#A3E635';rrect(g,-tw/2,y,w1,ph,ph/2);g.fill();g.fillStyle='#11220A';g.fillText(p1,-tw/2+w1/2,y+ph/2+2*k);
  g.fillStyle='rgba(255,255,255,.08)';rrect(g,-tw/2+w1+20*k,y,w2,ph,ph/2);g.fill();g.strokeStyle='rgba(255,255,255,.22)';g.stroke();g.fillStyle='#F5F7FF';g.fillText(p2,-tw/2+w1+20*k+w2/2,y+ph/2+2*k);
  y+=ph+34*k;g.font=cssFont('Plus Jakarta Sans',700,32*k);g.fillStyle='#D5DCEA';g.fillText(ctaContacts(B),0,y+18*k);y+=50*k;
  if(B.disc&&c.disc){g.font=cssFont(c.font||FH(),600,26*k);g.fillStyle='#7F8AA3';g.fillText(B.disc,0,y+16*k);}
  setBox(c,cxp,cyp,W*f.s,H*f.s);}
function drawLower(g,c,t,f,cxp,cyp){const W=P.W*(c.w??0.82),k=W/880;g.font=cssFont(c.font||FH(),800,54*k);const t1=c.title||'শিরোনাম',t2=c.subt||'';
  const h=(t2?150:100)*k;g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=40*k;g.fillStyle='rgba(13,19,38,.92)';rrect(g,-W/2,-h/2,W,h,28*k);g.fill();g.restore();
  g.fillStyle=P.brand.c1||'#A3E635';rrect(g,-W/2,-h/2,14*k,h,7*k);g.fill();
  g.textAlign='left';g.textBaseline='middle';g.fillStyle='#F5F7FF';g.fillText(t1,-W/2+44*k,t2?-h/2+52*k:0);
  if(t2){g.font=cssFont(c.font||FH(),600,36*k);g.fillStyle='#AEB8D6';g.fillText(t2,-W/2+44*k,-h/2+108*k);}
  setBox(c,cxp,cyp,W*f.s,h*f.s);}

/* ---------- captions ---------- */
function audioClipsOf(asset){return P.clips.filter(c=>c.type==='audio'&&c.asset===asset).sort((a,b)=>a.start-b.start);}
function mapSrc(asset,src){for(const c of audioClipsOf(asset)){const sp=c.speed||1,a=c.in||0,b=a+c.dur*sp;if(src>=a-0.001&&src<b)return {T:c.start+(src-a)/sp,clip:c};}return null;}
function capMapped(c){const out=[];(c.segs||[]).forEach((s,i)=>{if(!String(s.text||'').trim())return;if(c.link){const m=mapSrc(c.link,s.t);if(m)out.push({i,T:m.T,clip:m.clip,seg:s});}else out.push({i,T:c.start+s.t,seg:s});});return out.sort((a,b)=>a.T-b.T);}
function capCards(c){const m=capMapped(c),st=c.style||{};const per=st.perCard||3,cards=[];let cur=null;
  m.forEach((x,j)=>{const prev=m[j-1];const brk=!cur||x.seg.br||cur.items.length>=per||(st.autoBreak!==false&&prev&&/[।!?,;:.]$/.test(prev.seg.text.trim()))||(prev&&x.T-prev.T>3.2)||(prev&&prev.clip!==x.clip);
    if(brk){cur={items:[],start:x.T};cards.push(cur);}cur.items.push(x);});
  cards.forEach((cd,i)=>{const last=cd.items[cd.items.length-1];let end=last.T+(st.hold??1.6);
    if(last.clip)end=Math.min(Math.max(last.T+0.8,last.clip.start+last.clip.dur+0.2),last.T+(st.maxHold??6));else end=Math.min(last.T+(st.maxHold??6),c.start+c.dur);
    if(cards[i+1])end=Math.min(end,cards[i+1].start);cd.end=Math.max(end,cd.start+0.3);});
  return cards;}
function capEnd(c,m){const cards=capCards(c);return cards.length?cards[cards.length-1].end:c.start;}

function capStyle(c){return Object.assign({mode:'pop',font:'@head',weight:800,size:100,color:'#FFFFFF',color2:'#D8E2FF',keyColor:'#A3E635',keyText:'#11220A',keyStyle:'badge',perCard:3,autoBreak:true,y:0.62,boxW:0.86,shadow:true,glow:true,bar:true,dim:true,hold:1.6,maxHold:6,bgBox:false,stroke:0,strokeColor:'#000000'},c.style||{});}
function drawCaption(g,c,t){const st=capStyle(c);const cards=capCards(c);const W=P.W,H=P.H;
  for(const cd of cards){if(t<cd.start-0.02||t>cd.end+0.4)continue;
    const out=ease((t-cd.end)/0.35);
    let S=st.size;const maxW=st.boxW*W,gap=S*0.26;
    // tokens
    const toks=cd.items.map(x=>{const key=!!x.seg.key;return {x,key,txt:x.seg.text};});
    const measure=s=>{g.font=cssFont(st.font,st.weight,s);return toks.map(k=>{const w=g.measureText(k.txt).width;return w+(k.key&&st.keyStyle==='badge'?s*0.56:0);});};
    let ws=measure(S);const mx=Math.max(...ws);if(mx>maxW){S*=maxW/mx;ws=measure(S);}
    if(st.mode==='word'){/* only active token */}
    // lines
    const lines=[];let line=[],lw=0;toks.forEach((k,i)=>{const w=ws[i];if(line.length&&lw+gap+w>maxW){lines.push({items:line,w:lw});line=[];lw=0;}line.push({k,w,i});lw+=(line.length>1?gap:0)+w;});if(line.length)lines.push({items:line,w:lw});
    const lh=S*(st.keyStyle==='badge'?1.42:1.25);const bh=lines.length*lh;const cy=st.y*H-out*S*1.2;
    let act=-1;toks.forEach((k,i)=>{if(t>=k.x.T)act=i;});
    g.save();g.globalAlpha=1-out;if(out>0.01)g.filter=`blur(${out*8*CURQ}px)`;
    if(st.glow){const gr=g.createRadialGradient(W/2,cy,0,W/2,cy,Math.max(maxW*0.6,bh));gr.addColorStop(0,hexA(st.keyColor,.16));gr.addColorStop(0.5,hexA('#53BDEB',.06));gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;const GR=Math.max(maxW*0.6,bh);g.fillRect(W/2-GR,cy-GR,GR*2,GR*2);}
    if(st.bgBox||st.mode==='sub'){const bw=Math.max(...lines.map(l=>l.w))+S*0.8;g.fillStyle='rgba(0,0,0,.55)';rrect(g,W/2-bw/2,cy-bh/2-S*0.25,bw,bh+S*0.5,S*0.3);g.fill();}
    g.textBaseline='middle';g.textAlign='left';g.font=cssFont(st.font,st.weight,S);
    if(st.mode==='word'){if(act>=0){const k=toks[act];const p=(t-k.x.T)/0.35;g.save();g.translate(W/2,cy);const sc=0.6+0.4*back(p);g.scale(sc,sc);g.globalAlpha*=Math.min(1,p*3);drawTok(g,k,-ws[act]/2,0,S,st,true,t);g.restore();}}
    else lines.forEach((ln,li)=>{let x=W/2-ln.w/2;const y=cy-bh/2+lh*(li+0.5);
      ln.items.forEach(({k,w,i})=>{const T=k.x.T;const p=(t-T)/0.42;const isAct=i===act;
        g.save();let a=1,dy=0,sc=1,rot=0;
        if(st.mode==='pop'){if(p<=0){g.restore();x+=w+gap;return;}a=Math.min(1,p*2.5);dy=(1-ease(p))*S*0.55;sc=0.5+0.5*back(p);if(isAct)sc*=1+0.025*Math.sin((t-T)*5);if(st.dim&&!isAct&&!k.key)a*=0.62;if(k.key)rot=((i%2?1:-1)*2.5)*Math.min(1,p);}
        else if(st.mode==='karaoke'){const pin=(t-cd.start)/0.3;a=Math.min(1,pin*2)*(p>0?1:0.32);if(isAct){sc=1+0.06*Math.max(0,1-p*0.6);}}
        else if(st.mode==='sub'){const pin=(t-cd.start)/0.25;a=Math.min(1,pin*2)*(p>0?1:0.55);}
        else if(st.mode==='type'){if(p<=0){g.restore();x+=w+gap;return;}}
        g.globalAlpha*=a;g.translate(x+w/2,y+dy);g.rotate(rot*Math.PI/180);g.scale(sc,sc);
        let reveal=1;if(st.mode==='type'){const nx=toks[i+1]?toks[i+1].x.T:T+0.6;reveal=clamp((t-T)/Math.max(0.15,Math.min(0.7,nx-T)),0,1);}
        drawTok(g,k,-w/2,0,S,st,isAct&&(st.mode==='karaoke'||st.mode==='sub'),t,reveal,w);g.restore();x+=w+gap;});});
    if(st.bar){const bw=Math.min(300,maxW*0.4),p=clamp((t-cd.start)/(cd.end-cd.start),0,1),by=cy+bh/2+S*0.45;g.fillStyle='rgba(255,255,255,.12)';rrect(g,W/2-bw/2,by,bw,8,4);g.fill();const gr=g.createLinearGradient(W/2-bw/2,0,W/2+bw/2,0);gr.addColorStop(0,'#53BDEB');gr.addColorStop(1,st.keyColor);g.fillStyle=gr;rrect(g,W/2-bw/2,by,bw*p,8,4);g.fill();}
    g.restore();
    BOX[c.id]={x:W/2-maxW/2,y:cy-bh/2,w:maxW,h:bh,cx:W/2,cy,rot:0};
  }}
function drawTok(g,k,x0,y,S,st,activeColor,t,reveal=1,w){let txt=k.txt;if(reveal<1){const gs=graphemes(txt);txt=gs.slice(0,Math.ceil(gs.length*reveal)).join('');}
  const badge=k.key&&st.keyStyle==='badge';
  if(badge){const bw=g.measureText(k.txt).width+S*0.56,h=S*1.18;g.save();g.shadowColor=hexA(st.keyColor,.45);g.shadowBlur=S*0.35;g.shadowOffsetY=S*0.08;const gr=g.createLinearGradient(x0,-h/2,x0+bw,h/2);gr.addColorStop(0,lighten(st.keyColor,.25));gr.addColorStop(.55,st.keyColor);gr.addColorStop(1,darken(st.keyColor,.18));g.fillStyle=gr;rrect(g,x0,y-h/2+S*0.02,bw,h,S*0.26);g.fill();g.restore();
    g.fillStyle=st.keyText;g.fillText(txt,x0+S*0.28,y+S*0.02);return;}
  let fill;if(k.key&&st.keyStyle==='color')fill=st.keyColor;else if(activeColor)fill=st.keyColor;else{const gr=g.createLinearGradient(0,y-S/2,0,y+S/2);gr.addColorStop(0,st.color);gr.addColorStop(1,st.color2||st.color);fill=gr;}
  if(st.shadow){g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=S*0.3;g.shadowOffsetY=S*0.07;g.fillStyle=fill;g.fillText(txt,x0,y);g.restore();}
  if(st.stroke){g.lineJoin='round';g.lineWidth=st.stroke*S*0.06;g.strokeStyle=st.strokeColor;g.strokeText(txt,x0,y);}
  g.fillStyle=fill;g.fillText(txt,x0,y);}
function lighten(h,a){return mix(h,'#ffffff',a);}function darken(h,a){return mix(h,'#000000',a);}
function mix(h1,h2,a){const p=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255];};const x=p(h1),y=p(h2);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*a).toString(16).padStart(2,'0')).join('');}

/* ---------- overlay (selection, safe zone) ---------- */
function drawOverlay(){const r=window.devicePixelRatio||1,W=ov.width,H=ov.height;ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,W,H);if(UI.exporting)return;const s=W/P.W;
  if($('#safe').checked){ox.save();ox.fillStyle='rgba(248,113,113,.10)';ox.strokeStyle='rgba(248,113,113,.6)';ox.setLineDash([6*r,5*r]);
    if(P.ratio==='9:16'){ox.fillRect(0,0,W,P.H*0.13*s);ox.fillRect(0,H-P.H*0.2*s,W,P.H*0.2*s);ox.fillRect(W-P.W*0.16*s,P.H*0.45*s,P.W*0.16*s,P.H*0.35*s);ox.strokeRect(P.W*0.06*s,P.H*0.13*s,P.W*0.78*s,P.H*0.67*s);}
    else ox.strokeRect(W*0.05,H*0.05,W*0.9,H*0.9);ox.restore();}
  for(const id of UI.sel){const b=BOX[id];if(!b)continue;ox.save();ox.translate(b.cx*s,b.cy*s);ox.rotate((b.rot||0)*Math.PI/180);ox.strokeStyle='#A3E635';ox.lineWidth=2*r;ox.setLineDash([]);ox.strokeRect(-b.w*s/2,-b.h*s/2,b.w*s,b.h*s);
    ox.fillStyle='#fff';for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ox.beginPath();ox.arc(x*b.w*s/2,y*b.h*s/2,5*r,0,6.283);ox.fill();}ox.restore();}
}

/* ================= WhatsApp chat scene ================= */
const WA_ICON={
 back:new Path2D('M19 12H5 M12 19l-7-7 7-7'),
 mic:new Path2D('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10a7 7 0 0 0 14 0 M12 17v4'),
 dots:null};
function waBars(a,n=42){const key='bars'+n;if(a[key])return a[key];const pk=a.peaks;if(!pk)return new Array(n).fill(.3);const out=[];let mx=0;
  for(let i=0;i<n;i++){let m=0;const s=Math.floor(i/n*pk.length),e=Math.floor((i+1)/n*pk.length);for(let j=s;j<e;j++)m+=pk[j];m/= Math.max(1,e-s);out.push(m);mx=Math.max(mx,m);}
  a[key]=out.map(v=>Math.max(0.12,Math.min(1,Math.pow(v/(mx||1),0.8))));return a[key];}
function waVoices(c){let ids=c.voices&&c.voices.length?c.voices:[...new Set(P.clips.filter(x=>x.type==='audio'&&trackById(x.track)&&trackById(x.track).role==='voice').sort((a,b)=>a.start-b.start).map(x=>x.asset))];
  return ids.filter(id=>A[id]).map(id=>{const cl=audioClipsOf(id);if(!cl.length)return null;const S=Math.min(...cl.map(x=>x.start)),E=Math.max(...cl.map(x=>x.start+x.dur));return {id,S,E,D:E-S,a:A[id]};}).filter(Boolean);}
function waStroke(g,path,x,y,s,color,w=2.4){g.save();g.translate(x,y);g.scale(s/24,s/24);g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(path);g.restore();}
function drawWA(g,c,t,f){const W=P.W,H=P.H;const k=Math.min(W/1080,H/1920*1.0)||1;const sc=W/1080;
  g.save();g.globalAlpha=clamp(f.a,0,1);
  // wall
  g.fillStyle=c.wall||'#0B141A';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.035)';const s=46*sc;for(let y=s/2;y<H;y+=s)for(let x=s/2;x<W;x+=s){g.beginPath();g.arc(x,y,2.2*sc,0,6.283);g.fill();}
  // header
  const hh=170*sc;g.fillStyle='#1F2C34';g.fillRect(0,0,W,hh);
  waStroke(g,WA_ICON.back,26*sc,hh/2+15*sc-22*sc,44*sc,'#E9EDEF',2.4);
  const av=96*sc,ax=86*sc,ay=hh/2+15*sc-av/2;g.fillStyle='#0D1326';g.beginPath();g.arc(ax+av/2,ay+av/2,av/2,0,6.283);g.fill();g.strokeStyle='#2A3942';g.lineWidth=3*sc;g.stroke();
  const lg=logoImg(c.avatar||'gzm');if(lg.naturalWidth){const lh=av*0.78,lw=lh*lg.naturalWidth/lg.naturalHeight;g.save();g.beginPath();g.arc(ax+av/2,ay+av/2,av/2,0,6.283);g.clip();g.drawImage(lg,ax+av/2-lw/2,ay+av/2-lh/2,lw,lh);g.restore();}
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#E9EDEF';g.font=cssFont(c.font||FH(),700,40*sc);g.fillText(c.group||'চবি B2 + ইবি D ভর্তি প্রস্তুতি',ax+av+22*sc,hh/2-6*sc);
  g.fillStyle='#8696A0';g.font=cssFont(c.font||FH(),600,27*sc);g.fillText(c.gsub||'only admins can send messages',ax+av+22*sc,hh/2+34*sc);
  g.fillStyle='#E9EDEF';for(let i=-1;i<=1;i++){g.beginPath();g.arc(W-50*sc,hh/2+15*sc+i*14*sc,3.4*sc,0,6.283);g.fill();}
  // chip
  let vs=waVoices(c);if(!vs.length&&c.demo){const db=n=>Array.from({length:42},(_,i)=>0.25+0.75*Math.abs(Math.sin(i*0.9+n)*Math.cos(i*0.37+n*2)));vs=[{S:c.start+1.2,E:c.start+6.2,D:5,a:{bars42:db(1)}},{S:c.start+7,E:c.start+11.5,D:4.5,a:{bars42:db(2)}}];}const first=vs[0];const chipT=c.chip||'ক্লাসের ঘোষণা';g.font=cssFont(c.font||FH(),700,44*sc);const cw=g.measureText(chipT).width+34*sc+60*sc,ch=72*sc,cy=236*sc;
  const ca=ease((t-c.start-0.2)/0.5);g.save();g.globalAlpha*=ca;g.fillStyle='#1F2C34';g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=14*sc;rrect(g,W/2-cw/2,cy,cw,ch,20*sc);g.fill();g.restore();
  g.save();g.globalAlpha*=ca;waStroke(g,WA_ICON.mic,W/2-cw/2+30*sc,cy+ch/2-17*sc,34*sc,'#A3E635',2.2);g.fillStyle='#E9EDEF';g.textAlign='left';g.fillText(chipT,W/2-cw/2+76*sc,cy+ch/2+2*sc);g.restore();
  // bubbles
  let y=cy+130*sc;const bw=960*sc,bx=W-34*sc-bw,bh=(c.tr?0:0)+150*sc;const reacts=c.reacts||['❤️🔥😍👍','🤲❤️💯😂','👍✨🎉','❤️'];const times=c.times||['4:58 PM','4:59 PM','5:00 PM','5:01 PM'];
  vs.forEach((v,i)=>{const appear=i===0?Math.max(c.start+0.4,v.S-0.6):v.S-0.6;if(t<appear)return;const a=ease((t-appear)/0.45),b=back((t-appear)/0.45);
    g.save();g.globalAlpha*=a;g.translate(bx+bw,y);g.scale(0.92+0.08*b,0.92+0.08*b);g.translate(-(bx+bw),-y+(1-a)*60*sc);
    g.fillStyle=c.bubble||'#005C4B';g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=10*sc;g.shadowOffsetY=3*sc;rrect(g,bx,y,bw,bh,28*sc);g.fill();g.shadowColor='transparent';
    g.beginPath();g.moveTo(bx+bw-20*sc,y);g.lineTo(bx+bw+18*sc,y);g.lineTo(bx+bw,y+22*sc);g.closePath();g.fill();
    const p=clamp((t-v.S)/v.D,0,1),playing=t>=v.S&&t<v.E;
    // play/pause
    const px=bx+30*sc,py=y+50*sc;g.fillStyle='#E9EDEF';if(playing){rrect(g,px+8*sc,py-24*sc,13*sc,48*sc,3*sc);g.fill();rrect(g,px+33*sc,py-24*sc,13*sc,48*sc,3*sc);g.fill();}else{g.beginPath();g.moveTo(px+10*sc,py-26*sc);g.lineTo(px+50*sc,py);g.lineTo(px+10*sc,py+26*sc);g.closePath();g.fill();}
    // wave
    const wx=px+88*sc,ww=bw-88*sc-30*sc-150*sc,bars=waBars(v.a,42),n=bars.length,gap=5*sc,bwid=(ww-gap*(n-1))/n;
    bars.forEach((h,j)=>{const hh2=Math.max(8*sc,h*78*sc);g.fillStyle=(j+0.5)/n<=p?'#53BDEB':'rgba(233,237,239,.38)';rrect(g,wx+j*(bwid+gap),py-hh2/2,bwid,hh2,4*sc);g.fill();});
    g.fillStyle='#53BDEB';g.beginPath();g.arc(wx+p*ww,py,14*sc,0,6.283);g.fill();
    // avatar
    const avx=bx+bw-30*sc-104*sc,avy=py-52*sc;g.fillStyle='#0D1326';g.beginPath();g.arc(avx+52*sc,avy+52*sc,52*sc,0,6.283);g.fill();const l2=logoImg(c.bavatar||'gzt');if(l2.naturalWidth){const lh=70*sc,lw=lh*l2.naturalWidth/l2.naturalHeight;g.drawImage(l2,avx+52*sc-lw/2,avy+52*sc-lh/2,lw,lh);}
    g.fillStyle=c.bubble||'#005C4B';g.beginPath();g.arc(avx+14*sc,avy+92*sc,20*sc,0,6.283);g.fill();waStroke(g,WA_ICON.mic,avx+2*sc,avy+80*sc,24*sc,'#53BDEB',2.6);
    // meta
    g.font=cssFont('Inter',600,29*sc);g.fillStyle='rgba(233,237,239,.72)';g.textAlign='left';g.fillText(fmtT(t<v.S||t>=v.E?v.D:t-v.S,0),wx,y+bh-26*sc);
    g.textAlign='right';const tm=times[i%times.length];g.fillText(tm,bx+bw-70*sc,y+bh-26*sc);g.fillStyle='#53BDEB';g.font=cssFont('Inter',700,28*sc);g.fillText('✓✓',bx+bw-26*sc,y+bh-26*sc);
    g.restore();
    // reaction
    const rt=v.E+0.3;if(t>=rt&&reacts[i]){const k2=(t-rt)/0.5;const rx=W-80*sc;g.save();g.font=`${46*sc}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`;const txt=reacts[i];const tw=g.measureText(txt).width+40*sc,th=66*sc;
      g.translate(rx-tw/2,y+bh-6*sc+th/2);g.scale(back(k2),back(k2));g.globalAlpha*=Math.min(1,k2*3);g.fillStyle='#1F2C34';g.strokeStyle=c.wall||'#0B141A';g.lineWidth=8*sc;rrect(g,-tw/2,-th/2,tw,th,th/2);g.stroke();g.fill();g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,2*sc);g.restore();}
    y+=bh+86*sc;});
  // input bar
  g.fillStyle='#1F2C34';g.fillRect(0,H-150*sc,W,150*sc);g.fillStyle='#8696A0';g.font=cssFont(c.font||FH(),600,30*sc);g.textAlign='center';g.fillText(c.gsub||'only admins can send messages',W/2,H-75*sc);
  g.restore();BOX[c.id]={x:0,y:0,w:W,h:H,cx:W/2,cy:H/2,rot:0};}

/* ================= timeline ================= */
const ts=$('#ts'),rows=$('#rows'),thl=$('#thl');
const pps=()=>UI.zoom;
const TCOL={visual:'#8B7CF6',audio:'#53BDEB',voice:'#A3E635',music:'#F472B6',sfx:'#FBBF24'};
function trackColor(tr){return tr.kind==='visual'?TCOL.visual:(TCOL[tr.role]||TCOL.audio);}
function tlWidth(){return Math.max(projDur()+20,ts.clientWidth/pps())*pps();}
function clipName(c){const a=A[c.asset];switch(c.type){case'audio':case'video':case'image':return a?a.name:'(ফাইল নেই)';case'text':return '🅣 '+(c.text||'').replace(/\n/g,' ');case'caption':return '💬 ক্যাপশন'+(c.link&&A[c.link]?' · '+A[c.link].name:'');case'color':return '🎨 ব্যাকগ্রাউন্ড';case'overlay':return ({logo:'🏷 লোগো',image:'🖼 ছবি',shape:'⬛ শেপ',blur:'🌫 ঝাপসা বক্স',emoji:(c.text||'')+' স্টিকার',progress:'▬ প্রগ্রেস বার',cta:'📣 CTA কার্ড',lower:'🪪 লোয়ার থার্ড',wa:'💬 হোয়াটসঅ্যাপ দৃশ্য',quiz:'❓ কুইজ',counter:'🔢 কাউন্টার',audiogram:'🎧 অডিওগ্রাম',phone:'📱 ফোন মকআপ',confetti:'🎉 কনফেটি',ticker:'📰 নিউজ টিকার',arrow:'➜ তীর',scribble:'〰 হাতে আঁকা দাগ',bubble:'💭 কথার বাবল',checklist:'☑ চেকলিস্ট',stars:'⭐ রেটিং',price:'🏷 দাম/অফার',social:'🔗 সোশ্যাল',follow:'👆 ফলো বোতাম',qr:'▦ QR কোড',frame:'▢ ফ্রেম বর্ডার',timer:'⏱ টাইমার',grain:'🎞 ফিল্ম গ্রেইন',leak:'🌅 লাইট লিক'})[c.sub]||'এলিমেন্ট';}return c.type;}

function renderTL(){
  const W=tlWidth();$('#tin').style.width=W+'px';
  thl.innerHTML='';rows.innerHTML='';
  P.tracks.forEach((tr,ti)=>{const h=tr.h||(tr.kind==='audio'?62:54);
    const hd=document.createElement('div');hd.className='thd';hd.style.setProperty('--h',h+'px');hd.dataset.id=tr.id;
    const col=trackColor(tr);
    hd.innerHTML=`<span class="bar" style="background:${col}"></span><input class="tn" value="${esc(tr.name)}" spellcheck="false">
      ${tr.kind==='audio'?`<button class="tb2 ${tr.mute?'off':''}" data-a="mute" title="মিউট">${tr.mute?'🔇':'🔊'}</button><button class="tb2 ${tr.solo?'on':''}" data-a="solo" title="শুধু এটা শোনো" style="${tr.solo?'color:var(--amber)':''}">S</button>`:`<button class="tb2 ${tr.hide?'off':''}" data-a="hide" title="লুকাও/দেখাও">${tr.hide?'🙈':'👁'}</button>`}
      <button class="tb2" data-a="lock" title="লক">${tr.lock?'🔒':'🔓'}</button><button class="tb2" data-a="menu" title="আরো">⋮</button>`;
    hd.querySelector('.tn').onchange=e=>{tr.name=e.target.value;commit();};
    hd.querySelectorAll('button').forEach(b=>b.onclick=e=>{const a=b.dataset.a;if(a==='mute')tr.mute=!tr.mute;if(a==='solo')tr.solo=!tr.solo;if(a==='hide')tr.hide=!tr.hide;if(a==='lock')tr.lock=!tr.lock;
      if(a==='menu')return trackMenu(tr,e);commit();renderTL();draw();restartPlay();});
    hd.oncontextmenu=e=>{e.preventDefault();trackMenu(tr,e);};
    hd.onclick=e=>{if(e.target.tagName==='DIV'||e.target.classList.contains('thd')){UI.track=tr.id;renderTL();}};
    if(UI.track===tr.id)hd.style.background='rgba(255,255,255,.035)';
    thl.appendChild(hd);
    const row=document.createElement('div');row.className='trk '+tr.kind;row.style.setProperty('--h',h+'px');row.dataset.id=tr.id;if(tr.lock)row.style.opacity=.55;if(tr.hide||tr.mute)row.style.filter='grayscale(.7) brightness(.8)';
    for(const c of P.clips.filter(c=>c.track===tr.id))row.appendChild(clipEl(c,tr,h));
    row.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('gz/asset')){e.preventDefault();row.classList.add('drop-ok');}});
    row.addEventListener('dragleave',()=>row.classList.remove('drop-ok'));
    row.addEventListener('drop',e=>{row.classList.remove('drop-ok');const id=e.dataTransfer.getData('gz/asset');if(!id)return;e.preventDefault();const r=ts.getBoundingClientRect();const t=(e.clientX-r.left+ts.scrollLeft)/pps();addAssetToTL(id,Math.max(0,t),tr.id);});
    rows.appendChild(row);});
  drawRuler();updatePlayhead();drawMarkers();
  $('#tSnap').classList.toggle('on',UI.snap);$('#tRipple').classList.toggle('on',UI.ripple);
  const n=UI.sel.size;$('#selInfo').textContent=n?`${bn(n)}টি নির্বাচিত`:'';
}
function clipEl(c,tr,h){const sp=clipSpan(c);const el=document.createElement('div');
  const vtype=c.type==='audio'&&tr.role==='voice'?'voice':c.type;el.className='clip c-'+vtype+(UI.sel.has(c.id)?' sel':'');el.dataset.id=c.id;
  el.style.left=sp[0]*pps()+'px';el.style.width=Math.max(4,(sp[1]-sp[0])*pps())+'px';
  const a=A[c.asset];
  if((c.type==='image'&&a)||(c.type==='video'&&a&&a.thumb)){el.style.backgroundImage=`linear-gradient(180deg,rgba(20,14,36,.55),rgba(20,14,36,.85)),url(${c.type==='image'?a.url:a.thumb})`;el.style.backgroundSize=`auto 100%`;el.style.backgroundRepeat='repeat-x';}
  if(c.type==='color'){el.style.background=`linear-gradient(90deg,${c.c1},${c.c2||c.c1})`;}
  const fxs=[];if(c.speed&&c.speed!==1)fxs.push(c.speed+'x');if(c.clean)fxs.push('✨');if(c.fadeIn||c.fadeOut)fxs.push('◢◣');if(c.vol!=null&&c.vol!==1&&(c.type==='audio'||c.type==='video'))fxs.push(Math.round(c.vol*100)+'%');if(c.mute)fxs.push('🔇');if(c.link)fxs.push('🔗');
  el.innerHTML=`<div class="cl">${esc(clipName(c))}<small>${fmtT(sp[1]-sp[0])}</small></div>${fxs.length?`<div class="fx">${fxs.join(' ')}</div>`:''}${c.type==='caption'&&c.link?'':'<div class="hd l"></div><div class="hd r"></div>'}`;
  if((c.type==='audio'||c.type==='video')&&a&&a.peaks){const cvw=document.createElement('canvas');el.insertBefore(cvw,el.firstChild);requestAnimationFrame(()=>drawWave(cvw,c,a,h-10));}
  if(c.type==='caption'){const tk=document.createElement('div');tk.className='ticks';const m=capMapped(c);tk.innerHTML=m.map(x=>`<i class="${x.seg.key?'k':''}" style="left:${(x.T-sp[0])*pps()}px"></i>`).join('');el.appendChild(tk);}
  el.addEventListener('pointerdown',e=>clipDown(e,c,el));
  el.addEventListener('dblclick',()=>{if(c.type==='caption'){UI.capClip=c.id;UI.capAsset=c.link;setTab('caption');}});
  el.addEventListener('contextmenu',e=>{e.preventDefault();if(!UI.sel.has(c.id)){UI.sel=new Set([c.id]);renderTL();renderInspector();drawOverlay();}clipMenu(c,e);});
  return el;}
function drawWave(cvw,c,a,h){const w=cvw.parentElement.clientWidth;if(!w)return;const r=window.devicePixelRatio||1;cvw.width=Math.min(16000,w*r);cvw.height=h*r;const g=cvw.getContext('2d');g.scale(r,r);
  const sp=c.speed||1,in0=c.in||0,pk=a.peaks,mid=h/2+6,amp=h/2-9;g.fillStyle=c.type==='video'?'rgba(200,180,255,.55)':'rgba(190,235,255,.62)';
  const vol=Math.min(2,c.vol??1);
  for(let x=0;x<w;x+=2){const s0=in0+(x/pps())*sp,s1=in0+((x+2)/pps())*sp;let m=0;for(let i=Math.floor(s0*PK);i<Math.ceil(s1*PK)&&i<pk.length;i++)m=Math.max(m,pk[i]);
    let k=1;const tt=x/pps();if(c.fadeIn&&tt<c.fadeIn)k=tt/c.fadeIn;if(c.fadeOut&&tt>c.dur-c.fadeOut)k=(c.dur-tt)/c.fadeOut;const v=Math.max(0.5,Math.min(1,m*vol*k)*amp);g.fillRect(x,mid-v,1.4,v*2);}}

function drawRuler(){const c=$('#rc'),W=tlWidth(),r=window.devicePixelRatio||1;c.width=Math.min(32000,W*r);c.height=28*r;c.style.width=Math.min(32000/r,W)+'px';const g=c.getContext('2d');g.scale(r,r);g.clearRect(0,0,W,28);
  const steps=[0.1,0.2,0.5,1,2,5,10,15,30,60,120];let st=steps.find(s=>s*pps()>=70)||120;const minor=st/5;
  g.font='600 10.5px Inter';g.fillStyle='#6B778A';g.strokeStyle='rgba(255,255,255,.14)';g.beginPath();
  for(let t=0;t*pps()<W;t+=minor){const x=Math.round(t*pps())+.5;const major=Math.abs(t/st-Math.round(t/st))<1e-6;g.moveTo(x,major?12:20);g.lineTo(x,28);if(major)g.fillText(fmtT(t,st<1?1:0).replace(/\.0$/,''),x+4,11);}g.stroke();}
function drawMarkers(){$$('#ruler .mk').forEach(m=>m.remove());(P.markers||[]).forEach((t,i)=>{const m=document.createElement('div');m.className='mk';m.style.left=t*pps()+'px';m.title='মার্কার '+bn(i+1)+' · ডাবল-ক্লিকে মুছো';m.ondblclick=e=>{e.stopPropagation();toTrash({kind:'marker',label:'মার্কার '+fmtT(t),time:t});P.markers.splice(i,1);commit();renderTL();};$('#ruler').appendChild(m);});}
function updatePlayhead(){const x=UI.t*pps();$('#phd').style.left=x+'px';
  if(UI.playing){const vl=ts.scrollLeft,vw=ts.clientWidth;if(x>vl+vw-80||x<vl)ts.scrollLeft=Math.max(0,x-120);}updateTC();}
function updateTC(){$('#tc').innerHTML=`${fmtT(UI.t)} <span>/ ${fmtT(projDur())}</span>`;}
ts.addEventListener('scroll',()=>{thl.style.transform=`translateY(${-ts.scrollTop}px)`;});

/* ruler & empty-space scrubbing */
function tAt(e){const r=ts.getBoundingClientRect();return Math.max(0,(e.clientX-r.left+ts.scrollLeft)/pps());}
$('#ruler').addEventListener('pointerdown',e=>{const was=UI.playing;if(was)stop();seek(snapT(tAt(e),null,true));const mv=ev=>seek(snapT(tAt(ev),null,true));const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(was)play();};addEventListener('pointermove',mv);addEventListener('pointerup',up);});
rows.addEventListener('pointerdown',e=>{if(e.target.closest('.clip'))return;const tr=e.target.closest('.trk');if(tr)UI.track=tr.dataset.id;UI.sel.clear();seek(tAt(e));renderTL();renderInspector();drawOverlay();});
ts.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const t=tAt(e);const v=+$('#zoom').value-Math.sign(e.deltaY)*4;setZoom(v,t,e.clientX-ts.getBoundingClientRect().left);}},{passive:false});
function setZoom(v,anchorT,anchorX){v=clamp(v,0,100);$('#zoom').value=v;$('#zoom').style.setProperty('--p',v+'%');const at=anchorT??UI.t,ax=anchorX??(UI.t*pps()-ts.scrollLeft);UI.zoom=4*Math.pow(1.05,v);renderTL();ts.scrollLeft=Math.max(0,at*pps()-ax);}

/* snapping */
function snapPoints(excl){const pts=[0,UI.t,...(P.markers||[])];for(const c of P.clips){if(excl&&excl.has(c.id))continue;const s=clipSpan(c);pts.push(s[0],s[1]);}return pts;}
function snapT(t,excl,force){if(!UI.snap&&!force)return t;const th=8/pps();let best=t,bd=th;for(const p of snapPoints(excl)){const d=Math.abs(p-t);if(d<bd){bd=d;best=p;}}showSnap(best!==t?best:null);return best;}
function showSnap(t){const l=$('#snapln');if(t==null){l.style.display='none';return;}l.style.display='block';l.style.left=t*pps()+'px';}

/* clip drag / trim */
function clipDown(e,c,el){if(e.button!==0)return;e.stopPropagation();longPress(e,ev=>{UI.sel=new Set([c.id]);renderTL();renderInspector();clipMenu(c,ev);});const tr=trackById(c.track);
  if(e.shiftKey||e.ctrlKey||e.metaKey){UI.sel.has(c.id)?UI.sel.delete(c.id):UI.sel.add(c.id);}else if(!UI.sel.has(c.id))UI.sel=new Set([c.id]);
  UI.track=c.track;renderInspector();drawOverlay();$$('.clip').forEach(x=>x.classList.toggle('sel',UI.sel.has(x.dataset.id)));
  if(tr.lock)return toast('ট্র্যাকটা লক করা আছে');
  const mode=e.target.classList.contains('hd')?(e.target.classList.contains('l')?'L':'R'):'M';
  if(mode==='M'&&c.type==='caption'&&c.link){return;}
  const x0=e.clientX,y0=e.clientY;const sel=[...UI.sel].map(clipById).filter(x=>x&&!(x.type==='caption'&&x.link)&&!trackById(x.track).lock);
  const orig=sel.map(x=>({c:x,start:x.start,dur:x.dur,in:x.in||0,track:x.track,segs:x.segs?deep(x.segs):null}));const o=orig.find(x=>x.c===c)||{c,start:c.start,dur:c.dur,in:c.in||0};
  let moved=false;const excl=new Set(UI.sel);
  const mv=ev=>{const dx=(ev.clientX-x0)/pps();if(!moved&&Math.abs(ev.clientX-x0)<3&&Math.abs(ev.clientY-y0)<3)return;moved=true;
    if(mode==='M'){let ns=o.start+dx;const sn=snapT(ns,excl);if(sn!==ns)ns=sn;else{const se=snapT(ns+o.dur,excl);ns=se-o.dur;}let d=ns-o.start;d=Math.max(d,-Math.min(...orig.map(x=>x.start)));
      orig.forEach(x=>{x.c.start=x.start+d;});
      // vertical move (single kind)
      const row=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.trk');if(row){const nt=trackById(row.dataset.id);if(nt&&!nt.lock&&nt.kind===trackById(o.track||c.track).kind&&orig.length===1)c.track=nt.id;}}
    else if(mode==='L'){const sp=c.speed||1;let ns=snapT(o.start+dx,excl);let d=ns-o.start;const media=c.type==='audio'||c.type==='video';
      if(media)d=Math.max(d,-o.in/sp);d=Math.min(d,o.dur-0.05);d=Math.max(d,-o.start);c.start=o.start+d;c.dur=o.dur-d;if(media)c.in=o.in+d*sp;
      if(c.type==='caption'&&o.segs)c.segs.forEach((s,i)=>s.t=o.segs[i].t-d);}
    else{let ne=snapT(o.start+o.dur+dx,excl);let nd=ne-o.start;const sp=c.speed||1;if((c.type==='audio'||c.type==='video')&&A[c.asset])nd=Math.min(nd,(A[c.asset].dur-(c.in||0))/sp);c.dur=Math.max(0.05,nd);}
    lightTL();draw();};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);showSnap(null);if(moved){commit();renderTL();renderInspector();draw();restartPlay();}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);}
function lightTL(){ // fast position refresh during drag
  if(P.clips.some(c=>!rows.querySelector(`.trk[data-id="${c.track}"] .clip[data-id="${c.id}"]`)))return renderTL();
  for(const c of P.clips){const el=rows.querySelector(`.clip[data-id="${c.id}"]`);if(!el)continue;const sp=clipSpan(c);el.style.left=sp[0]*pps()+'px';el.style.width=Math.max(4,(sp[1]-sp[0])*pps())+'px';const s=el.querySelector('.cl small');if(s)s.textContent=fmtT(sp[1]-sp[0]);}
  for(const c of P.clips)if(c.type==='caption'){const el=rows.querySelector(`.clip[data-id="${c.id}"]`);if(el){const sp=clipSpan(c);const tk=el.querySelector('.ticks');if(tk)tk.innerHTML=capMapped(c).map(x=>`<i class="${x.seg.key?'k':''}" style="left:${(x.T-sp[0])*pps()}px"></i>`).join('');}}
}

/* ---------- clip operations ---------- */
function freeStart(trackId,start,dur,ignore){let s=start,guard=0;while(guard++<200){const hit=P.clips.find(c=>c.track===trackId&&c.id!==ignore&&!(c.type==='caption'&&c.link)&&s<c.start+c.dur-1e-3&&s+dur>c.start+1e-3);if(!hit)return s;s=hit.start+hit.dur;}return s;}
function pickTrack(kind,role){if(UI.track){const t=trackById(UI.track);if(t&&t.kind===kind&&(!role||t.role===role||kind==='visual'))return t.id;}
  let t=P.tracks.find(t=>t.kind===kind&&(!role||t.role===role));if(!t)t=P.tracks.find(t=>t.kind===kind);if(!t){t={id:uid(),kind,name:kind==='audio'?'অডিও':'ভিজ্যুয়াল',role};kind==='audio'?P.tracks.push(t):P.tracks.unshift(t);}return t.id;}
function overlaps(trackId,a,b,ignore){return P.clips.some(x=>x.track===trackId&&x.id!==ignore&&(()=>{const s=clipSpan(x);return a<s[1]-1e-3&&b>s[0]+1e-3;})());}
function placeNoOverlap(c){if(c.type==='color'||(c.type==='caption'&&c.link)||!trackById(c.track)||trackById(c.track).kind!=='visual')return;const sp=clipSpan(c);if(!overlaps(c.track,sp[0],sp[1],c.id))return;
  const vt=P.tracks.filter(t=>t.kind==='visual');const i0=vt.findIndex(t=>t.id===c.track);const order=[];for(let i=i0-1;i>=0;i--)order.push(vt[i]);for(let i=i0+1;i<vt.length-1;i++)order.push(vt[i]);
  const free=order.find(t=>!t.lock&&!overlaps(t.id,sp[0],sp[1],c.id));if(free){c.track=free.id;return;}
  const nt={id:uid(),kind:'visual',name:'ভিজ্যুয়াল '+bn(vt.length+1)};P.tracks.splice(P.tracks.indexOf(trackById(c.track)),0,nt);c.track=nt.id;}
function addClip(c,{select=true,free=true}={}){c.id=c.id||uid();if(free&&!(c.type==='caption'&&c.link))c.start=freeStart(c.track,c.start,c.dur);else placeNoOverlap(c);P.clips.push(c);if(select)UI.sel=new Set([c.id]);commit();renderTL();renderInspector();
  if(!UI.playing&&c.type!=='audio'&&!(c.type==='caption')&&UI.t>=c.start-0.01&&UI.t<c.start+(c.tdur??0.45)){UI.t=Math.min(c.start+c.dur-0.01,c.start+(c.tdur??0.45)+0.02);syncVideos(false);updatePlayhead();}
  draw();restartPlay();return c;}
function addAssetToTL(id,t,trackId,role){const a=A[id];if(!a)return;t=t??UI.t;
  if(a.kind==='audio'){const tk=trackId&&trackById(trackId).kind==='audio'?trackId:pickTrack('audio',role||(/sfx/i.test(a.name)?'sfx':'voice'));return addClip({type:'audio',track:tk,asset:id,start:t,dur:a.dur,in:0,speed:1,vol:1,pitch:true});}
  const tk=trackId&&trackById(trackId).kind==='visual'?trackId:pickTrack('visual');
  if(a.kind==='image')return addClip({type:'image',track:tk,asset:id,start:t,dur:4,fit:'cover',kb:'in',x:.5,y:.5,scale:1,tin:'fade',tout:'none',tdur:.4});
  if(a.kind==='video')return addClip({type:'video',track:tk,asset:id,start:t,dur:a.dur,in:0,speed:1,vol:1,fit:'cover',x:.5,y:.5,scale:1,tin:'none',tout:'none',tdur:.4});}
function splitAt(t){let targets=[...UI.sel].map(clipById).filter(Boolean);if(!targets.length)targets=P.clips.filter(c=>!trackById(c.track).lock&&!(c.type==='caption'&&c.link));
  let n=0;for(const c of targets){if(c.type==='caption'&&c.link)continue;if(!(t>c.start+0.02&&t<c.start+c.dur-0.02))continue;const c2=deep(c);c2.id=uid();const d=t-c.start;c2.start=t;c2.dur=c.dur-d;c.dur=d;
    if(c.type==='audio'||c.type==='video')c2.in=(c.in||0)+d*(c.speed||1);
    if(c.type==='audio'){c.fadeOut=0;c2.fadeIn=0;}
    if(c.type==='caption'){c.segs=c.segs.filter(s=>s.t<d);c2.segs=c2.segs.filter(s=>s.t>=d).map(s=>(s.t-=d,s));}
    P.clips.push(c2);n++;}
  if(!n)return toast('প্লেহেডের নিচে কাটার মতো কিছু নেই');commit();renderTL();draw();toast(`✂ ${bn(n)}টি অংশ কাটা হলো`);restartPlay();}
function deleteSel(ripple=UI.ripple){const del=[...UI.sel].map(clipById).filter(c=>c&&!trackById(c.track).lock);if(!del.length)return;toTrash({kind:'clips',label:del.length===1?clipName(del[0]):`${bn(del.length)}টি অংশ`,clips:deep(del)});
  for(const c of del){P.clips=P.clips.filter(x=>x!==c);if(ripple&&!(c.type==='caption'&&c.link)){const end=c.start+c.dur;for(const x of P.clips)if(x.track===c.track&&x.start>=end-1e-3)x.start-=c.dur;}
    // unlink captions when their voice disappears entirely
  }
  UI.sel.clear();commit();renderTL();renderInspector();draw();restartPlay();renderRail();toast('🗑 মুছে ট্র্যাশে গেল · Ctrl+Z বা ট্র্যাশ থেকে ফেরানো যাবে',2500);}
function duplicateSel(){const src=[...UI.sel].map(clipById).filter(c=>c&&!(c.type==='caption'&&c.link));if(!src.length)return;const ns=new Set();for(const c of src){const d=deep(c);d.id=uid();d.start=freeStart(d.track,c.start+c.dur,d.dur);P.clips.push(d);ns.add(d.id);}UI.sel=ns;commit();renderTL();renderInspector();draw();}
function closeGaps(trackId){const tk=trackId||UI.track||(UI.sel.size&&clipById([...UI.sel][0]).track);if(!tk)return toast('আগে একটা ট্র্যাক বা অংশ বেছে নাও');const cl=P.clips.filter(c=>c.track===tk&&!(c.type==='caption'&&c.link)).sort((a,b)=>a.start-b.start);let t=cl.length?Math.min(cl[0].start,0):0;for(const c of cl){c.start=t;t+=c.dur;}commit();renderTL();draw();toast('ফাঁক বন্ধ হলো');}
function addMarker(){P.markers=P.markers||[];P.markers.push(+UI.t.toFixed(3));P.markers.sort((a,b)=>a-b);commit();renderTL();toast('◆ মার্কার যোগ হলো');}

/* audio tools */
function silenceCut(c,opt){const a=A[c.asset];if(!a||!a.peaks)return;const sp=c.speed||1;const regs=speechRegions(a,c.in||0,(c.in||0)+c.dur*sp,opt);if(regs.length<2&&regs.length&&Math.abs(regs[0][0]-(c.in||0))<0.05)return toast('কাটার মতো চুপ অংশ পাওয়া যায়নি');
  const before=c.dur;let t=c.start;const parts=regs.map((r,i)=>{const n=deep(c);n.id=i?uid():c.id;n.in=r[0];n.dur=(r[1]-r[0])/sp;n.start=t;t+=n.dur;if(i)n.fadeIn=0;if(i<regs.length-1)n.fadeOut=0;return n;});
  const saved=before-(t-c.start);P.clips=P.clips.filter(x=>x!==c);P.clips.push(...parts);
  if(opt.ripple!==false)for(const x of P.clips)if(x.track===c.track&&!parts.includes(x)&&x.start>=c.start+before-1e-3)x.start-=saved;
  UI.sel=new Set(parts.map(p=>p.id));commit();renderTL();renderInspector();draw();toast(`চুপ অংশ কাটা হলো · ${saved.toFixed(1)} সেকেন্ড কমলো`);}
function normalize(c){const a=A[c.asset];if(!a||!a.peaks)return;const sp=c.speed||1;let m=0;for(let i=Math.floor((c.in||0)*PK);i<Math.min(a.peaks.length,Math.ceil(((c.in||0)+c.dur*sp)*PK));i++)m=Math.max(m,a.peaks[i]);if(m<1e-4)return;c.vol=+Math.min(4,0.95/m).toFixed(2);commit();renderTL();renderInspector();toast('আওয়াজ সমান করা হলো: '+Math.round(c.vol*100)+'%');}
function detachAudio(c){const a=A[c.asset];if(!a||!a.buf)return toast('এই ভিডিওতে শব্দ নেই');const tk=pickTrack('audio','voice');P.clips.push({id:uid(),type:'audio',track:tk,asset:c.asset,start:c.start,dur:c.dur,in:c.in||0,speed:c.speed||1,vol:c.vol??1,pitch:true});c.mute=true;commit();renderTL();renderInspector();toast('ভিডিওর শব্দ আলাদা অডিও হিসেবে বসল');}

/* menus */
function showMenu(items,e){const m=$('#ctxm');m.innerHTML='';for(const it of items){if(it==='-'){m.appendChild(document.createElement('hr'));continue;}const b=document.createElement('button');b.innerHTML=`${it[0]}<kbd>${it[2]||''}</kbd>`;b.onclick=()=>{hideMenu();it[1]();};m.appendChild(b);}
  m.style.display='block';const r=m.getBoundingClientRect();m.style.left=Math.min(e.clientX,innerWidth-r.width-8)+'px';m.style.top=Math.min(e.clientY,innerHeight-r.height-8)+'px';setTimeout(()=>addEventListener('pointerdown',hideMenuOut),0);}
function hideMenu(){$('#ctxm').style.display='none';removeEventListener('pointerdown',hideMenuOut);}
function hideMenuOut(e){if(!e.target.closest('#ctxm'))hideMenu();}
function clipMenu(c,e){const it=[['✂ প্লেহেডে কাটো',()=>splitAt(UI.t),'S'],['⧉ কপি করো',duplicateSel,'Ctrl+D'],['🗑 মুছো',()=>deleteSel(false),'Del'],['⇤ মুছে ফাঁক ভরাও',()=>deleteSel(true),'Shift+Del'],['⇥ প্লেহেডে আনো',()=>{for(const id of UI.sel){const x=clipById(id);if(x&&!(x.type==='caption'&&x.link))x.start=UI.t;}commit();renderTL();draw();}]];
  if(c.type==='audio')it.push('-',['🔇 চুপ অংশ অটো কাটো',()=>silenceCut(c,{})],['📊 আওয়াজ সমান করো',()=>normalize(c)],['💬 এই ভয়েসের ক্যাপশন',()=>{UI.capAsset=c.asset;setTab('caption');}]);
  if(c.type==='video')it.push('-',['🎵 ভিডিওর শব্দ আলাদা করো',()=>detachAudio(c)]);
  if(c.type==='caption')it.push('-',['💬 ক্যাপশন এডিট',()=>{UI.capClip=c.id;UI.capAsset=c.link;setTab('caption');}]);
  showMenu(it,e);}
function trackMenu(tr,e){const i=P.tracks.indexOf(tr);showMenu([['▲ ওপরে সরাও',()=>{if(i>0){P.tracks.splice(i,1);P.tracks.splice(i-1,0,tr);commit();renderTL();draw();}}],['▼ নিচে সরাও',()=>{if(i<P.tracks.length-1){P.tracks.splice(i,1);P.tracks.splice(i+1,0,tr);commit();renderTL();draw();}}],
  ['↕ উচ্চতা বদলাও',()=>{tr.h=(tr.h||54)>=90?44:(tr.h||54)+22;commit();renderTL();}],
  ...(tr.kind==='audio'?[['🎙 ধরন: ভয়েস',()=>{tr.role='voice';commit();renderTL();}],['🎵 ধরন: মিউজিক (ভয়েসে আস্তে হবে)',()=>{tr.role='music';commit();renderTL();}],['💥 ধরন: SFX',()=>{tr.role='sfx';commit();renderTL();}]]:[]),
  '-',['⇥⇤ এই ট্র্যাকের ফাঁক বন্ধ করো',()=>closeGaps(tr.id)],['🗑 ট্র্যাক মুছো',()=>{toTrash({kind:'track',label:'ট্র্যাক: '+tr.name,track:deep(tr),index:i,clips:deep(P.clips.filter(c=>c.track===tr.id))});P.tracks=P.tracks.filter(t=>t!==tr);P.clips=P.clips.filter(c=>c.track!==tr.id);commit();renderTL();draw();renderRail();toast('ট্র্যাক ট্র্যাশে গেল · ফেরানো যাবে');}]],e);}

/* ================= tiny form builder ================= */
const getK=(o,k)=>k.split('.').reduce((a,p)=>a==null?a:a[p],o);
function setK(o,k,v){const ps=k.split('.');let a=o;for(let i=0;i<ps.length-1;i++){if(a[ps[i]]==null)a[ps[i]]={};a=a[ps[i]];}a[ps[ps.length-1]]=v;}
function rangeP(el){const p=(el.value-el.min)/(el.max-el.min)*100;el.style.setProperty('--p',p+'%');}
/* spec: [type,label,key,opts] */
function form(obj,specs,{live,done,defaults}={}){const root=document.createElement('div');
  const val=k=>{const v=getK(obj,k);return v===undefined&&defaults?getK(defaults,k):v;};
  const fire=(k,v,final)=>{setK(obj,k,v);live&&live(k,v);if(final)done&&done(k,v);};
  for(const sp of specs){if(!sp)continue;const [type,label,key,o={}]=sp;
    if(type==='sec'){const d=document.createElement('div');d.className='sec';d.textContent=label;root.appendChild(d);continue;}
    if(type==='hint'){const d=document.createElement('div');d.className='hint';d.style.margin='-2px 0 10px';d.innerHTML=label;root.appendChild(d);continue;}
    if(type==='row'){const d=document.createElement('div');d.className=o.cls||'f2';for(const s of key){const sub=form(obj,[s],{live,done,defaults});d.appendChild(sub.firstChild||document.createElement('span'));}root.appendChild(d);continue;}
    if(type==='btns'){const d=document.createElement('div');d.className='chips';d.style.marginBottom='10px';for(const [l,fn,cls] of key){const b=document.createElement('button');b.className='btn sm '+(cls||'');b.innerHTML=l;b.onclick=fn;d.appendChild(b);}root.appendChild(d);continue;}
    const f=document.createElement('div');f.className='f';const v=val(key);
    if(type==='toggle'){f.innerHTML=`<label class="sw"><input type="checkbox" ${v?'checked':''}><i></i>${label}</label>`;f.querySelector('input').onchange=e=>fire(key,e.target.checked,true);root.appendChild(f);continue;}
    f.innerHTML=`<label>${label}<em></em></label>`;const em=f.querySelector('em');
    if(type==='range'){const fmt=o.fmt||(x=>x);const i=document.createElement('input');i.type='range';i.min=o.min??0;i.max=o.max??1;i.step=o.step??0.01;i.value=v??o.min??0;rangeP(i);em.textContent=fmt(+i.value);
      i.oninput=()=>{rangeP(i);em.textContent=fmt(+i.value);fire(key,+i.value,false);};i.onchange=()=>fire(key,+i.value,true);
      i.ondblclick=()=>{if(o.def!=null){i.value=o.def;rangeP(i);em.textContent=fmt(o.def);fire(key,o.def,true);}};if(o.def!=null)i.title='ডাবল-ক্লিকে আগের মানে';f.appendChild(i);}
    else if(type==='num'){const d=document.createElement('div');d.className='num';d.innerHTML=`<input type="number" step="${o.step??0.1}" ${o.min!=null?`min="${o.min}"`:''} ${o.max!=null?`max="${o.max}"`:''} value="${v==null?'':(+(+v).toFixed(o.dec??2))}"><span>${o.unit||''}</span>`;const i=d.querySelector('input');i.onchange=()=>{let x=+i.value;if(o.min!=null)x=Math.max(o.min,x);if(o.max!=null)x=Math.min(o.max,x);fire(key,x,true);};f.appendChild(d);}
    else if(type==='color'){const d=document.createElement('div');d.className='row';d.innerHTML=`<input type="color" value="${v||'#ffffff'}"><input class="in" value="${v||''}" placeholder="${o.ph||'কোনোটি না'}" style="font-family:Inter;font-weight:600">`;const [c,t]=d.querySelectorAll('input');c.oninput=()=>{t.value=c.value;fire(key,c.value,false);};c.onchange=()=>fire(key,c.value,true);t.onchange=()=>{const x=t.value.trim();if(x&&/^#?[0-9a-f]{3,8}$/i.test(x)){const h=x[0]==='#'?x:'#'+x;c.value=h.length===4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h.slice(0,7);fire(key,h,true);}else fire(key,'',true);};f.appendChild(d);}
    else if(type==='select'){const s=document.createElement('select');s.className='in';for(const [ov,ol] of o.opts){const op=document.createElement('option');op.value=ov;op.textContent=ol;if(String(ov)===String(v))op.selected=true;s.appendChild(op);}s.onchange=()=>{let x=s.value;if(o.num)x=+x;fire(key,x,true);};f.appendChild(s);}
    else if(type==='chips'){const d=document.createElement('div');d.className='chips';for(const [ov,ol] of o.opts){const b=document.createElement('button');b.className='chip'+(String(ov)===String(v)?' on':'');b.textContent=ol;b.onclick=()=>{d.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');fire(key,ov,true);};d.appendChild(b);}f.appendChild(d);}
    else if(type==='font'){const holder=document.createElement('div');const mk=cur=>{holder.innerHTML='';holder.appendChild(fontButton(cur,nm=>{fire(key,nm,true);mk(nm);}));};mk(v||'@head');f.appendChild(holder);}
    else if(type==='text'){const i=document.createElement('input');i.className='in';i.value=v??'';i.placeholder=o.ph||'';i.oninput=()=>fire(key,i.value,false);i.onchange=()=>fire(key,i.value,true);f.appendChild(i);}
    else if(type==='textarea'){const i=document.createElement('textarea');i.className='in';i.value=v??'';i.rows=o.rows||3;i.placeholder=o.ph||'';if(o.dir)i.dir=o.dir;i.oninput=()=>fire(key,i.value,false);i.onchange=()=>fire(key,i.value,true);f.appendChild(i);}
    root.appendChild(f);}
  return root;}
function details(title,content,open=true){const d=document.createElement('details');d.className='grp';d.open=open;d.innerHTML=`<summary>${title}</summary>`;const b=document.createElement('div');if(content instanceof Node)b.appendChild(content);else b.innerHTML=content;d.appendChild(b);return d;}

/* ================= inspector (right panel) ================= */
const ANIM_IN=[['none','নেই'],['fade','ফেড'],['pop','পপ'],['slideUp','নিচ থেকে'],['slideDown','ওপর থেকে'],['slideLeft','ডান থেকে'],['slideRight','বাম থেকে'],['zoom','জুম'],['blur','ঝাপসা থেকে']];
const ANIM_OUT=[['none','নেই'],['fade','ফেড'],['zoom','ছোট হয়ে'],['slideUp','ওপরে'],['slideDown','নিচে'],['slideLeft','বামে'],['slideRight','ডানে'],['blur','ঝাপসা হয়ে']];
const pct=x=>Math.round(x*100)+'%';
function live(){lightTL();draw();}
function doneFn(){commit();renderTL();draw();restartPlay();}

function renderInspector(){if(typeof mSelChip==='function')mSelChip();const R=$('#right');R.innerHTML='';const sel=[...UI.sel].map(clipById).filter(Boolean);
  if(!sel.length)return projectInspector(R);
  if(sel.length>1)return multiInspector(R,sel);
  const c=sel[0];const icons={audio:'🎙',video:'🎬',image:'🖼',text:'🅣',caption:'💬',color:'🎨',overlay:'✨'};
  const tr=trackById(c.track);const h=document.createElement('div');h.className='insh';h.innerHTML=`<div class="ico">${icons[c.type]||'•'}</div><div style="min-width:0"><div class="t" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(clipName(c))}</div><div class="s">${esc(tr?tr.name:'')}</div></div>`;R.appendChild(h);
  const tools=document.createElement('div');tools.className='chips';tools.style.marginBottom='12px';
  tools.innerHTML=`<button class="btn xs" data-a="split" title="প্লেহেডের জায়গায় দুই ভাগ করো (S)">✂ কাটো</button><button class="btn xs" data-a="dup" title="হুবহু কপি (Ctrl+D)">⧉ কপি</button><button class="btn xs" data-a="ph" title="প্লেহেডের জায়গায় সরাও">⇥ প্লেহেডে</button>${c.type!=='audio'?'<button class="btn xs" data-a="up" title="অন্যদের সামনে আনো">⬆ সামনে</button><button class="btn xs" data-a="down" title="অন্যদের পেছনে নাও">⬇ পেছনে</button>':''}${c.type==='text'?'<button class="btn xs" data-a="sty" title="এই স্টাইল পরে ব্যবহারের জন্য রাখো">⭐ স্টাইল সেভ</button><button class="btn xs" data-a="cpy" title="স্টাইল কপি">📋 স্টাইল কপি</button>'+(STYLE_CLIP?'<button class="btn xs" data-a="pst" title="কপি করা স্টাইল এখানে বসাও">📌 স্টাইল বসাও</button>':'')+'<button class="btn xs" data-a="ed" title="প্রিভিউতে সরাসরি লেখো">✏ সরাসরি লেখো</button>':''}<button class="btn xs danger" data-a="del" title="মুছো — ট্র্যাশ থেকে ফেরানো যাবে">🗑 মুছো</button>`;
  tools.onclick=e=>{const a=e.target.dataset.a;if(a==='split')splitAt(UI.t);if(a==='dup')duplicateSel();if(a==='del')deleteSel();if(a==='ph'){if(!(c.type==='caption'&&c.link)){c.start=UI.t;doneFn();renderInspector();}}if(a==='up')moveLayer(c,-1);if(a==='down')moveLayer(c,1);if(a==='sty')saveStyle(c);if(a==='cpy'){STYLE_CLIP=pickStyle(c);toast('স্টাইল কপি হলো · অন্য লেখা বেছে "📌 স্টাইল বসাও"');renderInspector();}if(a==='pst'&&STYLE_CLIP)applyStyleTo(c,STYLE_CLIP);if(a==='ed'){if(UI.t<c.start||UI.t>=c.start+c.dur)seek(c.start+Math.min(c.dur/2,1));setTimeout(()=>inlineEdit(c),60);}};R.appendChild(tools);
  const TH={audio:'ভয়েস বা অডিও: ভলিউম, গতি, ফেড, চুপ অংশ কাটা।',video:'ভিডিও ক্লিপ: গতি, শব্দ, রং-ফিল্টার।',image:'ছবি: ফ্রেমে বসানো, ধীর নড়াচড়া, রং-ফিল্টার।',text:'লেখা: প্রিভিউতে ডাবল-ক্লিক করে সরাসরি বদলাও, টেনে সরাও।',caption:'ক্যাপশন: স্টাইল এখানে, লেখা ও সময় "ক্যাপশন" ট্যাবে।',color:'ব্যাকগ্রাউন্ড: রং, গ্রেডিয়েন্ট, নকশা।',overlay:'এলিমেন্ট: নিচে এর নিজস্ব সেটিংস, অ্যানিমেশন ও অবস্থান।'};R.insertAdjacentHTML('beforeend',`<div class="hint" style="margin:-4px 0 10px">ℹ ${TH[c.type]||''}</div>`);
  // timing
  if(!(c.type==='caption'&&c.link))R.appendChild(details('⏱ সময়',form(c,[['row','',[['num','শুরু','start',{min:0,unit:'সে',step:0.05}],['num','দৈর্ঘ্য','dur',{min:0.05,unit:'সে',step:0.05}]]]],{live,done:(k)=>{clampMedia(c);doneFn();renderInspector();}})));
  ({audio:audioInsp,video:videoInsp,image:imageInsp,text:textInsp,caption:captionInsp,color:colorInsp,overlay:overlayInsp})[c.type](R,c);
  if(['image','video','text','overlay','color'].includes(c.type)&&c.sub!=='wa')R.appendChild(details('✨ অ্যানিমেশন',form(c,[['hint','ঢোকা = শুরুতে কীভাবে আসবে, বের হওয়া = শেষে কীভাবে যাবে, লুপ = পুরো সময় ধরে হালকা নড়াচড়া।'],['select','ঢোকার ধরন','tin',{opts:ANIM_IN.concat(ANIM_IN2,c.type==='text'?[['type','টাইপরাইটার'],['words','শব্দে শব্দে']]:[])}],['select','বের হওয়ার ধরন','tout',{opts:ANIM_OUT.concat(ANIM_OUT2)}],['range','অ্যানিমেশনের সময়','tdur',{min:0.1,max:3,step:0.05,def:0.45,fmt:x=>x.toFixed(2)+' সে'}],['select','লুপ (চলাকালীন)','loop',{opts:LOOPS}],['range','লুপের মাত্রা','loopAmt',{min:0.1,max:3,step:0.05,def:1,fmt:x=>x.toFixed(2)+'x'}],['btns','',[['▶ দেখাও',()=>{seek(Math.max(0,c.start-0.2));play();}]]]],{live,done:doneFn,defaults:{tin:'none',tout:'none',tdur:0.45,loop:'none',loopAmt:1}}),false));
  if(c.type==='image'||c.type==='video'||(c.type==='overlay'&&['image','phone','logo'].includes(c.sub)))R.appendChild(details('🎨 রং ও ফিল্টার',form(c,filterSpecs(),{live,done:doneFn,defaults:{flt:'none',bri:1,con:1,sat:1,hue:0,fblur:0}}),false));
  if(['image','video','text','overlay'].includes(c.type)&&!['progress','wa','confetti','ticker','frame','grain','leak'].includes(c.sub))R.appendChild(details('📐 অবস্থান ও আকার',form(c,[['range','আড়াআড়ি (X)','x',{min:-0.2,max:1.2,step:0.005,def:0.5,fmt:pct}],['range','খাড়া (Y)','y',{min:-0.2,max:1.2,step:0.005,def:0.5,fmt:pct}],['range','আকার','scale',{min:0.1,max:3,step:0.01,def:1,fmt:pct}],['range','ঘোরানো','rot',{min:-180,max:180,step:1,def:0,fmt:x=>x+'°'}],['range','স্বচ্ছতা','opacity',{min:0,max:1,step:0.01,def:1,fmt:pct}],
    ['btns','',[['মাঝে আনো',()=>{c.x=.5;c.y=.5;doneFn();renderInspector();}],['ওপরে',()=>{c.y=.18;doneFn();renderInspector();}],['নিচে',()=>{c.y=.82;doneFn();renderInspector();}],['রিসেট',()=>{c.x=.5;c.y=.5;c.scale=1;c.rot=0;c.opacity=1;doneFn();renderInspector();}]]],['hint','টিপস: প্রিভিউতে টেনে সরাও, Ctrl+চাকা ঘুরিয়ে আকার বদলাও।']],{live,done:doneFn,defaults:{x:.5,y:.5,scale:1,rot:0,opacity:1}}),c.type!=='image'&&c.type!=='video'));
  if(typeof inspExtra6==='function')inspExtra6(R,c);
}
function clampMedia(c){if((c.type==='audio'||c.type==='video')&&A[c.asset]){const sp=c.speed||1;c.dur=Math.min(c.dur,(A[c.asset].dur-(c.in||0))/sp);}}

function speedChips(c){return ['btns','',[0.5,0.75,1,1.25,1.5,2].map(s=>[s+'x',()=>setSpeed(c,s),Math.abs((c.speed||1)-s)<0.001?'on':''])];}
function setSpeed(c,s){const old=c.speed||1;c.dur=c.dur*old/s;c.speed=s;clampMedia(c);busy(true,'গতি বদলানো হচ্ছে…');setTimeout(()=>{try{if(c.type==='audio'&&c.pitch!==false&&s!==1&&A[c.asset])stretched(A[c.asset],s);}finally{busy(false);}doneFn();renderInspector();},30);}
function audioInsp(R,c){const tr=trackById(c.track);
  R.appendChild(details('🔊 শব্দ',form(c,[['range','ভলিউম','vol',{min:0,max:3,step:0.01,def:1,fmt:pct}],['row','',[['range','ফেড ইন','fadeIn',{min:0,max:5,step:0.05,def:0,fmt:x=>x.toFixed(1)+'s'}],['range','ফেড আউট','fadeOut',{min:0,max:5,step:0.05,def:0,fmt:x=>x.toFixed(1)+'s'}]]],
    ['toggle','✨ ক্লিন ভয়েস (গুনগুন কমাও, স্পষ্ট করো)','clean'],['btns','',[['📊 আওয়াজ সমান করো',()=>normalize(c)],['🔇 চুপ অংশ কাটো',()=>silenceCut(c,{db:UI.silDb??-32,minSil:UI.silMin??0.35})]]],
    ['hint','চুপ অংশ কাটলে ভয়েসের মাঝের ফাঁকা জায়গা বাদ যায়, পরের অংশ সরে আসে। ক্যাপশন থাকলে সেটাও সাথে সাথে মিলে থাকে।']],{live:()=>{live();},done:doneFn,defaults:{vol:1,fadeIn:0,fadeOut:0}})));
  R.appendChild(details('⏩ গতি',form(c,[speedChips(c),['range','নির্দিষ্ট গতি','speed',{min:0.25,max:4,step:0.05,def:1,fmt:x=>x.toFixed(2)+'x'}],['toggle','গলার সুর একই থাকবে (পিচ ঠিক রাখো)','pitch'],['hint','গতি বদলালে দৈর্ঘ্যও সেই অনুযায়ী বদলায়। ক্যাপশন যুক্ত থাকলে সেটাও মিলে থাকে।']],{live:(k,v)=>{},done:(k,v)=>{if(k==='speed'){const val=c.speed;c.speed=c._sp||1;setSpeed(c,val);}else doneFn();},defaults:{speed:1,pitch:true}})));
  const a=A[c.asset];R.appendChild(details('ℹ তথ্য',`<div class="hint">ফাইল: ${esc(a?a.name:'')}<br>মূল দৈর্ঘ্য: ${a?fmtT(a.dur):'-'} · শুরু হচ্ছে ফাইলের ${fmtT(c.in||0)} থেকে<br>ট্র্যাক: ${esc(tr.name)}</div>`,false));
  c._sp=c.speed||1;}
function videoInsp(R,c){R.appendChild(details('🎬 ভিডিও',form(c,[['chips','ফ্রেমে বসানো','fit',{opts:[['cover','পুরো ভরাও'],['contain','পুরোটা দেখাও'],['fill','টেনে ভরাও']]}],speedChips(c),['range','ভিডিওর শব্দ','vol',{min:0,max:3,step:0.01,def:1,fmt:pct}],['toggle','ভিডিওর শব্দ বন্ধ','mute'],['btns','',[['🎵 শব্দ আলাদা অডিও করো',()=>detachAudio(c)]]],['range','কোণ গোল','radius',{min:0,max:0.5,step:0.01,def:0,fmt:pct}]],{live,done:doneFn,defaults:{fit:'cover',vol:1,radius:0}})));}
function imageInsp(R,c){R.appendChild(details('🖼 ছবি',form(c,[['chips','ফ্রেমে বসানো','fit',{opts:[['cover','পুরো ভরাও'],['contain','পুরোটা দেখাও'],['fill','টেনে ভরাও']]}],['select','ধীর নড়াচড়া (Ken Burns)','kb',{opts:[['none','নেই'],['in','ধীরে জুম ইন'],['out','ধীরে জুম আউট'],['left','বাম থেকে ডানে'],['right','ডান থেকে বামে'],['up','নিচ থেকে ওপরে']]}],['range','কোণ গোল','radius',{min:0,max:0.5,step:0.01,def:0,fmt:pct}],['toggle','ছায়া','shadowBox']],{live,done:doneFn,defaults:{fit:'cover',kb:'none',radius:0}})));}
function fontOpts(){const G={bn:'বাংলা',ar:'আরবি',en:'ইংরেজি'};return FONTS.filter(fontOk).map(f=>[f.n,(G[f.g]?G[f.g]+' · ':'')+f.l]);}
function textInsp(R,c){R.appendChild(details('🅣 লেখা',form(c,[['textarea','লেখা','text',{rows:3}],['font','ফন্ট','font'],['row','',[['range','আকার','size',{min:16,max:300,step:1,def:90,fmt:x=>x+'px'}],['select','ওজন','weight',{num:1,opts:[[400,'সাধারণ'],[500,'মাঝারি'],[600,'সেমি-বোল্ড'],[700,'বোল্ড'],[800,'এক্সট্রা বোল্ড'],[900,'ব্ল্যাক']]}]]],
    ['chips','সারিবদ্ধ','align',{opts:[['left','বামে'],['center','মাঝে'],['right','ডানে']]}],['range','লেখার বাক্সের প্রস্থ','boxW',{min:0.2,max:1,step:0.01,def:0.86,fmt:pct}],['row','',[['range','লাইনের ফাঁক','lineH',{min:0.8,max:2,step:0.01,def:1.25,fmt:x=>x.toFixed(2)}],['range','অক্ষরের ফাঁক','ls',{min:-5,max:30,step:0.5,def:0,fmt:x=>x+'px'}]]],
    ['btns','',[['＋ নিজের ফন্ট যোগ',()=>$('#fFont').click()],['🔤 সব লেখায় এই ফন্ট',()=>applyFontToAll(c.font||'@head','all')]]]],{live,done:doneFn,defaults:{font:'@head',size:90,weight:800,align:'center',boxW:.86,lineH:1.25,ls:0}})));
  R.appendChild(details('🎨 রং ও স্টাইল',form(c,[['color','লেখার রং','color'],['color','গ্রেডিয়েন্ট (নিচের রং)','color2'],['color','পেছনের ব্যাজ রং','bg'],['row','',[['range','ব্যাজ স্বচ্ছতা','bgA',{min:0,max:1,step:0.01,def:1,fmt:pct}],['range','কোণ গোল','radius',{min:0,max:0.6,step:0.01,def:0.3,fmt:pct}]]],['chips','ব্যাজের ধরন','bgMode',{opts:[['box','পুরো বাক্স'],['line','প্রতি লাইনে']]}],
    ['range','ছায়া','shadow',{min:0,max:1.5,step:0.05,def:0.6,fmt:pct}],['row','',[['range','আউটলাইন','stroke',{min:0,max:3,step:0.1,def:0,fmt:x=>x.toFixed(1)}],['color','আউটলাইন রং','strokeColor']]],['toggle','আলো ছড়াবে (গ্লো)','glow'],['color','গ্লোর রং','glowColor']],{live,done:doneFn,defaults:{color:'#ffffff',bgA:1,radius:.3,bgMode:'box',shadow:.6,stroke:0}}),false));}
function colorInsp(R,c){R.appendChild(details('🎨 ব্যাকগ্রাউন্ড',form(c,[['chips','ধরন','grad',{opts:[['solid','এক রং'],['linear','গ্রেডিয়েন্ট'],['radial','গোল আলো'],['mesh','চলমান আলো']]}],['color','রং ১','c1'],['color','রং ২','c2'],['color','রং ৩ (চলমান আলোয়)','c3'],['range','গ্রেডিয়েন্টের কোণ','angle',{min:0,max:360,step:1,def:135,fmt:x=>x+'°'}],['chips','নকশা','pattern',{opts:[['none','নেই'],['dots','ডট'],['grid','গ্রিড'],['islamic','জ্যামিতিক']]}],['toggle','কিনারা অন্ধকার (ভিনিয়েট)','vignette'],
  ['btns','',[['↔ পুরো ভিডিও জুড়ে',()=>{c.start=0;c.dur=Math.max(1,projDur());doneFn();renderInspector();}]]]],{live,done:doneFn,defaults:{grad:'solid',angle:135,pattern:'none'}})));}
function overlayInsp(R,c){const k=c.sub;let sp=[];
  if(k==='logo')sp=[['chips','লোগো','logo',{opts:[['gzt',logoName('gzt')],['gzm',logoName('gzm')]]}],['range','আকার','w',{min:0.05,max:1,step:0.005,def:0.25,fmt:pct}],['color','পেছনের প্লেট','plate']];
  if(k==='image')sp=[['range','প্রস্থ','w',{min:0.05,max:1.5,step:0.005,def:0.5,fmt:pct}],['range','কোণ গোল','radius',{min:0,max:0.5,step:0.01,def:0,fmt:pct}],['color','পেছনের প্লেট','plate']];
  if(k==='shape')sp=[['chips','আকৃতি','shape',{opts:[['rect','চতুর্ভুজ'],['pill','পিল'],['circle','বৃত্ত']]}],['row','',[['range','প্রস্থ','w',{min:0.01,max:1.2,step:0.005,def:.5,fmt:pct}],['range','উচ্চতা','h',{min:0.003,max:1.2,step:0.002,def:.1,fmt:pct}]]],['color','রং','color'],['color','গ্রেডিয়েন্ট রং','color2'],['range','কোণ গোল','radius',{min:0,max:0.5,step:0.01,def:.15,fmt:pct}],['row','',[['range','বর্ডার','strokeW',{min:0,max:20,step:0.5,def:0,fmt:x=>x+'px'}],['color','বর্ডার রং','strokeC']]],['toggle','ভেতর ভরাট','fillOn']];
  if(k==='blur')sp=[['row','',[['range','প্রস্থ','w',{min:0.02,max:1.2,step:0.005,def:.4,fmt:pct}],['range','উচ্চতা','h',{min:0.01,max:1.2,step:0.002,def:.08,fmt:pct}]]],['range','ঝাপসার মাত্রা','amount',{min:2,max:60,step:1,def:18,fmt:x=>x+'px'}],['range','কোণ গোল','radius',{min:0,max:0.5,step:0.01,def:.2,fmt:pct}],['color','হালকা রং','tint'],['hint','আইডি, ফোন নম্বর, ব্যালান্স বা লিংক ঢাকতে প্রিভিউতে বক্সটা টেনে জায়গামতো বসাও।']];
  if(k==='emoji')sp=[['text','ইমোজি / প্রতীক','text'],['range','আকার','size',{min:30,max:600,step:1,def:160,fmt:x=>x+'px'}],['toggle','হালকা দুলবে','bob']];
  if(k==='progress')sp=[['range','উচ্চতা','h',{min:2,max:40,step:1,def:10,fmt:x=>x+'px'}],['range','অবস্থান','barY',{min:0,max:1,step:0.001,def:.995,fmt:pct}],['color','রং ১','color'],['color','রং ২','color2']];
  if(k==='cta')sp=[['range','আকার','w',{min:0.4,max:1.2,step:0.01,def:0.9,fmt:pct}],['toggle','দায়মুক্তির লাইন দেখাও','disc'],['hint','লেখা ও নম্বর বদলাতে বাম পাশে <b>ব্র্যান্ড</b> খোলো। সেখানে বদলালে সব CTA কার্ডে একসাথে বদলাবে।']];
  if(k==='wa'){c.reacts=c.reacts||['❤️🔥😍👍','🤲❤️💯😂','👍✨🎉','❤️'];c.times=c.times||['4:58 PM','4:59 PM','5:00 PM','5:01 PM'];const vs=waVoices(c);
    sp=[['text','গ্রুপের নাম','group',{ph:'চবি B2 + ইবি D ভর্তি প্রস্তুতি'}],['text','নিচের লাইন','gsub',{ph:'only admins can send messages'}],['text','ওপরের চিপের লেখা','chip',{ph:'ক্লাসের ঘোষণা'}],
      ['row','',[['chips','গ্রুপের ছবি','avatar',{opts:[['gzm',logoName('gzm')],['gzt',logoName('gzt')]]}],['chips','ভয়েসের ছবি','bavatar',{opts:[['gzt',logoName('gzt')],['gzm',logoName('gzm')]]}]]],
      ['row','',[['color','বাবলের রং','bubble'],['color','পেছনের রং','wall']]],['sec','প্রতিটা ভয়েস'],
      ...vs.flatMap((v,i)=>[['row','',[['text',`ভয়েস ${bn(i+1)} রিঅ্যাকশন`,`reacts.${i}`],['text','সময়',`times.${i}`]]]]),
      ['hint',`ভয়েস ট্র্যাকের ${bn(vs.length)}টি ভয়েস বাবল হিসেবে দেখাচ্ছে। ভয়েস যখন বাজে, ওয়েভ ঠিক তখনই এগোয়, শেষ হলে রিঅ্যাকশন আসে। রিঅ্যাকশন খালি রাখলে দেখাবে না।`]];}
  if(k==='quiz')sp=[['textarea','প্রশ্ন','q',{rows:2}],['text','অপশন ক','opts.0'],['text','অপশন খ','opts.1'],['text','অপশন গ','opts.2'],['text','অপশন ঘ','opts.3'],['chips','সঠিক উত্তর','ans',{opts:[[0,'ক'],[1,'খ'],[2,'গ'],[3,'ঘ']]}],['range','ভাবার সময়','think',{min:1,max:20,step:0.5,def:5,fmt:x=>x+' সে'}],['textarea','ব্যাখ্যা (উত্তরের পর)','expl',{rows:2}],['text','ব্যাজ','badge'],['row','',[['color','মূল রং','acc'],['color','কার্ডের রং','card']]],['range','প্রস্থ','w',{min:0.5,max:1,step:0.01,def:.88,fmt:pct}],['toggle','A B C D লেবেল','latin']];
  if(k==='counter')sp=[['row','',[['num','শুরু','from',{step:1}],['num','শেষ','to',{step:1}]]],['text','নিচের লেখা','label'],['range','আকার','size',{min:80,max:600,step:5,def:300,fmt:x=>x+'px'}],['range','গোনার সময়','anim',{min:0.3,max:6,step:0.1,def:1.8,fmt:x=>x+' সে'}],['row','',[['color','রং','color'],['color','রং ২','color2']]],['toggle','বাংলা সংখ্যা','bnDigits'],['toggle','চারপাশে রিং','ring']];
  if(k==='audiogram')sp=[['chips','ধরন','style',{opts:[['ring','গোল রিং'],['bars','বার']]}],['range','আকার','w',{min:0.1,max:1,step:0.01,def:.32,fmt:pct}],['range','বারের উচ্চতা','h',{min:0.03,max:0.4,step:0.005,def:.12,fmt:pct}],['row','',[['color','রং','color'],['color','রং ২','color2']]],['chips','মাঝের লোগো','logo',{opts:[['gzt',logoName('gzt')],['gzm',logoName('gzm')]]}],['hint','ভয়েস ট্র্যাকের শব্দের সাথে সাথে নড়ে।']];
  if(k==='phone'){const imgs=liveAssets().filter(id=>A[id].kind==='image');sp=[['select','স্ক্রিনের ছবি','asset',{opts:[['','(Gen Z লোগো)'],...imgs.map(id=>[id,A[id].name])]}],['range','আকার','w',{min:0.15,max:0.9,step:0.01,def:.5,fmt:pct}],['range','হেলানো','tilt',{min:-30,max:30,step:1,def:0,fmt:x=>x+'°'}],['toggle','হালকা ভাসবে','bob'],['toggle','লম্বা স্ক্রিনশট স্ক্রল হবে','scroll']];}
  if(k==='confetti')sp=[['chips','ধরন','mode',{opts:[['burst','বিস্ফোরণ'],['rain','বৃষ্টি']]}],['range','পরিমাণ','n',{min:20,max:400,step:10,def:160,fmt:x=>x}]];
  if(k==='ticker')sp=[['text','লেবেল','label'],['textarea','চলমান লেখা','text',{rows:2}],['range','গতি','speed',{min:40,max:500,step:10,def:170,fmt:x=>x}],['range','অবস্থান','barY',{min:0.05,max:0.97,step:0.005,def:.88,fmt:pct}],['row','',[['color','রং','color'],['color','পেছনের রং','bg']]]];
  if(k==='arrow')sp=[['range','দৈর্ঘ্য','w',{min:0.05,max:1,step:0.005,def:.35,fmt:pct}],['range','বাঁক','curve',{min:-0.8,max:0.8,step:0.01,def:.35,fmt:x=>x.toFixed(2)}],['range','মোটা','th',{min:3,max:40,step:1,def:14,fmt:x=>x+'px'}],['color','রং','color'],['range','আঁকার সময়','draw',{min:0.1,max:3,step:0.05,def:.6,fmt:x=>x+' সে'}],['hint','দিক বদলাতে নিচের "ঘোরানো" স্লাইডার ব্যবহার করো।']];
  if(k==='scribble')sp=[['chips','ধরন','kind',{opts:[['underline','আন্ডারলাইন'],['circle','গোল দাগ'],['highlight','হাইলাইটার'],['check','টিক'],['cross','কাটা']]}],['row','',[['range','প্রস্থ','w',{min:0.03,max:1.2,step:0.005,def:.5,fmt:pct}],['range','উচ্চতা','h',{min:0.01,max:0.6,step:0.002,def:.08,fmt:pct}]]],['range','মোটা','th',{min:3,max:40,step:1,def:12,fmt:x=>x+'px'}],['color','রং','color'],['range','আঁকার সময়','draw',{min:0.1,max:3,step:0.05,def:.7,fmt:x=>x+' সে'}]];
  if(k==='bubble')sp=[['textarea','লেখা','text',{rows:2}],['font','ফন্ট','font'],['range','লেখার আকার','size',{min:24,max:120,step:1,def:58,fmt:x=>x+'px'}],['range','সর্বোচ্চ প্রস্থ','w',{min:0.2,max:1,step:0.01,def:.7,fmt:pct}],['chips','লেজ কোন দিকে','side',{opts:[['left','বামে'],['right','ডানে']]}],['row','',[['color','বাবলের রং','bg'],['color','লেখার রং','tx']]],['toggle','টাইপ হতে হতে আসবে','typing']];
  if(k==='checklist')sp=[['textarea','আইটেম (প্রতি লাইনে একটা)','items',{rows:4}],['font','ফন্ট','font'],['range','লেখার আকার','size',{min:24,max:110,step:1,def:56,fmt:x=>x+'px'}],['range','একটার পর আরেকটা (সে)','step',{min:0.2,max:3,step:0.05,def:.8,fmt:x=>x+' সে'}],['range','প্রস্থ','w',{min:0.3,max:1,step:0.01,def:.8,fmt:pct}],['row','',[['color','টিকের রং','color'],['color','লেখার রং','tx']]]];
  if(k==='stars')sp=[['range','রেটিং','val',{min:0,max:5,step:0.5,def:5,fmt:x=>bn(x)}],['range','তারার সংখ্যা','n',{min:3,max:10,step:1,def:5,fmt:x=>bn(x)}],['range','আকার','size',{min:30,max:200,step:1,def:90,fmt:x=>x+'px'}],['color','রং','color']];
  if(k==='price')sp=[['text','আগের দাম (কেটে দেওয়া)','old'],['text','নতুন দাম','price'],['text','ট্যাগ','tag'],['range','আকার','size',{min:60,max:300,step:1,def:150,fmt:x=>x+'px'}],['color','রং','color']];
  if(k==='social')sp=[['textarea','প্রতি লাইনে "ধরন:লেখা" (fb, tg, wa, yt, web, ph)','items',{rows:4}],['range','আকার','size',{min:24,max:90,step:1,def:48,fmt:x=>x+'px'}],['color','লেখার রং','tx'],['hint','যেমন: <b>fb:Gen Z Madrasah</b> · <b>tg:@ToGenZMadrasah</b> · <b>wa:01410800313</b>']];
  if(k==='follow')sp=[['text','বোতামের লেখা','label'],['text','চাপার পরের লেখা','label2'],['range','কখন চাপবে (সে)','tapAt',{min:0.3,max:5,step:0.1,def:1.4,fmt:x=>x+' সে'}],['range','আকার','size',{min:30,max:110,step:1,def:56,fmt:x=>x+'px'}],['row','',[['color','রং','color'],['color','চাপার পরের রং','color2']]]];
  if(k==='qr'){const imgs=liveAssets().filter(id=>A[id].kind==='image');sp=[['select','QR ছবি','asset',{opts:[['','Gen Z ভর্তির QR (ভেতরে আছে)'],...imgs.map(id=>[id,A[id].name])]}],['text','নিচের লেখা','label'],['range','আকার','w',{min:0.1,max:0.8,step:0.01,def:.36,fmt:pct}],['toggle','স্ক্যান লাইন চলবে','scan'],['color','স্ক্যান লাইনের রং','color']];}
  if(k==='frame')sp=[['range','কিনারা থেকে দূরত্ব','margin',{min:0,max:0.15,step:0.001,def:.03,fmt:pct}],['range','মোটা','th',{min:1,max:40,step:1,def:8,fmt:x=>x+'px'}],['range','কোণ গোল','radius',{min:0,max:0.2,step:0.005,def:.04,fmt:pct}],['row','',[['color','রং','color'],['color','রং ২','color2']]],['row','',[['toggle','আলো ছড়াবে','glow'],['toggle','চলমান ড্যাশ','dash']]]];
  if(k==='timer')sp=[['num','কত সেকেন্ড থেকে','secs',{min:1,step:1,unit:'সে'}],['text','নিচের লেখা','label'],['range','আকার','size',{min:60,max:500,step:5,def:200,fmt:x=>x+'px'}],['range','গতি','speed',{min:0.25,max:60,step:0.25,def:1,fmt:x=>x+'x'}],['color','রং','color']];
  if(k==='grain')sp=[['range','মাত্রা','amt',{min:0,max:1,step:0.01,def:.5,fmt:pct}]];
  if(k==='leak')sp=[['range','মাত্রা','amt',{min:0,max:1,step:0.01,def:.6,fmt:pct}],['range','গতি','speed',{min:0,max:2,step:0.01,def:.35,fmt:x=>x.toFixed(2)}],['row','',[['color','রং ১','color'],['color','রং ২','color2']]]];
  if(k==='lower')sp=[['text','শিরোনাম','title'],['text','নিচের লাইন','subt'],['range','প্রস্থ','w',{min:0.3,max:1,step:0.01,def:.82,fmt:pct}]];
  if(OVERLAY_HAS_TEXT.includes(k)&&!sp.some(x=>x&&x[0]==='font'))sp.unshift(['font','🔤 ফন্ট (এই এলিমেন্টের সব লেখা)','font']);
  R.appendChild(details('✨ এলিমেন্ট',form(c,sp,{live,done:doneFn,defaults:{w:.25,h:.1,amount:18,size:160,fillOn:true,shape:'rect',logo:'gzt'}})));}

/* captions inspector (style) */
function captionStyleSpecs(){return [['chips','দেখানোর ধরন','style.mode',{opts:[['pop','পপ (শব্দে শব্দে)'],['karaoke','কারাওকে'],['sub','সাবটাইটেল'],['word','এক শব্দ বড়'],['type','টাইপরাইটার']]}],['font','ফন্ট','style.font'],
  ['row','',[['range','আকার','style.size',{min:30,max:220,step:1,def:100,fmt:x=>x+'px'}],['select','ওজন','style.weight',{num:1,opts:[[500,'মাঝারি'],[600,'সেমি'],[700,'বোল্ড'],[800,'এক্সট্রা'],[900,'ব্ল্যাক']]}]]],
  ['row','',[['range','খাড়া অবস্থান','style.y',{min:0.08,max:0.95,step:0.005,def:.62,fmt:pct}],['range','প্রস্থ','style.boxW',{min:0.4,max:1,step:0.01,def:.86,fmt:pct}]]],
  ['row','',[['range','এক কার্ডে সর্বোচ্চ অংশ','style.perCard',{min:1,max:8,step:1,def:3,fmt:x=>bn(x)}],['range','শেষে কতক্ষণ থাকবে','style.hold',{min:0.3,max:6,step:0.1,def:1.6,fmt:x=>x.toFixed(1)+'s'}]]],
  ['row','',[['color','লেখার রং','style.color'],['color','নিচের রং','style.color2']]],['row','',[['color','মূল শব্দের রং','style.keyColor'],['color','ব্যাজের ভেতরের লেখা','style.keyText']]],
  ['chips','মূল শব্দ (★) কেমন হবে','style.keyStyle',{opts:[['badge','রঙিন ব্যাজ'],['color','শুধু রং'],['none','সাধারণ']]}],
  ['row','',[['toggle','আলো (গ্লো)','style.glow'],['toggle','নিচে প্রগ্রেস দাগ','style.bar']]],['row','',[['toggle','আগের শব্দ ম্লান','style.dim'],['toggle','ছায়া','style.shadow']]],['row','',[['toggle','দাঁড়ি-কমায় নতুন কার্ড','style.autoBreak'],['toggle','কালো বাক্স','style.bgBox']]],
  ['row','',[['range','আউটলাইন','style.stroke',{min:0,max:3,step:0.1,def:0,fmt:x=>x.toFixed(1)}],['color','আউটলাইন রং','style.strokeColor']]]];}
function captionInsp(R,c){const d=document.createElement('div');d.innerHTML=`<div class="hint" style="margin-bottom:10px">${c.link?'🔗 এই ক্যাপশন ভয়েসের সাথে যুক্ত। ভয়েস কাটলে, সরালে বা গতি বদলালে লেখাও সাথে সাথে মিলে থাকবে।':'এই ক্যাপশন কোনো ভয়েসের সাথে যুক্ত নয়, নিজের সময়ে চলে।'}</div>`;
  const b=document.createElement('button');b.className='btn sm pri';b.style.marginBottom='12px';b.textContent='💬 লেখা ও সময় এডিট করো';b.onclick=()=>{UI.capClip=c.id;UI.capAsset=c.link;setTab('caption');};d.appendChild(b);R.appendChild(d);
  c.style=Object.assign(capStyle(c),c.style||{});R.appendChild(details('🎨 ক্যাপশনের স্টাইল',form(c,captionStyleSpecs(),{live,done:doneFn})));}

/* project & multi */
function projectInspector0(R){R.innerHTML=`<div class="insh"><div class="ico">⚙</div><div><div class="t">প্রজেক্ট সেটিংস</div><div class="s">কিছু বেছে নিলে এখানে তার সেটিংস আসবে</div></div></div>`;
  R.appendChild(details('🎞 ভিডিও',form(P,[['chips','মাপ','ratio',{opts:Object.keys(RATIOS).map(k=>[k,{'9:16':'৯:১৬ রিল','1:1':'১:১ পোস্ট','4:5':'৪:৫ ফিড','16:9':'১৬:৯ ইউটিউব'}[k]])}],['color','ব্যাকগ্রাউন্ড রং','bg'],['chips','ফ্রেম রেট','fps',{opts:[[24,'24'],[25,'25'],[30,'30'],[60,'60']]}]],{live:()=>draw(),done:(k)=>{if(k==='ratio')setRatio(P.ratio);commit();draw();}})));
  P.grade=P.grade||{};R.appendChild(details('🎨 পুরো ভিডিওর কালার গ্রেড',form(P.grade,gradeSpecs(),{live:()=>draw(),done:()=>{commit();draw();},defaults:{flt:'none',bri:1,con:1,sat:1,vig:0,tintA:0,grain:0,leak:0}}),false));
  P.duck=P.duck||{on:true,level:.25};
  R.appendChild(details('🎵 মিউজিক ও ভয়েস',form(P,[['toggle','ভয়েস চলার সময় মিউজিক আস্তে হবে (অটো-ডাকিং)','duck.on'],['range','আস্তে হয়ে কত থাকবে','duck.level',{min:0,max:1,step:0.01,def:.25,fmt:pct}],['hint','মিউজিক ট্র্যাকে রাখা অডিওতেই এটা কাজ করে। ট্র্যাকের ⋮ মেনু থেকে ধরন বদলানো যায়।']],{live:()=>{},done:()=>{commit();restartPlay();}})));
  const fit=document.createElement('div');fit.innerHTML=`<div class="hint" style="margin-bottom:8px">ভয়েস আর ভিডিওর দৈর্ঘ্য মেলাতে:</div>`;
  const b1=document.createElement('button');b1.className='btn sm';b1.style.width='100%';b1.style.marginBottom='6px';b1.textContent='🎬 দৃশ্যগুলো ভয়েসের মাপে করো';b1.onclick=fitVisualsToVoice;
  const b2=document.createElement('button');b2.className='btn sm';b2.style.width='100%';b2.textContent='🎙 ভয়েস দৃশ্যের মাপে করো (গতি বদলে)';b2.onclick=fitVoiceToVisuals;fit.append(b1,b2);
  R.appendChild(details('⚖ ভয়েস ↔ ভিডিও মেলাও',fit));
  const n=P.clips.length;R.appendChild(details('ℹ সারসংক্ষেপ',`<div class="hint">মোট দৈর্ঘ্য: ${fmtT(projDur())}<br>অংশ: ${bn(n)}টি · ট্র্যাক: ${bn(P.tracks.length)}টি · ফাইল: ${bn(Object.keys(A).length)}টি<br>মাপ: ${P.W}×${P.H} · ${P.fps}fps</div>`,false));}
function multiInspector(R,sel){R.innerHTML=`<div class="insh"><div class="ico">▦</div><div><div class="t">${bn(sel.length)}টি অংশ নির্বাচিত</div><div class="s">একসাথে বদলানো যাবে</div></div></div>`;
  const o={shift:0,vol:1};R.appendChild(details('একসাথে',form(o,[['num','সময় সরাও (সেকেন্ড, − হলে আগে)','shift',{step:0.1,unit:'সে'}],['range','অডিওর ভলিউম','vol',{min:0,max:3,step:0.01,def:1,fmt:pct}],['btns','',[['🗑 সব মুছো',()=>deleteSel(false),'danger'],['⧉ কপি',duplicateSel]]]],{done:(k,v)=>{if(k==='shift'){for(const c of sel)if(!(c.type==='caption'&&c.link))c.start=Math.max(0,c.start+v);}if(k==='vol')for(const c of sel)if(c.type==='audio'||c.type==='video')c.vol=v;doneFn();renderInspector();}})));}

function voiceSpan(){const v=P.clips.filter(c=>c.type==='audio'&&trackById(c.track).role==='voice');if(!v.length)return null;return [Math.min(...v.map(c=>c.start)),Math.max(...v.map(c=>c.start+c.dur)),v];}
function visualMedia(){const vt=P.tracks.filter(t=>t.kind==='visual');const bottom=[...vt].reverse().find(t=>P.clips.some(c=>c.track===t.id&&['image','video','color'].includes(c.type)));return bottom?P.clips.filter(c=>c.track===bottom.id).sort((a,b)=>a.start-b.start):[];}
function fitVisualsToVoice(){const vs=voiceSpan();if(!vs)return toast('ভয়েস ট্র্যাকে কোনো ভয়েস নেই');const cl=visualMedia();if(!cl.length)return toast('দৃশ্য/ভিডিও ট্র্যাকে কিছু নেই');
  const total=vs[1]+0.8;const a=cl[0].start,b=cl[cl.length-1].start+cl[cl.length-1].dur;const k=total/(b-a||1);
  for(const c of cl){if(c.type==='video'){c.speed=+((c.speed||1)/k).toFixed(3);}c.start=(c.start-a)*k;c.dur=c.dur*k;}
  for(const c of P.clips)if(c.type==='color'&&!cl.includes(c)&&c.start<0.01)c.dur=Math.max(c.dur,total);
  commit();renderTL();draw();toast('দৃশ্যগুলো ভয়েসের দৈর্ঘ্যে মিলল ✓');}
function fitVoiceToVisuals(){const vs=voiceSpan();const cl=visualMedia();if(!vs||!cl.length)return toast('ভয়েস আর দৃশ্য দুটোই লাগবে');const target=cl[cl.length-1].start+cl[cl.length-1].dur-vs[0];const cur=vs[1]-vs[0];const k=cur/target;
  if(k<0.4||k>2.5)return toast('পার্থক্য অনেক বেশি (গতি ০.৪x–২.৫x এর বাইরে)');busy(true,'ভয়েসের গতি বদলানো হচ্ছে…');
  setTimeout(()=>{for(const c of vs[2]){const sp=(c.speed||1)*k;c.start=vs[0]+(c.start-vs[0])/k;c.dur=c.dur/k;c.speed=+sp.toFixed(4);if(c.pitch!==false&&Math.abs(c.speed-1)>0.001)stretched(A[c.asset],c.speed);}busy(false);commit();renderTL();renderInspector();draw();toast(`ভয়েসের গতি ${k.toFixed(2)}x করে দৃশ্যের মাপে মিলল ✓`);},30);}

/* ================= left panel ================= */
const IC={
 media:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="m21 15-5-5L5 21"/></svg>',
 rec:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/></svg>',
 text:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6V4h16v2"/><path d="M12 4v16"/><path d="M9 20h6"/></svg>',
 cap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M7 12h4M13 12h4M7 15.5h7"/></svg>',
 el:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 2 2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z"/></svg>',
 bg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
 snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
 tpl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
 brand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5" fill="currentColor"/></svg>'};
const TABS=[['media','মিডিয়া',IC.media],['caption','ক্যাপশন',IC.cap],['text','লেখা',IC.text],['rec','রেকর্ড',IC.rec],['el','এলিমেন্ট',IC.el],['bg','ব্যাকগ্রাউন্ড',IC.bg],['snd','সাউন্ড',IC.snd],['tpl','টেমপ্লেট',IC.tpl],['brand','ব্র্যান্ড',IC.brand],['trash','ইতিহাস','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>']];
const TAB_TIPS={media:'ভয়েস, ছবি, ভিডিও, মিউজিক যোগ করো',caption:'ভয়েসের সাথে লেখা মেলাও',text:'যেকোনো লেখা ও স্টাইল',rec:'মাইক দিয়ে ভয়েস রেকর্ড',el:'লোগো, কুইজ, তীর, স্টিকারসহ ৩০+ এলিমেন্ট',bg:'ব্যাকগ্রাউন্ডের রং ও নকশা',snd:'সাউন্ড ইফেক্ট ও মিউজিক',tpl:'তৈরি টেমপ্লেট ও নিজের টেমপ্লেট',brand:'নাম, নম্বর, দাম একবার লিখে রাখো',trash:'আগের সংস্করণ, মোছা ও লুকানো জিনিস ফেরাও'};
function renderRail(){const tc=(P.trash||[]).length;$('#rail').innerHTML=TABS.map(([k,l,i])=>`<button data-k="${k}" class="${UI.tab===k?'on':''}" title="${l} — ${TAB_TIPS[k]||''}">${i}<span>${l}${k==='trash'&&tc?` <em class="rb">${bn(tc)}</em>`:''}</span></button>`).join('');$$('#rail button').forEach(b=>b.onclick=()=>setTab(b.dataset.k));}
function setTab(k){if(UI.tap)stopTap();UI.tab=k;renderRail();renderLeft();}
function renderLeft(){const L=$('#lp');L.innerHTML='';({media:leftMedia,caption:leftCaption,text:leftText,rec:leftRec,el:leftEl,bg:leftBg,snd:leftSnd,tpl:leftTpl,brand:leftBrand,trash:leftTrash})[UI.tab](L);}
function head(L,t,s){L.insertAdjacentHTML('beforeend',`<div class="ph">${t}</div><div class="phs">${s}</div>`);}

/* ---- media ---- */
function leftMedia(L){head(L,'মিডিয়া','ভয়েস, মিউজিক, ছবি, ভিডিও যোগ করো। ক্লিক করলে প্লেহেডে বসে, টেনে টাইমলাইনের যেকোনো জায়গায় ছাড়া যায়।');
  const d=document.createElement('div');d.className='drop';d.innerHTML='<b>＋ ফাইল যোগ করো</b>অথবা এখানে টেনে ছাড়ো<br><span class="hint">mp3 · wav · ogg · m4a · mp4 · webm · png · jpg</span>';d.onclick=()=>$('#fMedia').click();L.appendChild(d);
  UI.mf=UI.mf||'all';const ch=document.createElement('div');ch.className='chips';ch.style.margin='12px 0';ch.innerHTML=[['all','সব'],['audio','🎙 অডিও'],['video','🎬 ভিডিও'],['image','🖼 ছবি']].map(([k,l])=>`<button class="chip ${UI.mf===k?'on':''}" data-k="${k}">${l}</button>`).join('');ch.onclick=e=>{const k=e.target.dataset.k;if(k){UI.mf=k;renderLeft();}};L.appendChild(ch);
  const ids=liveAssets().filter(id=>UI.mf==='all'||A[id].kind===UI.mf).sort((a,b)=>(A[b].added||0)-(A[a].added||0));
  if(!ids.length){L.insertAdjacentHTML('beforeend','<div class="empty">এখনো কোনো ফাইল নেই।<br>ভয়েস দিয়ে শুরু করো 🎙</div>');return;}
  const g=document.createElement('div');g.className='grid2';
  for(const id of ids){const a=A[id];const t=document.createElement('div');t.className='tile';t.draggable=true;
    const used=P.clips.some(c=>c.asset===id);
    let th='';if(a.kind==='image')th=`<img src="${a.url}">`;else if(a.kind==='video')th=a.thumb?`<img src="${a.thumb}">`:'🎬';else th=`<canvas width="300" height="150" style="width:100%;height:100%"></canvas>`;
    t.innerHTML=`<div class="th">${th}${a.dur?`<span class="bd">${fmtT(a.dur,0)}</span>`:''}${used?'<span class="bd" style="left:6px;right:auto;color:var(--lime)">✓</span>':''}</div><div class="nm" title="${esc(a.name)}">${a.kind==='audio'?'🎙 ':''}${esc(a.name)}</div><button class="x" title="মুছো">✕</button>`;
    if(a.kind==='audio'){const c=t.querySelector('canvas');const gg=c.getContext('2d');gg.fillStyle='#0B0F17';gg.fillRect(0,0,300,150);gg.fillStyle='#53BDEB';const pk=a.peaks;for(let x=0;x<300;x+=3){let m=0;const i0=Math.floor(x/300*pk.length),i1=Math.floor((x+3)/300*pk.length);for(let i=i0;i<i1;i++)m=Math.max(m,pk[i]);const h=Math.max(1,m*60);gg.fillRect(x,75-h,2,h*2);}}
    t.ondragstart=e=>{e.dataTransfer.setData('gz/asset',id);e.dataTransfer.effectAllowed='copy';};
    t.onclick=e=>{if(e.target.classList.contains('x'))return removeAsset(id);if(a.kind==='audio')return audioAddMenu(id,e);addAssetToTL(id);toast('টাইমলাইনে যোগ হলো');};
    g.appendChild(t);}
  L.appendChild(g);}
function audioAddMenu(id,e){showMenu([['🎙 ভয়েস ট্র্যাকে বসাও',()=>addAssetToTL(id,UI.t,null,'voice')],['🎵 মিউজিক ট্র্যাকে বসাও',()=>addAssetToTL(id,UI.t,null,'music')],['💥 SFX ট্র্যাকে বসাও',()=>addAssetToTL(id,UI.t,null,'sfx')],'-',['💬 এর ক্যাপশন বানাও',()=>{UI.capAsset=id;setTab('caption');}],['▶ শুনে দেখো',()=>{const au=new Audio(A[id].url);au.play();toast('শোনাচ্ছে… (আবার ক্লিকে থামবে না, ফাইল শেষে থামবে)');}]],e);}

/* ---- text ---- */
const TEXT_PRESETS=[
 ['বড় শিরোনাম','শিরোনাম লেখো',{size:130,weight:800,color:'#FFFFFF',color2:'#D8E2FF',shadow:.8,tin:'pop',tout:'fade',y:.3}],
 ['রঙিন ব্যাজ','নতুন!',{size:76,weight:800,color:'#11220A',bg:'#A3E635',radius:.45,shadow:0,tin:'pop',tout:'zoom',y:.2}],
 ['গ্লো লেখা','Gen Z Theology',{size:110,weight:800,font:'Outfit',color:'#C6F36B',glow:true,glowColor:'#A3E635',tin:'blur',tout:'fade'}],
 ['সাবটাইটেল','নিচের সাবটাইটেল',{size:58,weight:700,color:'#FFFFFF',bg:'#000000',bgA:.55,bgMode:'line',radius:.2,shadow:0,y:.8,tin:'fade',tout:'fade'}],
 ['টাইপরাইটার','লেখা একে একে আসবে…',{size:72,weight:700,color:'#FFFFFF',tin:'type',tdur:1.6,tout:'fade'}],
 ['শব্দে শব্দে','প্রতিটা শব্দ আলাদা করে',{size:84,weight:800,color:'#FFFFFF',tin:'words',tdur:1.4,tout:'fade'}],
 ['আউটলাইন','বোল্ড আউটলাইন',{size:120,weight:900,color:'#FFFFFF',stroke:1.6,strokeColor:'#0B1020',shadow:.4,tin:'zoom'}],
 ['ছোট নোট','ছোট তথ্য বা সূত্র',{size:40,weight:600,color:'#AEB8D6',shadow:0,y:.9,tin:'fade',tout:'fade'}],
 ['আরবি লেখা','بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',{size:110,weight:400,font:'Amiri',color:'#F5E6B8',glow:true,glowColor:'#C9A646',tin:'fade',tout:'fade'}],
 ['তারিখ/সময় পিল','আজ সন্ধ্যা ৭টা',{size:60,weight:800,color:'#FFFFFF',bg:'#1F2C44',radius:.5,shadow:.3,tin:'slideUp',tout:'fade'}],
];
function leftText(L){head(L,'লেখা','যেকোনো সময়ে যেকোনো লেখা বসাও (ভয়েসের সাথে মেলানো দরকার নেই)। ক্লিক করলে প্লেহেডে যোগ হবে।');
  const g=document.createElement('div');g.className='grid2';
  TEXT_PRESETS.filter(([n])=>!isHidden('txt',n)).forEach(([n,txt,o])=>{const b=document.createElement('div');b.className='preset';
    const st=`font-family:'${o.font||'Anek Bangla'}','Anek Bangla';font-weight:${o.weight};font-size:${o.font==='Traditional Arabic'?20:15}px;color:${o.bg?o.color:o.color};${o.bg?`background:${o.bg};padding:2px 10px;border-radius:999px;`:''}${o.glow?`text-shadow:0 0 12px ${o.glowColor};`:''}${o.stroke?`-webkit-text-stroke:1px ${o.strokeColor};`:''}`;
    b.innerHTML=`<div style="${st}">${esc(n)}</div><small>${esc(o.tin||'')==='type'?'অক্ষরে অক্ষরে':''}</small>`;
    b.onclick=()=>addText(txt,o);b.appendChild(hideX('txt',n,n,()=>renderLeft()));g.appendChild(b);});
  L.appendChild(g);
  L.insertAdjacentHTML('beforeend','<div class="sec">⭐ আমার স্টাইল</div>');if(!PREFS.myStyles.length)L.insertAdjacentHTML('beforeend','<div class="hint">কোনো লেখা বেছে ডান পাশে "⭐ স্টাইল সেভ" চাপলে এখানে জমা হবে। লেখা বাছা থাকলে ক্লিকে স্টাইল বসবে, না থাকলে নতুন লেখা যোগ হবে।</div>');
  else{const g2=document.createElement('div');g2.className='grid2';for(const st of PREFS.myStyles){const b=document.createElement('div');b.className='preset';const o=st.style;b.innerHTML=`<div style="font-family:'${o.font||'Noto Sans Bengali'}','Noto Sans Bengali';font-weight:${o.weight||700};font-size:15px;color:${o.bg?o.color:(o.color||'#fff')};${o.bg?`background:${o.bg};padding:2px 10px;border-radius:999px;`:''}">${esc(st.name)}</div>`;
    b.onclick=()=>{const c=[...UI.sel].map(clipById).find(x=>x&&x.type==='text');if(c){applyStyleTo(c,st.style);toast('স্টাইল বসল');}else addText(st.sample||'নতুন লেখা',deep(st.style));};const x=document.createElement('button');x.className='hidex';x.textContent='✕';x.title='মুছো (ট্র্যাশ থেকে ফেরানো যাবে)';x.onclick=e=>{e.stopPropagation();binPrefItem('myStyles',st,st.name);renderLeft();};b.appendChild(x);g2.appendChild(b);}L.appendChild(g2);}
  L.insertAdjacentHTML('beforeend','<div class="sec">ফন্ট</div><div class="hint">ভেতরে আছে: Anek Bangla, Noto Sans Bengali, Outfit, Plus Jakarta Sans, Inter, Noto Sans। আরবির জন্য তোমার Windows-এর Traditional Arabic / Arabic Typesetting কাজ করবে। অন্য যেকোনো ফন্ট (.ttf/.otf/.woff2) নিজে যোগ করা যায়।</div>');
  const b=document.createElement('button');b.className='btn sm';b.style.marginTop='10px';b.textContent='＋ নিজের ফন্ট যোগ করো';b.onclick=()=>$('#fFont').click();L.appendChild(b);}
function addText(txt,o){const tk=pickTrack('visual');const c=Object.assign({type:'text',track:P.tracks.find(t=>t.kind==='visual').id,start:UI.t,dur:3,text:txt,font:'@head',size:90,weight:800,color:'#FFFFFF',align:'center',x:.5,y:.5,boxW:.86,scale:1,opacity:1,tin:'fade',tout:'fade',tdur:.45,shadow:.6},o);addClip(c,{free:false});}

/* ---- elements ---- */
const EMOJIS=['❤️','🔥','👍','🤲','✨','📢','🎉','✅','⭐','📚','🕌','📖','🎓','⏰','📌','💯','😍','👇','👉','🙏','🌙','☝️','📱','🏆'];
function leftEl(L){head(L,'এলিমেন্ট','লোগো, CTA কার্ড, শেপ, ঝাপসা বক্স, স্টিকার। প্রিভিউতে টেনে জায়গামতো বসাও।');
  const add=(o,dur=3)=>{addClip(Object.assign({type:'overlay',track:P.tracks.filter(t=>t.kind==='visual')[1]?.id||P.tracks[0].id,start:UI.t,dur,x:.5,y:.5,scale:1,opacity:1,tin:'pop',tout:'fade',tdur:.45},o),{free:false});};
  L.insertAdjacentHTML('beforeend','<div class="sec">লোগো</div>');
  const g=document.createElement('div');g.className='grid2';
  [['gzt',logoName('gzt')],['gzm',logoName('gzm')]].forEach(([k,n])=>{const t=document.createElement('div');t.className='tile';t.innerHTML=`<div class="th" style="background:#0D1326 url(${LOGOS[k]}) center/auto 76% no-repeat"></div><div class="nm">${n}</div>`;t.onclick=()=>add({sub:'logo',logo:k,w:.24,y:.12,plate:'#0D1326'},Math.max(3,projDur()-UI.t));g.appendChild(t);});L.appendChild(g);
  L.insertAdjacentHTML('beforeend','<div class="sec">প্রচার</div>');
  const g2=document.createElement('div');g2.className='grid2';
  [['📣 CTA কার্ড','ব্র্যান্ডের তথ্যসহ',()=>add({sub:'cta',w:.9,disc:false,tin:'slideUp',tdur:.6},5)],['🪪 লোয়ার থার্ড','নাম ও পরিচয়',()=>add({sub:'lower',title:'Gen Z Madrasah',subt:'চবি B2 · ইবি D ভর্তি প্রস্তুতি',w:.82,y:.78,tin:'slideRight'},4)],
   ['💬 হোয়াটসঅ্যাপ দৃশ্য','ভয়েস বাবল + ওয়েভ',()=>{const vt=P.tracks.filter(t=>t.kind==='visual');addClip(Object.assign({type:'overlay',sub:'wa',track:vt[vt.length-1].id,start:0,dur:Math.max(5,projDur()),x:.5,y:.5,scale:1,opacity:1,tin:'none',tout:'fade',tdur:.5}),{free:false});}],
   ['❓ কুইজ / MCQ','প্রশ্ন, অপশন, উত্তর',()=>add({sub:'quiz',q:'নিচের কোনটি সঠিক?',opts:['প্রথম অপশন','দ্বিতীয় অপশন','তৃতীয় অপশন','চতুর্থ অপশন'],ans:1,think:5,expl:'',badge:'কুইজ',w:.88,tin:'zoom'},10)],
   ['🔢 কাউন্টার','সংখ্যা গুনে ওঠে',()=>add({sub:'counter',from:0,to:30,label:'দিন বাকি',size:300,tin:'zoom'},4)],
   ['🎧 অডিওগ্রাম','ভয়েসের সাথে নড়ে',()=>add({sub:'audiogram',style:'ring',w:.32,logo:'gzt',tin:'zoom'},Math.max(4,projDur()-UI.t))],
   ['📱 ফোন মকআপ','স্ক্রিনশট ফোনে',()=>add({sub:'phone',w:.5,asset:Object.keys(A).find(id=>A[id].kind==='image')||'',bob:true,tin:'slideUp'},4)],
   ['🎉 কনফেটি','উদযাপন',()=>add({sub:'confetti',mode:'burst',n:160,tin:'none',tout:'fade'},3.5)],
   ['📰 নিউজ টিকার','নিচে চলমান লেখা',()=>add({sub:'ticker',label:'আপডেট',text:'এখানে চলমান খবর বা ঘোষণা লেখো',tin:'fade',tout:'fade'},Math.max(5,projDur()-UI.t))],
   ['▬ প্রগ্রেস বার','ভিডিও কতটা হলো',()=>add({sub:'progress',h:10,y:.995,color:'#53BDEB',color2:'#A3E635',start:0,tin:'none',tout:'none'},projDur())],['🌫 ঝাপসা বক্স','আইডি/নম্বর ঢাকতে',()=>add({sub:'blur',w:.4,h:.06,amount:18,radius:.25,tin:'none',tout:'none'},Math.max(3,projDur()-UI.t))]].forEach(([n,s,f])=>{const b=document.createElement('div');b.className='preset';b.innerHTML=`<b style="font-family:var(--ui)">${n}</b><small>${s}</small>`;b.onclick=f;g2.appendChild(b);});L.appendChild(g2);
  L.insertAdjacentHTML('beforeend','<div class="sec">দেখানো ও বোঝানো</div>');const g6=document.createElement('div');g6.className='grid2';
  [['➜ তীর','আঁকতে আঁকতে আসে',()=>add({sub:'arrow',w:.35,curve:.35,th:14,color:'#FBBF24',tin:'none'},3)],['〰 আন্ডারলাইন','হাতে আঁকা দাগ',()=>add({sub:'scribble',kind:'underline',w:.5,h:.05,th:12,color:'#A3E635',tin:'none'},3)],['◯ গোল দাগ','কিছু ঘিরে দেখাও',()=>add({sub:'scribble',kind:'circle',w:.45,h:.12,th:10,color:'#F87171',tin:'none'},3)],['🖍 হাইলাইটার','মার্কারের মতো',()=>add({sub:'scribble',kind:'highlight',w:.6,h:.06,color:'#FDE047',tin:'none'},3)],
   ['💭 কথার বাবল','চ্যাটের মতো লেখা',()=>add({sub:'bubble',text:'এখানে কথাটা লেখো',size:58,w:.7,side:'left',bg:'#FFFFFF',tx:'#0F172A',tin:'pop'},3)],['☑ চেকলিস্ট','একটা একটা করে টিক',()=>add({sub:'checklist',items:'প্রথম কাজ\nদ্বিতীয় কাজ\nতৃতীয় কাজ',size:56,w:.8,step:.8,color:'#A3E635',tin:'fade'},4)],['⭐ রেটিং','তারা জ্বলে ওঠে',()=>add({sub:'stars',val:5,n:5,size:90,color:'#FBBF24',tin:'none'},3)],['⏱ টাইমার','সময় গুনে কমে',()=>add({sub:'timer',secs:30,label:'সময় বাকি',size:200,color:'#A3E635',tin:'zoom'},5)],
   ['🏷 দাম / অফার','আগের দাম কেটে নতুন',()=>add({sub:'price',old:'৳৪৯৯',price:'৳১৯৯',tag:'অফার',size:150,color:'#A3E635',tin:'none'},4)],['🔗 সোশ্যাল','FB, Telegram, WhatsApp',()=>add({sub:'social',items:'fb:'+P.brand.fb+'\ntg:'+P.brand.tg+'\nwa:'+(P.brand.wa||''),size:48,tin:'none'},4)],['👆 ফলো বোতাম','আঙুল এসে চাপে',()=>add({sub:'follow',label:'＋ ফলো করুন',label2:'✓ ফলো করা হয়েছে',tapAt:1.4,size:56,color:'#A3E635',tin:'pop'},3.5)],['▦ QR কোড','ভর্তির QR',()=>add({sub:'qr',w:.36,label:'স্ক্যান করে ভর্তি হও',color:'#A3E635',tin:'zoom'},4)]
  ].forEach(([n,s,f])=>{const b=document.createElement('div');b.className='preset';b.innerHTML=`<b>${n}</b><small>${s}</small>`;b.onclick=f;g6.appendChild(b);});L.appendChild(g6);
  L.insertAdjacentHTML('beforeend','<div class="sec">পুরো ফ্রেমের ইফেক্ট</div>');const g7=document.createElement('div');g7.className='grid3';
  [['▢ ফ্রেম',()=>add({sub:'frame',margin:.03,th:8,color:'#A3E635',color2:'#53BDEB',glow:true,tin:'fade',tout:'fade'},Math.max(3,projDur()-UI.t))],['🎞 গ্রেইন',()=>add({sub:'grain',amt:.5,tin:'none',tout:'none'},Math.max(3,projDur()-UI.t))],['🌅 লাইট লিক',()=>add({sub:'leak',amt:.6,speed:.35,tin:'fade',tout:'fade'},Math.max(3,projDur()-UI.t))]].forEach(([n,f])=>{const b=document.createElement('div');b.className='preset';b.style.minHeight='50px';b.innerHTML=`<b style="font-size:12px">${n}</b>`;b.onclick=f;g7.appendChild(b);});L.appendChild(g7);
  L.insertAdjacentHTML('beforeend','<div class="sec">শেপ</div>');
  const g3=document.createElement('div');g3.className='grid3';
  [['▬ চতুর্ভুজ',{shape:'rect',w:.7,h:.12,color:'#1F2C44',radius:.2}],['💊 পিল',{shape:'pill',w:.5,h:.06,color:'#A3E635'}],['● বৃত্ত',{shape:'circle',w:.3,h:.3*P.W/P.H,color:'#53BDEB'}],['━ লাইন',{shape:'rect',w:.6,h:.004,color:'#FFFFFF',radius:1}],['▢ ফ্রেম',{shape:'rect',w:.86,h:.5,fillOn:false,strokeW:6,strokeC:'#A3E635',radius:.06}],['🌈 গ্রেডিয়েন্ট',{shape:'rect',w:.8,h:.15,color:'#53BDEB',color2:'#A3E635',radius:.3}]].forEach(([n,o])=>{const b=document.createElement('div');b.className='preset';b.style.minHeight='50px';b.innerHTML=`<b style="font-family:var(--ui);font-size:12px">${n}</b>`;b.onclick=()=>add(Object.assign({sub:'shape',tin:'zoom'},o));g3.appendChild(b);});L.appendChild(g3);
  L.insertAdjacentHTML('beforeend','<div class="sec">স্টিকার / ইমোজি</div>');
  const g4=document.createElement('div');g4.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);gap:6px';EMOJIS.forEach(e=>{const b=document.createElement('button');b.className='preset';b.style.cssText='min-height:42px;padding:4px;font-size:22px';b.textContent=e;b.onclick=()=>add({sub:'emoji',text:e,size:180,bob:true,tin:'pop'},2.5);g4.appendChild(b);});L.appendChild(g4);
  const imgs=liveAssets().filter(id=>A[id].kind==='image');if(imgs.length){L.insertAdjacentHTML('beforeend','<div class="sec">তোমার ছবি (ওপরে ভাসমান)</div>');const g5=document.createElement('div');g5.className='grid3';imgs.forEach(id=>{const t=document.createElement('div');t.className='tile';t.innerHTML=`<div class="th"><img src="${A[id].url}"></div>`;t.onclick=()=>add({sub:'image',asset:id,w:.6,radius:.06,tin:'zoom'},4);g5.appendChild(t);});L.appendChild(g5);}}

/* ---- backgrounds ---- */
const BG_PRESETS=[
 ['নেভি গভীর',{grad:'radial',c1:'#0B1020',c2:'#18233F'}],['জেন-জি মেশ',{grad:'mesh',c1:'#0B1020',c2:'#53BDEB',c3:'#A3E635'}],['হোয়াটসঅ্যাপ ডার্ক',{grad:'solid',c1:'#0B141A',pattern:'dots'}],['লাইম গ্রেডিয়েন্ট',{grad:'linear',c1:'#A3E635',c2:'#2DD4BF',angle:135}],
 ['ওশান',{grad:'linear',c1:'#0C4A6E',c2:'#0EA5E9',angle:160}],['সেপিয়া',{grad:'linear',c1:'#3B2A1A',c2:'#7C5A3A',angle:150,pattern:'islamic'}],['ফরেস্ট',{grad:'linear',c1:'#052E16',c2:'#15803D',angle:150}],['নাইট বেগুনি',{grad:'mesh',c1:'#0F0A1F',c2:'#8B5CF6',c3:'#F472B6'}],
 ['ইসলামিক নকশা',{grad:'radial',c1:'#0B1A14',c2:'#14532D',pattern:'islamic',vignette:true}],['সোনালি রাত',{grad:'radial',c1:'#0B0B12',c2:'#3D2E0A',pattern:'islamic',vignette:true}],['গ্রিড টেক',{grad:'solid',c1:'#0A0F1A',pattern:'grid',vignette:true}],['সাদা পরিষ্কার',{grad:'linear',c1:'#F8FAFC',c2:'#E2E8F0',angle:180}]];
function bgCss(o){if(o.grad==='solid')return o.c1;if(o.grad==='linear')return `linear-gradient(${(o.angle??135)+90}deg,${o.c1},${o.c2})`;if(o.grad==='radial')return `radial-gradient(circle at 50% 35%,${o.c2},${o.c1})`;return `radial-gradient(circle at 25% 20%,${o.c2}88,transparent 60%),radial-gradient(circle at 80% 80%,${o.c3}66,transparent 60%),${o.c1}`;}
function leftBg(L){head(L,'ব্যাকগ্রাউন্ড','ক্লিক করলে সবচেয়ে নিচের দৃশ্য ট্র্যাকে পুরো ভিডিও জুড়ে বসবে। ডান পাশে রং ও নকশা বদলানো যায়।');
  const g=document.createElement('div');g.className='grid2';BG_PRESETS.filter(([n])=>!isHidden('bg',n)).forEach(([n,o])=>{const t=document.createElement('div');t.className='tile';t.innerHTML=`<div class="th" style="background:${bgCss(o)};aspect-ratio:4/5"></div><div class="nm">${n}</div>`;
    t.onclick=()=>{const vt=P.tracks.filter(t=>t.kind==='visual');const tk=vt[vt.length-1].id;const full=!P.clips.some(c=>c.track===tk);addClip(Object.assign({type:'color',track:tk,start:full?0:UI.t,dur:full?Math.max(5,projDur()):5,x:.5,y:.5,scale:1,tin:'none',tout:'none'},deep(o)),{free:!full});};t.appendChild(hideX('bg',n,n,()=>renderLeft()));g.appendChild(t);});L.appendChild(g);}

/* ---- sound ---- */
function leftSnd(L){head(L,'সাউন্ড','ইফেক্ট (SFX) আর মিউজিক। মিউজিক ট্র্যাকের শব্দ ভয়েস চলার সময় নিজে থেকেই আস্তে হয়।');
  L.insertAdjacentHTML('beforeend','<div class="sec">সাউন্ড ইফেক্ট</div>');const g=document.createElement('div');g.className='grid2';
  SFX_LIST.forEach(([k,n,e])=>{const b=document.createElement('div');b.className='preset';b.innerHTML=`<b style="font-size:18px">${e}</b><small style="font-size:12px;color:var(--tx)">${n}</small>`;
    b.onclick=async()=>{let id=Object.keys(A).find(i=>A[i].name===`SFX ${k}.wav`);if(!id){const f=await synthSfx(k);id=(await addFiles([f]))[0];}addAssetToTL(id,UI.t,null,'sfx');new Audio(A[id].url).play();};g.appendChild(b);});L.appendChild(g);
  L.insertAdjacentHTML('beforeend','<div class="sec">মিউজিক</div><div class="hint">তোমার মিউজিক ফাইল মিডিয়ায় যোগ করে "🎵 মিউজিক ট্র্যাকে বসাও" বেছে নাও।</div>');
  const b=document.createElement('button');b.className='btn sm';b.style.marginTop='10px';b.textContent='＋ মিউজিক ফাইল যোগ';b.onclick=()=>{UI.nextRole='music';$('#fMedia').click();};L.appendChild(b);
  L.appendChild(document.createElement('div')).className='hr';
  L.appendChild(form(P,[['toggle','অটো-ডাকিং (ভয়েসে মিউজিক আস্তে)','duck.on'],['range','কতটা আস্তে','duck.level',{min:0,max:1,step:.01,def:.25,fmt:pct}]],{done:()=>{commit();restartPlay();}}));}

/* ---- brand ---- */
function leftBrand(L){head(L,'ব্র্যান্ড কিট','এখানে একবার লিখে রাখো। সব CTA কার্ড আর টেমপ্লেটে এগুলোই বসবে, বদলালে সব জায়গায় একসাথে বদলাবে।');
  L.appendChild(form(P,[['text','মূল লাইন','brand.line'],['text','নিচের লাইন','brand.sub'],['row','',[['text','ব্যাজ','brand.badge'],['text','দাম','brand.price']]],['text','Facebook পেইজ','brand.fb'],['text','Telegram','brand.tg'],['row','',[['text','ফোন / পেমেন্ট','brand.phone'],['text','WhatsApp','brand.wa']]],['textarea','দায়মুক্তি','brand.disc',{rows:2}],['row','',[['color','মূল রং','brand.c1'],['color','দ্বিতীয় রং','brand.c2']]]],{live:()=>draw(),done:()=>{commit();draw();}}));}

/* ================= captions tab ================= */
function audioAssetsUsed(){const isSfx=id=>A[id]&&/^SFX /.test(A[id].name);const ids=[...new Set(P.clips.filter(c=>c.type==='audio'&&(trackById(c.track)||{}).role==='voice').sort((a,b)=>a.start-b.start).map(c=>c.asset))].filter(id=>!isSfx(id));for(const id of liveAssets())if(A[id].kind==='audio'&&!ids.includes(id)&&!isSfx(id)&&!P.clips.some(c=>c.asset===id&&(trackById(c.track)||{}).role==='music'))ids.push(id);return ids.filter(id=>A[id]&&A[id].kind==='audio'&&!A[id].trashed);}
function capTrack(){return P.tracks.find(t=>t.kind==='visual').id;}
function curCap(){if(UI.capAsset&&UI.capAsset!=='__free__')return P.clips.find(c=>c.type==='caption'&&c.link===UI.capAsset)||null;const c=UI.capClip&&clipById(UI.capClip);return c&&c.type==='caption'&&!c.link?c:null;}
function ensureCap(){let c=curCap();if(c)return c;const free=!UI.capAsset||UI.capAsset==='__free__';
  c={id:uid(),type:'caption',track:capTrack(),link:free?null:UI.capAsset,start:free?UI.t:0,dur:free?10:0,segs:[],script:'',style:{}};P.clips.push(c);UI.capClip=c.id;return c;}
const SPLIT_MODES=[['w1','প্রতি শব্দ'],['w2','২ শব্দে'],['w3','৩ শব্দে'],['p','দাঁড়ি-কমায়'],['l','প্রতি লাইনে'],['bar','| চিহ্নে']];
function splitScript(text,mode){text=String(text||'').replace(/\r/g,'');
  if(mode==='l')return text.split('\n').map(s=>s.trim()).filter(Boolean);
  if(mode==='bar')return text.replace(/\n/g,' ').split('|').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
  if(mode==='p')return text.replace(/\n/g,' ').split(/(?<=[।,!?;:])\s+/).map(s=>s.trim()).filter(Boolean);
  const n=+mode.slice(1);const out=[];let cur=[];
  for(const w of text.replace(/\|/g,' ').split(/\s+/).filter(Boolean)){cur.push(w);if(cur.length>=n||/[।,!?;:]$/.test(w)){out.push(cur.join(' '));cur=[];}}if(cur.length)out.push(cur.join(' '));return out;}
function autoTime(c){const segs=c.segs;if(!segs.length)return;const w=segs.map(s=>Math.max(1,graphemes(s.text).length));const tot=w.reduce((a,b)=>a+b,0);
  if(c.link&&A[c.link]){const a=A[c.link];let regs=speechRegions(a,0,a.dur,{db:-30,minSil:.25,pad:0});if(!regs.length)regs=[[0,a.dur]];const sp=regs.reduce((s,r)=>s+r[1]-r[0],0);
    let acc=0;segs.forEach((s,i)=>{let pos=acc/tot*sp;for(const r of regs){const L=r[1]-r[0];if(pos<=L+1e-6){s.t=+(r[0]+pos).toFixed(2);break;}pos-=L;}acc+=w[i];});}
  else{let acc=0;segs.forEach((s,i)=>{s.t=+(acc/tot*c.dur*0.95).toFixed(2);acc+=w[i];});}}
function tapPlayer(){if(!UI.capAsset||UI.capAsset==='__free__')return null;const a=A[UI.capAsset];if(!a)return null;if(!UI.tp||UI.tp._id!==a.id){if(UI.tp)UI.tp.pause();UI.tp=new Audio(a.url);UI.tp._id=a.id;UI.tp.preservesPitch=true;UI.tp.ontimeupdate=()=>tapTick();UI.tp.onended=()=>{if(UI.tap)stopTap();};}return UI.tp;}
function capNow(){const c=curCap();if(!c)return 0;if(c.link){const p=tapPlayer();return p?p.currentTime:0;}return UI.t-c.start;}

function leftCaption0(L){head(L,'ক্যাপশন','ভয়েসের সাথে লেখা মেলাও, বা স্ক্রিপ্ট ছাড়াই শুধু ভয়েস দিয়ে কাজ করো। ক্যাপশন লাগবে না এমন ভিডিওতে এই অংশ বাদ দিলেই হলো।');
  const ids=audioAssetsUsed();if(!UI.capAsset||(UI.capAsset!=='__free__'&&!ids.includes(UI.capAsset)))UI.capAsset=ids[0]||'__free__';
  const sel=document.createElement('div');sel.className='f';sel.innerHTML=`<label>কোন ভয়েসের ক্যাপশন?</label>`;const s=document.createElement('select');s.className='in';
  s.innerHTML=ids.map(id=>`<option value="${id}" ${UI.capAsset===id?'selected':''}>🎙 ${esc(A[id].name)}${P.clips.some(c=>c.type==='caption'&&c.link===id)?'  ✓':''}</option>`).join('')+`<option value="__free__" ${UI.capAsset==='__free__'?'selected':''}>✍ ভয়েস ছাড়া (নিজের সময়ে লেখা)</option>`;
  s.onchange=()=>{stopTap();UI.capAsset=s.value;UI.capClip=null;renderLeft();};sel.appendChild(s);L.appendChild(sel);
  if(UI.capAsset!=='__free__'&&!A[UI.capAsset]){L.insertAdjacentHTML('beforeend','<div class="empty">আগে মিডিয়ায় একটা ভয়েস যোগ করো 🎙</div>');return;}
  const c=curCap();
  if(UI.tap)L.appendChild(tapBox());
  // script
  const scr=document.createElement('div');scr.className='f';scr.innerHTML=`<label>স্ক্রিপ্ট<em>ভুল থাকলে এখানেই ঠিক করো</em></label>`;const ta=document.createElement('textarea');ta.className='in';ta.rows=4;ta.placeholder='এখানে ভয়েসের লেখাটা দাও… (না দিলেও চলবে)';ta.value=c?(c.script||c.segs.map(x=>x.text).join(' ')):'';scr.appendChild(ta);L.appendChild(scr);
  UI.splitMode=UI.splitMode||'w2';const sm=document.createElement('div');sm.className='chips';sm.style.marginBottom='8px';sm.innerHTML=SPLIT_MODES.map(([k,l])=>`<button class="chip ${UI.splitMode===k?'on':''}" data-k="${k}">${l}</button>`).join('');sm.onclick=e=>{if(e.target.dataset.k){UI.splitMode=e.target.dataset.k;sm.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.k===UI.splitMode));}};L.appendChild(sm);
  const br=document.createElement('div');br.className='chips';br.style.marginBottom='12px';
  const bt=(l,f,cls)=>{const b=document.createElement('button');b.className='btn sm '+(cls||'');b.innerHTML=l;b.onclick=f;br.appendChild(b);return b;};
  bt('✂ ভাগ করে অংশ বানাও',()=>{const parts=splitScript(ta.value,UI.splitMode);if(!parts.length)return toast('স্ক্রিপ্ট খালি');const cc=ensureCap();const old=cc.segs;cc.script=ta.value;
    const keep=old.length===parts.length;cc.segs=parts.map((t,i)=>({t:keep?old[i].t:0,text:t,key:!!(old.find(o=>o.text===t)||{}).key,br:false}));if(!keep)autoTime(cc);commit();renderTL();renderLeft();draw();toast(`${bn(parts.length)}টি অংশ${keep?'':' · সময় আন্দাজে বসানো হলো, এবার ট্যাপ করে ঠিক করো'}`);},'pri');
  bt('📄 .txt খোলো',()=>{const i=document.createElement('input');i.type='file';i.accept='.txt';i.onchange=async()=>{ta.value=await i.files[0].text();};i.click();});
  bt('📋 পুরোনো কোড বসাও',importTimingPrompt);
  L.appendChild(br);
  if(!c||!c.segs.length){L.insertAdjacentHTML('beforeend',`<div class="empty">স্ক্রিপ্ট দিয়ে "ভাগ করে অংশ বানাও" চাপো।<br>অথবা নিচের বোতামে খালি অংশ যোগ করে নিজে লেখো।</div>`);const b=document.createElement('button');b.className='btn sm';b.textContent='＋ খালি অংশ যোগ';b.onclick=()=>{const cc=ensureCap();cc.segs.push({t:+capNow().toFixed(2),text:'নতুন লেখা',key:false});commit();renderTL();renderLeft();};L.appendChild(b);return;}
  // tap controls
  const tb=document.createElement('div');tb.className='card';tb.style.marginBottom='10px';
  tb.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><b style="font-family:var(--ui)">🎯 ট্যাপ করে সময় বসাও</b><span class="hint">${bn(c.segs.length)}টি অংশ</span></div>
   <div class="hint" style="margin-bottom:8px">ভয়েস চলবে, প্রতিটা অংশ শুরু হওয়ার মুহূর্তে <span class="kbd">Space</span> বা <span class="kbd">Enter</span> চাপো। ভুল হলে <span class="kbd">⌫</span>, থামাতে <span class="kbd">Esc</span>।</div>`;
  const r=document.createElement('div');r.className='row';r.style.flexWrap='wrap';
  const sp=document.createElement('div');sp.className='chips';UI.tapRate=UI.tapRate||1;sp.innerHTML=[0.5,0.75,1].map(x=>`<button class="chip ${UI.tapRate===x?'on':''}" data-r="${x}">${x}x</button>`).join('');sp.onclick=e=>{if(e.target.dataset.r){UI.tapRate=+e.target.dataset.r;sp.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',+b.dataset.r===UI.tapRate));if(UI.tp)UI.tp.playbackRate=UI.tapRate;}};
  const go=document.createElement('button');go.className='btn sm pri';go.textContent='▶ শুরু থেকে';go.onclick=()=>startTap(0);
  const go2=document.createElement('button');go2.className='btn sm';go2.textContent='▶ নির্বাচিত থেকে';go2.onclick=()=>startTap(UI.segSel||0);
  r.append(go,go2,sp);tb.appendChild(r);
  const r2=document.createElement('div');r2.className='row';r2.style.marginTop='8px';r2.innerHTML=`<span class="hint" style="white-space:nowrap">ট্যাপ দেরি ঠিক</span>`;const lat=document.createElement('input');lat.type='range';lat.min=-0.4;lat.max=0.4;lat.step=0.01;lat.value=UI.tapLat??0.1;rangeP(lat);const lv=document.createElement('span');lv.className='hint';lv.style.width='52px';lv.textContent=(+lat.value).toFixed(2)+'s';lat.oninput=()=>{rangeP(lat);UI.tapLat=+lat.value;lv.textContent=UI.tapLat.toFixed(2)+'s';};r2.append(lat,lv);tb.appendChild(r2);
  const r3=document.createElement('div');r3.className='chips';r3.style.marginTop='6px';
  [['🪄 অটো সময় (আন্দাজ)',()=>{autoTime(c);commit();renderTL();renderLeft();draw();toast('ভয়েসের আওয়াজ দেখে আন্দাজে সময় বসানো হলো');}],['⇄ সব সময় সরাও',()=>{const v=prompt('সব অংশের সময় কত সেকেন্ড সরাবে? (যেমন 0.2 বা -0.3)','0.1');if(v==null)return;const d=+v;if(isNaN(d))return;c.segs.forEach(s=>s.t=Math.max(0,+(s.t+d).toFixed(2)));commit();renderTL();renderLeft();draw();}],['⬇ SRT',()=>download(new Blob([srtOf([c])],{type:'text/plain'}),safeName(P.name)+'_ক্যাপশন.srt')],['🗑 ক্যাপশন মুছো',()=>{if(!confirm('এই ক্যাপশন পুরো মুছে ফেলবে?'))return;P.clips=P.clips.filter(x=>x!==c);commit();renderTL();renderLeft();draw();}]].forEach(([l,f])=>{const b=document.createElement('button');b.className='btn xs';b.textContent=l;b.onclick=f;r3.appendChild(b);});tb.appendChild(r3);
  L.appendChild(tb);
  L.appendChild(segList(c));
  const st=document.createElement('div');st.style.marginTop='14px';c.style=Object.assign(capStyle(c),c.style||{});st.appendChild(details('🎨 ক্যাপশনের স্টাইল',form(c,captionStyleSpecs(),{live:()=>draw(),done:()=>{commit();draw();renderTL();}}),false));L.appendChild(st);}

function segList(c){const box=document.createElement('div');box.className='segs';box.id='segbox';
  c.segs.forEach((s,i)=>{const r=document.createElement('div');r.className='seg'+(UI.segSel===i?' cur':'')+(UI.tap&&UI.tapI===i?' nx':'');r.dataset.i=i;
    r.innerHTML=`<span class="n">${bn(i+1)}</span><input class="tt" value="${s.t.toFixed(2)}" title="সময় (সেকেন্ড, ভয়েস ফাইলের শুরু থেকে)"><input class="tx" value="${esc(s.text)}"><div class="acts">
      <button data-a="key" class="${s.key?'on':''}" title="মূল শব্দ (হাইলাইট)">★</button><button data-a="br" class="${s.br?'on':''}" title="এখান থেকে নতুন কার্ড">⏎</button><button data-a="play" title="এখান থেকে শোনো">▶</button><button data-a="now" title="এখনকার সময় বসাও">⏱</button><button data-a="m" title="০.১ সে আগে">−</button><button data-a="p" title="০.১ সে পরে">＋</button><button data-a="cut" title="কার্সরের জায়গায় ভাগ">✂</button><button data-a="join" title="পরেরটার সাথে জোড়া">⤓</button><button data-a="up" title="ওপরে">↑</button><button data-a="dn" title="নিচে">↓</button><button data-a="ins" title="নিচে নতুন অংশ">＋</button><button data-a="del" title="মুছো">🗑</button></div>`;
    const tt=r.querySelector('.tt'),tx=r.querySelector('.tx');
    tt.onchange=()=>{const v=+tt.value;if(!isNaN(v)){s.t=Math.max(0,v);commit();renderTL();draw();}};
    tx.onfocus=()=>{UI.segSel=i;$$('.seg').forEach(x=>x.classList.toggle('cur',+x.dataset.i===i));};
    tx.oninput=()=>{s.text=tx.value;draw();};tx.onchange=()=>{c.script=c.segs.map(x=>x.text).join(' ');commit();renderTL();};
    tx.onkeyup=tx.onclick=()=>{UI.caret=tx.selectionStart;};
    r.querySelector('.acts').onclick=e=>{const a=e.target.dataset.a;if(!a)return;UI.segSel=i;
      if(a==='key')s.key=!s.key;if(a==='br')s.br=!s.br;
      if(a==='play'){playSeg(c,i);return;}
      if(a==='now')s.t=+Math.max(0,capNow()).toFixed(2);if(a==='m')s.t=Math.max(0,+(s.t-0.1).toFixed(2));if(a==='p')s.t=+(s.t+0.1).toFixed(2);
      if(a==='cut'){const words=s.text.split(/\s+/);let pos=UI.caret;if(pos==null||pos<=0||pos>=s.text.length){if(words.length<2)return toast('ভাগ করার মতো একাধিক শব্দ নেই');pos=words.slice(0,Math.ceil(words.length/2)).join(' ').length;}
        const a1=s.text.slice(0,pos).trim(),a2=s.text.slice(pos).trim();if(!a1||!a2)return;const nt=c.segs[i+1]?(s.t+c.segs[i+1].t)/2:s.t+0.6;s.text=a1;c.segs.splice(i+1,0,{t:+nt.toFixed(2),text:a2,key:false});UI.caret=null;}
      if(a==='join'){const n=c.segs[i+1];if(!n)return;s.text=s.text+' '+n.text;s.key=s.key||n.key;c.segs.splice(i+1,1);}
      if(a==='up'&&i>0){const p=c.segs[i-1];[p.text,s.text]=[s.text,p.text];[p.key,s.key]=[s.key,p.key];UI.segSel=i-1;}
      if(a==='dn'&&i<c.segs.length-1){const n=c.segs[i+1];[n.text,s.text]=[s.text,n.text];[n.key,s.key]=[s.key,n.key];UI.segSel=i+1;}
      if(a==='ins'){const nt=c.segs[i+1]?(s.t+c.segs[i+1].t)/2:s.t+0.6;c.segs.splice(i+1,0,{t:+nt.toFixed(2),text:'নতুন',key:false});UI.segSel=i+1;}
      if(a==='del'){c.segs.splice(i,1);}
      c.script=c.segs.map(x=>x.text).join(' ');commit();renderTL();draw();const sc=$('#lp').scrollTop;renderLeft();$('#lp').scrollTop=sc;};
    box.appendChild(r);});
  return box;}
function playSeg(c,i){const s=c.segs[i];if(c.link){const p=tapPlayer();p.playbackRate=UI.tapRate||1;p.currentTime=Math.max(0,s.t-0.25);p.play();clearTimeout(UI.segT);const nx=c.segs[i+1];UI.segT=setTimeout(()=>p.pause(),((nx?nx.t-s.t:2)+0.6)*1000/(UI.tapRate||1));}else{seek(c.start+s.t-0.25);play();}}

/* tap mode */
function tapBox(){const b=document.createElement('div');b.id='tapbox';const c=curCap();
  b.innerHTML=`<div class="row" style="justify-content:space-between"><span class="row" style="gap:8px"><span class="rec-dot"></span><b style="font-family:var(--ui)">ট্যাপ চলছে</b></span><span id="tapTime" class="kbd">0:00.0</span></div>
    <div class="hint" style="margin-top:6px">পরের অংশ (এটা শুরু হলেই <span class="kbd">Space</span>):</div><div class="nx" id="tapNext"></div>
    <div class="row"><button class="btn sm pri" id="tapHit" style="flex:1">👆 ট্যাপ</button><button class="btn sm" id="tapUndo">⌫ আগেরটা</button><button class="btn sm danger" id="tapStop">■ থামাও</button></div>`;
  setTimeout(()=>{$('#tapHit').onclick=doTap;$('#tapUndo').onclick=undoTap;$('#tapStop').onclick=stopTap;tapTick();},0);return b;}
function startTap(from){const c=curCap();if(!c||!c.segs.length)return;stop();UI.tap=true;UI.tapI=from;UI.segSel=from;
  if(c.link){const p=tapPlayer();p.playbackRate=UI.tapRate||1;p.currentTime=Math.max(0,from>0?c.segs[from-1].t:0);p.play();}
  else{seek(c.start+(from>0?c.segs[from-1].t:0));UI.onTick=()=>tapTick();play();}
  renderLeft();setTimeout(()=>{const el=$(`.seg[data-i="${from}"]`);el&&el.scrollIntoView({block:'center'});},30);}
function stopTap(){if(!UI.tap)return;UI.tap=false;UI.onTick=null;if(UI.tp)UI.tp.pause();stop();commit();renderTL();if(UI.tab==='caption')renderLeft();draw();}
function doTap(){const c=curCap();if(!c||!UI.tap)return;if(UI.tapI>=c.segs.length){stopTap();return toast('সব অংশের সময় বসানো শেষ ✓');}
  const t=Math.max(0,capNow()-(UI.tapLat??0.1)*(c.link?(UI.tapRate||1):1));c.segs[UI.tapI].t=+t.toFixed(2);UI.tapI++;UI.segSel=UI.tapI;refreshSegRows();draw();
  if(UI.tapI>=c.segs.length){toast('সব অংশের সময় বসানো শেষ ✓ চাইলে শেষ পর্যন্ত শুনে থামাও');}}
function undoTap(){if(UI.tapI>0){UI.tapI--;UI.segSel=UI.tapI;refreshSegRows();}}
function refreshSegRows(){const c=curCap();$$('.seg').forEach(r=>{const i=+r.dataset.i;r.classList.toggle('nx',i===UI.tapI);r.classList.toggle('cur',false);const tt=r.querySelector('.tt');if(document.activeElement!==tt)tt.value=c.segs[i].t.toFixed(2);});
  const el=$(`.seg[data-i="${UI.tapI}"]`);el&&el.scrollIntoView({block:'center',behavior:'smooth'});tapTick();}
function tapTick(){const c=curCap();if(!c)return;const t=capNow();const tt=$('#tapTime');if(tt)tt.textContent=fmtT(t);const nx=$('#tapNext');if(nx)nx.textContent=UI.tapI<c.segs.length?c.segs[UI.tapI].text:'✓ সব বসানো শেষ';
  if(c.link&&!UI.playing){// show caption at tap-player time in preview
    const m=mapSrc(c.link,t);if(m){UI.t=m.T;draw();updatePlayhead();}}}

/* import old GZTIMING code */
function importTimingPrompt(){const v=prompt('ভয়েস-টাইমিং-স্টুডিওর কোড (GZTIMING …) এখানে পেস্ট করো:');if(!v)return;importTiming(v);}
function importTiming(v){try{const j=JSON.parse(String(v).trim().replace(/^GZTIMING\s*/,''));const tracks=j.tracks||[];const ids=audioAssetsUsed();let n=0;
  tracks.forEach((tr,i)=>{let id=(tracks.length===1&&UI.capAsset&&UI.capAsset!=='__free__')?UI.capAsset:ids[i];if(!id)return;
    let c=P.clips.find(x=>x.type==='caption'&&x.link===id);if(!c){c={id:uid(),type:'caption',track:capTrack(),link:id,start:0,dur:0,segs:[],style:{}};P.clips.push(c);}
    c.segs=(tr.segs||[]).map(s=>({t:+s.t||0,text:s.text,key:!!s.key,br:false}));c.script=c.segs.map(s=>s.text).join(' ');n++;});
  if(!n)return toast('কোনো ভয়েস পাওয়া যায়নি। আগে ভয়েসগুলো মিডিয়ায় যোগ করো');commit();renderTL();renderLeft();draw();toast(`${bn(n)}টি ভয়েসের ক্যাপশন বসল ✓`);}catch(e){toast('কোডটা পড়া গেল না');}}
function srtOf(caps){const items=[];for(const c of caps){for(const cd of capCards(c))items.push([cd.start,cd.end,cd.items.map(x=>x.seg.text).join(' ')]);}
  items.sort((a,b)=>a[0]-b[0]);return items.map((x,i)=>`${i+1}\n${fmtSrt(x[0])} --> ${fmtSrt(x[1])}\n${x[2]}\n`).join('\n');}

/* ================= recording ================= */
const REC={st:null,mr:null,chunks:[],t0:0,raf:0,an:null};
function leftRec0(L){head(L,'ভয়েস রেকর্ড','এখানেই মাইক দিয়ে ভয়েস রেকর্ড করো। রেকর্ড শেষে ভয়েস ট্র্যাকে প্লেহেডের জায়গায় বসে যাবে।');
  UI.recOpt=UI.recOpt||{over:false,count:true,ns:true};
  const card=document.createElement('div');card.className='card';card.style.textAlign='center';card.style.padding='22px 14px';
  card.innerHTML=`<button id="recBtn" style="width:84px;height:84px;border-radius:50%;background:${REC.mr?'#F87171':'linear-gradient(135deg,#FCA5A5,#EF4444)'};display:grid;place-items:center;margin:0 auto;box-shadow:0 10px 30px -8px rgba(239,68,68,.7)">${REC.mr?'<span style="width:26px;height:26px;border-radius:6px;background:#fff"></span>':'<span style="width:30px;height:30px;border-radius:50%;background:#fff"></span>'}</button>
   <div id="recTime" style="font-family:Inter;font-weight:800;font-size:28px;margin:12px 0 4px">${REC.mr?'':'0:00.0'}</div><div class="hint" id="recSt">${REC.mr?'রেকর্ড হচ্ছে… থামাতে আবার চাপো':'চাপলে রেকর্ড শুরু হবে'}</div><div class="meter" style="margin-top:12px"><i id="recLv"></i></div>`;
  L.appendChild(card);$('#recBtn').onclick=()=>REC.mr?stopRec():startRec();
  L.appendChild(form(UI.recOpt,[['toggle','রেকর্ডের সময় ভিডিও চালাও (ভয়েস-ওভার, হেডফোন দিয়ে)','over'],['toggle','শুরুর আগে ৩-২-১','count'],['toggle','ঘরের শব্দ কমাও (ব্রাউজারের নয়েজ রিডাকশন)','ns']],{}));
  L.insertAdjacentHTML('beforeend','<div class="hint" style="margin-top:6px">ভয়েস-ওভার চালু থাকলে ভিডিও যেখান থেকে চলবে, রেকর্ডও ঠিক সেখানেই বসবে। তাই ভিডিওর সাথে মিলিয়ে বলা সহজ।</div>');
  const takes=Object.keys(A).filter(id=>A[id].kind==='audio'&&/^রেকর্ড/.test(A[id].name));
  if(takes.length){L.insertAdjacentHTML('beforeend','<div class="sec">তোমার রেকর্ডগুলো</div>');for(const id of takes){const r=document.createElement('div');r.className='card row';r.style.marginBottom='6px';r.innerHTML=`<span style="flex:1;font-family:var(--ui);font-weight:600">🎙 ${esc(A[id].name)} <span class="hint">${fmtT(A[id].dur)}</span></span>`;
    const p=document.createElement('button');p.className='btn xs';p.textContent='▶';p.onclick=()=>new Audio(A[id].url).play();const a=document.createElement('button');a.className='btn xs';a.textContent='＋ বসাও';a.onclick=()=>addAssetToTL(id,UI.t,null,'voice');r.append(p,a);L.appendChild(r);}}}
async function startRec(){try{REC.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:UI.recOpt.ns,autoGainControl:true,channelCount:1}});}catch(e){return toast('মাইক চালু করা যায়নি। ব্রাউজারে মাইকের অনুমতি দাও।',3500);}
  const ctx=ac();ctx.resume();const src=ctx.createMediaStreamSource(REC.st);REC.an=ctx.createAnalyser();REC.an.fftSize=1024;src.connect(REC.an);
  if(UI.recOpt.count){for(const n of ['৩','২','১']){$('#recSt').textContent='শুরু হচ্ছে… '+n;$('#recTime').textContent=n;await sleep(800);}}
  wakeOn();REC.at=UI.t;REC.chunks=[];const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(m=>MediaRecorder.isTypeSupported(m))||'';REC.mr=new MediaRecorder(REC.st,mime?{mimeType:mime,audioBitsPerSecond:192000}:{});
  REC.mr.ondataavailable=e=>e.data.size&&REC.chunks.push(e.data);REC.mr.onstop=finishRec;REC.mr.start(200);REC.t0=performance.now();if(typeof recStart6==='function')recStart6();
  if(UI.recOpt.over)play();renderLeft();
  const buf=new Uint8Array(512);const loop=()=>{if(!REC.mr)return;REC.an.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));const lv=$('#recLv');if(lv)lv.style.width=Math.min(100,m/128*140)+'%';const tt=$('#recTime');if(tt)tt.textContent=fmtT((performance.now()-REC.t0)/1000);REC.raf=requestAnimationFrame(loop);};loop();}
function stopRec(){if(!REC.mr)return;if(typeof recStop6==='function')recStop6();REC.mr.stop();if(UI.recOpt.over)stop();}
async function finishRec(){wakeOff();cancelAnimationFrame(REC.raf);REC.st.getTracks().forEach(t=>t.stop());const type=REC.mr.mimeType||'audio/webm';REC.mr=null;
  const n=Object.keys(A).filter(id=>/^রেকর্ড/.test(A[id].name)).length+1;const f=new File(REC.chunks,`রেকর্ড ${bn(n)}.${type.includes('mp4')?'m4a':'webm'}`,{type});
  const ids=await addFiles([f]);if(ids[0]){addAssetToTL(ids[0],REC.at,null,'voice');toast('রেকর্ড ভয়েস ট্র্যাকে বসল ✓');if(typeof afterRec6==='function')await afterRec6(ids[0]);}renderLeft();}

/* ================= templates ================= */
function vtrack(i){const vt=P.tracks.filter(t=>t.kind==='visual');return vt[Math.min(i,vt.length-1)].id;}
function firstVoice(){const v=P.clips.filter(c=>c.type==='audio'&&trackById(c.track).role==='voice').sort((a,b)=>a.start-b.start);if(!v.length){const id=audioAssetsUsed()[0];if(id){addAssetToTL(id,0,null,'voice');return firstVoice();}return null;}return {asset:v[0].asset,start:Math.min(...v.map(c=>c.start)),end:Math.max(...v.map(c=>c.start+c.dur))};}
const OV=(o)=>Object.assign({id:uid(),type:'overlay',x:.5,y:.5,scale:1,opacity:1,tin:'pop',tout:'fade',tdur:.45},o);
const TX=(o)=>Object.assign({id:uid(),type:'text',font:'@head',weight:800,size:90,color:'#FFFFFF',align:'center',x:.5,y:.5,boxW:.86,scale:1,opacity:1,tin:'pop',tout:'fade',tdur:.45,shadow:.6},o);
const BGc=(o)=>Object.assign({id:uid(),type:'color',x:.5,y:.5,scale:1,tin:'none',tout:'none'},o);
async function sfxAt(k,t){let id=Object.keys(A).find(i=>A[i].name===`SFX ${k}.wav`&&!A[i].trashed);if(!id){const f=await synthAny(k);id=(await addFiles([f]))[0];}P.clips.push({id:uid(),type:'audio',track:pickTrack('audio','sfx'),asset:id,start:t,dur:A[id].dur,in:0,speed:1,vol:.7,pitch:true});}

/* ================= zip (store) ================= */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC[(c^u8[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
async function makeZip(files,onProg){const enc=new TextEncoder();const parts=[],cen=[];let off=0,i=0;
  for(const f of files){const data=new Uint8Array(f.data instanceof Blob?await f.data.arrayBuffer():f.data);const name=enc.encode(f.name);const crc=crc32(data);
    const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,name.length,true);
    parts.push(lh.buffer,name,data);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,name.length,true);ch.setUint32(42,off,true);
    cen.push(ch.buffer,name);off+=30+name.length+data.length;onProg&&onProg(++i/files.length);}
  const csz=cen.reduce((s,b)=>s+(b.byteLength??b.length),0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,csz,true);end.setUint32(16,off,true);
  return new Blob([...parts,...cen,end.buffer],{type:'application/zip'});}
async function readZip(blob){const u8=new Uint8Array(await blob.arrayBuffer()),dv=new DataView(u8.buffer);const dec=new TextDecoder();const out={};let p=0;
  while(p+30<=u8.length&&dv.getUint32(p,true)===0x04034b50){const fl=dv.getUint16(p+6,true),cm=dv.getUint16(p+8,true),sz=dv.getUint32(p+18,true),nl=dv.getUint16(p+26,true),xl=dv.getUint16(p+28,true);const name=dec.decode(u8.subarray(p+30,p+30+nl));const s=p+30+nl+xl;
    if(cm!==0)throw new Error('compressed');out[name]=u8.slice(s,s+sz);p=s+sz;if(fl&8)p+=16;}return out;}

/* ================= project files ================= */
async function projectZip(){const files=[{name:'project.json',data:new TextEncoder().encode(JSON.stringify({gzstudio:1,project:P,assets:Object.values(A).map(a=>({id:a.id,kind:a.kind,name:a.name,mime:a.mime,added:a.added}))}))}];
  for(const a of Object.values(A))files.push({name:`assets/${a.id}`,data:a.blob});return makeZip(files);}
async function saveProject(){busy(true,'প্রজেক্ট ফাইল বানানো হচ্ছে…');try{download(await projectZip(),safeName(P.name)+'.gzstudio');toast('প্রজেক্ট ফাইল সেভ হলো ✓ পরে "খোলো" দিয়ে আবার খুলতে পারবে');}finally{busy(false);}}
async function openProjectFile(f){const head=new Uint8Array(await f.slice(0,4).arrayBuffer());
  if(head[0]===0x50&&head[1]===0x4B){busy(true,'প্রজেক্ট খোলা হচ্ছে…');try{const z=await readZip(f);if(!z['project.json'])throw new Error('no project.json');const j=JSON.parse(new TextDecoder().decode(z['project.json']));if(!j.project||!Array.isArray(j.project.clips))throw new Error('bad project');j.assets=j.assets||[];stop();
      for(const k in A)delete A[k];await idbClear('assets');
      for(const m of j.assets){const data=z['assets/'+m.id];if(!data)continue;const blob=new Blob([data],{type:m.mime||''});const meta={id:m.id,kind:m.kind,name:m.name,mime:m.mime,added:m.added};try{await loadAsset(meta,blob);await idbPut('assets',m.id,{meta,blob});}catch(e){}}
      P=migrate6(j.project);HIST.u=[];HIST.r=[];HIST.last=null;commit();setRatio(P.ratio,true);renderAll();toast('প্রজেক্ট খোলা হলো ✓');}catch(e){console.error(e);toast('এই ফাইল খোলা গেল না');}finally{busy(false);}return;}
  const txt=await f.text();if(/^\s*GZTIMING/.test(txt)||/"tracks"\s*:\s*\[\s*\{\s*"name"/.test(txt)&&!/"clips"/.test(txt))return importTiming(txt);
  try{const j=JSON.parse(txt.replace(/^\s*GZSTUDIO\s*/,''));const pj=j.project||j;if(!pj.clips)throw 0;P=migrate6(pj);commit();setRatio(P.ratio,true);renderAll();toast('প্রজেক্ট খোলা হলো (ফাইলগুলো আলাদা যোগ করতে হবে)');}catch(e){toast('এই ফাইল চেনা গেল না');}}
function claudeCode(){const o={name:P.name,ratio:P.ratio,W:P.W,H:P.H,fps:P.fps,bg:P.bg,brand:P.brand,duck:P.duck,tracks:P.tracks,clips:P.clips,assets:Object.values(A).map(a=>({id:a.id,kind:a.kind,name:a.name,dur:a.dur&&+a.dur.toFixed(2)}))};
  const s='GZSTUDIO '+JSON.stringify(o);navigator.clipboard.writeText(s).then(()=>toast('Claude-এর জন্য কোড কপি হয়েছে ✓ চ্যাটে পেস্ট করো, সাথে ভয়েস ফাইলগুলোও দিও',3500)).catch(()=>{prompt('এই কোড কপি করো:',s);});}

/* ================= export ================= */
function pickMime(audio){const v=['video/mp4;codecs=avc1.640028','video/mp4;codecs=avc1.4d002a','video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1'];const va=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.4d002a,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1,opus'];
  const w=audio?['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  const pref=UI.fmt==='webm'?w:(audio?va:v).concat(w);return pref.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||'';}
let EXP=null;
function recordVideo({audio=true,bitrate=12e6}={}){return new Promise((resolve,reject)=>{stop();const ctx=ac();ctx.resume();
  UI.exporting=true;fitStage();sizeCanvas(1);const fps=P.fps||30;const vs=cv.captureStream(fps);const tracks=[...vs.getVideoTracks()];
  if(audio)tracks.push(...ctx.recDest.stream.getAudioTracks());const stream=new MediaStream(tracks);const mime=pickMime(audio);
  let mr;try{mr=new MediaRecorder(stream,{mimeType:mime||undefined,videoBitsPerSecond:bitrate,audioBitsPerSecond:192000});}catch(e){UI.exporting=false;fitStage();return reject(e);}
  const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  const silent=!UI.hearExport;if(silent){try{ctx.master.disconnect(ctx.destination);}catch(e){}}
  const cleanup=()=>{UI.exporting=false;UI.exportEnd=null;UI.onTick=null;UI.onEnd=null;if(silent){try{ctx.master.connect(ctx.destination);}catch(e){}}vs.getTracks().forEach(t=>t.stop());fitStage();};
  mr.onstop=()=>{cleanup();if(EXP&&EXP.cancel){EXP=null;return reject(new Error('cancel'));}EXP=null;resolve({blob:new Blob(chunks,{type:(mime||'video/webm').split(';')[0]}),ext:(mime||'webm').includes('mp4')?'mp4':'webm'});};
  EXP={mr,cancel:false};UI.t=0;syncVideos(false);renderFrame(cx,0,1);
  setTimeout(()=>{mr.start(500);UI.exportEnd=projDur();UI.onTick=t=>expProg(t/UI.exportEnd);UI.onEnd=()=>setTimeout(()=>{if(mr.state!=='inactive')mr.stop();},350);play();},250);});}
function cancelExport(){if(EXP){EXP.cancel=true;stop();if(EXP.mr.state!=='inactive')EXP.mr.stop();}}
function expProg(p,msg){const b=$('#expBar');if(b)b.style.width=Math.round(clamp(p,0,1)*100)+'%';if(msg){const m=$('#expMsg');if(m)m.textContent=msg;}}

const EXPORTS=[
 ['video','🎬','পূর্ণ ভিডিও','ভিডিও + সব শব্দ (MP4)',true],
 ['silent','🎞','শুধু ভিডিও','শব্দ ছাড়া',false],
 ['mix','🔊','পূর্ণ অডিও','সব শব্দ মিলিয়ে (WAV)',true],
 ['stems','🎚','প্রতিটা অডিও ট্র্যাক আলাদা','ভয়েস / মিউজিক / SFX (WAV)',false],
 ['orig','🎙','মূল ফাইলগুলো','যা যোগ করেছিলে, হুবহু',false],
 ['script','📝','স্ক্রিপ্ট','সব লেখা (TXT)',true],
 ['srt','💬','সাবটাইটেল','SRT + VTT',true],
 ['cover','🖼','কভার ছবি','এখনকার ফ্রেম (PNG)',true],
 ['project','📦','প্রজেক্ট ফাইল','পরে খুলে এডিট (.gzstudio)',true]];
UI.exp=UI.exp||Object.fromEntries(EXPORTS.map(e=>[e[0],e[4]]));
function openExport(){stop();const m=$('#mExportB');const mp4=!!pickMime(true).includes('mp4');
  m.innerHTML=`<h2>⬇ ডাউনলোড / এক্সপোর্ট <button class="btn ic sm mx" id="xClose">✕</button></h2>
   <div class="hint" style="margin-top:6px">প্রতিটা জিনিস আলাদা বোতামে নামাও, অথবা টিক দিয়ে "সব একসাথে (ZIP)" চাপো। ভিডিও বানাতে ভিডিওর দৈর্ঘ্যের সমান সময় লাগে (${fmtT(projDur(),0)}), এ সময় এই ট্যাবটা খোলা রাখো।</div>
   <div class="f3" style="margin-top:14px">
     <div class="f"><label>মান</label><select class="in" id="xQ"><option value="16000000">সর্বোচ্চ (16 Mbps)</option><option value="10000000" selected>উচ্চ (10 Mbps)</option><option value="5000000">মাঝারি (5 Mbps)</option><option value="2500000">ছোট ফাইল (2.5 Mbps)</option></select></div>
     <div class="f"><label>ফরম্যাট</label><select class="in" id="xF"><option value="mp4" ${mp4?'':'disabled'}>MP4 ${mp4?'':'(এই ব্রাউজারে নেই)'}</option><option value="webm" ${mp4?'':'selected'}>WebM</option></select></div>
     <div class="f"><label>এক্সপোর্টের সময়</label><label class="sw" style="height:34px"><input type="checkbox" id="xHear"><i></i>শব্দ শোনাও</label></div>
   </div>
   <div class="exg">${EXPORTS.map(([k,e,n,d])=>`<div class="exi"><input type="checkbox" data-k="${k}" ${UI.exp[k]?'checked':''}><div class="e">${e}</div><div class="d"><b>${n}</b><span>${d}</span></div><button class="btn sm" data-dl="${k}">⬇</button></div>`).join('')}</div>
   <div id="expProgBox" style="display:none;margin-top:16px"><div class="row" style="justify-content:space-between"><b id="expMsg" style="font-family:var(--ui)">তৈরি হচ্ছে…</b><button class="btn sm danger" id="xCancel">থামাও</button></div><div class="pbar"><i id="expBar"></i></div></div>
   <div class="row" style="margin-top:18px;justify-content:flex-end;gap:8px"><button class="btn" id="xClose2">বন্ধ</button><button class="btn pri" id="xAll">📦 টিক দেওয়া সব একসাথে (ZIP)</button></div>`;
  $('#mExport').classList.add('show');
  const close=()=>{if(EXP)return toast('আগে এক্সপোর্ট শেষ হতে দাও বা থামাও');$('#mExport').classList.remove('show');};
  $('#xClose').onclick=close;$('#xClose2').onclick=close;$('#xCancel').onclick=cancelExport;
  m.querySelectorAll('input[data-k]').forEach(i=>i.onchange=()=>UI.exp[i.dataset.k]=i.checked);
  m.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>runExports([b.dataset.dl],false));
  $('#xAll').onclick=()=>{const ks=EXPORTS.map(e=>e[0]).filter(k=>UI.exp[k]);if(!ks.length)return toast('কিছুই টিক দেওয়া নেই');runExports(ks,true);};}
async function buildExport(k,files,base){
  const opt={bitrate:+$('#xQ').value};UI.fmt=$('#xF').value;UI.hearExport=$('#xHear').checked;
  if(k==='video'||k==='silent'){expProg(0,k==='video'?'🎬 ভিডিও রেকর্ড হচ্ছে… (রিয়েল-টাইম)':'🎞 শব্দ ছাড়া ভিডিও রেকর্ড হচ্ছে…');const r=await recordVideo({audio:k==='video',...opt});files.push({name:`${base}${k==='silent'?'_শব্দ-ছাড়া':''}.${r.ext}`,data:r.blob});}
  if(k==='mix'){expProg(.3,'🔊 অডিও মিক্স হচ্ছে…');files.push({name:`${base}_অডিও.wav`,data:wavBlob(await mixdown())});}
  if(k==='stems'){const trs=P.tracks.filter(t=>t.kind==='audio'&&P.clips.some(c=>c.track===t.id));const vt=P.clips.some(c=>c.type==='video'&&A[c.asset]&&A[c.asset].buf);
    for(const t of trs){expProg(.3,`🎚 ${t.name} আলাদা হচ্ছে…`);files.push({name:`${base}_ট্র্যাক_${safeName(t.name)}.wav`,data:wavBlob(await mixdown(t.id))});}if(!trs.length&&!vt)toast('কোনো অডিও ট্র্যাক নেই');}
  if(k==='orig'){for(const a of Object.values(A)){if(P.clips.some(c=>c.asset===a.id||c.link===a.id))files.push({name:`মূল ফাইল/${a.name}`,data:a.blob});}}
  if(k==='script'){const parts=[];for(const c of P.clips.filter(c=>c.type==='caption').sort((a,b)=>clipSpan(a)[0]-clipSpan(b)[0]))parts.push(`[${c.link&&A[c.link]?A[c.link].name:'ক্যাপশন'}]\n`+c.segs.map(s=>s.text).join(' '));
    const tx=P.clips.filter(c=>c.type==='text').sort((a,b)=>a.start-b.start).map(c=>`[${fmtT(c.start)}] ${c.text}`);if(tx.length)parts.push('[স্ক্রিনের লেখা]\n'+tx.join('\n'));files.push({name:`${base}_স্ক্রিপ্ট.txt`,data:new TextEncoder().encode('\ufeff'+(parts.join('\n\n')||'(কোনো লেখা নেই)'))});}
  if(k==='srt'){const caps=P.clips.filter(c=>c.type==='caption');const srt=srtOf(caps);files.push({name:`${base}_সাবটাইটেল.srt`,data:new TextEncoder().encode(srt)});files.push({name:`${base}_সাবটাইটেল.vtt`,data:new TextEncoder().encode('WEBVTT\n\n'+srt.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g,'$1.$2'))});}
  if(k==='cover'){const c=document.createElement('canvas');c.width=P.W;c.height=P.H;const g=c.getContext('2d');const save=RQ;renderFrame(g,UI.t,1);RQ=save;files.push({name:`${base}_কভার.png`,data:await new Promise(r=>c.toBlob(r,'image/png'))});}
  if(k==='project'){expProg(.5,'📦 প্রজেক্ট ফাইল…');files.push({name:`${base}.gzstudio`,data:await projectZip()});}}
async function runExports(keys,zip){if(EXP)return;wakeOn();try{await Promise.race([loadProjectFonts(),sleep(6000)]);}catch(e){}$('#expProgBox').style.display='block';const base=safeName(P.name);const files=[];
  try{for(const k of keys){await buildExport(k,files,base);}
    if(zip){expProg(.95,'📦 ZIP বানানো হচ্ছে…');download(await makeZip(files),base+'_সব-ফাইল.zip');}else for(const f of files)download(f.data instanceof Blob?f.data:new Blob([f.data]),f.name.split('/').pop());
    expProg(1,'✓ ডাউনলোড শুরু হয়েছে');toast('✓ ডাউনলোড শুরু হয়েছে');}
  catch(e){if(e&&e.message==='cancel')expProg(0,'থামানো হয়েছে');else{console.error(e);expProg(0,'⚠ সমস্যা: '+(e&&e.message||e));}}finally{wakeOff();}}

/* ================= main ================= */
const PLAYI='<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',PAUSEI='<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>';
function setPlayIcon(){$('#play').innerHTML=UI.playing?PAUSEI:PLAYI;}
function renderAll(){syncProjUI();renderRail();renderLeft();renderTL();renderInspector();fitStage();}
function syncProjUI(){$('#pname').value=P.name||'';$('#ratios').innerHTML=Object.keys(RATIOS).map(k=>`<button class="chip ${P.ratio===k?'on':''}" data-r="${k}">${bn(k).replace(':',':')}</button>`).join('');$$('#ratios .chip').forEach(b=>b.onclick=()=>{setRatio(b.dataset.r);commit();});}
function setRatio(r,silent){P.ratio=r;[P.W,P.H]=RATIOS[r];syncProjUI();fitStage();if(!silent)renderInspector();}

/* preview interaction */
(function(){const vb=$('#vbox');let drag=null;
  const pt=e=>{const r=vb.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*P.W,y:(e.clientY-r.top)/r.height*P.H};};
  const hit=p=>{const ids=Object.keys(BOX);for(let i=ids.length-1;i>=0;i--){const b=BOX[ids[i]];const c=clipById(ids[i]);if(!c||trackById(c.track).lock)continue;if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)return c;}return null;};
  vb.addEventListener('pointerdown',e=>{if(e.target.id==='inlineTA')return;const p=pt(e);const c=hit(p);if(!c){UI.sel.clear();renderTL();renderInspector();drawOverlay();return;}
    UI.sel=new Set([c.id]);renderTL();renderInspector();drawOverlay();if(e.pointerType==='touch'){if(doubleTap(c.id)){setTimeout(pdbl,30);return;}longPress(e,ev=>clipMenu(c,ev));}
    const isCap=c.type==='caption';const o={x:isCap?.5:(c.x??.5),y:isCap?capStyle(c).y:(c.y??.5)};drag={c,p0:p,o,moved:false};vb.setPointerCapture(e.pointerId);});
  vb.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);let nx=drag.o.x+(p.x-drag.p0.x)/P.W,ny=drag.o.y+(p.y-drag.p0.y)/P.H;if(Math.abs(nx-.5)<.012)nx=.5;if(Math.abs(ny-.5)<.008)ny=.5;drag.moved=true;
    if(drag.c.type==='caption'){drag.c.style=drag.c.style||{};drag.c.style.y=clamp(ny,.05,.97);}else{drag.c.x=+nx.toFixed(4);drag.c.y=+ny.toFixed(4);}draw();});
  vb.addEventListener('pointerup',()=>{if(drag&&drag.moved){commit();renderInspector();}drag=null;});
  vb.addEventListener('wheel',e=>{const c=[...UI.sel].map(clipById)[0];if(!c||!(e.ctrlKey||e.altKey))return;e.preventDefault();const k=Math.pow(1.04,-Math.sign(e.deltaY));
    if(c.type==='caption'){c.style=c.style||{};c.style.size=clamp((capStyle(c).size)*k,20,260);}else if(c.type==='text')c.size=clamp((c.size||90)*k,10,400);else c.scale=clamp((c.scale??1)*k,.05,6);draw();clearTimeout(UI.wt);UI.wt=setTimeout(()=>{commit();renderInspector();},400);},{passive:false});
  const pdbl=()=>{const c=[...UI.sel].map(clipById)[0];if(!c)return;if(c.type==='caption'){UI.capClip=c.id;UI.capAsset=c.link;setTab('caption');}else if(c.type==='text')inlineEdit(c);else{if(isMobile())setMPanel('set');const ta=$('#right textarea');ta&&ta.focus();}};vb.addEventListener('dblclick',pdbl);
})();

/* keyboard */
let CLIPBOARD=null;
addEventListener('keydown',e=>{if(e.target&&e.target.id==='inlineTA')return;const tag=(e.target.tagName||'').toLowerCase();const typing=['input','textarea','select'].includes(tag)&&e.target.type!=='range'&&e.target.type!=='checkbox';
  const k=e.key,mod=e.ctrlKey||e.metaKey;
  if(UI.tap&&(k===' '||k==='Enter')){if(tag==='textarea'||(tag==='input'&&e.target.classList.contains('tx')))return;e.preventDefault();doTap();return;}
  if(UI.tap&&k==='Backspace'&&!typing){e.preventDefault();undoTap();return;}
  if(k==='Escape'){if(UI.tap)return stopTap();if($('.mbg.show')){if($('#mTpl').classList.contains('show'))closeGallery();$$('.mbg.show').forEach(m=>{if(!EXP)m.classList.remove('show');});return;}hideMenu();UI.sel.clear();renderTL();renderInspector();drawOverlay();return;}
  if(mod&&k.toLowerCase()==='s'){e.preventDefault();saveProject();return;}
  if(typing)return;
  if(mod&&!e.shiftKey&&k.toLowerCase()==='z'){e.preventDefault();undo();return;}
  if(mod&&(k.toLowerCase()==='y'||(e.shiftKey&&k.toLowerCase()==='z'))){e.preventDefault();redo();return;}
  if(mod&&k.toLowerCase()==='d'){e.preventDefault();duplicateSel();return;}
  if(mod&&k.toLowerCase()==='a'){e.preventDefault();UI.sel=new Set(P.clips.map(c=>c.id));renderTL();renderInspector();return;}
  if(mod&&k.toLowerCase()==='c'){CLIPBOARD=[...UI.sel].map(clipById).filter(c=>c&&!(c.type==='caption'&&c.link)).map(deep);if(CLIPBOARD.length)toast(`${bn(CLIPBOARD.length)}টি কপি হলো`);return;}
  if(mod&&k.toLowerCase()==='v'){if(!CLIPBOARD||!CLIPBOARD.length)return;const t0=Math.min(...CLIPBOARD.map(c=>c.start));const ns=new Set();for(const c of CLIPBOARD){const d=deep(c);d.id=uid();d.start=UI.t+(c.start-t0);P.clips.push(d);ns.add(d.id);}UI.sel=ns;commit();renderTL();renderInspector();draw();return;}
  if(k===' '){e.preventDefault();if(e.target&&e.target.blur&&e.target!==document.body)e.target.blur();toggle();return;}
  if(k==='s'||k==='S'){splitAt(UI.t);return;}
  if(k==='Delete'||k==='Backspace'){e.preventDefault();deleteSel(e.shiftKey||UI.ripple);return;}
  if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();const d=(k==='ArrowLeft'?-1:1)*(e.shiftKey?1:1/(P.fps||30));
    if(e.altKey&&UI.sel.size){for(const id of UI.sel){const c=clipById(id);if(c&&!(c.type==='caption'&&c.link))c.start=Math.max(0,c.start+d);}commit();renderTL();draw();return;}seek(Math.max(0,UI.t+d));return;}
  if(k==='Home'){seek(0);ts.scrollLeft=0;return;}if(k==='End'){seek(projDur());return;}
  if(k==='m'||k==='M'){addMarker();return;}
  if(k==='+'||k==='='){setZoom(+$('#zoom').value+6);return;}if(k==='-'||k==='_'){setZoom(+$('#zoom').value-6);return;}
  if(k==='?'){openKeys();return;}if(k==='F1'){e.preventDefault();openGuide();return;}
});
function openKeys(){const rows=[['Space','চালাও / থামাও (ট্যাপ মোডে: ট্যাপ)'],['S','প্লেহেডে কাটো'],['Delete','মুছো · Shift+Delete: মুছে ফাঁক ভরাও'],['Ctrl+Z / Ctrl+Y','আগের / পরের অবস্থা'],['Ctrl+D','কপি বানাও'],['Ctrl+C / Ctrl+V','কপি / প্লেহেডে পেস্ট'],['Ctrl+A','সব বেছে নাও'],['Ctrl+S','প্রজেক্ট ফাইল সেভ'],['← / →','এক ফ্রেম পিছে / সামনে · Shift দিলে ১ সেকেন্ড'],['Alt + ← / →','নির্বাচিত অংশ সরাও'],['Home / End','শুরুতে / শেষে'],['M','মার্কার'],['+ / −','টাইমলাইন জুম · Ctrl+চাকা'],['Ctrl + চাকা (প্রিভিউতে)','নির্বাচিত জিনিস বড়-ছোট'],['Enter / ⌫ / Esc','ট্যাপ মোডে: ট্যাপ / আগেরটা / থামাও'],['?','এই তালিকা']];
  $('#mKeysB').innerHTML=`<h2>⌨ কীবোর্ড শর্টকাট <button class="btn ic sm mx" onclick="$('#mKeys').classList.remove('show')">✕</button></h2><table class="keys">${rows.map(r=>`<tr><td style="width:42%"><span class="kbd">${r[0]}</span></td><td>${r[1]}</td></tr>`).join('')}</table>`;$('#mKeys').classList.add('show');}

/* buttons */
function bind(){
  $('#play').onclick=toggle;$('#bStart').onclick=()=>{seek(0);ts.scrollLeft=0;};$('#bBack').onclick=()=>seek(UI.t-1);$('#bFwd').onclick=()=>seek(UI.t+1);
  $('#pname').onchange=e=>{P.name=e.target.value.trim()||'নতুন প্রজেক্ট';commit();};
  $('#bNew').onclick=async()=>{if(!confirm('নতুন প্রজেক্ট শুরু করবে? বর্তমান কাজ মুছে যাবে (আগে "সেভ" করে রাখতে পারো)।'))return;stop();P=newProject();for(const k in A)delete A[k];await idbClear('assets');HIST.u=[];HIST.r=[];HIST.last=null;UI.sel.clear();UI.capAsset=null;commit();setRatio(P.ratio,true);renderAll();toast('নতুন প্রজেক্ট ✓');};
  $('#bOpen').onclick=()=>$('#fProj').click();$('#bSave').onclick=saveProject;$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;
  $('#bExport').onclick=openExport;$('#bClaude').onclick=claudeCode;$('#bKeys').onclick=openKeys;$('#bTpl').onclick=()=>openGallery();$('#bMyTpl').onclick=saveAsTemplate;$('#bGuide').onclick=openGuide;
  $('#fMedia').onchange=async e=>{const fs=[...e.target.files];e.target.value='';const ids=await addFiles(fs);if(UI.nextRole){for(const id of ids)if(A[id].kind==='audio')addAssetToTL(id,UI.t,null,UI.nextRole);UI.nextRole=null;}if(UI.tab!=='media'&&!UI.nextRole)renderLeft();toast(`${bn(ids.length)}টি ফাইল যোগ হলো`);};
  $('#fProj').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openProjectFile(f);};
  $('#fFont').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addFont(f);};
  $('#tSplit').onclick=()=>splitAt(UI.t);$('#tDel').onclick=()=>deleteSel();$('#tDup').onclick=duplicateSel;
  $('#tSnap').onclick=()=>{UI.snap=!UI.snap;renderTL();};$('#tRipple').onclick=()=>{UI.ripple=!UI.ripple;renderTL();toast(UI.ripple?'রিপল চালু: মুছলে পরের অংশ সরে আসবে':'রিপল বন্ধ');};
  $('#tMark').onclick=addMarker;$('#tGap').onclick=()=>closeGaps();
  $('#tAddV').onclick=()=>{P.tracks.unshift({id:uid(),kind:'visual',name:'ভিজ্যুয়াল '+bn(P.tracks.filter(t=>t.kind==='visual').length+1)});commit();renderTL();};
  $('#tAddA').onclick=()=>{P.tracks.push({id:uid(),kind:'audio',name:'অডিও '+bn(P.tracks.filter(t=>t.kind==='audio').length+1),role:'voice'});commit();renderTL();};
  const z=$('#zoom');z.oninput=()=>setZoom(+z.value);$('#zIn').onclick=()=>setZoom(+z.value+8);$('#zOut').onclick=()=>setZoom(+z.value-8);
  $('#zFit').onclick=()=>{const want=(ts.clientWidth-40)/projDur();setZoom(Math.log(want/4)/Math.log(1.05));ts.scrollLeft=0;};
  $('#safe').onchange=drawOverlay;$('#bFS').onclick=toggleFS;$('#pq').onchange=e=>{UI.preview=e.target.value;fitStage();};
  // splitter
  $('#split').addEventListener('pointerdown',e=>{const y0=e.clientY,h0=$('#tlw').getBoundingClientRect().height;const mv=ev=>{const h=clamp(h0-(ev.clientY-y0),160,innerHeight-260);document.documentElement.style.setProperty('--tlh',h+'px');$('#app').style.setProperty('--tlh',h+'px');fitStage();};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);renderTL();};addEventListener('pointermove',mv);addEventListener('pointerup',up);});
  // drag & drop files
  let dc=0;addEventListener('dragenter',e=>{if(e.dataTransfer.types.includes('Files')){dc++;$('#drophint').style.display='flex';}});addEventListener('dragleave',()=>{if(--dc<=0){dc=0;$('#drophint').style.display='none';}});
  addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
  addEventListener('drop',async e=>{if(!e.dataTransfer.files.length)return;e.preventDefault();dc=0;$('#drophint').style.display='none';const fs=[...e.dataTransfer.files];const pj=fs.find(f=>/\.(gzstudio|gztiming\.json|gztiming)$/i.test(f.name));if(pj)return openProjectFile(pj);await addFiles(fs);UI.tab='media';renderRail();renderLeft();});
  new ResizeObserver(()=>fitStage()).observe($('#vwrap'));
  addEventListener('beforeunload',e=>{if(EXP||REC.mr){e.preventDefault();e.returnValue='';}});
  $$('.mbg').forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m&&!EXP){if(m.id==='mTpl')closeGallery();m.classList.remove('show');}}));
}

async function boot(){busy(true,'Gen Z Studio চালু হচ্ছে…');
  try{await Promise.all(['Anek Bangla','Noto Sans Bengali','Outfit','Plus Jakarta Sans','Noto Sans'].flatMap(f=>[400,700,800].map(w=>document.fonts.load(`${w} 20px "${f}"`,'অআ Aa'))).concat([500,600,700,800].map(w=>document.fonts.load(`${w} 20px Inter`))));}catch(e){}
  logoImg('gzt');logoImg('gzm');detectFonts().then(()=>{if(UI.sel.size)renderInspector();});
  await loadPrefs();
  const saved=await idbGet('kv','project');
  if(saved){try{P=JSON.parse(saved);}catch(e){P=null;}}
  if(!P)P=newProject();
  await restoreAssets();await restoreFonts();markTrashedAssets();
  document.fonts.addEventListener('loadingdone',()=>{draw();if($('#mTpl').classList.contains('show'))reprev();});
  HIST.last=snapshot();setRatio(P.ratio,true);bind();buildMNav();setZoom(55);renderAll();setPlayIcon();busy(false);
  if(!P.clips.length)setTimeout(openGallery,500);
  window.GZ={P:()=>P,A,UI,addFiles,addAssetToTL,seek,play,stop,mixdown,splitAt,importTiming,renderAll,draw,recordVideo,projectZip,openProjectFile,silenceCut,setTab,deleteSel,buildExport,makeZip,readZip,capCards};
}
/* boot() is called from 99-boot.js */

/* ================= template gallery v2 ================= */
const THEMES={
 midnight:{n:'মিডনাইট',bg:{grad:'mesh',c1:'#0B1020',c2:'#53BDEB',c3:'#A3E635',pattern:'dots',vignette:true},acc:'#A3E635',acc2:'#53BDEB',tx:'#FFFFFF',tx2:'#C9D2E6',card:'#141C30',onAcc:'#11220A',plate:'#0D1326'},
 lime:{n:'লাইম পপ',bg:{grad:'linear',c1:'#0E1A04',c2:'#2F5208',angle:150,pattern:'grid',vignette:true},acc:'#D9F99D',acc2:'#FDE047',tx:'#FFFFFF',tx2:'#E2F5C4',card:'#17260A',onAcc:'#1A2E05',plate:'#0E1A04'},
 ocean:{n:'ওশান',bg:{grad:'linear',c1:'#05223A',c2:'#0C7DB5',angle:160,pattern:'dots'},acc:'#7DD3FC',acc2:'#FDE68A',tx:'#FFFFFF',tx2:'#CFE8F7',card:'#0A3352',onAcc:'#04243C',plate:'#05223A'},
 gold:{n:'রয়্যাল গোল্ড',bg:{grad:'radial',c1:'#0A0A10',c2:'#3D2E0A',pattern:'islamic',vignette:true},acc:'#E7C46A',acc2:'#F5E6B8',tx:'#FFF8E6',tx2:'#D9C79A',card:'#1A1508',onAcc:'#1A1204',plate:'#0A0A10'},
 forest:{n:'ফরেস্ট',bg:{grad:'radial',c1:'#03120A',c2:'#166534',pattern:'islamic',vignette:true},acc:'#86EFAC',acc2:'#FDE68A',tx:'#F0FFF4',tx2:'#B5DEC2',card:'#0B2A18',onAcc:'#052E16',plate:'#03120A'},
 rose:{n:'রোজ নাইট',bg:{grad:'mesh',c1:'#100A20',c2:'#8B5CF6',c3:'#F472B6',vignette:true},acc:'#F9A8D4',acc2:'#C4B5FD',tx:'#FFFFFF',tx2:'#DED3F5',card:'#1E1236',onAcc:'#2A0A1F',plate:'#100A20'},
 sunset:{n:'সানসেট',bg:{grad:'linear',c1:'#1F0A0A',c2:'#9A3412',angle:160,vignette:true},acc:'#FDBA74',acc2:'#FDE68A',tx:'#FFF7ED',tx2:'#F5D0B5',card:'#2A1208',onAcc:'#2A1208',plate:'#1F0A0A'},
 light:{n:'লাইট ক্লিন',bg:{grad:'linear',c1:'#F8FAFC',c2:'#E2E8F0',angle:180},acc:'#16A34A',acc2:'#0284C7',tx:'#0F172A',tx2:'#475569',card:'#FFFFFF',onAcc:'#FFFFFF',plate:'#0D1326'},
};
const CATS=[['all','সব'],['ann','ঘোষণা'],['edu','শিক্ষা'],['isl','ইসলামিক'],['promo','প্রচার'],['voice','ভয়েস'],['cel','উদযাপন'],['news','নিউজ']];

/* build helpers (operate on global P) */
function tb(b){const s=Math.min(P.W/1080,P.H/1350);b.s=s;b.os=s*1080/P.W;return b;}
function tBg(b,start,dur,extra){P.clips.push(BGc(Object.assign({track:vtrack(9),start,dur},deep(b.th.bg),extra||{})));}
function tLogos(b,start,dur,y=0.075,w=0.11){P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start,dur,w,x:.5-w*0.62,y,plate:b.th.plate,tin:'pop',tout:'fade',scale:b.os}));P.clips.push(OV({sub:'logo',logo:'gzm',track:vtrack(1),start:start+0.08,dur:dur-0.08,w,x:.5+w*0.62,y,plate:b.th.plate,tin:'pop',tout:'fade',scale:b.os}));}
function tText(b,o){const c=TX(Object.assign({track:vtrack(0),color:b.th.tx},o));c.size=(o.size||90)*b.s*(b.fs||1);c.font=tplFontRole(o,c);P.clips.push(c);return c;}
function tBadge(b,o){return tText(b,Object.assign({size:52,weight:800,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:0,tin:'pop'},o));}
function tCTA(b,at){tBg(b,at,5.5,{tin:'fade',tdur:.5});P.clips.push(OV({sub:'cta',track:vtrack(0),start:at+0.2,dur:5.3,w:.9,y:.5,tin:'slideUp',tdur:.6,tout:'none',scale:b.os}));b.sfx('chime',at+0.2);return at+5.5;}
function tCaps(b,o){for(const g of b.voices){let c=P.clips.find(x=>x.type==='caption'&&x.link===g.id);if(!c){c={id:uid(),type:'caption',track:vtrack(0),link:g.id,start:0,dur:0,segs:[],script:'',style:{}};P.clips.push(c);}
  c.style=Object.assign(c.style||{},{keyColor:b.th.acc,keyText:b.th.onAcc,color:b.th.tx,color2:b.th.tx2,size:(o.size||96)*b.s},o,{size:(o.size||96)*b.s});}}
function voiceGroups(){const vc=P.clips.filter(c=>c.type==='audio'&&trackById(c.track)&&trackById(c.track).role==='voice').sort((a,b)=>a.start-b.start);const groups=[];for(const c of vc){let g=groups.find(x=>x.id===c.asset);if(!g){g={id:c.asset,cl:[]};groups.push(g);}g.cl.push(c);}
  groups.forEach(g=>{g.S=Math.min(...g.cl.map(c=>c.start));g.E=Math.max(...g.cl.map(c=>c.start+c.dur));});return groups;}
function arrangeVoices(b,at,gap){for(const g of b.voices){const d=at-g.S;g.cl.forEach(c=>c.start+=d);g.S+=d;g.E+=d;at=g.E+gap;}return at-gap;}
function vEnd(b){return b.voices.length?Math.max(...b.voices.map(g=>g.E)):0;}
const L=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);

const TPLS=[
 {id:'notice',cat:'ann',ic:'📢',name:'নোটিশ কার্ড',desc:'জরুরি ঘোষণা, ছুটি, সময় বদল, নতুন ক্লাস',theme:'forest',
  fields:[['badge','ব্যাজ','text','📢 জরুরি ঘোষণা'],['title','শিরোনাম','text','আগামীকাল ক্লাস বন্ধ'],['pill','তারিখ / সময়','text','শুক্রবার · ১৪ নভেম্বর'],['body','বিস্তারিত','textarea','অনিবার্য কারণে আগামীকালের লাইভ ক্লাস হবে না। নতুন সময় অ্যাপে জানিয়ে দেওয়া হবে।'],['footer','শেষ লাইন','text','— Gen Z Theology টিম']],
  build(b){const f=b.f,T=Math.max(9,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tBadge(b,{start:.3,dur:T-.3,text:f.badge,y:.22});tText(b,{start:.7,dur:T-.7,text:f.title,size:118,color2:b.th.acc2,y:.35,tin:'zoom',boxW:.9});
   P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(1),start:1,dur:T-1,w:.18,h:.005,y:.425,color:b.th.acc,tin:'zoom',scale:1}));
   tText(b,{start:1.2,dur:T-1.2,text:f.pill,size:54,weight:700,color:b.th.tx,bg:hexA(b.th.tx,.1),radius:.5,shadow:0,y:.49,tin:'slideUp'});
   tText(b,{start:1.8,dur:T-1.8,text:f.body,size:56,weight:600,color:b.th.tx2,lineH:1.45,y:.62,tin:'words',tdur:1.6,boxW:.84});tText(b,{start:3,dur:T-3,text:f.footer,size:40,weight:600,color:b.th.acc,shadow:0,y:.8,tin:'fade'});
   if(b.voices.length)tCaps(b,{mode:'sub',y:.9,size:52,glow:false,bar:false,perCard:6});b.sfx('pop',.3);b.sfx('whoosh',.6);return T;}},
 {id:'quiz',cat:'edu',ic:'❓',name:'কুইজ / MCQ',desc:'প্রশ্ন, ৪ অপশন, টাইমার, তারপর সঠিক উত্তর',theme:'midnight',
  fields:[['badge','ব্যাজ','text','দৈনিক কুইজ'],['q','প্রশ্ন','textarea','"আল-ফিকহুল আকবার" গ্রন্থটি কার রচনা?'],['o1','অপশন ক','text','ইমাম মালিক (রহ.)'],['o2','অপশন খ','text','ইমাম আবু হানিফা (রহ.)'],['o3','অপশন গ','text','ইমাম শাফেয়ি (রহ.)'],['o4','অপশন ঘ','text','ইমাম আহমাদ (রহ.)'],['ans','সঠিক উত্তর','select','1',[['0','ক'],['1','খ'],['2','গ'],['3','ঘ']]],['think','ভাবার সময় (সেকেন্ড)','select','5',[['3','৩'],['5','৫'],['7','৭'],['10','১০']]],['expl','ব্যাখ্যা','textarea','ইমাম আবু হানিফা (রহ.) আকিদা বিষয়ে এই গ্রন্থ রচনা করেন।'],['ask','নিচের লাইন','text','তোমার উত্তর কমেন্টে জানাও 👇']],
  build(b){const f=b.f,think=+f.think,rev=0.6+0.9+1+think,T=Math.max(rev+4.5,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   P.clips.push(OV({sub:'quiz',track:vtrack(0),start:.6,dur:T-.6,q:f.q,opts:[f.o1,f.o2,f.o3,f.o4],ans:+f.ans,think,expl:f.expl,badge:f.badge,w:.88,y:.5,acc:b.th.acc,card:b.th.card,tx:b.th.tx,tx2:b.th.tx2,onAcc:b.th.onAcc,tin:'zoom',scale:b.os}));
   tText(b,{start:2,dur:T-2,text:f.ask,size:46,weight:700,color:b.th.tx2,shadow:0,y:.88,tin:'fade'});[0,1,2,3].forEach(i=>b.sfx('click',.6+0.9+i*0.25));b.sfx('ding',rev);return T;}},
 {id:'list',cat:'edu',ic:'📋',name:'টপ লিস্ট / টিপস',desc:'একটা একটা করে পয়েন্ট আসবে',theme:'lime',
  fields:[['title','শিরোনাম','text','ভর্তি প্রস্তুতির ৫টি টিপস'],['items','পয়েন্টগুলো (প্রতি লাইনে একটা)','textarea','প্রতিদিন নির্দিষ্ট সময় পড়ো\nবিগত প্রশ্ন বারবার সমাধান করো\nআরবি ব্যাকরণ শক্ত করো\nসাপ্তাহিক মডেল টেস্ট দাও\nদুর্বল টপিকের নোট রাখো']],
  build(b){const f=b.f,it=L(f.items).slice(0,7),step=1.6,T=Math.max(1.6+it.length*step+2.5,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.3,dur:T-.3,text:f.title,size:84,color2:b.th.acc,y:.18,tin:'pop',boxW:.88});
   const top=.31,gap=Math.min(.1,.58/Math.max(1,it.length));it.forEach((x,i)=>{const st=1.4+i*step,y=top+i*gap;tText(b,{start:st,dur:T-st,text:toBn(i+1),size:52,weight:800,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:0,x:.13,y,tin:'pop'});tText(b,{start:st+.1,dur:T-st-.1,text:x,size:52,weight:700,align:'left',x:.57,y,boxW:.72,tin:'slideLeft'});b.sfx('pop',st);});return T;}},
 {id:'count',cat:'ann',ic:'⏳',name:'কাউন্টডাউন',desc:'পরীক্ষা বা ইভেন্টের আর কত দিন বাকি',theme:'ocean',
  fields:[['ev','কিসের','text','ভর্তি পরীক্ষা'],['num','সংখ্যা','text','৩০'],['unit','নিচের লেখা','text','দিন বাকি'],['line','শেষ লাইন','text','প্রস্তুতি নিচ্ছো তো? এখনই শুরু করো!']],
  build(b){const f=b.f,T=Math.max(7.5,vEnd(b)+0.8);const n=+String(f.num).replace(/[০-৯]/g,d=>BN.indexOf(d))||30;tBg(b,0,T);tLogos(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:f.ev,y:.2,size:60});
   P.clips.push(OV({sub:'counter',track:vtrack(0),start:.6,dur:T-.6,from:0,to:n,label:f.unit,size:300,color:b.th.acc,color2:b.th.acc2,y:.45,anim:2,tin:'zoom',scale:b.os}));
   tText(b,{start:2.8,dur:T-2.8,text:f.line,size:62,weight:700,color:b.th.tx,y:.73,tin:'slideUp',boxW:.82});b.sfx('rise',.6);b.sfx('hit',2.6);return T;}},
 {id:'quote',cat:'edu',ic:'❝',name:'উক্তি / মোটিভেশন',desc:'বড় উদ্ধৃতি, নিচে নাম',theme:'rose',
  fields:[['quote','উক্তি','textarea','সফলতা একদিনে আসে না; প্রতিদিনের ছোট ছোট চেষ্টাই একদিন বড় সাফল্য হয়ে ধরা দেয়।'],['author','কার উক্তি','text','— Gen Z Madrasah']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tText(b,{start:.2,dur:T-.2,text:'“',font:'Playfair Display',size:420,color:b.th.acc,shadow:0,y:.3,tin:'zoom',opacity:.9});
   tText(b,{start:.8,dur:T-.8,text:f.quote,size:78,weight:700,lineH:1.4,y:.5,tin:'words',tdur:2.2,boxW:.84});tText(b,{start:3.2,dur:T-3.2,text:f.author,size:46,weight:600,color:b.th.acc,shadow:0,y:.72,tin:'fade'});P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start:0,dur:T,w:.12,y:.88,tin:'fade',scale:b.os}));return T;}},
 {id:'quran',cat:'isl',ic:'📖',name:'কুরআন / হাদিস',desc:'আরবি আয়াত, বাংলা অর্থ, সূত্র',theme:'gold',
  fields:[['ar','আরবি','textarea','إِنَّ مَعَ الْعُسْرِ يُسْرًا'],['bn','বাংলা অর্থ','textarea','নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি।'],['ref','সূত্র','text','সূরা আশ-শারহ · ৯৪:৬'],['arf','আরবি ফন্ট','select','Amiri',[['Amiri','Amiri (নাসখ)'],['Reem Kufi','Reem Kufi (কুফি)'],['Aref Ruqaa','Aref Ruqaa (রুকআ)'],['Traditional Arabic','Traditional Arabic'],['Noto Naskh Arabic','Noto Naskh']]]],
  build(b){const f=b.f,T=Math.max(10,vEnd(b)+0.8);tBg(b,0,T);tText(b,{start:.2,dur:T-.2,text:'﷽',font:f.arf,weight:400,size:110,color:b.th.acc,shadow:0,y:.16,tin:'fade'});
   tText(b,{start:.5,dur:T-.5,text:f.ar,font:f.arf,weight:700,size:128,color:b.th.acc2,glow:true,glowColor:b.th.acc,y:.36,tin:'blur',tdur:1.2,boxW:.9,lineH:1.5});
   P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(1),start:1.4,dur:T-1.4,w:.22,h:.004,y:.48,color:b.th.acc,tin:'zoom'}));
   tText(b,{start:1.6,dur:T-1.6,text:f.bn,size:68,weight:700,lineH:1.45,y:.58,tin:'words',tdur:1.8,boxW:.84});tText(b,{start:3,dur:T-3,text:f.ref,size:42,weight:600,color:b.th.acc,shadow:0,y:.7,tin:'fade'});
   P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start:0,dur:T,w:.11,y:.88,tin:'fade',scale:b.os}));if(b.voices.length)tCaps(b,{mode:'karaoke',y:.8,size:56,glow:false,perCard:5});return T;}},
 {id:'showcase',cat:'promo',ic:'📱',name:'অ্যাপ ফিচার শোকেস',desc:'মিডিয়ার স্ক্রিনশট ফোনের ফ্রেমে, প্রতিটার শিরোনাম',theme:'midnight',
  fields:[['title','শুরুর শিরোনাম','text','একটা অ্যাপেই পুরো প্রস্তুতি'],['caps','প্রতিটা স্ক্রিনের শিরোনাম (প্রতি লাইনে একটা)','textarea','লাইভ ও রেকর্ডেড ক্লাস\nস্মার্ট শিট\nপ্রিমিয়াম স্লাইড\nএক্সাম পোর্টাল']],
  build(b){const f=b.f,cs=L(f.caps).slice(0,8),imgs=liveAssets().filter(id=>A[id].kind==='image');const seg=b.voices.length?Math.max(2.4,(vEnd(b)-1.8)/Math.max(1,cs.length)):3;const T=1.8+cs.length*seg+0.3;
   tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:1.6,text:f.title,size:100,color2:b.th.acc,y:.45,tin:'pop',tout:'zoom',boxW:.86});
   cs.forEach((x,i)=>{const st=1.8+i*seg;tBadge(b,{start:st,dur:seg,text:x,y:.17,size:60,tout:'fade'});P.clips.push(OV({sub:'phone',track:vtrack(1),start:st,dur:seg,asset:imgs[i%Math.max(1,imgs.length)]||'',w:.5,y:.58,tilt:i%2?3:-3,bob:true,tin:'slideUp',tout:'fade',tdur:.4,scale:b.os}));b.sfx('whoosh',st-.2);});
   if(b.voices.length)tCaps(b,{mode:'sub',y:.93,size:48,glow:false,bar:false,perCard:6});return T;}},
 {id:'news',cat:'news',ic:'📰',name:'নিউজ / আপডেট',desc:'হেডলাইন, বিস্তারিত আর নিচে চলমান টিকার',theme:'ocean',
  fields:[['label','লেবেল','text','আপডেট'],['head','হেডলাইন','textarea','ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোড শুরু'],['det','বিস্তারিত','textarea','আবেদনকারীরা ভর্তি ওয়েবসাইট থেকে প্রবেশপত্র ডাউনলোড করতে পারবেন।'],['tick','টিকারের লেখা','text','Gen Z Theology — চবি B2 ও ইবি D ভর্তি প্রস্তুতি · ৳১৯৯ থেকে ভর্তি চলছে']],
  build(b){const f=b.f,T=Math.max(10,vEnd(b)+0.8);tBg(b,0,T);P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start:0,dur:T,w:.12,x:.12,y:.07,plate:b.th.plate,tin:'fade',scale:b.os}));
   tText(b,{start:0,dur:T,text:'GEN Z NEWS',font:'Outfit',size:44,weight:800,color:b.th.tx,align:'left',x:.6,y:.07,boxW:.6,shadow:0,ls:4,tin:'fade'});
   tBadge(b,{start:.3,dur:T-.3,text:'● '+f.label,y:.27,size:50,tin:'slideRight'});tText(b,{start:.6,dur:T-.6,text:f.head,size:96,lineH:1.25,y:.4,tin:'slideUp',boxW:.88});
   P.clips.push(OV({sub:'shape',shape:'rect',track:vtrack(1),start:1,dur:T-1,w:.86,h:.003,y:.52,color:hexA(b.th.tx,.25),radius:0,tin:'zoom'}));
   tText(b,{start:1.2,dur:T-1.2,text:f.det,size:54,weight:600,color:b.th.tx2,lineH:1.45,y:.62,tin:'words',tdur:1.8,boxW:.86});
   P.clips.push(OV({sub:'ticker',track:vtrack(0),start:.5,dur:T-.5,label:f.label,text:f.tick,color:b.th.acc,onColor:b.th.onAcc,barY:.9,tin:'fade',tout:'fade'}));b.sfx('notify',.3);return T;}},
 {id:'event',cat:'cel',ic:'📅',name:'ইভেন্ট / প্রোগ্রাম',desc:'তারিখ, সময়, জায়গা; মিডিয়ার ছবি পেছনে চলবে',theme:'sunset',
  fields:[['title','ইভেন্টের নাম','text','বার্ষিক পিকনিক ২০২৬'],['date','তারিখ','text','১৫ নভেম্বর, শনিবার'],['time','সময়','text','সকাল ৮টা'],['place','স্থান','text','চবি ক্যাম্পাস'],['line','শেষ লাইন','text','সবাই আমন্ত্রিত! ✨']],
  build(b){const f=b.f,T=Math.max(10,vEnd(b)+0.8);const imgs=liveAssets().filter(id=>A[id].kind==='image');tBg(b,0,T);
   if(imgs.length){const d=T/imgs.length;imgs.forEach((id,i)=>P.clips.push({id:uid(),type:'image',track:vtrack(9),asset:id,start:i*d,dur:d+(i<imgs.length-1?.5:0),fit:'cover',kb:['in','left','out','right'][i%4],x:.5,y:.5,scale:1,tin:i?'fade':'none',tout:'none',tdur:.5}));
     P.clips.push(OV({sub:'shape',shape:'rect',track:vtrack(2),start:0,dur:T,w:1.2,h:1.2,color:'#000000',radius:0,opacity:.55,tin:'none',tout:'none'}));}
   tLogos(b,0,T);tText(b,{start:.3,dur:T-.3,text:f.title,size:104,color2:b.th.acc,y:.27,tin:'pop',boxW:.88});
   [['📅',f.date],['⏰',f.time],['📍',f.place]].forEach(([e,v],i)=>{tText(b,{start:1+i*.35,dur:T-1-i*.35,text:e+'  '+v,size:56,weight:700,color:b.th.tx,bg:hexA('#000000',.35),radius:.5,shadow:0,y:.43+i*.09,tin:'slideLeft'});});
   tText(b,{start:2.4,dur:T-2.4,text:f.line,size:66,weight:800,color:b.th.acc,y:.74,tin:'zoom'});if(b.voices.length)tCaps(b,{mode:'sub',y:.88,size:50,glow:false,bar:false,perCard:6});[1,1.35,1.7].forEach(t=>b.sfx('pop',t));return T;}},
 {id:'congrats',cat:'cel',ic:'🎉',name:'অভিনন্দন / রেজাল্ট',desc:'ছবি, নাম, শুভেচ্ছা আর কনফেটি',theme:'gold',
  fields:[['head','শিরোনাম','text','অভিনন্দন! 🎉'],['name','নাম','text','শিক্ষার্থীর নাম'],['msg','বার্তা','textarea','চবি B2 ইউনিটে মেধাতালিকায় স্থান পাওয়ায় আমরা গর্বিত। আরো এগিয়ে যাও!'],['photo','ছবি (মিডিয়া থেকে)','image','']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.head,size:120,color2:b.th.acc,y:.2,tin:'pop',glow:true,glowColor:b.th.acc});
   if(f.photo)P.clips.push(OV({sub:'image',asset:f.photo,track:vtrack(1),start:.6,dur:T-.6,w:.42,radius:.5,plate:b.th.acc,y:.42,tin:'zoom',scale:b.os}));
   else P.clips.push(OV({sub:'emoji',text:'🏆',size:260,bob:true,track:vtrack(1),start:.6,dur:T-.6,y:.42,tin:'pop',scale:b.s}));
   tText(b,{start:1.1,dur:T-1.1,text:f.name,size:92,y:.6,tin:'slideUp'});tText(b,{start:1.7,dur:T-1.7,text:f.msg,size:52,weight:600,color:b.th.tx2,lineH:1.45,y:.72,tin:'words',tdur:1.6,boxW:.84});
   P.clips.push(OV({sub:'confetti',track:vtrack(0),start:.4,dur:4,mode:'burst',n:180,y:.45,tin:'none',tout:'fade'}));P.clips.push(OV({sub:'confetti',track:vtrack(0),start:4,dur:T-4,mode:'rain',n:90,tin:'fade',tout:'fade'}));b.sfx('hit',.4);b.sfx('chime',1.1);return T;}},
 {id:'audiogram',cat:'voice',ic:'🎧',name:'অডিওগ্রাম / পডকাস্ট',desc:'ভয়েসের সাথে নাচা ওয়েভ রিং, বক্তার নাম, ক্যাপশন',theme:'midnight',voice:'want',
  fields:[['topic','বিষয়','text','আজকের আলোচনা'],['speaker','বক্তা','text','Gen Z Madrasah'],['role','পরিচয়','text','চবি B2 · ইবি D ভর্তি প্রস্তুতি']],
  build(b){const f=b.f;const T=b.voices.length?arrangeVoices(b,0.8,0.8)+0.8:12;tBg(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:'🎙 '+f.topic,y:.12});
   P.clips.push(OV({sub:'audiogram',track:vtrack(1),start:0,dur:T,style:'ring',w:.42,y:.36,logo:'gzt',color:b.th.acc,color2:b.th.acc2,plate:b.th.plate,tin:'zoom',scale:b.os}));
   P.clips.push(OV({sub:'lower',track:vtrack(1),start:.6,dur:T-.6,title:f.speaker,subt:f.role,w:.82,y:.58,tin:'slideRight',scale:b.os}));
   P.clips.push(OV({sub:'audiogram',track:vtrack(1),start:0,dur:T,style:'bars',w:.8,h:.05,y:.93,color:b.th.acc,color2:b.th.acc2,tin:'fade',scale:1}));
   if(b.voices.length)tCaps(b,{mode:'karaoke',y:.75,size:76,perCard:4});return T;}},
 {id:'reel',cat:'voice',ic:'🎤',name:'ক্যাপশন রিল',desc:'যেকোনো ভয়েসের ওপর বড় অ্যানিমেটেড ক্যাপশন',theme:'midnight',voice:'need',
  fields:[['title','ওপরের লেখা','text','আজকের টপিক'],['mode','ক্যাপশনের ধরন','select','pop',[['pop','পপ'],['karaoke','কারাওকে'],['word','এক শব্দ বড়'],['type','টাইপরাইটার']]]],
  build(b){const f=b.f;const T=b.voices.length?arrangeVoices(b,0.5,0.8)+0.8:12;tBg(b,0,T);tLogos(b,0,T,.075,.12);tBadge(b,{start:.2,dur:T-.2,text:f.title,y:.18});
   P.clips.push(OV({sub:'progress',track:vtrack(1),start:0,dur:T,color:b.th.acc2,color2:b.th.acc,tin:'none',tout:'none'}));
   if(b.voices.length)tCaps(b,{mode:f.mode,y:.52,size:104,perCard:3});else tText(b,{start:.5,dur:T-.5,text:'(ভয়েস যোগ করলে এখানে ক্যাপশন আসবে)',size:56,weight:600,color:b.th.tx2,y:.52,tin:'fade'});return T;}},
 {id:'wa',cat:'ann',ic:'🟢',name:'হোয়াটসঅ্যাপ ভয়েস',desc:'ভয়েস মেসেজের বাবল, চলমান ওয়েভ, রিঅ্যাকশন আর বড় ক্যাপশন',theme:'midnight',voice:'need',
  fields:[['chip','ওপরের লেখা','text','গুরুত্বপূর্ণ ঘোষণা'],['group','গ্রুপের নাম','text','চবি B2 + ইবি D ভর্তি প্রস্তুতি'],['sub','ইন্ট্রোর নিচের লাইন','text','🎧 সাউন্ড অন করে শুনুন']],
  build(b){const f=b.f;let end;if(b.voices.length)end=arrangeVoices(b,4.2,1.6);else end=14;const out=end+1.4;
   P.clips.push(OV({sub:'wa',track:vtrack(9),start:3.0,dur:out-3+0.6,tin:'none',tout:'fade',tdur:.5,chip:f.chip,group:f.group,gsub:'only admins can send messages',avatar:'gzm',bavatar:'gzt',demo:!b.voices.length}));
   tBg(b,0,3.6,{tout:'fade',tdur:.5});tLogos(b,0,3.5,.3,.18);tText(b,{start:.3,dur:3.2,text:f.chip,size:128,color2:b.th.acc,y:.46,tout:'fade'});tText(b,{start:.9,dur:2.6,text:f.sub,size:44,weight:600,color:b.th.tx2,shadow:0,y:.55,tin:'fade',tout:'fade'});
   if(b.voices.length){tCaps(b,{mode:'pop',y:.66,size:96});b.voices.forEach(g=>b.sfx('pop',g.E+0.3));}b.sfx('whoosh',3.0);return out;}},
 {id:'slides',cat:'promo',ic:'🖼',name:'ছবি স্লাইডশো',desc:'মিডিয়ার ছবিগুলো ধীরে নড়বে, ওপরে শিরোনাম',theme:'midnight',
  fields:[['title','শিরোনাম','text','মুহূর্তগুলো'],['sub','নিচের লাইন','text','Gen Z Madrasah']],
  build(b){const f=b.f,imgs=liveAssets().filter(id=>A[id].kind==='image');const n=Math.max(1,imgs.length);const T=b.voices.length?Math.max(6,vEnd(b)+0.6):Math.max(6,n*3);tBg(b,0,T);const d=T/n;
   imgs.forEach((id,i)=>P.clips.push({id:uid(),type:'image',track:vtrack(9),asset:id,start:i*d,dur:d+(i<n-1?.5:0),fit:'cover',kb:['in','left','out','right','up'][i%5],x:.5,y:.5,scale:1,tin:i?'fade':'none',tout:'none',tdur:.5}));
   P.clips.push(OV({sub:'shape',shape:'rect',track:vtrack(2),start:0,dur:T,w:1.2,h:.35,y:.92,color:'#000000',opacity:.5,radius:0,tin:'none',tout:'none'}));
   tText(b,{start:.3,dur:T-.3,text:f.title,size:96,y:.8,tin:'slideUp'});tText(b,{start:.8,dur:T-.8,text:f.sub,size:44,weight:600,color:b.th.acc,shadow:0,y:.87,tin:'fade'});
   P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start:0,dur:T,w:.12,x:.88,y:.07,plate:b.th.plate,tin:'fade',scale:b.os}));if(b.voices.length)tCaps(b,{mode:'sub',y:.66,size:58,glow:false,bar:false,perCard:6});return T;}},
 {id:'cta',cat:'promo',ic:'📣',name:'প্রচার কার্ড (CTA)',desc:'ব্র্যান্ড কিটের তথ্য দিয়ে বিজ্ঞাপন — একা বা যেকোনো ভিডিওর শেষে',theme:'midnight',
  fields:[['hook','শুরুর লাইন','text','চবি B2 / ইবি D-তে চান্স চাও?']],
  build(b){const f=b.f;tBg(b,0,2.4);tText(b,{start:.2,dur:2.2,text:f.hook,size:100,color2:b.th.acc,y:.45,tin:'pop',tout:'zoom',boxW:.86});b.sfx('whoosh',2.2);return tCTA(b,2.4)-0;}}
];

/* ---------- gallery modal ---------- */
const GAL={sel:null,f:{},theme:null,mode:'replace',cta:true,fit:true,sfx:true,raf:0,prev:null,T:10,cat:'all'};
function tplFieldsDefault(t){const o={};for(const [k,,,d] of t.fields)o[k]=d;return o;}
function withP(tmp,fn){const save=P;P=tmp;try{return fn();}finally{P=save;}}
function baseProject(mode){if(mode==='add')return deep(P);const np=newProject();Object.assign(np,{name:P.name,ratio:P.ratio,W:P.W,H:P.H,fps:P.fps,brand:deep(P.brand),duck:deep(P.duck)});
  const vt=np.tracks.find(t=>t.role==='voice'),mt=np.tracks.find(t=>t.role==='music');
  for(const c of P.clips){const tr=trackById(c.track);if(c.type==='audio'&&tr&&(tr.role==='voice'||tr.role==='music')){const d=deep(c);d.track=tr.role==='voice'?vt.id:mt.id;np.clips.push(d);}if(c.type==='caption'&&c.link){const d=deep(c);d.track=np.tracks[0].id;np.clips.push(d);}}return np;}
function buildTpl(t,f,themeId,opts){const base=baseProject(opts.mode);const sfx=[];const r=withP(base,()=>{const before=new Set(P.clips.map(c=>c.id));const b=tb({f,th:THEMES[themeId]||THEMES.midnight,voices:voiceGroups(),sfx:(k,t)=>sfx.push([k,t])});let T=t.build(b);if(opts.cta&&t.id!=='cta')T=tCTA(b,T);
    for(const c of P.clips)if(!before.has(c.id))placeNoOverlap(c);return T;});return {p:base,T:r,sfx:opts.sfx?sfx:[]};}

function openGallery(cat){stop();$('#mTpl').classList.add('show');if(cat)GAL.cat=cat;GAL.cat=GAL.cat||'all';renderGallery();const items=galleryItems();if(!GAL.sel||!items.some(x=>x.id===GAL.sel)){const f=items[0];if(f)selectTpl(f.id);else{$('#tgForm').innerHTML='';cancelAnimationFrame(GAL.raf);}}else startPrev();}
function closeGallery(){$('#mTpl').classList.remove('show');cancelAnimationFrame(GAL.raf);GAL.raf=0;}
function renderGallery(){const m=$('#mTplB');const hasV=voiceGroups().length;
  m.innerHTML=`<div class="tg-top"><div><h2 style="margin:0">✨ কী বানাবে আজ?</h2><div class="hint">একটা ধরন বেছে নাও, লেখাগুলো বদলাও, ডান পাশে সাথে সাথে দেখো। পরে সবকিছু আলাদা করে এডিট করা যাবে।</div></div><button class="btn ic sm" id="tgX">✕</button></div>
   <div class="chips" id="tgCats" style="margin:12px 0 4px">${CATS.map(([k,l])=>`<button class="chip ${GAL.cat===k?'on':''}" data-c="${k}">${l}</button>`).join('')}</div>
   <div class="tg-body"><div class="tg-list" id="tgList"></div><div class="tg-form" id="tgForm"></div><div class="tg-prev"><div class="tg-pv"><canvas id="tgCv"></canvas></div><div class="hint" id="tgPvT" style="text-align:center;margin-top:8px"></div></div></div>`;
  $('#tgX').onclick=closeGallery;$('#tgCats').onclick=e=>{const c=e.target.dataset.c;if(c){GAL.cat=c;renderGallery();const items=galleryItems();if(!items.some(x=>x.id===GAL.sel)){if(items[0])selectTpl(items[0].id);else{$('#tgForm').innerHTML='';cancelAnimationFrame(GAL.raf);}}else startPrev();}};
  const list=$('#tgList');const items=galleryItems();if(!items.length)list.innerHTML='<div class="empty">'+(GAL.cat==='mine'?'এখনো নিজের টেমপ্লেট নেই।<br>কোনো ডিজাইন বানিয়ে ওপরের ⭐ বোতাম চাপো।':'কিছু নেই')+'</div>';
  for(const t of items){const d=document.createElement('div');d.className='tg-card'+(GAL.sel===t.id?' on':'');d.dataset.id=t.id;
    d.innerHTML=`<canvas class="tg-th" width="108" height="192"></canvas><div class="tg-meta"><b>${t.ic} ${t.name}</b><span>${t.desc}</span>${t.voice==='need'?`<em class="${hasV?'ok':''}">${hasV?'✓ ভয়েস আছে':'🎙 ভয়েস লাগবে'}</em>`:''}</div>`;const hx=document.createElement('button');hx.className='hidex';hx.textContent='✕';hx.title=t.mine?'মুছে ফেলো (ট্র্যাশ থেকে ফেরানো যাবে)':'লুকাও (ট্র্যাশ থেকে ফেরানো যাবে)';hx.onclick=e=>{e.stopPropagation();if(t.mine)binPrefItem('myTpl',t.data,t.name);else hideItem('tpl',t.id,t.name);if(GAL.sel===t.id)GAL.sel=null;renderGallery();if(!GAL.sel){const f=galleryItems()[0];f&&selectTpl(f.id);}};d.appendChild(hx);
    d.onclick=()=>selectTpl(t.id);list.appendChild(d);}
  thumbQueue();renderTplForm();}
function thumbQueue(){const cards=$$('#tgList .tg-card');let i=0;const step=()=>{if(i>=cards.length||!$('#mTpl').classList.contains('show'))return;const cd=cards[i++];const t=tplById(cd.dataset.id);if(t&&t.mine){const cvs=cd.querySelector('canvas');if(t.data.thumb){const im=new Image();im.onload=()=>{cvs.height=Math.round(108*im.height/im.width);cvs.getContext('2d').drawImage(im,0,0,108,cvs.height);};im.src=t.data.thumb;}setTimeout(step,5);return;}
  try{const r=buildTpl(t,tplFieldsDefault(t),t.theme,{mode:'replace',cta:false,sfx:false});const cvs=cd.querySelector('canvas');const g=cvs.getContext('2d');const q=108/r.p.W;cvs.height=Math.round(r.p.H*q);withP(r.p,()=>renderFrame(g,Math.min(r.T-0.1,Math.max(2.6,r.T*0.45)),q));}catch(e){console.warn(e);}setTimeout(step,10);};step();}
function selectTpl(id){const t=tplById(id);if(!t)return;GAL.sel=id;GAL.f=tplFieldsDefault(t);GAL.theme=t.theme;GAL.cta=!['cta'].includes(id)&&!['quote','quran','congrats'].includes(id);$$('#tgList .tg-card').forEach(c=>c.classList.toggle('on',c.dataset.id===id));renderTplForm();startPrev();}
function renderTplForm(){const F=$('#tgForm');if(!F||!GAL.sel)return;const t=tplById(GAL.sel);if(!t)return;const hasV=voiceGroups().length;
  F.innerHTML=`<div class="ph" style="font-size:18px">${t.ic} ${t.name}</div><div class="phs">${t.desc}</div>`;
  const specs=t.fields.map(([k,l,ty,d,opts])=>ty==='select'?['select',l,k,{opts}]:ty==='image'?['select',l,k,{opts:[['','(ছবি নেই — ইমোজি দেখাবে)'],...liveAssets().filter(i=>A[i].kind==='image').map(i=>[i,A[i].name])]}]:[ty,l,k,{rows:3}]);
  F.appendChild(form(GAL.f,specs,{live:()=>reprev(),done:()=>reprev()}));
  if(t.mine){const r=document.createElement('div');r.className='chips';r.innerHTML='<button class="btn sm" id="mtRen">✏ নাম বদলাও</button><button class="btn sm danger" id="mtDel">🗑 মুছে ফেলো</button>';F.appendChild(r);setTimeout(()=>{$('#mtRen').onclick=()=>{const n=prompt('নতুন নাম:',t.data.name);if(n){t.data.name=n;savePrefs();renderGallery();selectTpl(t.id);}};$('#mtDel').onclick=()=>{binPrefItem('myTpl',t.data,t.data.name);GAL.sel=null;renderGallery();const f=galleryItems()[0];f&&selectTpl(f.id);};},0);}
  if(!t.mine){F.insertAdjacentHTML('beforeend','<div class="sec">থিম</div>');const th=document.createElement('div');th.className='tg-themes';
  for(const [k,v] of Object.entries(THEMES)){const b=document.createElement('button');b.className='tg-sw'+(GAL.theme===k?' on':'');b.title=v.n;b.style.background=bgCss(v.bg);b.innerHTML=`<i style="background:${v.acc}"></i><span>${v.n}</span>`;b.onclick=()=>{GAL.theme=k;$$('.tg-sw').forEach(x=>x.classList.toggle('on',x===b));reprev();};if(v.mine){const x=document.createElement('i');x.className='swx';x.textContent='✕';x.title='থিম মুছো';x.onclick=e=>{e.stopPropagation();binPrefItem('myThemes',v,v.n);if(GAL.theme===k)GAL.theme=t.theme;renderTplForm();reprev();};b.appendChild(x);}th.appendChild(b);}
  const nb=document.createElement('button');nb.className='tg-sw tg-new';nb.innerHTML='<span>＋ নিজের থিম</span>';nb.onclick=()=>{if(!$('#tgForm .card.thed')){themeEditor(F);F.lastChild.classList.add('thed');F.lastChild.scrollIntoView({block:'center'});}};th.appendChild(nb);F.appendChild(th);}
  const o=document.createElement('div');o.style.marginTop='12px';o.appendChild(form(GAL,[['toggle','শেষে প্রচার কার্ড (CTA) দাও','cta'],['toggle','সাউন্ড ইফেক্ট দাও','sfx']],{done:()=>reprev()}));F.appendChild(o);
  if(t.voice==='need'&&!hasV)F.insertAdjacentHTML('beforeend','<div class="hint" style="color:var(--amber);margin:6px 0">⚠ এই ধরনের জন্য আগে মিডিয়ায় ভয়েস যোগ করো। এখন নমুনা দেখাচ্ছে।</div>');
  else if(hasV)F.insertAdjacentHTML('beforeend',`<div class="hint" style="margin:6px 0">🎙 টাইমলাইনের ${bn(voiceGroups().length)}টি ভয়েস ধরে দৈর্ঘ্য ঠিক হবে${P.clips.some(c=>c.type==='caption'&&c.segs&&c.segs.length)?', ক্যাপশনসহ':''}।</div>`);
  const btns=document.createElement('div');btns.className='tg-btns';btns.innerHTML=`<button class="btn pri" id="tgApply">✨ এই ডিজাইন বসাও</button><button class="btn" id="tgAdd" title="বর্তমান টাইমলাইন রেখে শেষে/ওপরে যোগ">＋ বর্তমানটায় যোগ</button>`;F.appendChild(btns);
  $('#tgApply').onclick=()=>applyTpl('replace');$('#tgAdd').onclick=()=>applyTpl('add');}
let reprevT;function reprev(){clearTimeout(reprevT);reprevT=setTimeout(startPrev,120);}
function startPrev(){cancelAnimationFrame(GAL.raf);const t=tplById(GAL.sel);if(!t||!$('#tgCv'))return;let r;try{r=buildTpl(t,GAL.f,GAL.theme,{mode:'replace',cta:GAL.cta,sfx:false});}catch(e){console.error(e);return;}
  GAL.prev=r;const cv2=$('#tgCv');const w=cv2.parentElement.clientWidth||270;const q=w/r.p.W;cv2.width=Math.round(r.p.W*q*(devicePixelRatio>1?1.5:1));cv2.height=Math.round(r.p.H*q*(devicePixelRatio>1?1.5:1));cv2.style.width=w+'px';cv2.style.height=Math.round(r.p.H*q)+'px';const qq=cv2.width/r.p.W;const g=cv2.getContext('2d');
  const t0=performance.now();const loop=()=>{const tt=((performance.now()-t0)/1000)%(r.T+0.8);withP(r.p,()=>renderFrame(g,tt,qq));const lb=$('#tgPvT');if(lb)lb.textContent=`প্রিভিউ · ${fmtT(tt)} / ${fmtT(r.T)}`;GAL.raf=requestAnimationFrame(loop);};loop();}
async function applyTpl(mode){const t=tplById(GAL.sel);if(mode==='replace'&&P.clips.some(c=>c.type!=='audio'&&c.type!=='caption')&&!confirm('আগের ডিজাইন (লেখা, ছবি, এলিমেন্ট) সরিয়ে নতুনটা বসবে। ভয়েস আর ক্যাপশন থাকবে। চালিয়ে যাবে?'))return;
  busy(true,'ডিজাইন বসানো হচ্ছে…');try{const r=buildTpl(t,deep(GAL.f),GAL.theme,{mode,cta:GAL.cta,sfx:GAL.sfx});P=r.p;if(mode==='replace'&&(!P.name||P.name==='নতুন প্রজেক্ট'))P.name=t.name;
    for(const [k,tt] of r.sfx)await sfxAt(k,tt);UI.sel.clear();commit();renderAll();seek(Math.min(2.5,r.T*0.3));closeGallery();
    const needCap=voiceGroups().some(g=>{const c=P.clips.find(x=>x.type==='caption'&&x.link===g.id);return c&&!(c.segs||[]).length;});
    toast(needCap?'ডিজাইন বসল ✓ এবার ক্যাপশন ট্যাবে ভয়েসের স্ক্রিপ্ট দিয়ে সময় বসাও':'ডিজাইন বসল ✓ যেকোনো কিছু ক্লিক করে বদলাও',4000);if(needCap)setTab('caption');}
  catch(e){console.error(e);toast('সমস্যা হয়েছে: '+e.message);}finally{busy(false);}}
function leftTpl(L){head(L,'টেমপ্লেট',`${bn(TPLS.length)} ধরনের তৈরি ভিডিও + তোমার নিজের টেমপ্লেট। ক্লিক করলে গ্যালারিতে খুলবে, সেখানে লেখা ও থিম বদলে বসাও।`);const sv=document.createElement('button');sv.className='btn sm';sv.style.cssText='width:100%;margin-bottom:8px';sv.textContent='⭐ এখনকার ডিজাইন টেমপ্লেট হিসেবে রাখো';sv.onclick=saveAsTemplate;L.appendChild(sv);
  const b=document.createElement('button');b.className='btn pri';b.style.cssText='width:100%;height:44px;margin-bottom:12px';b.textContent='✨ টেমপ্লেট গ্যালারি খোলো';b.onclick=openGallery;L.appendChild(b);
  for(const t of allTpls().filter(t=>!isHidden('tpl',t.id))){const d=document.createElement('div');d.className='card row';d.style.cssText='margin-bottom:6px;cursor:pointer;gap:10px';d.innerHTML=`<div style="width:36px;height:36px;border-radius:10px;background:#0B0F17;display:grid;place-items:center;font-size:18px;flex:none">${t.ic}</div><div style="min-width:0"><b>${t.name}</b><div class="hint" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.desc}</div></div>`;d.onclick=()=>{GAL.cat='all';openGallery();selectTpl(t.id);};L.appendChild(d);}}

/* ================= v3: prefs, trash, font picker, filters, grade, animation ================= */
const FH=()=>(P&&P.fonts&&P.fonts.head&&!/^@/.test(P.fonts.head)?P.fonts.head:FH0());
const FH0=()=>FONTS.find(f=>f.n==='Baloo Da 2'&&f.ok)?'Baloo Da 2':'Noto Sans Bengali';
const FB=()=>(P&&P.fonts&&P.fonts.body&&!/^@/.test(P.fonts.body)?P.fonts.body:FB0());
const FB0=()=>FONTS.find(f=>f.n==='Hind Siliguri'&&f.ok)?'Hind Siliguri':'Noto Sans Bengali';

/* ---------- prefs (survive across projects) ---------- */
const PREFS={hidden:{tpl:[],txt:[],bg:[],sfx:[]},myTpl:[],myStyles:[],myThemes:[],bin:[]};
async function loadPrefs(){const v=await idbGet('kv','prefs');if(v)Object.assign(PREFS,v);PREFS.hidden=Object.assign({tpl:[],txt:[],bg:[],sfx:[]},PREFS.hidden||{});for(const k of ['myTpl','myStyles','myThemes','bin'])PREFS[k]=PREFS[k]||[];for(const t of PREFS.myThemes)THEMES[t.id]=t;}
function savePrefs(){idbPut('kv','prefs',JSON.parse(JSON.stringify(PREFS)));}
function isHidden(kind,key){return PREFS.hidden[kind].includes(key);}
function hideItem(kind,key,label){if(!isHidden(kind,key))PREFS.hidden[kind].push(key);savePrefs();toast(`"${label}" লুকানো হলো · 🗑 ট্র্যাশ ট্যাব থেকে ফেরানো যাবে`,3000);}
function unhideItem(kind,key){PREFS.hidden[kind]=PREFS.hidden[kind].filter(x=>x!==key);savePrefs();}
function binPrefItem(kind,item,label){PREFS[kind]=PREFS[kind].filter(x=>x.id!==item.id);PREFS.bin.unshift({id:uid(),kind,item,label,t:Date.now()});savePrefs();if(kind==='myThemes')delete THEMES[item.id];toast(`"${label}" মুছে ট্র্যাশে গেল`);}
function hideX(kind,key,label,after){const x=document.createElement('button');x.className='hidex';x.title='লুকাও (ট্র্যাশ থেকে ফেরানো যাবে)';x.textContent='✕';x.onclick=e=>{e.stopPropagation();hideItem(kind,key,label);after&&after();};return x;}

/* ---------- project trash (clips / tracks / files) ---------- */
function toTrash(entry){P.trash=P.trash||[];entry.id=uid();entry.t=Date.now();P.trash.unshift(entry);if(P.trash.length>200)P.trash.length=200;}
function restoreTrash(id){const i=(P.trash||[]).findIndex(x=>x.id===id);if(i<0)return;const e=P.trash[i];P.trash.splice(i,1);
  if(e.kind==='track'){P.tracks.splice(Math.min(e.index,P.tracks.length),0,e.track);}
  if(e.kind==='asset'&&A[e.asset])A[e.asset].trashed=false;
  for(const c of e.clips||[]){if(!trackById(c.track))c.track=pickTrack(c.type==='audio'?'audio':'visual');if(!clipById(c.id))P.clips.push(c);}
  if(e.kind==='marker'){P.markers=(P.markers||[]).concat(e.time).sort((a,b)=>a-b);}
  commit();renderAll();toast('↩ ফিরিয়ে আনা হলো');}
async function purgeTrash(id){const i=(P.trash||[]).findIndex(x=>x.id===id);if(i<0)return;const e=P.trash[i];P.trash.splice(i,1);
  if(e.kind==='asset'){delete A[e.asset];try{const d=await idb();d.transaction('assets','readwrite').objectStore('assets').delete(e.asset);}catch(_){}}commit();renderLeft();}
function markTrashedAssets(){for(const id in A)A[id].trashed=false;for(const e of P.trash||[])if(e.kind==='asset'&&A[e.asset])A[e.asset].trashed=true;}
const liveAssets=()=>Object.keys(A).filter(id=>!A[id].trashed);

/* ---------- font picker ---------- */
function fontSample(f){return f.g==='ar'?'بِسْمِ اللّٰهِ':f.g==='en'?'Gen Z Studio':'আমার সোনার বাংলা';}
function fontButton(cur,onPick){const b=document.createElement('button');b.className='fontbtn';const f=FONTS.find(x=>x.n===cur)||{n:cur,g:'bn'};
  b.innerHTML=`<span style="font-family:'${cur}','Noto Sans Bengali'">${fontSample(f)}</span><small>${esc(cur||'')}</small><i>▾</i>`;b.onclick=e=>{e.preventDefault();openFontPop(b,cur,onPick);};return b;}
function openFontPop(anchor,cur,onPick){let pop=$('#fontpop');if(!pop){pop=document.createElement('div');pop.id='fontpop';document.body.appendChild(pop);}
  const G=[['bn','বাংলা'],['ar','আরবি'],['en','ইংরেজি']];pop.innerHTML=`<div class="fp-h"><b>ফন্ট বাছাই</b><span class="hint">${UI.fontsOnline?'অনলাইন ফন্টসহ':'ইন্টারনেট পেলে আরো ফন্ট আসবে'}</span></div>`+
   G.map(([g,l])=>`<div class="fp-g">${l}</div>`+FONTS.filter(f=>f.g===g&&fontOk(f)).map(f=>`<button class="fp-i ${f.n===cur?'on':''}" data-f="${esc(f.n)}"><span style="font-family:'${f.n}','Noto Sans Bengali';font-weight:${f.g==='en'?700:600}">${fontSample(f)}</span><small>${esc(f.l)}</small></button>`).join('')).join('')+
   FONTS.filter(f=>!f.g).map(f=>`<button class="fp-i" data-f="${esc(f.n)}"><span style="font-family:'${f.n}'">${fontSample(f)}</span><small>${esc(f.l)}</small></button>`).join('')+`<button class="fp-add">＋ নিজের ফন্ট ফাইল যোগ (.ttf/.otf/.woff2)</button>`;
  const r=anchor.getBoundingClientRect();pop.style.display='block';const h=Math.min(520,innerHeight-40);pop.style.maxHeight=h+'px';pop.style.width=Math.max(300,r.width)+'px';pop.style.left=Math.min(r.left,innerWidth-pop.offsetWidth-10)+'px';pop.style.top=Math.max(10,Math.min(r.bottom+4,innerHeight-h-10))+'px';
  pop.onclick=e=>{const b=e.target.closest('.fp-i');if(b){pop.style.display='none';onPick(b.dataset.f);}if(e.target.closest('.fp-add')){pop.style.display='none';$('#fFont').click();}};
  setTimeout(()=>{const close=ev=>{if(!ev.target.closest('#fontpop')){pop.style.display='none';removeEventListener('pointerdown',close);}};addEventListener('pointerdown',close);},0);}

/* ---------- colour filters ---------- */
const FILTERS={none:['মূল',''],vivid:['ভিভিড','saturate(1.4) contrast(1.08)'],cinema:['সিনেমাটিক','contrast(1.15) saturate(.85) sepia(.12) brightness(.95)'],bw:['সাদাকালো','grayscale(1) contrast(1.2)'],warm:['উষ্ণ','sepia(.28) saturate(1.25) hue-rotate(-8deg)'],cool:['ঠাণ্ডা','hue-rotate(12deg) saturate(.9) brightness(1.04)'],
 vintage:['ভিন্টেজ','sepia(.5) contrast(.9) brightness(1.05) saturate(.8)'],drama:['ড্রামাটিক','contrast(1.35) brightness(.9) saturate(1.1)'],soft:['নরম','contrast(.9) brightness(1.08) saturate(.9)'],fade:['ফেডেড','contrast(.82) brightness(1.1) saturate(.75)'],noir:['নোয়া','grayscale(1) contrast(1.5) brightness(.85)'],pop:['পপ','saturate(1.8) contrast(1.15)'],dream:['স্বপ্নিল','brightness(1.12) saturate(1.2) contrast(.92) blur(.4px)'],night:['রাত','brightness(.8) saturate(.8) hue-rotate(195deg) sepia(.1)']};
function cssFilter(c){const p=[];const f=FILTERS[c.flt||'none'];if(f&&f[1])p.push(f[1]);if(c.bri!=null&&c.bri!==1)p.push(`brightness(${c.bri})`);if(c.con!=null&&c.con!==1)p.push(`contrast(${c.con})`);if(c.sat!=null&&c.sat!==1)p.push(`saturate(${c.sat})`);if(c.hue)p.push(`hue-rotate(${c.hue}deg)`);if(c.fblur)p.push(`blur(${c.fblur*CURQ}px)`);return p.join(' ');}
function filterSpecs(){return [['chips','রঙের ফিল্টার','flt',{opts:Object.entries(FILTERS).map(([k,v])=>[k,v[0]])}],['row','',[['range','উজ্জ্বলতা','bri',{min:0.3,max:1.8,step:0.01,def:1,fmt:pct}],['range','কনট্রাস্ট','con',{min:0.3,max:2,step:0.01,def:1,fmt:pct}]]],['row','',[['range','রঙের গাঢ়তা','sat',{min:0,max:2.5,step:0.01,def:1,fmt:pct}],['range','রঙ ঘোরাও','hue',{min:-180,max:180,step:1,def:0,fmt:x=>x+'°'}]]],['range','ঝাপসা','fblur',{min:0,max:30,step:0.5,def:0,fmt:x=>x+'px'}],['hint','ডাবল-ক্লিক করলে স্লাইডার আগের মানে ফেরে।']];}

/* ---------- whole-video grade ---------- */
let GRAIN=null;function grainCanvas(){if(GRAIN)return GRAIN;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);GRAIN=c;return c;}
function applyGrade(g,t,q){const G=P.grade;if(!G)return;const W=P.W,H=P.H;
  const fl=cssFilter(G);if(fl){g.save();g.setTransform(1,0,0,1,0,0);g.filter=fl;g.drawImage(g.canvas,0,0);g.restore();}
  g.save();g.setTransform(q,0,0,q,0,0);
  if(G.tint&&G.tintA){g.globalCompositeOperation='soft-light';g.globalAlpha=G.tintA;g.fillStyle=G.tint;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;}
  if(G.vig){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.hypot(W,H)*0.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${0.75*G.vig})`);g.fillStyle=gr;g.fillRect(0,0,W,H);}
  if(G.leak){const k=t*0.35;g.globalCompositeOperation='screen';for(const [x,y,r,c] of [[W*(0.1+0.15*Math.sin(k)),H*(0.15+0.1*Math.cos(k*1.3)),W*0.9,'255,140,60'],[W*(0.95-0.1*Math.cos(k*0.8)),H*(0.8+0.08*Math.sin(k)),W*0.8,'255,60,120']]){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${0.45*G.leak})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}g.globalCompositeOperation='source-over';}
  if(G.grain){g.globalCompositeOperation='overlay';g.globalAlpha=0.35*G.grain;const pat=g.createPattern(grainCanvas(),'repeat');const o=Math.floor(t*24)*97%256;g.translate(-o,-(o*7)%256);g.fillStyle=pat;g.fillRect(0,0,W+256,H+256);g.globalCompositeOperation='source-over';}
  g.restore();}
function gradeSpecs(){return [['chips','পুরো ভিডিওর রং','flt',{opts:Object.entries(FILTERS).map(([k,v])=>[k,v[0]])}],['row','',[['range','উজ্জ্বলতা','bri',{min:0.5,max:1.5,step:0.01,def:1,fmt:pct}],['range','কনট্রাস্ট','con',{min:0.5,max:1.6,step:0.01,def:1,fmt:pct}]]],['row','',[['range','রঙের গাঢ়তা','sat',{min:0,max:2,step:0.01,def:1,fmt:pct}],['range','কিনারা অন্ধকার','vig',{min:0,max:1,step:0.01,def:0,fmt:pct}]]],
  ['row','',[['color','রঙের আভা','tint'],['range','আভার মাত্রা','tintA',{min:0,max:1,step:0.01,def:0,fmt:pct}]]],['row','',[['range','ফিল্ম গ্রেইন','grain',{min:0,max:1,step:0.01,def:0,fmt:pct}],['range','লাইট লিক','leak',{min:0,max:1,step:0.01,def:0,fmt:pct}]]]];}

/* ---------- animation easings & loops ---------- */
const elastic=x=>{x=clamp(x,0,1);return x===0?0:x===1?1:Math.pow(2,-10*x)*Math.sin((x*10-0.75)*2*Math.PI/3)+1;};
const bounceE=x=>{x=clamp(x,0,1);const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375;};
const ANIM_IN2=[['bounce','লাফিয়ে'],['drop','ওপর থেকে পড়ে'],['flip','উল্টে'],['spin','ঘুরে'],['elastic','স্প্রিং'],['wipe','পর্দা সরে'],['rise','ভেসে ওঠে']];
const ANIM_OUT2=[['flip','উল্টে'],['spin','ঘুরে'],['wipe','পর্দা টেনে'],['drop','নিচে পড়ে'],['shrink','মিলিয়ে']];
const LOOPS=[['none','নেই'],['pulse','স্পন্দন'],['float','ভাসা'],['shake','কাঁপা'],['swing','দোলা'],['heartbeat','হার্টবিট'],['spinSlow','ধীরে ঘোরা'],['blink','মিটমিট'],['zoomSlow','ধীরে বড়']];
function fxExtra(c,t,r){const d=c.tdur??0.45;const sp=clipSpan(c);const pi=d>0?(t-sp[0])/d:1,po=d>0?(sp[1]-t)/d:1;r.rot=r.rot||0;r.sx=r.sx||1;
  const IN=c.tin,OUT=c.tout;
  if(pi<1){switch(IN){case'bounce':r.dy-=(1-bounceE(pi))*P.H*0.25;r.a*=Math.min(1,pi*4);break;case'drop':r.dy-=(1-ease(pi))*P.H*0.5;break;case'flip':r.sx*=Math.max(0.001,ease(pi));break;case'spin':r.rot+=(1-ease(pi))*-200;r.s*=0.3+0.7*ease(pi);r.a*=Math.min(1,pi*3);break;case'elastic':r.s*=Math.max(0.01,elastic(pi));break;case'wipe':r.wipe=ease(pi);break;case'rise':r.dy+=(1-ease(pi))*P.H*0.04;r.blur=(1-ease(pi))*14;r.a*=ease(pi);break;}}
  if(po<1){switch(OUT){case'flip':r.sx*=Math.max(0.001,ease(po));break;case'spin':r.rot+=(1-ease(po))*200;r.s*=0.3+0.7*ease(po);r.a*=ease(po);break;case'wipe':r.wipe=Math.min(r.wipe??1,ease(po));break;case'drop':r.dy+=(1-ease(po))*(1-ease(po))*P.H*0.6;r.a*=Math.min(1,po*2);break;case'shrink':r.s*=ease(po);r.a*=ease(po);break;}}
  const L=c.loop,k=c.loopAmt??1,lt=t-sp[0];if(L&&L!=='none'){switch(L){case'pulse':r.s*=1+0.05*k*Math.sin(lt*Math.PI*2*1.1);break;case'float':r.dy+=Math.sin(lt*2)*P.H*0.008*k;break;case'shake':r.dx+=Math.sin(lt*47)*6*k;r.dy+=Math.cos(lt*39)*4*k;break;case'swing':r.rot+=Math.sin(lt*2.6)*6*k;break;case'heartbeat':{const p=(lt%1.1)/1.1;r.s*=1+0.08*k*(Math.exp(-Math.pow((p-0.1)*18,2))+0.7*Math.exp(-Math.pow((p-0.3)*18,2)));break;}case'spinSlow':r.rot+=lt*25*k;break;case'blink':r.a*=0.55+0.45*(0.5+0.5*Math.cos(lt*5*k));break;case'zoomSlow':r.s*=1+0.06*k*easeIO(lt/Math.max(1,c.dur));break;default:if(LOOP6[L])LOOP6[L](r,lt,k,c);}}
  return r;}

const V3_SUBS=['arrow','scribble','bubble','checklist','stars','price','social','follow','qr','frame','timer','grain','leak'];
/* ================= v3 elements ================= */
const SOC={fb:['#1877F2','f','Facebook'],tg:['#229ED9','tg','Telegram'],wa:['#25D366','wa','WhatsApp'],yt:['#FF0033','yt','YouTube'],web:['#A3E635','web','ওয়েবসাইট'],ph:['#53BDEB','ph','ফোন']};
const TG_PATH=new Path2D('M21.5 4.5 2.8 11.7c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.5 4.9 3.6c.7.5 1.7.1 1.9-.8l3.3-15.4c.2-1-.8-1.8-1.6-1.6z');
const PH_PATH=new Path2D('M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z');
function socIcon(g,k,x,y,r){const s=SOC[k]||SOC.web;g.fillStyle=s[0];g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.fillStyle='#fff';g.strokeStyle='#fff';
  if(k==='fb'){g.font=cssFont('Inter',800,r*1.35);g.textAlign='center';g.textBaseline='middle';g.fillText('f',x+r*0.05,y+r*0.12);}
  else if(k==='tg'){g.save();g.translate(x-r*0.62,y-r*0.6);g.scale(r/19,r/19);g.fill(TG_PATH);g.restore();}
  else if(k==='wa'||k==='ph'){g.save();g.translate(x-r*0.55,y-r*0.55);g.scale(r/22,r/22);g.fill(PH_PATH);g.restore();}
  else if(k==='yt'){g.beginPath();g.moveTo(x-r*0.3,y-r*0.38);g.lineTo(x+r*0.45,y);g.lineTo(x-r*0.3,y+r*0.38);g.closePath();g.fill();}
  else{g.lineWidth=r*0.12;g.beginPath();g.arc(x,y,r*0.5,0,6.283);g.moveTo(x-r*0.5,y);g.lineTo(x+r*0.5,y);g.moveTo(x,y-r*0.5);g.bezierCurveTo(x-r*0.3,y-r*0.2,x-r*0.3,y+r*0.2,x,y+r*0.5);g.moveTo(x,y-r*0.5);g.bezierCurveTo(x+r*0.3,y-r*0.2,x+r*0.3,y+r*0.2,x,y+r*0.5);g.stroke();}}
function drawPart(g,len,p,fn){g.setLineDash([len,len]);g.lineDashOffset=len*(1-clamp(p,0,1));fn();g.setLineDash([]);}

function drawV3(g,c,t,f,cxp,cyp,q){const W=P.W,sc=W/1080,local=t-c.start,k=c.sub;const col=c.color||'#A3E635',tx=c.tx||'#FFFFFF';
  if(k==='arrow'){const L=(c.w??0.35)*W,th=(c.th??14)*sc,p=ease(local/(c.draw??0.6));g.strokeStyle=col;g.fillStyle=col;g.lineWidth=th;g.lineCap='round';g.lineJoin='round';
    const curve=c.curve??0.35;const x1=-L/2,x2=L/2,cy=-L*curve;const len=L*(1+curve*0.8);
    drawPart(g,len,p,()=>{g.beginPath();g.moveTo(x1,0);g.quadraticCurveTo(0,cy,x2,0);g.stroke();});
    if(p>0.85){const a=Math.atan2(0-cy,x2-0);const hs=th*3.2*ease((p-0.85)/0.15);g.beginPath();g.moveTo(x2,0);g.lineTo(x2-hs*Math.cos(a-0.5),-hs*Math.sin(a-0.5));g.moveTo(x2,0);g.lineTo(x2-hs*Math.cos(a+0.5),-hs*Math.sin(a+0.5));g.stroke();}
    return setBox(c,cxp,cyp,L*f.s,(L*curve+th*4)*f.s);}
  if(k==='scribble'){const w=(c.w??0.5)*W,h=(c.h??0.08)*P.H,p=ease(local/(c.draw??0.7)),st=c.kind||'underline';g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.lineWidth=(c.th??12)*sc;
    if(st==='underline'){drawPart(g,w*1.4,p,()=>{g.beginPath();g.moveTo(-w/2,0);g.bezierCurveTo(-w/6,h*0.12,w/6,-h*0.12,w/2,h*0.04);g.moveTo(w/2-w*0.06,h*0.22);g.quadraticCurveTo(0,h*0.12,-w*0.38,h*0.3);g.stroke();});}
    else if(st==='circle'){const len=Math.PI*(w+h)*1.25;drawPart(g,len,p,()=>{g.beginPath();for(let i=0;i<=120;i++){const a=-Math.PI*0.6+i/120*Math.PI*2.25;const rr=1+0.05*Math.sin(i*0.21);const x=Math.cos(a)*w/2*rr,y=Math.sin(a)*h/2*rr*(1+i/1200);i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();});}
    else if(st==='highlight'){g.globalAlpha*=c.alpha??0.42;g.fillStyle=col;rrect(g,-w/2,-h/2,w*p,h,h*0.2);g.fill();}
    else if(st==='cross'){drawPart(g,w*1.6,p,()=>{g.beginPath();g.moveTo(-w/2,-h/2);g.lineTo(w/2,h/2);g.moveTo(w/2,-h/2);g.lineTo(-w/2,h/2);g.stroke();});}
    else if(st==='check'){drawPart(g,w*1.3,p,()=>{g.beginPath();g.moveTo(-w/2,0);g.lineTo(-w/8,h/2);g.lineTo(w/2,-h/2);g.stroke();});}
    return setBox(c,cxp,cyp,w*f.s,h*f.s);}
  if(k==='bubble'){const S=(c.size||58)*sc,maxW=(c.w??0.7)*W;g.font=cssFont(c.font||FB(),c.weight||700,S);const lines=wrapLines(g,c.text||'',maxW-S*1.2);const lh=S*1.35,bw=Math.min(maxW,Math.max(...lines.map(l=>g.measureText(l).width))+S*1.2),bh=lines.length*lh+S*0.9;
    const side=c.side||'left';g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30*sc;g.shadowOffsetY=10*sc;g.fillStyle=c.bg||'#FFFFFF';rrect(g,-bw/2,-bh/2,bw,bh,S*0.6);g.fill();
    g.beginPath();const tx0=side==='left'?-bw/2+S*0.8:bw/2-S*0.8;g.moveTo(tx0-S*0.4,bh/2-2);g.lineTo(tx0+(side==='left'?-S*0.7:S*0.7),bh/2+S*0.75);g.lineTo(tx0+S*0.4,bh/2-2);g.closePath();g.fill();g.restore();
    g.fillStyle=c.tx||'#0F172A';g.textAlign='center';g.textBaseline='middle';const gs=graphemes(lines.join('\n'));const n=c.typing?Math.floor(gs.length*clamp(local/(c.typeDur??1.5),0,1)):gs.length;let shown=gs.slice(0,n).join('').split('\n');
    lines.forEach((l,i)=>{const s=shown[i]||'';g.fillText(i<shown.length?s:'',0,-bh/2+S*0.45+lh*(i+0.5));});return setBox(c,cxp,cyp,bw*f.s,bh*f.s);}
  if(k==='checklist'){const items=L_(c.items),S=(c.size||56)*sc,gap=S*1.6,w=(c.w??0.8)*W,h=items.length*gap,step=c.step??0.8;g.textBaseline='middle';
    items.forEach((it,i)=>{const at=0.3+i*step,kk=(local-at)/0.4;if(kk<=0)return;const y=-h/2+gap*(i+0.5);g.save();g.globalAlpha*=Math.min(1,kk*2.5);g.translate((1-ease(kk))*40*sc,0);
      const bx=-w/2,bs=S*1.05;g.lineWidth=4*sc;g.strokeStyle=col;rrect(g,bx,y-bs/2,bs,bs,bs*0.25);g.stroke();const ck=(local-at-0.35)/0.35;if(ck>0){g.fillStyle=col;rrect(g,bx,y-bs/2,bs,bs,bs*0.25);g.globalAlpha*=Math.min(1,ck*2);g.fill();g.strokeStyle=c.onColor||'#11220A';g.lineWidth=6*sc;g.lineCap='round';drawPart(g,bs*1.2,ck,()=>{g.beginPath();g.moveTo(bx+bs*0.22,y);g.lineTo(bx+bs*0.43,y+bs*0.22);g.lineTo(bx+bs*0.8,y-bs*0.22);g.stroke();});}
      g.globalAlpha=Math.min(1,kk*2.5)*clamp(f.a,0,1);g.fillStyle=tx;g.textAlign='left';g.font=cssFont(c.font||FB(),c.weight||700,S);g.fillText(it,bx+bs+S*0.5,y+2*sc);g.restore();});return setBox(c,cxp,cyp,w*f.s,h*f.s);}
  if(k==='stars'){const n=c.n||5,val=c.val??5,S=(c.size||90)*sc,gap=S*1.15;g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<n;i++){const at=0.2+i*0.18,kk=(local-at)/0.4;const x=(i-(n-1)/2)*gap;g.save();g.translate(x,0);const sc2=kk<=0?0.6:0.6+0.4*back(kk);g.scale(sc2,sc2);g.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,r=j%2?S*0.22:S*0.5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();
      g.fillStyle='rgba(255,255,255,.15)';g.fill();const fill=clamp(val-i,0,1);if(kk>0&&fill>0){g.save();g.clip();g.fillStyle=c.color||'#FBBF24';g.fillRect(-S/2,-S/2,S*fill,S);g.restore();}g.restore();}return setBox(c,cxp,cyp,gap*n*f.s,S*f.s);}
  if(k==='price'){const S=(c.size||150)*sc;g.textAlign='center';g.textBaseline='middle';const op=c.old||'',np=c.price||'৳১৯৯';
    if(op){g.font=cssFont(c.font||FH(),700,S*0.42);g.fillStyle=c.tx2||'#AEB8D6';const ow=g.measureText(op).width;g.fillText(op,0,-S*0.75);const lp=ease((local-0.4)/0.4);g.strokeStyle='#F87171';g.lineWidth=S*0.05;g.beginPath();g.moveTo(-ow/2-8,-S*0.75);g.lineTo(-ow/2-8+(ow+16)*lp,-S*0.75);g.stroke();}
    const kk=(local-0.7)/0.5;if(kk>0){g.save();g.scale(0.5+0.5*back(kk),0.5+0.5*back(kk));g.globalAlpha*=Math.min(1,kk*3);g.font=cssFont(c.font||FH(),800,S);const gr=g.createLinearGradient(0,-S/2,0,S/2);gr.addColorStop(0,'#FFFFFF');gr.addColorStop(1,col);g.fillStyle=gr;g.shadowColor=hexA(col,.5);g.shadowBlur=S*0.3;g.fillText(np,0,S*0.1);g.restore();}
    if(c.tag){const kt=(local-1.1)/0.4;if(kt>0){g.save();g.translate(S*1.1,-S*0.55);g.rotate(0.25);g.scale(back(kt),back(kt));g.font=cssFont(c.font||FH(),800,S*0.22);const tw=g.measureText(c.tag).width+S*0.3;g.fillStyle='#F87171';rrect(g,-tw/2,-S*0.2,tw,S*0.4,S*0.2);g.fill();g.fillStyle='#fff';g.fillText(c.tag,0,2);g.restore();}}
    return setBox(c,cxp,cyp,S*3*f.s,S*2.2*f.s);}
  if(k==='social'){const items=(c.items||'fb:Gen Z Madrasah\ntg:@ToGenZMadrasah').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf(':');return [x.slice(0,i).trim(),x.slice(i+1).trim()];});const S=(c.size||48)*sc,ph=S*1.9,gap=S*0.55;const h=items.length*(ph+gap)-gap;
    items.forEach(([pk,txt],i)=>{const at=0.2+i*0.25,kk=(local-at)/0.45;if(kk<=0)return;g.save();g.globalAlpha*=Math.min(1,kk*2.5);const y=-h/2+i*(ph+gap)+ph/2;g.translate((1-ease(kk))*-60*sc,0);g.font=cssFont(c.font||FB(),700,S);const tw=g.measureText(txt).width;const w=tw+ph+S*1.2;
      g.fillStyle=c.bg||'rgba(255,255,255,.08)';rrect(g,-w/2,y-ph/2,w,ph,ph/2);g.fill();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=2;g.stroke();socIcon(g,pk,-w/2+ph/2,y,ph*0.38);g.fillStyle=tx;g.textAlign='left';g.textBaseline='middle';g.fillText(txt,-w/2+ph+S*0.2,y+2*sc);g.restore();});
    return setBox(c,cxp,cyp,W*0.8*f.s,h*f.s);}
  if(k==='follow'){const S=(c.size||56)*sc;const tap=c.tapAt??1.4;const done=local>tap+0.15;const lbl=done?(c.label2||'✓ ফলো করা হয়েছে'):(c.label||'＋ ফলো করুন');g.font=cssFont(c.font||FH(),800,S);const w=g.measureText(lbl).width+S*1.6,h=S*1.9;
    const press=local>tap-0.05&&local<tap+0.2?0.92:1;g.save();g.scale(press,press);g.fillStyle=done?(c.color2||'#2A3448'):col;g.shadowColor=hexA(col,.45);g.shadowBlur=done?0:S*0.5;rrect(g,-w/2,-h/2,w,h,h/2);g.fill();g.restore();
    g.fillStyle=done?'#FFFFFF':(c.onColor||'#11220A');g.textAlign='center';g.textBaseline='middle';g.fillText(lbl,0,2*sc);
    const cp=clamp(local/tap,0,1);if(local<tap+0.8){const hx=w*0.9*(1-easeIO(cp))+w*0.15,hy=h*1.6*(1-easeIO(cp))+h*0.25;g.save();g.translate(hx,hy);g.font=`${S*1.4}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.globalAlpha*=local>tap+0.5?1-(local-tap-0.5)/0.3:1;g.fillText('👆',0,S*0.4);g.restore();
      if(local>tap&&local<tap+0.5){const rp=(local-tap)/0.5;g.strokeStyle=hexA('#FFFFFF',1-rp);g.lineWidth=4*sc;g.beginPath();g.arc(w*0.15,h*0.25,S*0.3+rp*S*1.2,0,6.283);g.stroke();}}
    return setBox(c,cxp,cyp,w*f.s,h*f.s);}
  if(k==='qr'){const im=c.asset&&A[c.asset]?A[c.asset].el:logoImg('qr');const w=(c.w??0.36)*W,pad=w*0.08;const lbl=c.label||'স্ক্যান করে ভর্তি হও';const S=w*0.085;
    g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40*sc;g.fillStyle='#FFFFFF';rrect(g,-w/2-pad,-w/2-pad,w+pad*2,w+pad*2+S*2.2,w*0.08);g.fill();g.restore();if(im&&im.naturalWidth)g.drawImage(im,-w/2,-w/2,w,w);
    g.fillStyle='#0F172A';g.font=cssFont(c.font||FH(),800,S);g.textAlign='center';g.textBaseline='middle';g.fillText(lbl,0,w/2+S*1.2);const sl=(local*0.8)%1;if(c.scan!==false){g.fillStyle=hexA(col,.55);g.fillRect(-w/2,-w/2+w*sl,w,4*sc);}return setBox(c,cxp,cyp,(w+pad*2)*f.s,(w+pad*2+S*2.2)*f.s);}
  if(k==='frame'){g.setTransform(CURQ,0,0,CURQ,0,0);g.globalAlpha=clamp(f.a,0,1);const m=(c.margin??0.03)*W,th=(c.th??8)*sc;const gr=g.createLinearGradient(0,0,W,P.H);gr.addColorStop(0,col);gr.addColorStop(1,c.color2||'#53BDEB');g.strokeStyle=gr;g.lineWidth=th;if(c.glow){g.shadowColor=col;g.shadowBlur=30*sc;}
    if(c.dash){g.setLineDash([40*sc,24*sc]);g.lineDashOffset=-local*80*sc;}rrect(g,m,m,W-m*2,P.H-m*2,(c.radius??0.04)*W);g.stroke();g.setLineDash([]);return;}
  if(k==='timer'){const S=(c.size||200)*sc,tot=c.secs??60,rem=Math.max(0,tot-local*(c.speed??1));const mm=Math.floor(rem/60),ss=Math.floor(rem%60);const txt=toBn(mm)+':'+toBn(String(ss).padStart(2,'0'));const R=S*1.05;
    g.lineWidth=S*0.08;g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(0,0,R,0,6.283);g.stroke();g.strokeStyle=rem<10?'#F87171':col;g.lineCap='round';g.beginPath();g.arc(0,0,R,-Math.PI/2,-Math.PI/2+Math.PI*2*(rem/tot));g.stroke();
    g.fillStyle=tx;g.font=cssFont('Outfit',800,S*0.62);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,0);if(c.label){g.font=cssFont(c.font||FB(),600,S*0.16);g.fillStyle=c.tx2||'#AEB8D6';g.fillText(c.label,0,S*0.45);}return setBox(c,cxp,cyp,R*2.2*f.s,R*2.2*f.s);}
  if(k==='grain'){g.setTransform(CURQ,0,0,CURQ,0,0);g.globalAlpha=clamp(f.a,0,1)*(c.amt??0.5)*0.4;g.globalCompositeOperation='overlay';const pat=g.createPattern(grainCanvas(),'repeat');const o=Math.floor(t*24)*97%256;g.translate(-o,-(o*7)%256);g.fillStyle=pat;g.fillRect(0,0,W+256,P.H+256);return;}
  if(k==='leak'){g.setTransform(CURQ,0,0,CURQ,0,0);g.globalAlpha=clamp(f.a,0,1);g.globalCompositeOperation='screen';const kk=t*(c.speed??0.35),A1=c.amt??0.6;for(const [x,y,r,cc] of [[W*(0.1+0.2*Math.sin(kk)),P.H*(0.15+0.12*Math.cos(kk*1.3)),W*0.9,c.color||'#FF8C3C'],[W*(0.95-0.15*Math.cos(kk*0.8)),P.H*(0.8+0.1*Math.sin(kk)),W*0.85,c.color2||'#FF3C78']]){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,hexA(cc,0.5*A1));gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,P.H);}return;}
}
const L_=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);

/* ---------- SFX library v3 ---------- */
const SFX_CATS=[['ট্রানজিশন',[['whoosh','হুশ','💨'],['swish','সুইশ','🌬'],['swipe','সোয়াইপ','👉'],['whooshdown','হুশ নিচে','⤵'],['rise','রাইজার','⬆']]],
 ['ইমপ্যাক্ট',[['hit','বেস হিট','💥'],['boom','বুম','🎆'],['glitch','গ্লিচ','📺'],['drumroll','ড্রামরোল','🥁']]],
 ['UI / টুকটাক',[['pop','পপ','🫧'],['click','ক্লিক','🖱'],['notify','নোটিফিকেশন','📳'],['beep','বিপ (কাউন্টডাউন)','⏱'],['typing','টাইপিং','⌨'],['shutter','ক্যামেরা','📸'],['coin','কয়েন','🪙'],['water','পানির ফোঁটা','💧'],['page','পাতা ওল্টানো','📄']]],
 ['মিউজিক্যাল',[['chime','চাইম','🔔'],['ding','ডিং','✨'],['bell','ঘণ্টা','🛎'],['success','সফল','✅'],['tada','টা-ডা','🎉'],['magic','ম্যাজিক','🪄'],['sparkle','ঝিকমিক','⭐']]],
 ['অন্যান্য',[['clock','ঘড়ির টিকটিক','🕰'],['heartbeat','হার্টবিট','💓'],['error','ভুল/বাজার','❌']]]];
async function synthAny(kind){const old=['pop','whoosh','chime','ding','click','rise','hit','notify'];if(old.includes(kind))return synthSfx(kind);
  const sr=48000,D={swish:.35,swipe:.4,whooshdown:.7,boom:1.6,glitch:.8,drumroll:2.2,beep:2.4,typing:1.4,shutter:.4,coin:.6,water:.4,page:.5,bell:2.5,success:1.2,tada:1.8,magic:1.8,sparkle:1.4,clock:2.1,heartbeat:1.6,error:.6}[kind]||1;
  const ctx=new OfflineAudioContext(2,Math.ceil(sr*D),sr);const out=ctx.createGain();out.gain.value=.8;out.connect(ctx.destination);
  const osc=(type,f0,f1,t0,t1,g0,dec)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t1);const g=ctx.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(g0,t0+.005);g.gain.exponentialRampToValueAtTime(.0001,t0+dec);o.connect(g);g.connect(out);o.start(t0);o.stop(t0+dec+.05);};
  const noise=(t0,len,f0,f1,g0,type='bandpass',q=1.2,shape='tri')=>{const b=ctx.createBuffer(1,Math.ceil(sr*len)+10,sr);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ctx.createBufferSource();s.buffer=b;const bp=ctx.createBiquadFilter();bp.type=type;bp.Q.value=q;bp.frequency.setValueAtTime(f0,t0);bp.frequency.exponentialRampToValueAtTime(f1,t0+len);const g=ctx.createGain();g.gain.setValueAtTime(0,t0);
    if(shape==='hit'){g.gain.linearRampToValueAtTime(g0,t0+.004);g.gain.exponentialRampToValueAtTime(.0001,t0+len);}else{g.gain.linearRampToValueAtTime(g0,t0+len*.5);g.gain.linearRampToValueAtTime(0,t0+len);}s.connect(bp);bp.connect(g);g.connect(out);s.start(t0);};
  switch(kind){
   case'swish':noise(0,.3,1500,7000,.8);break;case'swipe':noise(0,.35,6000,900,.7);break;case'whooshdown':noise(0,.65,5000,250,.9);break;
   case'boom':osc('sine',90,32,0,1.2,1,1.5);noise(0,.4,600,80,.7,'lowpass',.7,'hit');break;
   case'glitch':for(let i=0;i<9;i++){const t=i*.08+Math.random()*.02;osc('square',200+Math.random()*1800,0,t,0,.18,.06);noise(t,.05,3000,2000,.4,'highpass',.5,'hit');}break;
   case'drumroll':for(let t=0;t<1.7;t+=.045)noise(t,.06,1800,900,.25+t*.25,'bandpass',.9,'hit');osc('sine',110,40,1.75,2.1,1,.45);noise(1.75,.3,900,200,.8,'lowpass',.7,'hit');break;
   case'beep':[0,.8,1.6].forEach((t,i)=>osc('sine',i<2?880:1320,0,t,0,.5,i<2?.18:.5));break;
   case'typing':for(let t=0;t<1.3;t+=.07+Math.random()*.06)noise(t,.03,3500+Math.random()*1500,2500,.5,'bandpass',2,'hit');break;
   case'shutter':noise(0,.05,4000,2000,.9,'bandpass',1,'hit');noise(.09,.07,2500,1200,.8,'bandpass',1,'hit');break;
   case'coin':osc('square',988,0,0,0,.25,.08);osc('square',1319,0,.08,0,.25,.45);break;
   case'water':osc('sine',600,1700,0,.12,.6,.25);break;
   case'page':noise(0,.4,800,4500,.5,'bandpass',.6);break;
   case'bell':[1,2.76,5.4,8.9].forEach((m,i)=>osc('sine',523*m,0,0,0,.4/(i+1),2.3-i*.3));break;
   case'success':[523,659,784,1047].forEach((f,i)=>osc('triangle',f,0,i*.09,0,.35,.6));break;
   case'tada':[[392,0],[523,.12],[659,.24],[784,.36]].forEach(([f,t])=>{osc('sawtooth',f,0,t,0,.12,1.3);osc('triangle',f*2,0,t,0,.1,1.2);});break;
   case'magic':for(let i=0;i<10;i++)osc('sine',600*Math.pow(1.12,i),0,i*.07,0,.18,.6);for(let i=0;i<14;i++)osc('sine',2500+Math.random()*3000,0,.5+Math.random()*1,0,.06,.3);break;
   case'sparkle':for(let i=0;i<16;i++)osc('sine',2200+Math.random()*3500,0,Math.random()*1,0,.09,.35);break;
   case'clock':for(let i=0;i<4;i++){noise(i*.5,.03,i%2?2200:3200,1500,.8,'bandpass',4,'hit');}break;
   case'heartbeat':[0,.22,.8,1.02].forEach((t,i)=>osc('sine',i%2?55:65,40,t,t+.15,1,.22));break;
   case'error':osc('square',220,0,0,0,.25,.22);osc('square',180,0,.25,0,.25,.32);break;}
  const buf=await ctx.startRendering();return new File([wavBlob(buf)],`SFX ${kind}.wav`,{type:'audio/wav'});}
const SFX_PREV={};
async function previewSfx(k){const ctx=ac();ctx.resume();let b=SFX_PREV[k];if(!b){const f=await synthAny(k);b=await ctx.decodeAudioData(await f.arrayBuffer());SFX_PREV[k]=b;}const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start();}
async function addSfx(k,t){let id=Object.keys(A).find(i=>A[i].name===`SFX ${k}.wav`&&!A[i].trashed);if(!id){const f=await synthAny(k);id=(await addFiles([f]))[0];}return addAssetToTL(id,t??UI.t,null,'sfx');}

/* ================= v3 templates ================= */
TPLS.push(
 {id:'vs',cat:'edu',ic:'⚖',name:'তুলনা (VS)',desc:'দুই দিক পাশাপাশি — কোনটা ভালো, পার্থক্য কী',theme:'ocean',
  fields:[['lt','বাম শিরোনাম','text','নিজে নিজে পড়া'],['li','বাম পয়েন্ট (প্রতি লাইনে)','textarea','গোছানো রুটিন নেই\nপরীক্ষার চর্চা কম\nপ্রশ্ন জমে থাকে'],['rt','ডান শিরোনাম','text','Gen Z Theology'],['ri','ডান পয়েন্ট (প্রতি লাইনে)','textarea','লাইভ ও রেকর্ডেড ক্লাস\nনিয়মিত মডেল টেস্ট\nপ্রশ্নোত্তরে সাথে সাথে সমাধান'],['verdict','শেষ লাইন','text','সিদ্ধান্ত তোমার 😉']],
  build(b){const f=b.f,li=L(f.li).slice(0,5),ri=L(f.ri).slice(0,5),T=Math.max(4+Math.max(li.length,ri.length)*0.7+3,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   [[.27,f.lt,li,'#F87171','✕'],[.73,f.rt,ri,b.th.acc,'✓']].forEach(([x,ti,items,col,mk],s)=>{P.clips.push(OV({sub:'shape',shape:'rect',track:vtrack(2),start:.3+s*.2,dur:T-.3-s*.2,w:.44,h:.56,x,y:.52,color:b.th.card,radius:.08,opacity:.92,tin:s?'slideRight':'slideLeft'}));
     tText(b,{start:.5+s*.2,dur:T-.5-s*.2,text:ti,size:58,color:col,x,y:.29,boxW:.4,tin:'pop'});items.forEach((it,i)=>tText(b,{start:1.4+i*.7+s*.35,dur:T-1.4-i*.7-s*.35,text:mk+' '+it,size:40,weight:600,color:b.th.tx,x,y:.38+i*.085,boxW:.4,lineH:1.2,tin:'fade'}));});
   tText(b,{start:1,dur:T-1,text:'VS',font:'Outfit',size:110,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:.4,y:.52,tin:'spin',bgPad:.25});tText(b,{start:T-2.6,dur:2.6,text:f.verdict,size:66,color:b.th.acc,y:.88,tin:'bounce'});b.sfx('hit',1);b.sfx('whoosh',.3);return T;}},
 {id:'steps',cat:'edu',ic:'🪜',name:'ধাপে ধাপে গাইড',desc:'প্রতিটা ধাপ আলাদা স্ক্রিনে, বড় নম্বরসহ',theme:'midnight',
  fields:[['title','শিরোনাম','text','অ্যাপে ভর্তি হওয়ার নিয়ম'],['steps','ধাপগুলো (প্রতি লাইনে একটা)','textarea','অ্যাপের লিংকে ঢোকো\nপ্যাকেজ বেছে নাও\nফর্ম পূরণ করো\nপেমেন্ট করে ট্রানজেকশন আইডি দাও\nঅ্যাকাউন্ট চালু হলে ক্লাস শুরু!']],
  build(b){const f=b.f,st=L(f.steps).slice(0,10);const seg=b.voices.length?Math.max(2,(vEnd(b)-2)/Math.max(1,st.length)):2.4;const T=2+st.length*seg+.3;tBg(b,0,T);tLogos(b,0,T);
   tText(b,{start:.2,dur:1.8,text:f.title,size:100,color2:b.th.acc,y:.45,tin:'pop',tout:'zoom'});
   st.forEach((x,i)=>{const s=2+i*seg;tText(b,{start:s,dur:seg,text:'ধাপ '+toBn(i+1),size:46,weight:700,color:b.th.tx2,shadow:0,y:.3,tin:'fade',tout:'fade'});
     tText(b,{start:s,dur:seg,text:toBn(i+1),font:'Outfit',size:260,color:b.th.acc,glow:true,glowColor:b.th.acc,y:.43,tin:'elastic',tout:'fade'});tText(b,{start:s+.25,dur:seg-.25,text:x,size:74,y:.62,tin:'rise',tout:'fade',boxW:.84});
     P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(1),start:s,dur:seg,w:.6*(i+1)/st.length,h:.008,x:.2+.3*(i+1)/st.length,y:.82,color:b.th.acc,tin:'none',tout:'none'}));b.sfx('swish',s);});
   P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(2),start:2,dur:T-2,w:.6,h:.008,y:.82,color:hexA(b.th.tx,.15),tin:'fade'}));if(b.voices.length)tCaps(b,{mode:'sub',y:.9,size:46,glow:false,bar:false,perCard:6});return T;}},
 {id:'tf',cat:'edu',ic:'✅',name:'সত্য না মিথ্যা',desc:'একটা দাবি — দর্শক ভাববে, তারপর উত্তর',theme:'rose',
  fields:[['st','দাবি / বাক্য','textarea','ইসলামী বিশ্ববিদ্যালয় কুষ্টিয়াতে অবস্থিত।'],['ans','সঠিক উত্তর','select','0',[['0','সত্য'],['1','মিথ্যা']]],['expl','ব্যাখ্যা','textarea','ইসলামী বিশ্ববিদ্যালয়ের ক্যাম্পাস কুষ্টিয়া-ঝিনাইদহের মাঝে।'],['think','ভাবার সময়','select','5',[['3','৩'],['5','৫'],['7','৭']]]],
  build(b){const f=b.f,think=+f.think,rev=0.6+0.9+.5+think,T=Math.max(rev+4,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   P.clips.push(OV({sub:'quiz',track:vtrack(0),start:.6,dur:T-.6,q:f.st,opts:['✓ সত্য','✕ মিথ্যা'],ans:+f.ans,think,expl:f.expl,badge:'সত্য না মিথ্যা?',w:.88,y:.5,acc:b.th.acc,card:b.th.card,tx:b.th.tx,tx2:b.th.tx2,onAcc:b.th.onAcc,tin:'zoom',scale:b.os}));b.sfx('clock',1.6);b.sfx('success',rev);return T;}},
 {id:'word',cat:'isl',ic:'🔤',name:'আজকের আরবি শব্দ',desc:'শব্দ, উচ্চারণ, অর্থ আর উদাহরণ',theme:'gold',
  fields:[['ar','আরবি শব্দ','text','عِلْمٌ'],['pr','উচ্চারণ','text','ইলমুন'],['mn','অর্থ','text','জ্ঞান'],['ex','উদাহরণ (আরবি)','text','طَلَبُ الْعِلْمِ فَرِيضَةٌ'],['exm','উদাহরণের অর্থ','text','জ্ঞান অন্বেষণ করা ফরজ।'],['arf','আরবি ফন্ট','select','Amiri',[['Amiri','Amiri'],['Reem Kufi','Reem Kufi'],['Aref Ruqaa','Aref Ruqaa'],['Traditional Arabic','Traditional Arabic']]]],
  build(b){const f=b.f,T=Math.max(9,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:'📚 আজকের আরবি শব্দ',y:.18});
   tText(b,{start:.5,dur:T-.5,text:f.ar,font:f.arf,weight:700,size:230,color:b.th.acc2,glow:true,glowColor:b.th.acc,y:.33,tin:'elastic',tdur:.8});
   tText(b,{start:1.2,dur:T-1.2,text:'🔊 '+f.pr,size:52,weight:700,color:b.th.tx,bg:hexA(b.th.tx,.1),radius:.5,shadow:0,y:.46,tin:'slideUp'});tText(b,{start:1.7,dur:T-1.7,text:'অর্থ: '+f.mn,size:80,color:b.th.acc,y:.56,tin:'pop'});
   P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(1),start:2.2,dur:T-2.2,w:.3,h:.004,y:.635,color:hexA(b.th.tx,.3),tin:'zoom'}));
   tText(b,{start:2.6,dur:T-2.6,text:f.ex,font:f.arf,weight:700,size:76,color:b.th.tx,y:.7,tin:'fade'});tText(b,{start:3.2,dur:T-3.2,text:f.exm,size:46,weight:600,color:b.th.tx2,y:.78,tin:'fade'});b.sfx('magic',.5);return T;}},
 {id:'qa',cat:'edu',ic:'💬',name:'প্রশ্নোত্তর',desc:'প্রশ্ন আসে, তারপর উত্তর টাইপ হয়',theme:'midnight',
  fields:[['q','প্রশ্ন','textarea','চবি B2 ইউনিটে আরবি বিভাগে কতগুলো আসন?'],['a','উত্তর','textarea','এখানে সঠিক তথ্য লেখো — সার্কুলার দেখে নিশ্চিত হয়ে।'],['ask','নিচের লাইন','text','আরো প্রশ্ন? কমেন্টে লেখো 👇']],
  build(b){const f=b.f,T=Math.max(9,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tBadge(b,{start:.2,dur:T-.2,text:'❓ প্রশ্ন',y:.2,x:.25});P.clips.push(OV({sub:'bubble',track:vtrack(1),start:.5,dur:T-.5,text:f.q,size:58,w:.84,side:'left',bg:'#FFFFFF',tx:'#0F172A',x:.5,y:.33,tin:'pop',scale:b.os}));
   tBadge(b,{start:2.4,dur:T-2.4,text:'💡 উত্তর',y:.5,x:.75});P.clips.push(OV({sub:'bubble',track:vtrack(0),start:2.7,dur:T-2.7,text:f.a,size:56,w:.84,side:'right',bg:b.th.acc,tx:b.th.onAcc,typing:true,typeDur:2.2,x:.5,y:.64,tin:'pop',scale:b.os}));
   tText(b,{start:5.5,dur:T-5.5,text:f.ask,size:44,weight:700,color:b.th.tx2,shadow:0,y:.86,tin:'fade'});b.sfx('notify',.5);b.sfx('typing',2.7);return T;}},
 {id:'dua',cat:'isl',ic:'🤲',name:'দোয়া / জিকির',desc:'আরবি দোয়া, বাংলা উচ্চারণ, অর্থ, সূত্র',theme:'forest',
  fields:[['ar','আরবি','textarea','رَبِّ زِدْنِي عِلْمًا'],['pr','বাংলা উচ্চারণ','text','রাব্বি জিদনি ইলমা'],['mn','অর্থ','textarea','হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।'],['ref','সূত্র','text','সূরা ত্বহা · ২০:১১৪'],['arf','আরবি ফন্ট','select','Amiri',[['Amiri','Amiri'],['Reem Kufi','Reem Kufi'],['Aref Ruqaa','Aref Ruqaa'],['Noto Naskh Arabic','Noto Naskh'],['Traditional Arabic','Traditional Arabic']]]],
  build(b){const f=b.f,T=Math.max(10,vEnd(b)+0.8);tBg(b,0,T);tText(b,{start:.2,dur:T-.2,text:'🤲',size:120,y:.16,tin:'pop',shadow:0,loop:'float'});
   tText(b,{start:.6,dur:T-.6,text:f.ar,font:f.arf,weight:700,size:130,color:b.th.acc2,glow:true,glowColor:b.th.acc,y:.33,tin:'blur',tdur:1.2,boxW:.9,lineH:1.5});
   tText(b,{start:1.6,dur:T-1.6,text:'উচ্চারণ: '+f.pr,size:50,weight:700,color:b.th.acc,y:.48,tin:'fade'});tText(b,{start:2.2,dur:T-2.2,text:f.mn,size:66,weight:700,lineH:1.45,y:.6,tin:'words',tdur:1.8,boxW:.84});tText(b,{start:3.6,dur:T-3.6,text:f.ref,size:40,weight:600,color:b.th.tx2,shadow:0,y:.73,tin:'fade'});
   P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start:0,dur:T,w:.11,y:.88,tin:'fade',scale:b.os}));P.clips.push(OV({sub:'leak',track:vtrack(1),start:0,dur:T,amt:.35,speed:.25,color:b.th.acc,color2:b.th.acc2,tin:'fade',tout:'fade'}));if(b.voices.length)tCaps(b,{mode:'karaoke',y:.8,size:54,glow:false,perCard:5});return T;}},
 {id:'greet',cat:'cel',ic:'🌙',name:'শুভেচ্ছা কার্ড',desc:'জুমা মোবারক, ঈদ মোবারক, রমাদান কারীম ইত্যাদি',theme:'gold',
  fields:[['kind','উপলক্ষ','select','jumma',[['jumma','জুমা মোবারক'],['eid','ঈদ মোবারক'],['ramadan','রমাদান কারীম'],['newyear','শুভ নববর্ষ'],['custom','নিজে লিখব']]],['title','বড় লেখা (নিজে লিখলে)','text',''],['msg','বার্তা','textarea','আল্লাহ আমাদের সবাইকে কল্যাণ দান করুন।'],['from','কার পক্ষ থেকে','text','— Gen Z Madrasah পরিবার']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);const K={jumma:['জুমা মোবারক','جُمُعَة مُبَارَكَة','🕌'],eid:['ঈদ মোবারক','عِيد مُبَارَك','🌙'],ramadan:['রমাদান কারীম','رَمَضَان كَرِيم','🌙'],newyear:['শুভ নববর্ষ','','✨'],custom:[f.title||'শুভেচ্ছা','','✨']}[f.kind];
   tBg(b,0,T);P.clips.push(OV({sub:'leak',track:vtrack(1),start:0,dur:T,amt:.5,speed:.3,color:b.th.acc,color2:b.th.acc2,tin:'fade'}));P.clips.push(OV({sub:'confetti',track:vtrack(1),start:.5,dur:T-.5,mode:'rain',n:60,cols:[b.th.acc,b.th.acc2,'#FFFFFF'],tin:'fade',tout:'fade'}));
   tText(b,{start:.2,dur:T-.2,text:K[2],size:180,y:.22,shadow:0,tin:'elastic',loop:'float'});if(K[1])tText(b,{start:.6,dur:T-.6,text:K[1],font:'Amiri',weight:700,size:110,color:b.th.acc2,glow:true,glowColor:b.th.acc,y:.37,tin:'blur'});
   tText(b,{start:1,dur:T-1,text:f.kind==='custom'?(f.title||K[0]):K[0],size:130,color:b.th.tx,color2:b.th.acc,y:.5,tin:'pop',glow:true,glowColor:b.th.acc});tText(b,{start:1.8,dur:T-1.8,text:f.msg,size:56,weight:600,color:b.th.tx2,lineH:1.45,y:.64,tin:'words',tdur:1.6,boxW:.84});
   tText(b,{start:2.8,dur:T-2.8,text:f.from,size:44,weight:700,color:b.th.acc,shadow:0,y:.76,tin:'fade'});tLogos(b,0,T,.9,.1);b.sfx('magic',.6);return T;}},
 {id:'offer',cat:'promo',ic:'🏷',name:'অফার / ডিসকাউন্ট',desc:'আগের দাম কেটে নতুন দাম, সীমিত সময়ের ট্যাগ',theme:'sunset',
  fields:[['head','শিরোনাম','text','বিশেষ অফার!'],['old','আগের দাম','text','৳৪৯৯'],['price','নতুন দাম','text','৳১৯৯'],['tag','ট্যাগ','text','সীমিত সময়'],['line','নিচের লাইন','text','আজই ভর্তি হয়ে নাও'],['btn','বোতামের লেখা','text','＋ এখনই ভর্তি']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.head,size:120,color2:b.th.acc,y:.22,tin:'bounce'});
   P.clips.push(OV({sub:'price',track:vtrack(0),start:.8,dur:T-.8,old:f.old,price:f.price,tag:f.tag,size:170,color:b.th.acc,y:.45,tin:'none',scale:b.os}));
   tText(b,{start:2.4,dur:T-2.4,text:f.line,size:58,weight:700,color:b.th.tx,y:.62,tin:'slideUp'});P.clips.push(OV({sub:'follow',track:vtrack(0),start:3,dur:T-3,label:f.btn,label2:'✓ চলো শুরু করি!',tapAt:1.6,size:60,color:b.th.acc,onColor:b.th.onAcc,y:.75,tin:'pop',scale:b.os}));
   b.sfx('swish',.8);b.sfx('coin',1.5);b.sfx('click',4.6);return T;}},
 {id:'routine',cat:'ann',ic:'🗓',name:'ক্লাস রুটিন / সময়সূচি',desc:'দিন, বিষয় আর সময় — সারি সারি করে',theme:'midnight',
  fields:[['title','শিরোনাম','text','এই সপ্তাহের ক্লাস রুটিন'],['rows','সারি (প্রতি লাইনে: দিন | বিষয় | সময়)','textarea','শনিবার | আরবি ব্যাকরণ | রাত ৮টা\nরবিবার | ইসলামিক স্টাডিজ | রাত ৮টা\nসোমবার | মডেল টেস্ট | রাত ৯টা\nমঙ্গলবার | প্রশ্নোত্তর | রাত ৮টা']],
  build(b){const f=b.f,rows=L(f.rows).slice(0,8).map(r=>r.split('|').map(x=>x.trim()));const T=Math.max(2+rows.length*.45+4,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.title,size:84,color2:b.th.acc,y:.18,tin:'pop',boxW:.88});
   const top=.3,h=Math.min(.085,.55/Math.max(1,rows.length));rows.forEach((r,i)=>{const s=1+i*.45,y=top+i*h;P.clips.push(OV({sub:'shape',shape:'rect',track:vtrack(2),start:s,dur:T-s,w:.88,h:h*.86,y,color:i%2?hexA(b.th.tx,.06):b.th.card,radius:.18,tin:'slideLeft'}));
     tText(b,{start:s+.05,dur:T-s-.05,text:r[0]||'',size:42,weight:800,color:b.th.acc,align:'left',x:.24,y,boxW:.22,shadow:0,tin:'fade'});tText(b,{start:s+.1,dur:T-s-.1,text:r[1]||'',size:42,weight:700,color:b.th.tx,align:'left',x:.53,y,boxW:.36,shadow:0,tin:'fade'});tText(b,{start:s+.15,dur:T-s-.15,text:r[2]||'',size:40,weight:600,color:b.th.tx2,align:'right',x:.82,y,boxW:.22,shadow:0,tin:'fade'});b.sfx('click',s);});return T;}},
 {id:'review',cat:'promo',ic:'⭐',name:'শিক্ষার্থীর মতামত',desc:'আসল মতামত, নাম, রেটিং — বানানো মতামত নয়',theme:'rose',
  fields:[['quote','মতামত (শিক্ষার্থীর নিজের কথা হুবহু)','textarea','এখানে শিক্ষার্থীর আসল মতামত লেখো।'],['name','নাম','text','শিক্ষার্থীর নাম'],['info','পরিচয়','text','ব্যাচ / প্রতিষ্ঠান'],['stars','রেটিং','select','5',[['5','৫'],['4.5','৪.৫'],['4','৪']]],['photo','ছবি (মিডিয়া থেকে, ঐচ্ছিক)','image','']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);P.clips.push(OV({sub:'stars',track:vtrack(1),start:.3,dur:T-.3,val:+f.stars,size:80,color:'#FBBF24',y:.2,tin:'none',scale:b.os}));
   P.clips.push(OV({sub:'bubble',track:vtrack(0),start:.9,dur:T-.9,text:'“'+f.quote+'”',size:56,w:.86,side:'left',bg:'#FFFFFF',tx:'#0F172A',typing:true,typeDur:2.2,y:.42,tin:'pop',scale:b.os}));
   if(f.photo)P.clips.push(OV({sub:'image',asset:f.photo,track:vtrack(1),start:2.8,dur:T-2.8,w:.2,radius:.5,plate:b.th.acc,x:.22,y:.66,tin:'zoom',scale:b.os}));
   tText(b,{start:3,dur:T-3,text:f.name,size:62,align:'left',x:f.photo?.62:.5,y:.64,boxW:f.photo?.5:.86,tin:'slideLeft'});tText(b,{start:3.3,dur:T-3.3,text:f.info,size:40,weight:600,color:b.th.tx2,shadow:0,align:'left',x:f.photo?.62:.5,y:.7,boxW:f.photo?.5:.86,tin:'fade'});b.sfx('sparkle',.3);return T;}},
 {id:'follow',cat:'promo',ic:'👆',name:'ফলো / যোগাযোগ',desc:'সোশ্যাল লিংক, ফলো বোতাম আর QR কোড',theme:'midnight',
  fields:[['head','শিরোনাম','text','আমাদের সাথে থাকো'],['items','সোশ্যাল (ধরন:লেখা, প্রতি লাইনে)','textarea','fb:Gen Z Madrasah\ntg:@ToGenZMadrasah\nwa:01410800313'],['qr','QR কোড দেখাও','select','1',[['1','হ্যাঁ'],['0','না']]]],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T,.12,.16);tText(b,{start:.3,dur:T-.3,text:f.head,size:100,color2:b.th.acc,y:.26,tin:'pop'});
   P.clips.push(OV({sub:'social',track:vtrack(0),start:.8,dur:T-.8,items:f.items,size:50,y:.42,tin:'none',scale:b.os}));P.clips.push(OV({sub:'follow',track:vtrack(0),start:2,dur:T-2,tapAt:1.4,size:58,color:b.th.acc,onColor:b.th.onAcc,y:.57,tin:'pop',scale:b.os}));
   if(f.qr==='1')P.clips.push(OV({sub:'qr',track:vtrack(1),start:3,dur:T-3,w:.3,y:.78,color:b.th.acc,tin:'zoom',scale:b.os}));b.sfx('pop',.8);b.sfx('click',3.4);return T;}},
 {id:'explain',cat:'edu',ic:'👉',name:'স্ক্রিনশট ব্যাখ্যা',desc:'ফোনের ছবিতে তীর আর দাগ দিয়ে দেখানো',theme:'midnight',
  fields:[['title','শিরোনাম','text','এখানে চাপলেই ক্লাস!'],['img','স্ক্রিনশট (মিডিয়া থেকে)','image',''],['c1','প্রথম ব্যাখ্যা','text','১. নিচের মেনু থেকে "ক্লাস"'],['c2','দ্বিতীয় ব্যাখ্যা','text','২. লেকচার বেছে নাও']],
  build(b){const f=b.f,T=Math.max(9,vEnd(b)+0.8);tBg(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:f.title,y:.1,size:56});
   P.clips.push(OV({sub:'phone',track:vtrack(2),start:.4,dur:T-.4,asset:f.img||'',w:.44,x:.33,y:.56,bob:false,tin:'slideUp',scale:b.os}));
   P.clips.push(OV({sub:'scribble',kind:'circle',track:vtrack(1),start:1.6,dur:T-1.6,w:.24,h:.07,x:.33,y:.78,color:'#FBBF24',th:9,tin:'none',scale:b.os}));
   P.clips.push(OV({sub:'arrow',track:vtrack(1),start:1.9,dur:T-1.9,w:.16,curve:.3,th:12,x:.6,y:.72,rot:180,color:'#FBBF24',tin:'none',scale:b.os}));
   tText(b,{start:2.2,dur:T-2.2,text:f.c1,size:42,weight:700,align:'left',x:.8,y:.66,boxW:.3,bg:hexA('#000000',.5),radius:.3,shadow:0,tin:'slideLeft'});
   P.clips.push(OV({sub:'scribble',kind:'underline',track:vtrack(1),start:3.6,dur:T-3.6,w:.28,h:.04,x:.33,y:.42,color:b.th.acc,th:10,tin:'none',scale:b.os}));
   tText(b,{start:3.9,dur:T-3.9,text:f.c2,size:42,weight:700,align:'left',x:.8,y:.4,boxW:.3,bg:hexA('#000000',.5),radius:.3,shadow:0,tin:'slideLeft'});b.sfx('swish',1.6);b.sfx('swish',3.6);return T;}}
);
CATS.splice(1,0,['mine','⭐ আমার']);

/* ================= v3 UI: my templates/themes/styles, trash, guide, inline edit ================= */
/* ---------- gallery items (built-in + mine, minus hidden) ---------- */
function myTplItems(){return PREFS.myTpl.map(d=>({id:'my_'+d.id,cat:'mine',ic:'⭐',name:d.name,desc:`তোমার সেভ করা ডিজাইন · ${fmtT(d.dur,0)}`,theme:null,mine:true,data:d,fields:[],build:b=>buildMine(b,d)}));}
function allTpls(){return TPLS.concat(myTplItems());}
function tplById(id){return allTpls().find(t=>t.id===id);}
function galleryItems(){return allTpls().filter(t=>(GAL.cat==='all'||t.cat===GAL.cat)&&!isHidden('tpl',t.id));}
function buildMine(b,d){const map={};const vt=P.tracks.filter(t=>t.kind==='visual');
  // new visual tracks on top in saved order
  const newTr=d.tracks.filter(t=>t.kind==='visual').map(t=>{const n=Object.assign(deep(t),{id:uid()});map[t.id]=n.id;return n;});
  P.tracks=newTr.concat(P.tracks.filter(t=>t.kind!=='visual'||P.clips.some(c=>c.track===t.id)));
  for(const c of d.clips){const n=deep(c);n.id=uid();if(n.type==='audio'){n.track=pickTrack('audio','sfx');}else n.track=map[c.track]||P.tracks.find(t=>t.kind==='visual').id;P.clips.push(n);}
  if(d.capStyle)for(const c of P.clips)if(c.type==='caption')c.style=Object.assign({},c.style||{},deep(d.capStyle));
  if(d.grade)P.grade=deep(d.grade);return d.dur;}
function saveAsTemplate(){const vis=P.clips.filter(c=>!(c.type==='caption'&&c.link)&&!(c.type==='audio'&&['voice','music'].includes((trackById(c.track)||{}).role)));
  if(!vis.length)return toast('আগে কিছু ডিজাইন বানাও, তারপর টেমপ্লেট হিসেবে রাখো');const name=prompt('টেমপ্লেটের নাম দাও:',P.name||'আমার টেমপ্লেট');if(!name)return;
  const usedTracks=new Set(vis.map(c=>c.track));const cap=P.clips.find(c=>c.type==='caption');
  const d={id:uid(),name,ratio:P.ratio,dur:projDur(),tracks:deep(P.tracks.filter(t=>usedTracks.has(t.id)&&t.kind==='visual')),clips:deep(vis),capStyle:cap?deep(cap.style||{}):null,grade:P.grade?deep(P.grade):null,created:Date.now()};
  try{const c=document.createElement('canvas');const q=150/P.W;c.width=150;c.height=Math.round(P.H*q);renderFrame(c.getContext('2d'),Math.min(projDur()-0.1,Math.max(1.5,projDur()*0.4)),q);d.thumb=c.toDataURL('image/jpeg',.75);}catch(e){}
  RQ&&draw();PREFS.myTpl.unshift(d);savePrefs();toast(`⭐ "${name}" টেমপ্লেট হিসেবে রাখা হলো · গ্যালারির "আমার" অংশে পাবে`,3500);}

/* ---------- my themes ---------- */
function themeEditor(F){const o={n:'আমার থিম',c1:'#0B1020',c2:'#1E3A5F',acc:'#A3E635',tx:'#FFFFFF'};const box=document.createElement('div');box.className='card';box.style.margin='8px 0';
  box.appendChild(form(o,[['text','থিমের নাম','n'],['row','',[['color','ব্যাকগ্রাউন্ড ১','c1'],['color','ব্যাকগ্রাউন্ড ২','c2']]],['row','',[['color','মূল রং','acc'],['color','লেখার রং','tx']]]],{}));
  const b=document.createElement('button');b.className='btn sm pri';b.textContent='＋ থিম রাখো';b.onclick=()=>{const id='my_'+uid();const th={id,n:o.n,mine:1,bg:{grad:'linear',c1:o.c1,c2:o.c2,angle:150,vignette:true},acc:o.acc,acc2:mix(o.acc,'#FFFFFF',.35),tx:o.tx,tx2:mix(o.tx,o.c1,.3),card:mix(o.c1,'#FFFFFF',.07),onAcc:mix(o.acc,'#000000',.82),plate:o.c1};
    THEMES[id]=th;PREFS.myThemes.push(th);savePrefs();GAL.theme=id;renderTplForm();reprev();toast('নতুন থিম যোগ হলো');};box.appendChild(b);F.appendChild(box);}

/* ---------- my text styles ---------- */
const STYLE_KEYS=['font','size','weight','color','color2','bg','bgA','bgMode','radius','bgPad','shadow','stroke','strokeColor','glow','glowColor','ls','lineH','align','boxW','tin','tout','tdur','loop','loopAmt'];
let STYLE_CLIP=null;
function pickStyle(c){const o={};for(const k of STYLE_KEYS)if(c[k]!==undefined)o[k]=deep(c[k]);return o;}
function saveStyle(c){const name=prompt('স্টাইলের নাম:',(c.text||'').slice(0,18)||'আমার স্টাইল');if(!name)return;PREFS.myStyles.unshift({id:uid(),name,style:pickStyle(c),sample:(c.text||'').slice(0,20)});savePrefs();toast('⭐ স্টাইল রাখা হলো · লেখা ট্যাবে "আমার স্টাইল"-এ পাবে');}
function applyStyleTo(c,st){Object.assign(c,deep(st));commit();renderTL();renderInspector();draw();}

/* ---------- trash tab ---------- */
function leftTrash(L){head(L,'ইতিহাস ও ট্র্যাশ','আগের সংস্করণে ফেরা, আর যা মুছেছ বা লুকিয়েছ — সব এখান থেকে ফেরানো যায়।');versionsBox(L);
  const tr=P.trash||[];L.insertAdjacentHTML('beforeend',`<div class="sec">এই প্রজেক্ট থেকে মোছা (${bn(tr.length)})</div>`);
  if(!tr.length)L.insertAdjacentHTML('beforeend','<div class="empty" style="padding:8px">কিছু মোছা হয়নি</div>');
  for(const e of tr){const r=document.createElement('div');r.className='card row trow';const ic={clips:'🎞',track:'☰',asset:'📁',marker:'◆'}[e.kind]||'•';
    r.innerHTML=`<span class="ti">${ic}</span><span class="tl"><b>${esc(e.label||'')}</b><small>${new Date(e.t).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})}</small></span>`;
    const a=document.createElement('button');a.className='btn xs';a.textContent='↩ ফেরাও';a.onclick=()=>restoreTrash(e.id);const x=document.createElement('button');x.className='btn xs danger';x.textContent='✕';x.title='চিরতরে মুছো';x.onclick=()=>{if(confirm('চিরতরে মুছে ফেলবে? আর ফেরানো যাবে না।'))purgeTrash(e.id);};r.append(a,x);L.appendChild(r);}
  const hid=[];for(const [kind,label] of [['tpl','টেমপ্লেট'],['txt','লেখার স্টাইল'],['bg','ব্যাকগ্রাউন্ড'],['sfx','সাউন্ড']])for(const key of PREFS.hidden[kind])hid.push([kind,key,label]);
  L.insertAdjacentHTML('beforeend',`<div class="sec">লুকানো জিনিস (${bn(hid.length)})</div>`);if(!hid.length)L.insertAdjacentHTML('beforeend','<div class="empty" style="padding:8px">কিছু লুকানো নেই</div>');
  for(const [kind,key,label] of hid){const nm=kind==='tpl'?(tplById(key)||{}).name:kind==='sfx'?(SFX_CATS.flatMap(x=>x[1]).find(x=>x[0]===key)||[0,key])[1]:key;const r=document.createElement('div');r.className='card row trow';r.innerHTML=`<span class="ti">🙈</span><span class="tl"><b>${esc(nm||key)}</b><small>${label}</small></span>`;
    const a=document.createElement('button');a.className='btn xs';a.textContent='↩ ফেরাও';a.onclick=()=>{unhideItem(kind,key);renderLeft();toast('ফিরিয়ে আনা হলো');};r.appendChild(a);L.appendChild(r);}
  L.insertAdjacentHTML('beforeend',`<div class="sec">মুছে ফেলা নিজের টেমপ্লেট/স্টাইল/থিম (${bn(PREFS.bin.length)})</div>`);if(!PREFS.bin.length)L.insertAdjacentHTML('beforeend','<div class="empty" style="padding:8px">নেই</div>');
  for(const e of PREFS.bin){const r=document.createElement('div');r.className='card row trow';r.innerHTML=`<span class="ti">${{myTpl:'⭐',myStyles:'🅣',myThemes:'🎨',brands:'🏷',lib:'📚'}[e.kind]||'•'}</span><span class="tl"><b>${esc(e.label)}</b><small>${{myTpl:'টেমপ্লেট',myStyles:'স্টাইল',myThemes:'থিম',brands:'ব্র্যান্ড প্রোফাইল',lib:'লাইব্রেরি'}[e.kind]||''}</small></span>`;
    const a=document.createElement('button');a.className='btn xs';a.textContent='↩ ফেরাও';a.onclick=()=>{PREFS[e.kind].unshift(e.item);if(e.kind==='myThemes')THEMES[e.item.id]=e.item;PREFS.bin=PREFS.bin.filter(x=>x!==e);savePrefs();renderLeft();toast('ফিরিয়ে আনা হলো');};
    const x=document.createElement('button');x.className='btn xs danger';x.textContent='✕';x.onclick=()=>{if(!confirm('চিরতরে মুছবে?'))return;PREFS.bin=PREFS.bin.filter(y=>y!==e);savePrefs();renderLeft();};r.append(a,x);L.appendChild(r);}
  if(tr.length||PREFS.bin.length){const b=document.createElement('button');b.className='btn sm danger';b.style.marginTop='14px';b.textContent='🗑 ট্র্যাশ খালি করো';b.onclick=async()=>{if(!confirm('ট্র্যাশের সব চিরতরে মুছে যাবে। নিশ্চিত?'))return;for(const e of [...(P.trash||[])])await purgeTrash(e.id);PREFS.bin=[];savePrefs();renderLeft();};L.appendChild(b);}}

/* ---------- sound tab v3 ---------- */
function leftSnd(L){head(L,'সাউন্ড','▶ চাপলে শুনবে, ＋ চাপলে প্লেহেডের জায়গায় SFX ট্র্যাকে বসবে। সব সাউন্ড এখানেই তৈরি হয়, ইন্টারনেট লাগে না।');
  for(const [cat,items] of SFX_CATS){const vis=items.filter(x=>!isHidden('sfx',x[0]));if(!vis.length)continue;L.insertAdjacentHTML('beforeend',`<div class="sec">${cat}</div>`);const g=document.createElement('div');g.className='sfxg';
    for(const [k,n,e] of vis){const d=document.createElement('div');d.className='sfxi';d.innerHTML=`<span class="se">${e}</span><span class="sn">${n}</span>`;const p=document.createElement('button');p.className='btn xs';p.textContent='▶';p.title='শোনো';p.onclick=ev=>{ev.stopPropagation();previewSfx(k);};
      const a=document.createElement('button');a.className='btn xs pri';a.textContent='＋';a.title='টাইমলাইনে বসাও';a.onclick=async ev=>{ev.stopPropagation();await addSfx(k);toast(n+' বসল');};d.append(p,a,hideX('sfx',k,n,()=>renderLeft()));g.appendChild(d);}L.appendChild(g);}
  L.insertAdjacentHTML('beforeend','<div class="sec">মিউজিক</div><div class="hint">তোমার মিউজিক ফাইল যোগ করো — ভয়েস চলার সময় নিজে থেকে আস্তে হবে।</div>');
  const b=document.createElement('button');b.className='btn sm';b.style.marginTop='10px';b.textContent='＋ মিউজিক ফাইল যোগ';b.onclick=()=>{UI.nextRole='music';$('#fMedia').click();};L.appendChild(b);
  L.appendChild(document.createElement('div')).className='hr';
  L.appendChild(form(P,[['toggle','অটো-ডাকিং (ভয়েসে মিউজিক আস্তে)','duck.on'],['range','কতটা আস্তে','duck.level',{min:0,max:1,step:.01,def:.25,fmt:pct}]],{done:()=>{commit();restartPlay();}}));}

/* ---------- guide ---------- */
const GUIDE=[
 ['🚀','৫ ধাপে প্রথম ভিডিও','১) ওপরের <b>✨ টেমপ্লেট</b> থেকে একটা ধরন বাছো, লেখা বদলাও, "এই ডিজাইন বসাও"। ২) ভয়েস থাকলে <b>মিডিয়া</b>তে যোগ করো। ৩) <b>ক্যাপশন</b> ট্যাবে স্ক্রিপ্ট দিয়ে Space চেপে সময় বসাও। ৪) প্রিভিউতে যেকোনো জিনিসে ক্লিক করে ডান পাশে বদলাও। ৫) <b>ডাউনলোড</b> চাপো।'],
 ['🖼','মিডিয়া','ভয়েস, মিউজিক, ছবি, ভিডিও যোগ করার জায়গা। ক্লিক করলে প্লেহেডে বসে, টেনে টাইমলাইনে ছাড়া যায়।'],
 ['💬','ক্যাপশন','ভয়েসের সাথে লেখা মেলানো। স্ক্রিপ্ট দাও → ভাগ করো → ট্যাপ করে সময় বসাও। ভয়েস কাটলে/সরালে লেখাও মিলে থাকে।'],
 ['🅣','লেখা','যেকোনো সময়ে যেকোনো লেখা। তৈরি স্টাইল, আর নিজের স্টাইল সেভ করে রাখা যায়। প্রিভিউতে ডাবল-ক্লিক করে সরাসরি লেখা বদলাও।'],
 ['🎙','রেকর্ড','মাইক দিয়ে ভয়েস রেকর্ড। "ভয়েস-ওভার" চালু করলে ভিডিও দেখতে দেখতে বলা যায়।'],
 ['✨','এলিমেন্ট','লোগো, CTA, কুইজ, কাউন্টার, টাইমার, অডিওগ্রাম, ফোন মকআপ, তীর, হাতে আঁকা দাগ, কথার বাবল, চেকলিস্ট, রেটিং, দাম, সোশ্যাল, ফলো বোতাম, QR, ফ্রেম, কনফেটি, টিকার, গ্রেইন, লাইট লিক, ঝাপসা বক্স, স্টিকার।'],
 ['🎨','ব্যাকগ্রাউন্ড','এক রং, গ্রেডিয়েন্ট, চলমান আলো, নকশা (ডট, গ্রিড, জ্যামিতিক)।'],
 ['🔊','সাউন্ড','২৮টা সাউন্ড ইফেক্ট ৫ ভাগে। ▶ শোনো, ＋ বসাও। মিউজিক দিলে ভয়েসে আস্তে হয়।'],
 ['📐','টেমপ্লেট','২৭ ধরনের তৈরি ডিজাইন + নিজের সেভ করা টেমপ্লেট। ৮+ থিম, নিজের থিমও বানানো যায়।'],
 ['🏷','ব্র্যান্ড','নাম, নম্বর, দাম, লিংক একবার লেখো — সব CTA-তে বসে যায়।'],
 ['🗑','ট্র্যাশ','মোছা অংশ, ট্র্যাক, ফাইল, লুকানো টেমপ্লেট/সাউন্ড/স্টাইল — সব এখান থেকে ফেরানো যায়।'],
 ['⚙','ডান পাশ (সেটিংস)','যা বেছে নেবে তার সব সেটিংস: সময়, লেখা, রং, অ্যানিমেশন (ঢোকা/বের হওয়া/লুপ), ফিল্টার, অবস্থান। কিছু না বাছলে পুরো প্রজেক্টের সেটিংস ও কালার গ্রেড।'],
 ['🎞','টাইমলাইন','টেনে সরাও, কিনারা টেনে ছোট-বড় করো, S চেপে কাটো, Delete-এ মোছো (ট্র্যাশে যায়)। 👁 লুকাও, 🔊 মিউট, S একা শোনো, 🔒 লক।'],
 ['⬇','ডাউনলোড','ভিডিও, শব্দ ছাড়া ভিডিও, অডিও, আলাদা ট্র্যাক, স্ক্রিপ্ট, সাবটাইটেল, কভার, প্রজেক্ট — আলাদা বা একসাথে ZIP।'],
 ['⭐','নিজের টেমপ্লেট','ওপরের ⭐ বোতাম: এখনকার ডিজাইন টেমপ্লেট হিসেবে রাখো, পরে যেকোনো ভয়েসে বসাও।']];
function openGuide(){$('#mKeysB').innerHTML=`<h2>❓ গাইড — কোনটার কী কাজ <button class="btn ic sm mx" onclick="$('#mKeys').classList.remove('show')">✕</button></h2><div class="guide">${GUIDE.map(([i,t,d])=>`<div class="gi"><div class="gic">${i}</div><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div><div class="hint" style="margin-top:12px">কীবোর্ড শর্টকাট দেখতে <span class="kbd">?</span> চাপো। প্রতিটা বোতামের ওপর মাউস রাখলে ছোট ব্যাখ্যা দেখায়।</div>`;$('#mKeys').classList.add('show');}

/* ---------- inline text editing on canvas ---------- */
function inlineEdit(c){const b=BOX[c.id];if(!b)return;const vb=$('#vbox'),s=vb.clientWidth/P.W;let ta=$('#inlineTA');if(ta)ta.remove();ta=document.createElement('textarea');ta.id='inlineTA';ta.value=c.text||'';
  const w=Math.max(160,b.w*s+20),h=Math.max(50,b.h*s+20);Object.assign(ta.style,{left:(b.cx*s-w/2)+'px',top:(b.cy*s-h/2)+'px',width:w+'px',height:h+'px',fontFamily:`'${c.font||'Noto Sans Bengali'}','Noto Sans Bengali'`,fontWeight:c.weight||800,fontSize:Math.max(12,(c.size||90)*s*(c.scale??1))+'px',textAlign:c.align||'center',color:c.color||'#fff'});
  vb.appendChild(ta);ta.focus();ta.select();const orig=c.text;c._editing=true;draw();
  ta.oninput=()=>{c.text=ta.value;};let fin=false;const done=ok=>{if(fin)return;fin=true;c._editing=false;if(!ok)c.text=orig;ta.remove();commit();renderTL();renderInspector();draw();};
  ta.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')done(false);if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))done(true);};ta.onblur=()=>done(true);}

/* ---------- layer order ---------- */
function moveLayer(c,dir){const vt=P.tracks.filter(t=>t.kind===(c.type==='audio'?'audio':'visual'));const i=vt.findIndex(t=>t.id===c.track);const j=i+dir;
  if(j<0){const nt={id:uid(),kind:'visual',name:'ভিজ্যুয়াল '+bn(vt.length+1)};P.tracks.unshift(nt);c.track=nt.id;}else if(j>=vt.length)return toast('এটাই সবচেয়ে পেছনে');else c.track=vt[j].id;
  commit();renderTL();draw();toast(dir<0?'⬆ সামনে আনা হলো':'⬇ পেছনে নেওয়া হলো');}

/* ================= v4: mobile, versions, fullscreen, wake lock, fixes ================= */
const isMobile=()=>window.matchMedia('(max-width: 900px)').matches;
UI.mpanel=UI.mpanel||'tools';
function setMPanel(k){UI.mpanel=k;setTimeout(mSelChip,0);document.body.dataset.mp=k;$$('#mnav button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  if(k==='tl')requestAnimationFrame(()=>{renderTL();updatePlayhead();});if(k==='set')renderInspector();if(k==='tools')renderLeft();requestAnimationFrame(fitStage);}
function buildMNav(){const n=document.createElement('nav');n.id='mnav';
  n.innerHTML=[['tools','🧰','টুলস'],['tl','🎞','টাইমলাইন'],['set','⚙','সেটিংস'],['tpl','✨','টেমপ্লেট'],['exp','⬇','ডাউনলোড']].map(([k,i,l])=>`<button data-k="${k}"><span>${i}</span><small>${l}</small></button>`).join('');
  n.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(k==='tpl')return openGallery();if(k==='exp')return openExport();setMPanel(k);};$('#app').appendChild(n);setMPanel(UI.mpanel);}

/* ---------- versions (restore points) ---------- */
async function getVersions(){return (await idbGet('kv','versions'))||[];}
async function saveVersion(label,auto){const v=await getVersions();const snap=snapshot();if(v[0]&&v[0].snap===snap)return auto?null:toast('কোনো পরিবর্তন নেই, আগের সংস্করণই আছে');
  v.unshift({id:uid(),t:Date.now(),label:label||(auto?'অটো':'হাতে রাখা'),name:P.name,dur:projDur(),snap,auto:!!auto});const keep=v.filter(x=>!x.auto).slice(0,30).concat(v.filter(x=>x.auto).slice(0,15)).sort((a,b)=>b.t-a.t);
  await idbPut('kv','versions',keep);if(!auto)toast('📸 সংস্করণ রাখা হলো · ট্র্যাশ ট্যাবের "সংস্করণ ইতিহাস"-এ পাবে');if(UI.tab==='trash')renderLeft();}
async function restoreVersion(id){const v=(await getVersions()).find(x=>x.id===id);if(!v)return;if(!confirm('এই সংস্করণে ফিরবে? এখনকার অবস্থাও একটা সংস্করণ হিসেবে রেখে দেওয়া হবে।'))return;await saveVersion('ফেরার আগে',false);
  stop();P=JSON.parse(v.snap);markTrashedAssets();commit();setRatio(P.ratio,true);renderAll();toast('🕘 সংস্করণে ফেরা হলো');}
async function deleteVersion(id){const v=(await getVersions()).filter(x=>x.id!==id);await idbPut('kv','versions',v);renderLeft();}
setInterval(()=>{if(P&&P.clips.length&&!UI.exporting)saveVersion('অটো',true);},3*60*1000);
async function versionsBox(L){const v=await getVersions();const box=document.createElement('div');box.innerHTML=`<div class="sec">🕘 সংস্করণ ইতিহাস (${bn(v.length)})</div><div class="hint" style="margin-bottom:8px">প্রতি ৩ মিনিটে নিজে থেকে রাখা হয়। বড় কিছু বদলানোর আগে হাতে রেখে দাও।</div>`;
  const b=document.createElement('button');b.className='btn sm pri';b.textContent='📸 এখনকার অবস্থা রাখো';b.onclick=()=>{const l=prompt('সংস্করণের নাম (ঐচ্ছিক):','');saveVersion(l||'হাতে রাখা');};box.appendChild(b);
  for(const x of v.slice(0,25)){const r=document.createElement('div');r.className='card row trow';r.style.marginTop='6px';const d=new Date(x.t);
    r.innerHTML=`<span class="ti">${x.auto?'⏱':'📸'}</span><span class="tl"><b>${esc(x.label)} · ${esc(x.name||'')}</b><small>${d.toLocaleDateString('bn-BD',{day:'numeric',month:'short'})} ${d.toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})} · ${fmtT(x.dur,0)}</small></span>`;
    const a=document.createElement('button');a.className='btn xs';a.textContent='↩ ফেরো';a.onclick=()=>restoreVersion(x.id);const del=document.createElement('button');del.className='btn xs danger';del.textContent='✕';del.onclick=()=>{if(confirm('এই সংস্করণ মুছবে?'))deleteVersion(x.id);};r.append(a,del);box.appendChild(r);}
  L.insertBefore(box,L.children[2]||null);}

/* ---------- fullscreen preview ---------- */
function toggleFS(){const el=$('#stage');if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast('পূর্ণ স্ক্রিন চালু করা যায়নি'));else toast('এই ব্রাউজারে পূর্ণ স্ক্রিন নেই');}
document.addEventListener('fullscreenchange',()=>setTimeout(fitStage,60));

/* ---------- wake lock during export / record ---------- */
let WAKE=null;async function wakeOn(){try{if('wakeLock' in navigator)WAKE=await navigator.wakeLock.request('screen');}catch(e){}}
function wakeOff(){try{WAKE&&WAKE.release();}catch(e){}WAKE=null;}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&EXP)toast('⚠ ভিডিও বানানোর সময় এই ট্যাব/স্ক্রিন খোলা রাখো',4000);});

/* ---------- touch helpers: long-press menu & double-tap ---------- */
let LP=null;
function longPress(e,fn){if(e.pointerType!=='touch')return;clearTimeout(LP);const x=e.clientX,y=e.clientY;LP=setTimeout(()=>{LP=null;fn({clientX:x,clientY:y});if(navigator.vibrate)navigator.vibrate(15);},520);
  const cancel=ev=>{if(!ev||Math.hypot(ev.clientX-x,ev.clientY-y)>8||ev.type!=='pointermove'){clearTimeout(LP);removeEventListener('pointermove',cancel);removeEventListener('pointerup',cancel);}};addEventListener('pointermove',cancel);addEventListener('pointerup',cancel);}
const TAPS={};function doubleTap(id){const now=Date.now(),last=TAPS[id]||0;TAPS[id]=now;return now-last<380;}

/* floating 'edit selected' chip on mobile */
function mSelChip(){let b=$('#mselchip');if(!b){b=document.createElement('button');b.id='mselchip';b.textContent='⚙ বদলাও';b.onclick=()=>setMPanel('set');$('#stage').appendChild(b);}
  b.style.display=isMobile()&&UI.sel.size&&UI.mpanel!=='set'?'flex':'none';}
