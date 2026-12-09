/* ================= v6: voice studio — enhance, noise reduction, effects, speech-to-text ================= */
const VFX=[['enhance','✨','স্টুডিও ভয়েস','এক চাপে পরিষ্কার, ভরাট, সমান আওয়াজ'],['denoise','🔇','নয়েজ কমাও','কথার ফাঁকের হিস-গুনগুন কমায়'],['radio','📻','রেডিও','পুরনো রেডিওর মতো'],['phone','☎','ফোন কল','ফোনে কথা বলার মতো'],['echo','🔁','ইকো','প্রতিধ্বনি'],['hall','🏛','হল / মসজিদ','বড় ঘরের গমগমে আওয়াজ'],['robot','🤖','রোবট','যান্ত্রিক কণ্ঠ'],['mega','📢','মেগাফোন','মাইকে ঘোষণার মতো'],['deep','🐻','গভীর','গলা মোটা'],['high','🐿','চিকন','গলা চিকন']];
const VFX_NAME=Object.fromEntries(VFX.map(x=>[x[0],x[2]]));
function normBuf(buf,db=-1){let m=0;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>m)m=v;}}if(m<1e-5)return buf;const k=Math.pow(10,db/20)/m;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=k;}return buf;}
async function offline(buf,build,len){const ctx=new OfflineAudioContext(buf.numberOfChannels,len||buf.length,buf.sampleRate);const src=ctx.createBufferSource();src.buffer=buf;const out=build(ctx,src);out.connect(ctx.destination);src.start();return await ctx.startRendering();}
const bq=(ctx,type,f,g=0,Q=0.8)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.gain.value=g;b.Q.value=Q;return b;};
const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1];};
function shaper(ctx,k){const s=ctx.createWaveShaper();const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}s.curve=c;s.oversample='2x';return s;}
function impulse(ctx,sec,decay){const sr=ctx.sampleRate,n=Math.round(sr*sec),b=ctx.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
function gateBuf(buf,amountDb=-22){const sr=buf.sampleRate,win=Math.max(32,Math.round(sr*0.02)),nch=buf.numberOfChannels,len=buf.length,nw=Math.ceil(len/win);
  const rms=new Float32Array(nw);for(let w=0;w<nw;w++){let s=0,n=0;for(let c=0;c<nch;c++){const d=buf.getChannelData(c);for(let i=w*win;i<Math.min(len,(w+1)*win);i++){s+=d[i]*d[i];n++;}}rms[w]=Math.sqrt(s/Math.max(1,n));}
  const sorted=[...rms].filter(x=>x>1e-6).sort((a,b)=>a-b);if(!sorted.length)return buf;const floor=sorted[Math.floor(sorted.length*0.12)]||1e-4,open=floor*3.2,close=floor*1.6,gmin=Math.pow(10,amountDb/20);
  const g=new Float32Array(nw);let cur=gmin;const att=Math.exp(-1/(0.005*sr/win)),rel=Math.exp(-1/(0.12*sr/win));
  for(let w=0;w<nw;w++){const r=rms[w];let tgt=r>=open?1:r<=close?gmin:gmin+(1-gmin)*(r-close)/(open-close);
    // look-ahead: open a little before speech starts
    for(let j=1;j<=3&&w+j<nw;j++)if(rms[w+j]>=open)tgt=Math.max(tgt,0.7);
    cur=tgt>cur?tgt+(cur-tgt)*att:tgt+(cur-tgt)*rel;g[w]=cur;}
  for(let c=0;c<nch;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++){const p=i/win-0.5,w0=Math.max(0,Math.floor(p)),w1=Math.min(nw-1,w0+1),f=clamp(p-w0,0,1);d[i]*=g[w0]+(g[w1]-g[w0])*f;}}return buf;}
async function pitchShift(buf,p){// resample (changes pitch+tempo) then stretch back to the same length (keeps the new pitch)
  const res=await offline(buf,(ctx,src)=>{src.playbackRate.value=p;return src;},Math.ceil(buf.length/p));const tmp={id:'ps'+uid(),buf:res};const out=stretched(tmp,1/p);delete STRETCH[tmp.id+'@'+(1/p).toFixed(3)];
  const b=new AudioBuffer({length:buf.length,numberOfChannels:buf.numberOfChannels,sampleRate:buf.sampleRate});for(let c=0;c<buf.numberOfChannels;c++){const d=out.getChannelData(Math.min(c,out.numberOfChannels-1));b.copyToChannel(d.subarray(0,Math.min(d.length,buf.length)),c);}return b;}
async function processVoice(buf,k){
  switch(k){
  case'enhance':{const o=await offline(buf,(ctx,src)=>{const cp=ctx.createDynamicsCompressor();cp.threshold.value=-26;cp.knee.value=6;cp.ratio.value=3.5;cp.attack.value=0.004;cp.release.value=0.18;const g=ctx.createGain();g.gain.value=1.7;
      return chain(src,bq(ctx,'highpass',85,0,0.7),bq(ctx,'peaking',250,-3,1),bq(ctx,'peaking',3400,4,0.9),bq(ctx,'highshelf',9000,2.5),cp,g);});return normBuf(o,-1);}
  case'denoise':{const o=await offline(buf,(ctx,src)=>chain(src,bq(ctx,'highpass',80,0,0.7),bq(ctx,'lowpass',11000,0,0.7)));return normBuf(gateBuf(o,-24),-1.5);}
  case'radio':return normBuf(await offline(buf,(ctx,src)=>chain(src,bq(ctx,'highpass',500,0,0.9),bq(ctx,'lowpass',3200,0,0.9),bq(ctx,'peaking',1500,6,1),shaper(ctx,6))),-2);
  case'phone':return normBuf(await offline(buf,(ctx,src)=>{const cp=ctx.createDynamicsCompressor();cp.threshold.value=-30;cp.ratio.value=6;return chain(src,bq(ctx,'highpass',420,0,1),bq(ctx,'lowpass',3000,0,1),cp);}),-2);
  case'mega':return normBuf(await offline(buf,(ctx,src)=>chain(src,bq(ctx,'highpass',700,0,1),bq(ctx,'lowpass',4200,0,1),bq(ctx,'peaking',2000,8,1.2),shaper(ctx,28))),-3);
  case'echo':return normBuf(await offline(buf,(ctx,src)=>{const mix=ctx.createGain();const d=ctx.createDelay(2);d.delayTime.value=0.27;const fb=ctx.createGain();fb.gain.value=0.38;const wet=ctx.createGain();wet.gain.value=0.45;src.connect(mix);src.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(mix);return mix;}),-1);
  case'hall':return normBuf(await offline(buf,(ctx,src)=>{const mix=ctx.createGain();const cv=ctx.createConvolver();cv.buffer=impulse(ctx,2.6,2.8);const wet=ctx.createGain();wet.gain.value=0.42;src.connect(mix);src.connect(cv);cv.connect(wet);wet.connect(mix);return mix;}),-1);
  case'robot':return normBuf(await offline(buf,(ctx,src)=>{const g=ctx.createGain();g.gain.value=0;const osc=ctx.createOscillator();osc.frequency.value=52;osc.type='sine';osc.connect(g.gain);osc.start();const mix=ctx.createGain();const dry=ctx.createGain();dry.gain.value=0.25;src.connect(g);g.connect(mix);src.connect(dry);dry.connect(mix);return chain(mix,bq(ctx,'peaking',1200,4,1));}),-1);
  case'deep':return normBuf(await pitchShift(buf,0.84),-1);
  case'high':return normBuf(await pitchShift(buf,1.25),-1);}
  return buf;}
async function applyVoiceFx(c,k){const a=A[c.asset];if(!a||a.kind!=='audio'||!a.buf)return toast('এটা শুধু অডিও ফাইলে কাজ করে (ভিডিওর শব্দে হলে আগে "শব্দ আলাদা অডিও করো")');
  busy(true,`${VFX_NAME[k]} — কাজ চলছে…`);await sleep(30);
  try{if(!(await idbGet('kv','orig:'+a.id)))await idbPut('kv','orig:'+a.id,{meta:{id:a.id,kind:a.kind,name:a.name,mime:a.mime,added:a.added},blob:a.blob});
    const nb=await processVoice(a.buf,k);await replaceAssetBuffer(a.id,nb);a.fx=(a.fx||[]).concat(k);P.vfx=P.vfx||{};P.vfx[a.id]=a.fx;commit();renderTL();renderInspector();draw();
    toast(`✓ ${VFX_NAME[k]} হলো — ভালো না লাগলে "↩ আসল ভয়েস" চাপো`,3500);}catch(e){console.error(e);toast('করা যায়নি: '+e.message);}finally{busy(false);}}
async function replaceAssetBuffer(id,nb){const a=A[id];const blob=wavBlob(nb);try{URL.revokeObjectURL(a.url);}catch(e){}a.blob=blob;a.buf=nb;a.dur=nb.duration;a.peaks=peaksOf(nb);a.url=URL.createObjectURL(blob);a.mime='audio/wav';
  for(const key of Object.keys(STRETCH))if(key.startsWith(id+'@'))delete STRETCH[key];for(const key of Object.keys(a))if(/^bars/.test(key))delete a[key];
  await idbPut('assets',id,{meta:{id,kind:a.kind,name:a.name,mime:a.mime,added:a.added},blob});}
async function restoreVoice(c){const a=A[c.asset];const r=a&&await idbGet('kv','orig:'+a.id);if(!r)return toast('আসল ভয়েস পাওয়া যায়নি');busy(true,'আসল ভয়েস ফেরানো হচ্ছে…');
  try{const tmp=await loadAsset(Object.assign({},r.meta,{id:a.id}),r.blob);for(const key of Object.keys(STRETCH))if(key.startsWith(a.id+'@'))delete STRETCH[key];await idbPut('assets',a.id,{meta:r.meta,blob:r.blob});tmp.fx=[];if(P.vfx)delete P.vfx[a.id];commit();renderTL();renderInspector();draw();toast('↩ আসল ভয়েসে ফেরা হলো');}finally{busy(false);}}
function inspVoice6(R,c){if(c.type!=='audio')return;const a=A[c.asset];if(!a)return;const box=document.createElement('div');
  box.innerHTML=`<div class="hint" style="margin-bottom:8px">পুরো ফাইলে লাগে (এই ফাইলের সব অংশে)। ক্যাপশনের সময় ঠিক থাকে।${(a.fx||[]).length?`<br>এখন লাগানো: <b>${a.fx.map(k=>VFX_NAME[k]).join(' → ')}</b>`:''}</div>`;
  const g=document.createElement('div');g.className='vtools';for(const [k,ic,l,d] of VFX){const b=document.createElement('button');b.innerHTML=`<b>${ic} ${l}</b><small>${d}</small>`;b.onclick=()=>applyVoiceFx(c,k);g.appendChild(b);}box.appendChild(g);
  const r=document.createElement('div');r.className='chips';const rb=document.createElement('button');rb.className='btn sm';rb.textContent='↩ আসল ভয়েসে ফেরো';rb.onclick=()=>restoreVoice(c);r.appendChild(rb);
  const pv=document.createElement('button');pv.className='btn sm';pv.textContent='▶ শোনো';pv.onclick=()=>{seek(c.start);play();};r.appendChild(pv);box.appendChild(r);
  const d=details('🎚 ভয়েস স্টুডিও',box,true);const first=R.querySelector('details.grp');R.insertBefore(d,first?first.nextSibling:null);}

/* ---------- speech to text (বলে লেখা) ---------- */
const SRC_=window.SpeechRecognition||window.webkitSpeechRecognition;
const DICT={on:false,r:null,parts:[],interim:'',keep:false,mode:null,done:null};
const DLANGS=[['bn-BD','বাংলা'],['en-US','English'],['ar-SA','العربية']];
function dictStart(mode,onFinal){if(!SRC_){toast('এই ব্রাউজারে "বলে লেখা" নেই — Chrome ব্যবহার করো',3500);return false;}
  if(!navigator.onLine)toast('⚠ "বলে লেখা"র জন্য ইন্টারনেট লাগে',3000);
  const r=new SRC_();r.lang=UI.dictLang||'bn-BD';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;DICT.r=r;DICT.on=true;DICT.keep=true;DICT.mode=mode;DICT.interim='';
  r.onresult=e=>{let im='';for(let i=e.resultIndex;i<e.results.length;i++){const res=e.results[i];if(res.isFinal){const t=res[0].transcript.trim();if(t)onFinal(t);}else im+=res[0].transcript;}DICT.interim=im;dictPaint();};
  r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){DICT.keep=false;toast('মাইক/বলে-লেখার অনুমতি পাওয়া যায়নি',3500);}else if(e.error==='network'){DICT.keep=false;toast('বলে লেখার জন্য ইন্টারনেট লাগে',3500);}else if(e.error==='audio-capture'){DICT.keep=false;toast('মাইক অন্য কাজে ব্যস্ত — এই ফোনে রেকর্ড আর বলে-লেখা একসাথে হচ্ছে না',4500);}};
  r.onend=()=>{if(DICT.keep&&DICT.on){try{r.start();}catch(e){}}else{DICT.on=false;dictPaint();if(DICT.done){const f=DICT.done;DICT.done=null;f();}}};
  try{r.start();}catch(e){toast('শুরু করা যায়নি');return false;}dictPaint();return true;}
function dictStop(){return new Promise(res=>{if(!DICT.r||!DICT.on)return res();DICT.keep=false;DICT.done=res;try{DICT.r.stop();}catch(e){res();}setTimeout(res,2500);});}
function dictPaint(){const el=$('#dictLive');if(!el)return;const fin=DICT.mode==='rec'?DICT.parts.map(p=>p.text).join(' '):'';el.innerHTML=(fin?esc(fin)+' ':'')+(DICT.interim?`<i>${esc(DICT.interim)}</i>`:'')||(DICT.on?'<i>বলো… শুনছি 👂</i>':'');const b=$('#dictBtn');if(b){b.textContent=DICT.on?'⏹ থামাও':'🗣 বলে লেখো';b.classList.toggle('pri',!DICT.on);}}
function dictLangChips(){return `<div class="chips" id="dictLang" style="margin:6px 0">${DLANGS.map(([k,l])=>`<button class="chip ${(UI.dictLang||'bn-BD')===k?'on':''}" data-l="${k}">${l}</button>`).join('')}</div>`;}
function bindDictLang(root){const d=root.querySelector('#dictLang');if(d)d.onclick=e=>{const l=e.target.dataset.l;if(!l)return;UI.dictLang=l;d.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.l===l));};}

// caption tab: dictate the script
function leftCaption(L){leftCaption0(L);const ta=L.querySelector('textarea.in');if(!ta)return;const box=document.createElement('div');box.className='dict';
  box.innerHTML=`<div class="row" style="justify-content:space-between"><b>🗣 বলে বলে স্ক্রিপ্ট লেখো</b><button class="btn sm pri" id="dictBtn">🗣 বলে লেখো</button></div>${dictLangChips()}<div class="live" id="dictLive"></div><div class="hint">মাইকে বলো — লেখা ওপরের স্ক্রিপ্টে বসবে। তারপর "ভাগ করে অংশ বানাও"। (Chrome, ইন্টারনেট লাগে)</div>`;
  ta.parentElement.after(box);bindDictLang(box);
  $('#dictBtn').onclick=async()=>{if(DICT.on){await dictStop();return;}DICT.parts=[];dictStart('script',t=>{ta.value=(ta.value.trim()+' '+t).trim()+(/[।?!]$/.test(t)?'':'');ta.dispatchEvent(new Event('input'));});};dictPaint();}

// record tab: live transcript → caption linked to the new recording
function leftRec(L){leftRec0(L);UI.recOpt=UI.recOpt||{};if(UI.recOpt.dict===undefined)UI.recOpt.dict=!!SRC_;
  const box=document.createElement('div');box.className='dict';box.innerHTML=`<label class="sw" style="margin-bottom:4px"><input type="checkbox" id="recDict" ${UI.recOpt.dict?'checked':''}><i></i><b>🗣 রেকর্ডের সাথে লেখাও বানাও (অটো ক্যাপশন)</b></label>${dictLangChips()}<div class="live" id="dictLive"></div><div class="hint">বলার সাথে সাথে লেখা তৈরি হবে, রেকর্ড শেষে ক্যাপশন হিসেবে ভয়েসের সাথে বসে যাবে। পরে ক্যাপশন ট্যাবে ভুল ঠিক করে ট্যাপ করে সময় মিলিয়ে নিও। ${SRC_?'':'<b style="color:var(--amber)">এই ব্রাউজারে নেই — Chrome লাগবে।</b>'} (ইন্টারনেট লাগে; কিছু ফোনে রেকর্ড আর বলে-লেখা একসাথে চলে না)</div>`;
  const card=L.querySelector('.card');(card||L.firstChild).after(box);bindDictLang(box);box.querySelector('#recDict').onchange=e=>{UI.recOpt.dict=e.target.checked;};dictPaint();
  // voice tools for recordings
  const ids=Object.keys(A).filter(id=>A[id].kind==='audio'&&/^রেকর্ড/.test(A[id].name)&&!A[id].trashed);if(ids.length){const h=document.createElement('div');h.className='hint';h.style.marginTop='8px';h.innerHTML='💡 টাইমলাইনে রেকর্ডটা বেছে নিলে <b>🎚 ভয়েস স্টুডিও</b> পাবে — স্টুডিও ভয়েস, নয়েজ কমানো, ইকো…';L.appendChild(h);}}
function recStart6(){DICT.parts=[];if(!UI.recOpt||!UI.recOpt.dict||!SRC_)return;dictStart('rec',t=>{DICT.parts.push({text:t,end:(performance.now()-REC.t0)/1000});dictPaint();});}
function recStop6(){if(DICT.on)DICT.stopAt=(performance.now()-REC.t0)/1000;}
async function afterRec6(assetId){if(!DICT.on&&!DICT.parts.length)return;await dictStop();const parts=DICT.parts.slice();DICT.parts=[];if(!parts.length){toast('কোনো কথা ধরা যায়নি — ক্যাপশন ট্যাবে নিজে লিখে নিও',3500);return;}
  const a=A[assetId];if(!a)return;const regsAll=speechRegions(a,0,a.dur,{db:-34,minSil:.2,pad:0})||[[0,a.dur]];const segs=[];let prev=regsAll.length?regsAll[0][0]:0;
  for(const p of parts){const end=clamp(p.end-0.45,prev+0.3,a.dur);const words=splitScript(p.text,UI.splitMode||'w2');let regs=regsAll.map(r=>[Math.max(r[0],prev),Math.min(r[1],end)]).filter(r=>r[1]-r[0]>0.05);if(!regs.length)regs=[[prev,end]];
    const span=regs.reduce((s,r)=>s+r[1]-r[0],0);const w=words.map(x=>Math.max(1,graphemes(x).length));const tot=w.reduce((s,x)=>s+x,0);let acc=0;
    words.forEach((x,i)=>{let pos=acc/tot*span;let t=regs[0][0];for(const r of regs){const L2=r[1]-r[0];if(pos<=L2+1e-6){t=r[0]+pos;break;}pos-=L2;}segs.push({t:+t.toFixed(2),text:x,key:false});acc+=w[i];});prev=end;}
  const c={id:uid(),type:'caption',track:capTrack(),link:assetId,start:0,dur:0,segs,script:parts.map(p=>p.text).join(' '),style:{}};P.clips=P.clips.filter(x=>!(x.type==='caption'&&x.link===assetId));P.clips.push(c);
  UI.capAsset=assetId;UI.capClip=c.id;commit();renderTL();draw();toast(`🗣 লেখাও তৈরি — ${bn(segs.length)}টি অংশ। ক্যাপশন ট্যাবে ভুল থাকলে ঠিক করো`,4500);}
