/* ================= v6: new shell — menus, studio themes, mobile sheets & dock, gestures ================= */
const STUDIO_VER='6.2';
const UI_THEMES=[['dark','রাত','linear-gradient(135deg,#06080E,#141A26 60%,#A3E635)'],['midnight','নীল রাত','linear-gradient(135deg,#050A17,#11203F 60%,#38BDF8)'],['forest','সবুজ','linear-gradient(135deg,#040D08,#0F2418 60%,#4ADE80)'],['rose','গোলাপি','linear-gradient(135deg,#0B0712,#1E1430 60%,#F472B6)'],['light','দিন (সাদা)','linear-gradient(135deg,#FFFFFF,#E8EDF4 60%,#65A30D)']];
function applyUiTheme(k){k=k||'dark';document.documentElement.dataset.ui=k;try{localStorage.setItem('gzs-ui',k);}catch(e){}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--top1').trim()||'#07090F';if(P)drawRuler&&setTimeout(()=>{try{drawRuler();}catch(e){}},30);}
try{applyUiTheme(localStorage.getItem('gzs-ui')||'dark');}catch(e){applyUiTheme('dark');}
function openUiTheme(){const cur=document.documentElement.dataset.ui||'dark';$('#mKeysB').innerHTML=`<h2>🎨 স্টুডিওর রং <button class="btn ic sm mx" onclick="$('#mKeys').classList.remove('show')">✕</button></h2><div class="hint">শুধু এডিটরের চেহারা বদলায় — তোমার ভিডিওর রং বদলায় না। চোখের আরামে যেটা ভালো লাগে।</div>
  <div class="uith">${UI_THEMES.map(([k,l,g])=>`<button data-k="${k}" class="${cur===k?'on':''}"><i style="background:${g}"></i>${l}</button>`).join('')}</div>`;
  $('#mKeysB').querySelector('.uith').onclick=e=>{const b=e.target.closest('button');if(!b)return;applyUiTheme(b.dataset.k);$$('.uith button').forEach(x=>x.classList.toggle('on',x===b));};$('#mKeys').classList.add('show');}

/* ---------- file dropdown ---------- */
function ddToggle(id,force){const d=$(id);const on=force??!d.classList.contains('show');$$('.dd.show').forEach(x=>x.classList.remove('show'));if(on){d.classList.add('show');$('#scrim').style.display=isMobile()?'block':'none';}else $('#scrim').style.display='none';}
function ddClose(){$$('.dd.show').forEach(x=>x.classList.remove('show'));if(!document.body.classList.contains('sh-open'))$('#scrim').style.display='none';}
addEventListener('pointerdown',e=>{if(!e.target.closest('.ddw'))ddClose();},true);

/* ---------- about ---------- */
async function openAbout(){let est='';try{const e=await navigator.storage.estimate();est=`${(e.usage/1048576).toFixed(1)} MB ব্যবহার হচ্ছে`;}catch(e){}
  let pers=false;try{pers=await navigator.storage.persisted();}catch(e){}
  const inst=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  $('#mKeysB').innerHTML=`<h2>ℹ Gen Z Studio ${STUDIO_VER} <button class="btn ic sm mx" onclick="$('#mKeys').classList.remove('show')">✕</button></h2>
  <div class="hint" style="font-size:13px;line-height:1.8;margin-top:8px">ভয়েস, ক্যাপশন, টেমপ্লেট আর ভিডিও এডিটিং — এক জায়গায়। সব কাজ তোমার ডিভাইসেই হয়, কোনো ফাইল কোথাও আপলোড হয় না।<br>
  📦 অবস্থা: ${inst?'<b style="color:var(--acc)">অ্যাপ হিসেবে ইনস্টল করা</b>':(location.protocol==='file:'?'ফাইল হিসেবে খোলা (অফলাইন)':'ব্রাউজারে খোলা')}<br>
  💾 স্টোরেজ: ${est||'—'} · ${pers?'স্থায়ী (ব্রাউজার নিজে মুছবে না)':'অস্থায়ী'}<br>
  🔤 অনলাইন ফন্ট: ${UI.fontsOnline?'পাওয়া গেছে':'নেই (ইন্টারনেট পেলে আসবে)'}</div>
  <div class="chips" style="margin-top:12px">${pers?'':'<button class="btn sm" id="abPers">🔒 কাজ স্থায়ীভাবে রাখো</button>'}<button class="btn sm" id="abInst">📲 ইনস্টল</button><button class="btn sm" id="abGuide">❓ গাইড</button></div>`;
  const p=$('#abPers');if(p)p.onclick=async()=>{let ok=false;try{ok=await navigator.storage.persist();}catch(e){}toast(ok?'✓ এখন থেকে কাজ স্থায়ীভাবে থাকবে':'ব্রাউজার রাজি হয়নি — অ্যাপ ইনস্টল করলে সাধারণত হয়');openAbout();};
  $('#abInst').onclick=()=>{$('#mKeys').classList.remove('show');doInstall();};$('#abGuide').onclick=openGuide;$('#mKeys').classList.add('show');}

/* ---------- welcome screen ---------- */
function openWelcome(){const m=$('#mKeysB');m.innerHTML=`<h2>👋 আজ কী বানাবে? <button class="btn ic sm mx" id="wlX">✕</button></h2><div class="hint">যেকোনো একটা দিয়ে শুরু করো — পরে সব কিছু বদলানো যাবে। মাপ:</div>
  <div class="chips" id="wlR" style="margin-top:8px">${Object.keys(RATIOS).map(k=>`<button class="chip ${P.ratio===k?'on':''}" data-r="${k}">${{'9:16':'৯:১৬ রিল/শর্টস','1:1':'১:১ পোস্ট','4:5':'৪:৫ ফিড','16:9':'১৬:৯ ইউটিউব'}[k]}</button>`).join('')}</div>
  <div class="wel">
   <button data-a="tpl"><span>✨</span><b>টেমপ্লেট থেকে</b><small>নোটিশ, কুইজ, লাইভ ক্লাস, প্যাকেজ, আয়াত — ${bn(TPLS.length)}টা তৈরি ডিজাইন</small></button>
   <button data-a="rec"><span>🎙</span><b>ভয়েস রেকর্ড করে</b><small>মাইকে বলো, সাথে সাথে লেখাও তৈরি হবে (বলে লেখা)</small></button>
   <button data-a="voice"><span>🎧</span><b>ভয়েস ফাইল দিয়ে</b><small>নিজের রেকর্ড আনো → ক্যাপশন রিল / অডিওগ্রাম</small></button>
   <button data-a="video"><span>🎬</span><b>ভিডিও এডিট</b><small>ভিডিও কাটো, জোড়া দাও, লেখা ও মিউজিক বসাও</small></button>
   <button data-a="photo"><span>🖼</span><b>ছবি দিয়ে ভিডিও</b><small>স্লাইডশো, স্ক্রিনশট ব্যাখ্যা, ফ্লায়ার</small></button>
   <button data-a="blank"><span>⬜</span><b>ফাঁকা থেকে</b><small>নিজের মতো সব বানাও</small></button>
  </div><div class="sec">আগের কাজ</div><div class="chips"><button class="btn sm" data-a="open">📂 প্রজেক্ট ফাইল খোলো</button><button class="btn sm" data-a="hist">🕘 সংস্করণ ইতিহাস</button></div>`;
  $('#wlX').onclick=()=>$('#mKeys').classList.remove('show');
  $('#wlR').onclick=e=>{const r=e.target.dataset.r;if(!r)return;setRatio(r);commit();$$('#wlR .chip').forEach(c=>c.classList.toggle('on',c.dataset.r===r));};
  m.querySelector('.wel').onclick=m.lastElementChild.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;$('#mKeys').classList.remove('show');
    if(a==='tpl')openGallery();if(a==='rec')setTab('rec');if(a==='voice'){UI.nextRole='voice';$('#fMedia').accept='audio/*,.ogg,.opus,.m4a';$('#fMedia').click();setTimeout(()=>$('#fMedia').accept='audio/*,video/*,image/*,.ogg,.opus,.m4a',800);}
    if(a==='video'){$('#fMedia').click();setTab('media');}if(a==='photo'){$('#fMedia').click();setTab('media');}if(a==='blank'){setTab('text');}if(a==='open')$('#fProj').click();if(a==='hist')setTab('trash');};
  $('#mKeys').classList.add('show');}

/* ================= mobile ================= */
const MTOOLS=[['tpl','✨','টেমপ্লেট'],['media',IC.media,'মিডিয়া'],['text',IC.text,'লেখা'],['caption',IC.cap,'ক্যাপশন'],['rec',IC.rec,'রেকর্ড'],['el',IC.el,'এলিমেন্ট'],['bg',IC.bg,'ব্যাকগ্রাউন্ড'],['snd',IC.snd,'সাউন্ড'],['lib','📚','লাইব্রেরি'],['brand',IC.brand,'ব্র্যান্ড'],['proj','⚙','প্রজেক্ট'],['trash','🕘','ইতিহাস']];
const SH={l:false,r:false,full:{l:false,r:false}};
function sheetEl(w){return $(w==='l'?'#lsheet':'#rsheet');}
function openSheet(w,full){if(!isMobile())return;const o=w==='l'?'r':'l';closeSheet(o,true);const el=sheetEl(w);SH[w]=true;el.classList.add('open');if(full!==undefined)setSheetFull(w,full);
  document.body.classList.add('sh-open');document.documentElement.style.setProperty('--shH',SH.full[w]?'calc(100dvh - var(--topH) - var(--dock) - 10px)':'var(--shDef,52dvh)');
  $('#lsT').textContent=tabTitle(UI.tab);if(w==='r')$('#rsT').textContent=selTitle();renderDock();requestAnimationFrame(fitStage);}
function closeSheet(w,silent){const el=sheetEl(w);if(!el)return;SH[w]=false;el.classList.remove('open');if(!SH.l&&!SH.r){document.body.classList.remove('sh-open');}if(!silent){renderDock();requestAnimationFrame(fitStage);}}
function closeSheets(){closeSheet('l',true);closeSheet('r',true);document.body.classList.remove('sh-open');renderDock();requestAnimationFrame(fitStage);}
function setSheetFull(w,f){SH.full[w]=f;sheetEl(w).classList.toggle('full',f);document.documentElement.style.setProperty('--shH',f?'calc(100dvh - var(--topH) - var(--dock) - 10px)':'var(--shDef,52dvh)');requestAnimationFrame(fitStage);}
function tabTitle(k){const t=TABS.find(x=>x[0]===k);return k==='lib'?'📚 লাইব্রেরি':k==='proj'?'⚙ প্রজেক্ট':t?t[1]:'টুলস';}
function selTitle(){const s=[...UI.sel].map(clipById).filter(Boolean);if(!s.length)return '⚙ প্রজেক্ট সেটিংস';if(s.length>1)return bn(s.length)+'টি অংশ';return '✏ '+clipName(s[0]);}
// legacy hooks used by core
function setMPanel(k){UI.mpanel=k;if(!isMobile())return;if(k==='set')openSheet('r');else if(k==='tools')openSheet('l');else closeSheets();}
function buildMNav(){renderDock();}
function mSelChip(){if(typeof renderDock==='function')renderDock();if(isMobile()&&SH.r)$('#rsT').textContent=selTitle();}
function setTab(k){if(UI.tap)stopTap();UI.tab=k;renderRail();renderLeft();if(isMobile()){$('#lsT').textContent=tabTitle(k);if(!SH.l)openSheet('l');}renderDock();}

function dockIcon(i){return `<span class="di">${i}</span>`;}
function renderDock(){const d=$('#mdock');if(!d)return;const sel=[...UI.sel].map(clipById).filter(Boolean);
  if(sel.length&&isMobile()){d.classList.add('ctx');const c=sel[0];const one=sel.length===1;const hasTxt=one&&(c.type==='text'||c.type==='caption'||(c.type==='overlay'&&OVERLAY_HAS_TEXT.includes(c.sub)));
    const items=[['x','✕','বাতিল'],['sep'],['edit','✏','এডিট'],hasTxt?['font','🔤','ফন্ট']:null,one&&c.type==='text'?['type','⌨','লেখো']:null,one&&c.type==='caption'?['cap','💬','লেখা ও সময়']:null,one&&c.type==='audio'?['vfx','🎚','ভয়েস টুল']:null,one&&['image','video','text','overlay','color'].includes(c.type)?['anim','✨','অ্যানিমেশন']:null,
      ['split','✂','কাটো'],['dup','⧉','কপি'],one&&c.type!=='audio'?['up','⬆','সামনে']:null,one&&c.type!=='audio'?['down','⬇','পেছনে']:null,one&&(c.type==='video'||c.type==='image')?['tr','🔀','ট্রানজিশন']:null,['del','🗑','মুছো','dang']].filter(Boolean);
    d.innerHTML=items.map(x=>x[0]==='sep'?`<span class="dlab">${esc(sel.length>1?bn(sel.length)+'টি অংশ':clipName(c))}</span><span class="dsep"></span>`:`<button data-a="${x[0]}" class="${x[3]||''}">${dockIcon(x[1])}${x[2]}</button>`).join('');}
  else{d.classList.remove('ctx');const cur=SH.l?UI.tab:(SH.r?'proj':null);
    d.innerHTML=MTOOLS.map(([k,i,l])=>`<button data-t="${k}" class="${cur===k||(k==='tpl'&&$('#mTpl').classList.contains('show'))?'on':''}">${dockIcon(i)}${l}</button>`).join('');}}
function dockAction(a){const c=[...UI.sel].map(clipById).filter(Boolean)[0];if(!c&&a!=='x')return;
  if(a==='x'){UI.sel.clear();closeSheets();renderTL();renderInspector();drawOverlay();return;}
  if(a==='edit'){renderInspector();openSheet('r');return;}
  if(a==='font'){const anchor=$('#mdock [data-a=font]');if(c.type==='caption'){c.style=c.style||{};openFontPop(anchor,c.style.font||'@head',v=>{c.style.font=v||'@head';doneFn();renderInspector();});}else openFontPop(anchor,c.font||(c.type==='text'?'@head':null),v=>{c.font=v||(c.type==='text'?'@head':undefined);if(!c.font)delete c.font;doneFn();renderInspector();},{allowDefault:c.type==='overlay',defaultLabel:'প্রজেক্টের শিরোনাম ফন্ট'});return;}
  if(a==='type'){if(UI.t<c.start||UI.t>=c.start+c.dur)seek(c.start+Math.min(c.dur/2,1));closeSheets();setTimeout(()=>inlineEdit(c),80);return;}
  if(a==='cap'){UI.capClip=c.id;UI.capAsset=c.link;setTab('caption');return;}
  if(a==='vfx'){renderInspector();openSheet('r');setTimeout(()=>openDetails('#right','🎚'),60);return;}
  if(a==='anim'){renderInspector();openSheet('r');setTimeout(()=>openDetails('#right','✨ অ্যানিমেশন'),60);return;}
  if(a==='tr'){renderInspector();openSheet('r');setTimeout(()=>openDetails('#right','🔀'),60);return;}
  if(a==='split')splitAt(UI.t);if(a==='dup')duplicateSel();if(a==='up')moveLayer(c,-1);if(a==='down')moveLayer(c,1);if(a==='del'){deleteSel();closeSheet('r');}}
function openDetails(root,prefix){const d=[...$$(root+' details.grp')].find(x=>x.querySelector('summary').textContent.trim().startsWith(prefix));if(d){d.open=true;d.scrollIntoView({block:'start',behavior:'smooth'});}}
function dockTool(k){if(k==='tpl'){closeSheets();openGallery();return;}
  if(k==='proj'){const was=SH.r&&!UI.sel.size;UI.sel.clear();renderTL();renderInspector();drawOverlay();if(was)closeSheet('r');else openSheet('r');return;}
  if(SH.l&&UI.tab===k){closeSheet('l');return;}setTab(k);}

function bindMobile(){const d=$('#mdock');d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)dockTool(b.dataset.t);else dockAction(b.dataset.a);};
  $$('.shx').forEach(b=>b.onclick=()=>closeSheet(b.dataset.close));
  // drag sheets by their handle
  for(const w of ['l','r']){const el=sheetEl(w),h=el.querySelector('.shh');let st=null;
    h.addEventListener('pointerdown',e=>{if(e.target.closest('.shx'))return;st={y:e.clientY,h:el.getBoundingClientRect().height,t:Date.now()};el.classList.add('drag');h.setPointerCapture(e.pointerId);});
    h.addEventListener('pointermove',e=>{if(!st)return;const dy=e.clientY-st.y;if(dy>0)el.style.transform=`translateY(${dy}px)`;else{el.style.height=Math.min(innerHeight-60,st.h-dy)+'px';}});
    h.addEventListener('pointerup',e=>{if(!st)return;const dy=e.clientY-st.y,dt=Date.now()-st.t;el.classList.remove('drag');el.style.transform='';el.style.height='';
      if(Math.abs(dy)<6&&dt<300){setSheetFull(w,!SH.full[w]);}else if(dy>st.h*0.25||(dy>60&&dt<250)){closeSheet(w);}else if(dy<-50){setSheetFull(w,true);}else if(dy>40&&SH.full[w]){setSheetFull(w,false);}st=null;});}
  $('#scrim').onclick=()=>{ddClose();};
  matchMedia('(max-width: 900px)').addEventListener('change',()=>{closeSheets();renderDock();fitStage();});}

/* ---------- gestures: pinch/rotate the selected thing on the preview, pinch-zoom the timeline ---------- */
(function(){const vb=$('#vbox');const pts=new Map();let g0=null;
  const geo=()=>{const [a,b]=[...pts.values()];return {d:Math.hypot(b.x-a.x,b.y-a.y)||1,ang:Math.atan2(b.y-a.y,b.x-a.x)};};
  vb.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const c=[...UI.sel].map(clipById)[0];if(!c)return;
      vb.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:e.pointerId}));
      g0=Object.assign(geo(),{c,size:c.type==='caption'?capStyle(c).size:(c.type==='text'?(c.size||90):(c.scale??1)),rot:c.rot||0});}},true);
  vb.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size!==2||!g0)return;e.stopImmediatePropagation();const g=geo(),k=g.d/g0.d,c=g0.c;
    if(c.type==='caption'){c.style=c.style||{};c.style.size=clamp(g0.size*k,20,260);}else if(c.type==='text')c.size=clamp(g0.size*k,10,500);else c.scale=clamp(g0.size*k,.05,8);
    if(c.type!=='caption'&&c.type!=='color'){let r=g0.rot+(g.ang-g0.ang)*180/Math.PI;if(Math.abs(r)<4)r=0;c.rot=Math.round(r);}
    const gs=$('#gest');gs.style.display='block';gs.textContent=`${Math.round(k*100)}%${c.rot?' · '+c.rot+'°':''}`;draw();},true);
  const end=e=>{pts.delete(e.pointerId);if(g0&&pts.size<2){commit();renderInspector();g0=null;$('#gest').style.display='none';}};
  vb.addEventListener('pointerup',end,true);vb.addEventListener('pointercancel',end,true);
  // timeline pinch
  const ts2=$('#ts');ts2.style.touchAction='pan-x pan-y';const tp=new Map();let z0=null;
  ts2.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;tp.set(e.pointerId,e.clientX);if(tp.size===2){const [a,b]=[...tp.values()];z0={d:Math.abs(b-a)||1,z:+$('#zoom').value};}},true);
  ts2.addEventListener('pointermove',e=>{if(!tp.has(e.pointerId))return;tp.set(e.pointerId,e.clientX);if(tp.size===2&&z0){const [a,b]=[...tp.values()];const k=Math.abs(b-a)/z0.d;setZoom(z0.z+Math.log(k)/Math.log(1.05));e.stopImmediatePropagation();}},true);
  const tend=e=>{tp.delete(e.pointerId);if(tp.size<2)z0=null;};ts2.addEventListener('pointerup',tend,true);ts2.addEventListener('pointercancel',tend,true);})();

/* ---------- top bar bindings for v6-only buttons ---------- */
function bind6(){
  $('#bFile').onclick=e=>{e.stopPropagation();ddToggle('#ddFile');};
  $('#ddFile').addEventListener('click',e=>{if(e.target.closest('.ddi'))setTimeout(ddClose,0);});
  $('#bSnap').onclick=()=>{const l=prompt('সংস্করণের নাম (ঐচ্ছিক):','');if(l!==null)saveVersion(l||'হাতে রাখা');};
  $('#bHist').onclick=()=>setTab('trash');
  $('#bUiTheme').onclick=openUiTheme;$('#bGuide2').onclick=openGuide;$('#bAbout').onclick=openAbout;$('#bInstall2').onclick=doInstall;$('#bInstall').onclick=doInstall;
  bindMobile();renderDock();
  // keep the dock in sync with selection changes coming from the timeline/preview
  const ro=new MutationObserver(()=>{});ro.observe($('#right'),{childList:true});
}
