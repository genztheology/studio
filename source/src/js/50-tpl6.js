/* ================= v6: template gallery with fonts for every text + new Gen Z Theology templates ================= */
// Arabic font now comes from the gallery's "আরবি" font (one place for every template)
TPLS.forEach(t=>{t.fields=t.fields.filter(f=>f[0]!=='arf');});
GAL.fonts=null;GAL.fscale=1;GAL.ff={};
function galFonts(){if(!GAL.fonts)GAL.fonts=deep((P&&P.fonts)||PREFS.galFonts||{});return GAL;}

function tplFieldMatch(c,f,keys){const texts=[];
  if(c.type==='text')texts.push(c.text);
  else if(c.type==='overlay'){for(const k of ['q','expl','badge','label','label2','title','subt','text','items','old','price','tag','name','role','rows'])if(typeof c[k]==='string')texts.push(c[k]);if(Array.isArray(c.opts))texts.push(...c.opts);}
  let best=null,bl=0;
  for(const k of keys){const v=String(f[k]??'').trim();if(!v)continue;const parts=[v,...v.split(/\n|\|/).map(x=>x.trim()).filter(Boolean)];
    for(const s0 of texts){const s=String(s0||'').trim();if(!s)continue;for(const p of parts){if(s.includes(p)&&p.length>bl){best=k;bl=p.length;}else if(s.length>=3&&p.includes(s)&&s.length>bl){best=k;bl=s.length;}}}}
  return best;}
function buildTpl(t,f,themeId,opts){const base=baseProject(opts.mode);const sfx=[];galFonts();
  const fonts=opts.fonts||GAL.fonts||{};base.fonts=Object.assign({},base.fonts||{});for(const k of ['head','body','ar','en']){if(fonts[k])base.fonts[k]=fonts[k];else if(opts.fonts||GAL.fonts)delete base.fonts[k];}
  const ff=opts.ff||GAL.ff||{};const fs=opts.fscale||GAL.fscale||1;
  const r=withP(base,()=>{const before=new Set(P.clips.map(c=>c.id));const b=tb({f,th:THEMES[themeId]||THEMES.midnight,voices:voiceGroups(),sfx:(k,t)=>sfx.push([k,t])});b.fs=fs;let T=t.build(b);if(opts.cta&&t.id!=='cta')T=tCTA(b,T);
    const keys=(t.fields||[]).filter(x=>x[2]==='text'||x[2]==='textarea').map(x=>x[0]);const fk=Object.keys(ff).filter(k=>ff[k]&&(ff[k].font||(ff[k].size&&ff[k].size!==1)||ff[k].color));
    for(const c of P.clips){if(before.has(c.id))continue;if(fs!==1&&c.type==='overlay'&&OVERLAY_HAS_TEXT.includes(c.sub))c.scale=(c.scale??1)*fs;
      if(fk.length&&(c.type==='text'||c.type==='overlay')){const k=tplFieldMatch(c,f,keys);const o=k&&ff[k];if(o){if(o.font)c.font=o.font;if(o.size&&o.size!==1){if(c.type==='text')c.size*=o.size;else c.scale=(c.scale??1)*o.size;}if(o.color&&c.type==='text'){c.color=o.color;delete c.color2;}}}
      placeNoOverlap(c);}
    return T;});return {p:base,T:r,sfx:opts.sfx?sfx:[]};}

function openGallery(cat){stop();$('#mTpl').classList.add('show');GAL.fonts=deep((P&&P.fonts)||{});if(cat)GAL.cat=cat;GAL.cat=GAL.cat||'all';renderGallery();const items=galleryItems();if(!GAL.sel||!items.some(x=>x.id===GAL.sel)){const f=items[0];if(f)selectTpl(f.id);else{$('#tgForm').innerHTML='';cancelAnimationFrame(GAL.raf);}}else startPrev();if(typeof renderDock==='function')renderDock();}
function closeGallery(){$('#mTpl').classList.remove('show');cancelAnimationFrame(GAL.raf);GAL.raf=0;if(typeof renderDock==='function')renderDock();}
function selectTpl(id){const t=tplById(id);if(!t)return;if(GAL.sel!==id)GAL.ff={};GAL.sel=id;GAL.f=tplFieldsDefault(t);GAL.theme=t.theme;GAL.cta=!['cta','thumb'].includes(id)&&!['quote','quran','congrats','wbw','flash','thumb'].includes(id);$$('#tgList .tg-card').forEach(c=>c.classList.toggle('on',c.dataset.id===id));renderTplForm();startPrev();
  const on=$('#tgList .tg-card.on');if(on&&isMobile())on.scrollIntoView({inline:'center',block:'nearest'});}

function fieldFontPanel(k,label){const o=GAL.ff[k]=GAL.ff[k]||{};const p=document.createElement('div');p.className='ffp';
  const fr=document.createElement('div');fr.className='f';fr.innerHTML=`<label>"${esc(label)}"-এর ফন্ট</label>`;
  const mk=()=>{fr.querySelectorAll('.fontbtn').forEach(x=>x.remove());fr.appendChild(fontButton(o.font||null,v=>{if(v)o.font=v;else delete o.font;mk();sync();reprev();},{allowDefault:true,defaultLabel:'টেমপ্লেটের নিজের ফন্ট',defaultHint:'ওপরের "সব লেখার ফন্ট" ধরে চলবে',label:o.font?fontLabel(o.font):'টেমপ্লেটের নিজের ফন্ট'}));};mk();p.appendChild(fr);
  p.appendChild(form(o,[['row','',[['range','আকার','size',{min:0.5,max:2,step:0.05,def:1,fmt:pct}],['color','রং (খালি = থিমের)','color']]]],{live:()=>{sync();reprev();},done:()=>{sync();reprev();},defaults:{size:1}}));
  const rs=document.createElement('button');rs.className='btn xs';rs.textContent='↺ আগের মতো';rs.onclick=()=>{GAL.ff[k]={};renderTplForm();reprev();};p.appendChild(rs);
  const sync=()=>{const b=$(`#tgForm .ffb[data-k="${k}"]`);if(b)b.classList.toggle('on',!!(o.font||(o.size&&o.size!==1)||o.color));};return p;}
function renderTplForm(){const F=$('#tgForm');if(!F||!GAL.sel)return;const t=tplById(GAL.sel);if(!t)return;const hasV=voiceGroups().length;galFonts();
  F.innerHTML=`<div class="ph" style="font-size:18px">${t.ic} ${t.name}</div><div class="phs">${t.desc}</div>`;
  const specs=t.fields.map(([k,l,ty,d,opts])=>ty==='select'?['select',l,k,{opts}]:ty==='image'?['select',l,k,{opts:[['','(ছবি নেই — ইমোজি দেখাবে)'],...liveAssets().filter(i=>A[i].kind==='image').map(i=>[i,A[i].name])]}]:[ty,l,k,{rows:3}]);
  const fm=form(GAL.f,specs,{live:()=>reprev(),done:()=>reprev()});F.appendChild(fm);
  // "Aa" button on every text field → own font / size / colour for that text
  t.fields.forEach(([k,l,ty],i)=>{if(ty!=='text'&&ty!=='textarea')return;const row=fm.children[i];if(!row)return;const lab=row.querySelector('label');if(!lab)return;const o=GAL.ff[k]||{};
    const b=document.createElement('button');b.className='ffb'+((o.font||(o.size&&o.size!==1)||o.color)?' on':'');b.dataset.k=k;b.textContent='Aa';b.title='শুধু এই লেখার ফন্ট, আকার, রং';
    b.onclick=e=>{e.preventDefault();const nx=row.nextElementSibling;if(nx&&nx.classList.contains('ffp')){nx.remove();return;}row.after(fieldFontPanel(k,l));};lab.appendChild(b);});
  // fonts for the whole design
  const fb=document.createElement('div');fb.className='tg-fonts';fb.innerHTML='<div class="sec">🔤 ফন্ট — পুরো ডিজাইনের সব লেখা</div>';
  fb.appendChild(projectFontsBox(GAL,()=>{PREFS.galFonts=deep(GAL.fonts);savePrefs();reprev();}));
  fb.appendChild(form(GAL,[['range','সব লেখার আকার','fscale',{min:0.7,max:1.4,step:0.01,def:1,fmt:pct}],['hint','প্রতিটা ঘরের পাশের <b>Aa</b> চাপলে শুধু ওই লেখার ফন্ট/আকার/রং বদলাবে। বসানোর পরেও যেকোনো লেখা আলাদা করে বদলানো যায়।']],{live:()=>reprev(),done:()=>reprev()}));
  F.appendChild(fb);
  if(t.mine){const r=document.createElement('div');r.className='chips';r.innerHTML='<button class="btn sm" id="mtRen">✏ নাম বদলাও</button><button class="btn sm danger" id="mtDel">🗑 মুছে ফেলো</button>';F.appendChild(r);setTimeout(()=>{$('#mtRen').onclick=()=>{const n=prompt('নতুন নাম:',t.data.name);if(n){t.data.name=n;savePrefs();renderGallery();selectTpl(t.id);}};$('#mtDel').onclick=()=>{binPrefItem('myTpl',t.data,t.data.name);GAL.sel=null;renderGallery();const f=galleryItems()[0];f&&selectTpl(f.id);};},0);}
  if(!t.mine){F.insertAdjacentHTML('beforeend','<div class="sec">থিম</div>');const th=document.createElement('div');th.className='tg-themes';
  for(const [k,v] of Object.entries(THEMES)){const b=document.createElement('button');b.className='tg-sw'+(GAL.theme===k?' on':'');b.title=v.n;b.style.background=bgCss(v.bg);b.innerHTML=`<i style="background:${v.acc}"></i><span>${v.n}</span>`;b.onclick=()=>{GAL.theme=k;$$('.tg-sw').forEach(x=>x.classList.toggle('on',x===b));reprev();};if(v.mine){const x=document.createElement('i');x.className='swx';x.textContent='✕';x.title='থিম মুছো';x.onclick=e=>{e.stopPropagation();binPrefItem('myThemes',v,v.n);if(GAL.theme===k)GAL.theme=t.theme;renderTplForm();reprev();};b.appendChild(x);}th.appendChild(b);}
  const nb=document.createElement('button');nb.className='tg-sw tg-new';nb.innerHTML='<span>＋ নিজের থিম</span>';nb.onclick=()=>{if(!$('#tgForm .card.thed')){themeEditor(F);F.lastChild.classList.add('thed');F.lastChild.scrollIntoView({block:'center'});}};th.appendChild(nb);F.appendChild(th);}
  const o=document.createElement('div');o.style.marginTop='12px';o.appendChild(form(GAL,[['toggle','শেষে প্রচার কার্ড (CTA) দাও','cta'],['toggle','সাউন্ড ইফেক্ট দাও','sfx']],{done:()=>reprev()}));F.appendChild(o);
  if(t.voice==='need'&&!hasV)F.insertAdjacentHTML('beforeend','<div class="hint" style="color:var(--amber);margin:6px 0">⚠ এই ধরনের জন্য আগে মিডিয়ায় ভয়েস যোগ করো। এখন নমুনা দেখাচ্ছে।</div>');
  else if(hasV)F.insertAdjacentHTML('beforeend',`<div class="hint" style="margin:6px 0">🎙 টাইমলাইনের ${bn(voiceGroups().length)}টি ভয়েস ধরে দৈর্ঘ্য ঠিক হবে${P.clips.some(c=>c.type==='caption'&&c.segs&&c.segs.length)?', ক্যাপশনসহ':''}।</div>`);
  const btns=document.createElement('div');btns.className='tg-btns';btns.innerHTML=`<button class="btn pri" id="tgApply">✨ এই ডিজাইন বসাও</button><button class="btn" id="tgAdd" title="বর্তমান টাইমলাইন রেখে শেষে/ওপরে যোগ">＋ বর্তমানটায় যোগ</button>`;F.appendChild(btns);
  $('#tgApply').onclick=()=>applyTpl('replace');$('#tgAdd').onclick=()=>applyTpl('add');}
async function applyTpl(mode){const t=tplById(GAL.sel);if(mode==='replace'&&P.clips.some(c=>c.type!=='audio'&&c.type!=='caption')&&!confirm('আগের ডিজাইন (লেখা, ছবি, এলিমেন্ট) সরিয়ে নতুনটা বসবে। ভয়েস আর ক্যাপশন থাকবে। চালিয়ে যাবে?'))return;
  busy(true,'ডিজাইন বসানো হচ্ছে…');try{const r=buildTpl(t,deep(GAL.f),GAL.theme,{mode,cta:GAL.cta,sfx:GAL.sfx});P=r.p;if(mode==='replace'&&(!P.name||P.name==='নতুন প্রজেক্ট'))P.name=t.name;
    for(const [k,tt] of r.sfx)await sfxAt(k,tt);UI.sel.clear();commit();renderAll();loadProjectFonts();seek(Math.min(2.5,r.T*0.3));closeGallery();
    const needCap=voiceGroups().some(g=>{const c=P.clips.find(x=>x.type==='caption'&&x.link===g.id);return c&&!(c.segs||[]).length;});
    toast(needCap?'ডিজাইন বসল ✓ এবার ক্যাপশন ট্যাবে ভয়েসের স্ক্রিপ্ট দিয়ে সময় বসাও':'ডিজাইন বসল ✓ যেকোনো লেখায় চাপ দিয়ে বদলাও — ফন্টও',4000);if(needCap)setTab('caption');}
  catch(e){console.error(e);toast('সমস্যা হয়েছে: '+e.message);}finally{busy(false);}}

/* ---------- build helpers for the new templates ---------- */
const rowsOf=s=>L(s).map(r=>r.split('|').map(x=>x.trim()));
const BNnum=s=>{const n=parseFloat(String(s).replace(/[০-৯]/g,d=>BN.indexOf(d)));return isNaN(n)?0:n;};
function tBar(b,o){P.clips.push(OV(Object.assign({sub:'shape',shape:'pill',track:vtrack(2),color:b.th.acc,tin:'wipe',tdur:.8,scale:1},o)));}
function tCard(b,o){P.clips.push(OV(Object.assign({sub:'shape',shape:'rect',track:vtrack(2),color:b.th.card,radius:.12,opacity:.95,tin:'zoom',scale:1},o)));}

TPLS.push(
 {id:'live',cat:'ann',ic:'🔴',name:'লাইভ ক্লাস শুরু',desc:'"এখন লাইভ" — ক্লাস কোড, টপিক, শিক্ষক, সময়',theme:'midnight',
  fields:[['live','লাইভ ব্যাজ','text','🔴 LIVE এখন'],['code','ক্লাস কোড','text','C12'],['topic','টপিক','textarea','আরবি ব্যাকরণ: ইসমুল ফায়েল ও ইসমুল মাফউল'],['teacher','শিক্ষক / মেন্টর','text','উস্তায · Gen Z Theology'],['time','সময়','text','আজ রাত ৮:৩০'],['btn','বোতাম','text','▶ অ্যাপে ঢোকো']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tText(b,{start:.2,dur:T-.2,text:f.live,font:'@en',size:62,weight:800,color:'#FFFFFF',bg:'#EF4444',radius:.5,shadow:0,y:.2,tin:'pop',loop:'pulse',loopAmt:1.2});
   if(f.code)tBadge(b,{start:.6,dur:T-.6,text:'ক্লাস '+f.code,y:.29,size:46});
   tText(b,{start:.9,dur:T-.9,text:f.topic,size:92,color2:b.th.acc,y:.42,tin:'rise',boxW:.88,lineH:1.3});
   tText(b,{start:1.7,dur:T-1.7,text:'👤 '+f.teacher,size:48,weight:600,color:b.th.tx2,y:.56,tin:'fade'});
   tText(b,{start:2.1,dur:T-2.1,text:'⏰ '+f.time,size:58,weight:800,color:b.th.tx,bg:hexA(b.th.tx,.1),radius:.5,shadow:0,y:.64,tin:'slideUp'});
   P.clips.push(OV({sub:'follow',track:vtrack(0),start:2.8,dur:T-2.8,label:f.btn,label2:'✓ চলো ক্লাসে!',tapAt:1.6,size:58,color:b.th.acc,onColor:b.th.onAcc,y:.76,tin:'pop',scale:b.os}));
   if(b.voices.length)tCaps(b,{mode:'sub',y:.9,size:48,glow:false,bar:false,perCard:6});b.sfx('notify',.2);b.sfx('pop',.9);b.sfx('click',4.4);return T;}},
 {id:'recap',cat:'edu',ic:'📝',name:'ক্লাসের সারসংক্ষেপ',desc:'আজকের ক্লাসে কী কী শিখলাম — টিক দিয়ে',theme:'forest',
  fields:[['code','ক্লাস কোড','text','C05'],['topic','টপিক','text','হাদিসের পরিভাষা'],['points','মূল পয়েন্ট (প্রতি লাইনে)','textarea','সনদ ও মতন কী\nসহিহ হাদিসের ৫ শর্ত\nমুতাওয়াতির বনাম আহাদ\nবিগত বছরের ৩টি প্রশ্ন'],['note','নিচের লাইন','text','📚 পুরো স্মার্ট শিট আর ২৫টি MCQ অ্যাপে']],
  build(b){const f=b.f,it=L(f.points).slice(0,6),T=Math.max(2.4+it.length*.8+3,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tBadge(b,{start:.2,dur:T-.2,text:'📝 ক্লাস '+f.code+' · সারসংক্ষেপ',y:.17,size:44});tText(b,{start:.5,dur:T-.5,text:f.topic,size:96,color2:b.th.acc,y:.27,tin:'pop',boxW:.88});
   const ch=.07+it.length*.05,cy=.37+ch/2;tCard(b,{start:1,dur:T-1,w:.88,h:ch,y:cy});
   P.clips.push(OV({sub:'checklist',track:vtrack(0),start:1.4,dur:T-1.4,items:it.join('\n'),size:50,step:.8,w:.78,color:b.th.acc,tx:b.th.tx,y:cy,tin:'none',scale:b.os}));
   tText(b,{start:1.6+it.length*.8,dur:T-1.6-it.length*.8,text:f.note,size:44,weight:700,color:b.th.acc,y:.84,tin:'slideUp',boxW:.86});it.forEach((_,i)=>b.sfx('pop',1.4+i*.8));return T;}},
 {id:'pyq',cat:'edu',ic:'📊',name:'বিগত প্রশ্ন বিশ্লেষণ',desc:'বছরের প্রশ্ন, উত্তর, আর টপিকটা কতবার এসেছে',theme:'ocean',
  fields:[['unit','ইউনিট · সাল','text','চবি B2 · ২০২৪'],['q','প্রশ্ন','textarea','"মুয়াত্তা" গ্রন্থের সংকলক কে?'],['ans','উত্তর','text','ইমাম মালিক (রহ.)'],['expl','ব্যাখ্যা / মনে রাখার কৌশল','textarea','"মালিক-এর মুয়াত্তা" — মদিনার ফিকহ ও হাদিসের প্রথম দিকের সংকলন।'],['freq','টপিক কতবার এসেছে (সাল | সংখ্যা)','textarea','২০২১ | ১\n২০২২ | ২\n২০২৩ | ১\n২০২৪ | ৩'],['think','ভাবার সময় (সে)','select','4',[['3','৩'],['4','৪'],['6','৬']]]],
  build(b){const f=b.f,rows=rowsOf(f.freq).slice(0,6),think=+f.think,rev=1.4+think,T=Math.max(rev+3.6+rows.length*.3,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tBadge(b,{start:.2,dur:T-.2,text:'📊 বিগত প্রশ্ন · '+f.unit,y:.16,size:44});tText(b,{start:.5,dur:T-.5,text:f.q,size:72,y:.27,tin:'rise',boxW:.88,lineH:1.3});
   P.clips.push(OV({sub:'timer',track:vtrack(1),start:1.2,dur:think,secs:think,label:'ভাবো…',size:110,color:b.th.acc,y:.42,tin:'pop',tout:'fade',scale:b.os}));
   tText(b,{start:rev,dur:T-rev,text:'✓ '+f.ans,size:76,color:b.th.onAcc,bg:b.th.acc,radius:.4,shadow:0,y:.42,tin:'elastic'});tText(b,{start:rev+.6,dur:T-rev-.6,text:f.expl,size:46,weight:600,color:b.th.tx2,y:.53,tin:'fade',boxW:.86,lineH:1.4});
   if(rows.length){const mx=Math.max(1,...rows.map(r=>BNnum(r[1])));const y0=.66,gap=Math.min(.055,.22/rows.length);tText(b,{start:rev+1.1,dur:T-rev-1.1,text:'এই টপিক থেকে প্রশ্ন এসেছে',size:40,weight:700,color:b.th.tx,y:y0-.035,tin:'fade'});
     rows.forEach((r,i)=>{const s=rev+1.3+i*.3,y=y0+i*gap,w=.5*BNnum(r[1])/mx;tText(b,{start:s,dur:T-s,text:r[0]||'',size:36,weight:700,color:b.th.tx2,align:'right',x:.16,y,boxW:.2,shadow:0,tin:'fade'});
       tBar(b,{start:s,dur:T-s,w:Math.max(.02,w),h:gap*.55,x:.3+Math.max(.02,w)/2,y,color:i===rows.length-1?b.th.acc:hexA(b.th.acc,.6)});tText(b,{start:s+.6,dur:T-s-.6,text:toBn(r[1]||''),size:36,weight:800,color:b.th.tx,align:'left',x:.3+Math.max(.02,w)+.06,y,boxW:.1,shadow:0,tin:'pop'});});}
   b.sfx('clock',1.2);b.sfx('success',rev);return T;}},
 {id:'admit',cat:'ann',ic:'🎓',name:'ভর্তি তথ্য / সার্কুলার',desc:'আবেদন, পরীক্ষা, আসন, ফি — সার্কুলার থেকে মিলিয়ে লেখো',theme:'gold',
  fields:[['title','শিরোনাম','text','ভর্তি পরীক্ষার গুরুত্বপূর্ণ তথ্য'],['unit','ইউনিট','text','চবি B2 · ইবি D'],['rows','তথ্য (প্রতি লাইনে: বিষয় | তথ্য)','textarea','আবেদন শুরু | সার্কুলার দেখে লেখো\nআবেদনের শেষ দিন | সার্কুলার দেখে লেখো\nপরীক্ষার তারিখ | সার্কুলার দেখে লেখো\nআবেদন ফি | সার্কুলার দেখে লেখো'],['src','সূত্র','text','সূত্র: বিশ্ববিদ্যালয়ের অফিসিয়াল সার্কুলার']],
  build(b){const f=b.f,rows=rowsOf(f.rows).slice(0,7),T=Math.max(2+rows.length*.5+4,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tBadge(b,{start:.2,dur:T-.2,text:'🎓 '+f.unit,y:.17,size:46});tText(b,{start:.5,dur:T-.5,text:f.title,size:80,color2:b.th.acc,y:.25,tin:'pop',boxW:.88});
   const top=.35,h=Math.min(.09,.48/Math.max(1,rows.length));rows.forEach((r,i)=>{const s=1.1+i*.5,y=top+i*h;tCard(b,{start:s,dur:T-s,w:.88,h:h*.86,y,color:i%2?hexA(b.th.tx,.07):b.th.card,radius:.2,tin:'slideLeft'});
     tText(b,{start:s+.05,dur:T-s-.05,text:r[0]||'',size:40,weight:700,color:b.th.tx2,align:'left',x:.3,y,boxW:.34,shadow:0,tin:'fade'});tText(b,{start:s+.15,dur:T-s-.15,text:r[1]||'',size:44,weight:800,color:b.th.acc,align:'right',x:.7,y,boxW:.42,shadow:0,tin:'fade'});b.sfx('click',s);});
   tText(b,{start:1.4+rows.length*.5,dur:T-1.4-rows.length*.5,text:f.src,size:34,weight:600,color:b.th.tx2,shadow:0,y:.86,tin:'fade'});return T;}},
 {id:'pkg',cat:'promo',ic:'💎',name:'প্যাকেজ ও দাম',desc:'তিনটা প্যাকেজ পাশাপাশি — নাম, দাম, সুবিধা',theme:'midnight',
  fields:[['title','শিরোনাম','text','তোমার প্যাকেজ বেছে নাও'],['p1','প্যাকেজ ১ (নাম | দাম)','text','Alpha | '],['f1','প্যাকেজ ১-এর সুবিধা (প্রতি লাইনে)','textarea','লাইভ ক্লাস\nস্মার্ট শিট\nMCQ'],['p2','প্যাকেজ ২ (নাম | দাম)','text','Smart | '],['f2','প্যাকেজ ২-এর সুবিধা','textarea','সব Alpha সুবিধা\nমডেল টেস্ট\nস্লাইড'],['p3','প্যাকেজ ৩ (নাম | দাম)','text','Striker | '],['f3','প্যাকেজ ৩-এর সুবিধা','textarea','সব Smart সুবিধা\nপ্রশ্নোত্তর সাপোর্ট\nঅফলাইন'],['best','জনপ্রিয় ট্যাগ কোনটায়','select','2',[['0','কোনোটায় না'],['1','১'],['2','২'],['3','৩']]],['note','নিচের লাইন','text','৳১৯৯ থেকে প্যাকেজ শুরু · ভর্তি চলছে']],
  build(b){const f=b.f,T=Math.max(9,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.title,size:80,color2:b.th.acc,y:.17,tin:'pop',boxW:.88});
   const P3=[[f.p1,f.f1],[f.p2,f.f2],[f.p3,f.f3]].map(([p,fe])=>{const [n,pr]=(p||'').split('|').map(x=>(x||'').trim());return {n,pr,fe:L(fe).slice(0,4)};}).filter(x=>x.n);
   const h=Math.min(.2,.6/Math.max(1,P3.length));P3.forEach((x,i)=>{const s=.8+i*.55,y=.29+h/2+i*(h+.012),hi=String(i+1)===f.best;tCard(b,{start:s,dur:T-s,w:.88,h,y,color:hi?hexA(b.th.acc,.16):b.th.card,strokeW:hi?5:0,strokeC:b.th.acc,radius:.12,tin:'slideLeft'});
     tText(b,{start:s+.1,dur:T-s-.1,text:x.n,font:'@en',size:66,weight:800,color:hi?b.th.acc:b.th.tx,align:'left',x:.32,y:y-h*.28,boxW:.46,shadow:0,tin:'fade'});
     tText(b,{start:s+.2,dur:T-s-.2,text:x.pr||'মেসেজ করো',size:x.pr?60:36,weight:800,color:x.pr?b.th.acc:b.th.tx2,align:'right',x:.74,y:y-h*.28,boxW:.34,shadow:0,tin:'pop'});
     tText(b,{start:s+.35,dur:T-s-.35,text:x.fe.map(z=>'✓ '+z).join('   '),size:34,weight:600,color:b.th.tx2,align:'left',x:.5,y:y+h*.16,boxW:.8,lineH:1.35,shadow:0,tin:'fade'});
     if(hi)tText(b,{start:s+.5,dur:T-s-.5,text:'⭐ জনপ্রিয়',size:30,weight:800,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:0,x:.8,y:y-h*.5,tin:'pop'});b.sfx('swish',s);});
   tText(b,{start:2.6,dur:T-2.6,text:f.note,size:44,weight:700,color:b.th.tx,y:.88,tin:'slideUp',boxW:.88});return T;}},
 {id:'stats',cat:'promo',ic:'📈',name:'সংখ্যায় আমরা',desc:'৪টা সংখ্যা গুনে গুনে বাড়ে — ক্লাস, বিষয়, MCQ…',theme:'ocean',
  fields:[['title','শিরোনাম','text','এক নজরে Gen Z Theology'],['rows','সংখ্যা (প্রতি লাইনে: সংখ্যা | লেখা)','textarea','৪৫ | ক্লাস\n১০ | বিষয়\n২৫ | MCQ/ক্লাস\n৬ | থিম'],['line','নিচের লাইন','text','সব এক অ্যাপে 📱']],
  build(b){const f=b.f,rows=rowsOf(f.rows).slice(0,4),T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.title,size:84,color2:b.th.acc,y:.2,tin:'pop',boxW:.88});
   const pos=rows.length<=2?[[.5,.4],[.5,.62]]:[[.29,.4],[.71,.4],[.29,.64],[.71,.64]];
   rows.forEach((r,i)=>{const [x,y]=pos[i];const s=.7+i*.35;tCard(b,{start:s,dur:T-s,w:.4,h:.2,x,y,radius:.14});P.clips.push(OV({sub:'counter',track:vtrack(0),start:s+.1,dur:T-s-.1,from:0,to:BNnum(r[0]),label:r[1]||'',size:150,color:b.th.acc,color2:b.th.acc2,x,y:y-.01,anim:1.6,bnDigits:true,tin:'zoom',scale:b.os}));b.sfx('rise',s);});
   tText(b,{start:3.2,dur:T-3.2,text:f.line,size:56,weight:800,color:b.th.tx,y:.82,tin:'bounce'});return T;}},
 {id:'wbw',cat:'isl',ic:'📖',name:'আয়াত — শব্দে শব্দে',desc:'আরবি প্রতিটা শব্দের নিচে বাংলা অর্থ, তারপর পুরো অর্থ',theme:'gold',
  fields:[['ar','আরবি শব্দগুলো ( | দিয়ে আলাদা)','text','رَبِّ | زِدْنِي | عِلْمًا'],['bn','প্রতিটার অর্থ ( | দিয়ে, একই ক্রমে)','text','হে আমার রব | আমাকে বাড়িয়ে দিন | জ্ঞানে'],['full','পুরো অর্থ','textarea','হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।'],['ref','সূত্র','text','সূরা ত্বহা · ২০:১১৪']],
  build(b){const f=b.f,ws=f.ar.split('|').map(x=>x.trim()).filter(Boolean).slice(0,8),ms=f.bn.split('|').map(x=>x.trim());const per=ws.length>4?Math.ceil(ws.length/2):ws.length,rowsN=Math.ceil(ws.length/per);const step=.7,T=Math.max(1+ws.length*step+4.5,vEnd(b)+0.8);
   tBg(b,0,T);tLogos(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:'📖 শব্দে শব্দে',y:.15,size:44});
   ws.forEach((w,i)=>{const r=Math.floor(i/per),ci=i%per,n=Math.min(per,ws.length-r*per);const cw=.9/n;const x=.95-cw*(ci+.5),y=.3+r*.2;const s=.8+i*step;
     tText(b,{start:s,dur:T-s,text:w,font:'@ar',size:Math.min(120,560/n*1.1),weight:700,color:b.th.acc2,glow:true,glowColor:b.th.acc,x,y,boxW:cw,tin:'rise'});
     tText(b,{start:s+.3,dur:T-s-.3,text:ms[i]||'',size:Math.min(42,200/n*1.1),weight:700,color:b.th.tx,bg:hexA(b.th.tx,.08),radius:.4,shadow:0,x,y:y+.075,boxW:cw*.95,tin:'slideUp'});b.sfx('pop',s);});
   const s2=1+ws.length*step;const yb=.3+rowsN*.2+.04;P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(1),start:s2,dur:T-s2,w:.3,h:.004,y:yb,color:hexA(b.th.tx,.3),tin:'zoom'}));
   tText(b,{start:s2+.2,dur:T-s2-.2,text:f.full,size:62,weight:700,y:yb+.08,boxW:.86,lineH:1.4,tin:'words',tdur:1.6});tText(b,{start:s2+1.4,dur:T-s2-1.4,text:f.ref,size:40,weight:600,color:b.th.acc,shadow:0,y:yb+.18,tin:'fade'});
   if(b.voices.length)tCaps(b,{mode:'karaoke',y:.9,size:50,glow:false,perCard:5});return T;}},
 {id:'sarf',cat:'isl',ic:'🔠',name:'আরবি সিগাহ / টেবিল',desc:'সিগাহ, শব্দ আর অর্থ — সারি সারি টেবিল',theme:'forest',
  fields:[['title','শিরোনাম','text','মাজি মারুফ — فَعَلَ (গায়েব)'],['rows','সারি (সিগাহ | শব্দ | অর্থ)','textarea','واحد مذكر غائب | فَعَلَ | সে (পুরুষ) করল\nتثنية مذكر غائب | فَعَلَا | তারা দুজন করল\nجمع مذكر غائب | فَعَلُوا | তারা সবাই করল\nواحد مؤنث غائب | فَعَلَتْ | সে (নারী) করল\nتثنية مؤنث غائب | فَعَلَتَا | তারা দুজন (নারী) করল\nجمع مؤنث غائب | فَعَلْنَ | তারা সবাই (নারী) করল'],['note','নিচের লাইন','text','💡 শেষের অংশ (যমির) খেয়াল করো']],
  build(b){const f=b.f,rows=rowsOf(f.rows).slice(0,9),T=Math.max(2+rows.length*.55+4,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.title,size:66,color2:b.th.acc,y:.17,tin:'pop',boxW:.9});
   const top=.27,h=Math.min(.085,.56/Math.max(1,rows.length));rows.forEach((r,i)=>{const s=1+i*.55,y=top+i*h;tCard(b,{start:s,dur:T-s,w:.92,h:h*.88,y,color:i%2?hexA(b.th.tx,.06):b.th.card,radius:.2,tin:'slideRight'});
     tText(b,{start:s+.05,dur:T-s-.05,text:r[0]||'',font:'@ar',size:34,weight:700,color:b.th.tx2,x:.82,y,boxW:.26,shadow:0,tin:'fade'});tText(b,{start:s+.12,dur:T-s-.12,text:r[1]||'',font:'@ar',size:56,weight:700,color:b.th.acc,x:.56,y,boxW:.24,shadow:0,tin:'pop'});
     tText(b,{start:s+.2,dur:T-s-.2,text:r[2]||'',size:34,weight:700,color:b.th.tx,align:'left',x:.25,y,boxW:.34,shadow:0,tin:'fade'});b.sfx('click',s);});
   tText(b,{start:1.4+rows.length*.55,dur:T-1.4-rows.length*.55,text:f.note,size:42,weight:700,color:b.th.acc,y:.88,tin:'slideUp'});return T;}},
 {id:'tline',cat:'edu',ic:'🕰',name:'ইতিহাসের ঘটনাক্রম',desc:'সাল আর ঘটনা — এক লাইনে একের পর এক',theme:'sunset',
  fields:[['title','শিরোনাম','text','সীরাতের গুরুত্বপূর্ণ সাল'],['rows','ঘটনা (প্রতি লাইনে: সাল | ঘটনা)','textarea','৫৭০ খ্রি. | রাসূল ﷺ-এর জন্ম\n৬১০ খ্রি. | প্রথম ওহি নাজিল\n৬২২ খ্রি. | মদিনায় হিজরত\n৬২৪ খ্রি. | বদরের যুদ্ধ\n৬৩০ খ্রি. | মক্কা বিজয়\n৬৩২ খ্রি. | রাসূল ﷺ-এর ওফাত'],['note','নিচের লাইন','text','এগুলো প্রায়ই পরীক্ষায় আসে ✍']],
  build(b){const f=b.f,rows=rowsOf(f.rows).slice(0,8),T=Math.max(2+rows.length*.75+3.5,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tText(b,{start:.2,dur:T-.2,text:f.title,size:78,color2:b.th.acc,y:.17,tin:'pop',boxW:.88});
   const top=.28,h=Math.min(.09,.56/Math.max(1,rows.length));P.clips.push(OV({sub:'shape',shape:'pill',track:vtrack(2),start:.8,dur:T-.8,w:.008,h:h*(rows.length-1)+.02,x:.32,y:top+h*(rows.length-1)/2,color:hexA(b.th.acc,.5),tin:'wipe',tdur:1.2}));
   rows.forEach((r,i)=>{const s=1+i*.75,y=top+i*h;P.clips.push(OV({sub:'shape',shape:'circle',track:vtrack(1),start:s,dur:T-s,w:.035,h:.035*P.W/P.H,x:.32,y,color:b.th.acc,tin:'elastic'}));
     tText(b,{start:s+.05,dur:T-s-.05,text:r[0]||'',size:42,weight:800,color:b.th.acc,align:'right',x:.16,y,boxW:.26,shadow:0,tin:'slideRight'});tText(b,{start:s+.15,dur:T-s-.15,text:r[1]||'',size:46,weight:700,color:b.th.tx,align:'left',x:.64,y,boxW:.56,shadow:0,tin:'slideLeft'});b.sfx('pop',s);});
   tText(b,{start:1.5+rows.length*.75,dur:T-1.5-rows.length*.75,text:f.note,size:44,weight:700,color:b.th.tx2,y:.88,tin:'fade'});return T;}},
 {id:'mentor',cat:'promo',ic:'👤',name:'শিক্ষক / মেন্টর পরিচিতি',desc:'ছবি, নাম, পরিচয় আর অভিজ্ঞতা',theme:'rose',
  fields:[['photo','ছবি (মিডিয়া থেকে)','image',''],['name','নাম','text','মেন্টরের নাম'],['role','পরিচয়','text','আরবি ও ইসলামিক স্টাডিজ · চবি'],['pts','পয়েন্ট (প্রতি লাইনে)','textarea','আরবি ব্যাকরণ ও সাহিত্য\nভর্তি পরীক্ষার প্রশ্ন বিশ্লেষণ\nনিয়মিত লাইভ ক্লাস'],['line','নিচের লাইন','text','তোমার প্রস্তুতির সাথী 🤝']],
  build(b){const f=b.f,pts=L(f.pts).slice(0,5),T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   if(f.photo)P.clips.push(OV({sub:'image',asset:f.photo,track:vtrack(1),start:.3,dur:T-.3,w:.34,radius:.5,plate:b.th.acc,y:.27,tin:'zoom',scale:b.os}));else tText(b,{start:.3,dur:T-.3,text:'👤',size:200,y:.27,shadow:0,tin:'pop'});
   tText(b,{start:.8,dur:T-.8,text:f.name,size:84,color2:b.th.acc,y:.43,tin:'rise'});tText(b,{start:1.2,dur:T-1.2,text:f.role,size:44,weight:600,color:b.th.tx2,y:.49,tin:'fade',boxW:.86});
   P.clips.push(OV({sub:'checklist',track:vtrack(0),start:1.8,dur:T-1.8,items:pts.join('\n'),size:46,step:.6,w:.78,color:b.th.acc,tx:b.th.tx,y:.6+pts.length*.02,tin:'none',scale:b.os}));
   tText(b,{start:2.4+pts.length*.6,dur:T-2.4-pts.length*.6,text:f.line,size:52,weight:800,color:b.th.acc,y:.86,tin:'bounce'});b.sfx('sparkle',.3);return T;}},
 {id:'poll',cat:'edu',ic:'🗳',name:'পোল / তোমার মত',desc:'প্রশ্ন আর অপশন — চাইলে শতাংশের বার',theme:'lime',
  fields:[['q','প্রশ্ন','textarea','কোন বিষয়টা সবচেয়ে কঠিন লাগে?'],['opts','অপশন (প্রতি লাইনে; শতাংশ দিতে: অপশন | ৪০)','textarea','আরবি\nইংরেজি\nসাধারণ জ্ঞান\nবাংলা'],['ask','নিচের লাইন','text','কমেন্টে অক্ষরটা লেখো 👇']],
  build(b){const f=b.f,rows=rowsOf(f.opts).slice(0,5),hasP=rows.some(r=>r[1]),T=Math.max(3+rows.length*.5+4,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tBadge(b,{start:.2,dur:T-.2,text:'🗳 তোমার মত কী?',y:.17,size:46});tText(b,{start:.5,dur:T-.5,text:f.q,size:80,y:.28,tin:'pop',boxW:.88,lineH:1.3});
   const top=.42,h=Math.min(.095,.4/Math.max(1,rows.length));const LT=['ক','খ','গ','ঘ','ঙ'];rows.forEach((r,i)=>{const s=1.2+i*.5,y=top+i*h,pc=BNnum(r[1]);
     tCard(b,{start:s,dur:T-s,w:.84,h:h*.8,y,color:hexA(b.th.tx,.08),radius:.4,tin:'slideLeft'});if(hasP&&pc)tBar(b,{start:s+.5,dur:T-s-.5,w:.84*pc/100,h:h*.8,x:.08+.84*pc/200,y,color:hexA(b.th.acc,.45),tdur:1});
     tText(b,{start:s+.05,dur:T-s-.05,text:LT[i],size:44,weight:800,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:0,x:.15,y,tin:'pop'});tText(b,{start:s+.1,dur:T-s-.1,text:r[0],size:46,weight:700,color:b.th.tx,align:'left',x:.5,y,boxW:.5,shadow:0,tin:'fade'});
     if(hasP&&r[1])tText(b,{start:s+1.2,dur:T-s-1.2,text:toBn(pc)+'%',font:'@en',size:44,weight:800,color:b.th.tx,align:'right',x:.82,y,boxW:.16,shadow:0,tin:'pop'});b.sfx('click',s);});
   tText(b,{start:1.8+rows.length*.5,dur:T-1.8-rows.length*.5,text:f.ask,size:50,weight:800,color:b.th.acc,y:.86,tin:'bounce'});return T;}},
 {id:'flash',cat:'isl',ic:'🃏',name:'শব্দ ফ্ল্যাশকার্ড',desc:'আরবি শব্দ আসে, উল্টে যায়, অর্থ দেখায় — একের পর এক',theme:'midnight',
  fields:[['title','শিরোনাম','text','৪টি আরবি শব্দ — মনে আছে?'],['rows','শব্দ (আরবি | অর্থ, প্রতি লাইনে)','textarea','كِتَابٌ | বই\nقَلَمٌ | কলম\nمَسْجِدٌ | মসজিদ\nعِلْمٌ | জ্ঞান'],['secs','প্রতি কার্ডে সময় (সে)','select','2.4',[['1.8','১.৮'],['2.4','২.৪'],['3','৩'],['4','৪']]]],
  build(b){const f=b.f,rows=rowsOf(f.rows).slice(0,10),seg=Math.max(+f.secs,b.voices.length?(vEnd(b)-1.8)/Math.max(1,rows.length):0),T=1.8+rows.length*seg+.4;tBg(b,0,T);tLogos(b,0,T);
   tText(b,{start:.2,dur:1.6,text:f.title,size:90,color2:b.th.acc,y:.45,tin:'pop',tout:'zoom',boxW:.86});
   rows.forEach((r,i)=>{const s=1.8+i*seg,h=seg*.5;tCard(b,{start:s,dur:seg,w:.72,h:.34,y:.47,color:b.th.card,radius:.1,tin:'flip',tout:'none',tdur:.35});
     tText(b,{start:s,dur:h,text:r[0]||'',font:'@ar',size:170,weight:700,color:b.th.acc2,glow:true,glowColor:b.th.acc,y:.46,tin:'flip',tout:'flip',tdur:.3});
     tText(b,{start:s+h,dur:seg-h,text:r[1]||'',size:110,weight:800,color:b.th.acc,y:.46,tin:'flip',tout:'fade',tdur:.3});
     tText(b,{start:s,dur:seg,text:toBn(i+1)+' / '+toBn(rows.length),size:36,weight:700,color:b.th.tx2,shadow:0,y:.7,tin:'fade',tout:'fade'});b.sfx('swish',s);b.sfx('pop',s+h);});
   if(b.voices.length)tCaps(b,{mode:'sub',y:.86,size:48,glow:false,bar:false,perCard:6});return T;}},
 {id:'mtest',cat:'ann',ic:'🧪',name:'মডেল টেস্ট ঘোষণা',desc:'তারিখ, সময়, বিষয়, মার্ক — পরীক্ষার ঘোষণা',theme:'ocean',
  fields:[['title','শিরোনাম','text','মডেল টেস্ট — ০১'],['date','তারিখ','text','শুক্রবার'],['time','সময়','text','রাত ৯:০০'],['subj','বিষয়','text','আরবি + ইসলামিক স্টাডিজ'],['marks','মার্ক · সময়','text','৫০ মার্ক · ৩০ মিনিট'],['line','নিচের লাইন','text','অ্যাপের এক্সাম সেন্টারে অংশ নাও ✍']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);tBadge(b,{start:.2,dur:T-.2,text:'🧪 পরীক্ষার ঘোষণা',y:.17,size:46});tText(b,{start:.5,dur:T-.5,text:f.title,size:110,color2:b.th.acc,y:.28,tin:'elastic'});
   [['📅',f.date],['⏰',f.time],['📚',f.subj],['📝',f.marks]].filter(x=>x[1]).forEach(([ic,v],i)=>{const s=1.1+i*.4,y=.42+i*.085;tCard(b,{start:s,dur:T-s,w:.82,h:.068,y,radius:.3,tin:'slideLeft'});tText(b,{start:s+.1,dur:T-s-.1,text:ic+'  '+v,size:50,weight:700,color:b.th.tx,align:'left',x:.5,y,boxW:.74,shadow:0,tin:'fade'});b.sfx('click',s);});
   tText(b,{start:3,dur:T-3,text:f.line,size:48,weight:800,color:b.th.acc,y:.84,tin:'slideUp',boxW:.86});return T;}},
 {id:'thumb',cat:'promo',ic:'🖼',name:'থাম্বনেইল / কভার',desc:'ইউটিউব/ফেসবুক কভার — বড় শিরোনাম, ছবি, ব্যাজ (কভার PNG নামাও)',theme:'sunset',
  fields:[['top','ওপরের ছোট লেখা','text','ভর্তি প্রস্তুতি ২০২৬'],['title','বড় শিরোনাম','textarea','আরবি ব্যাকরণ\n১০ মিনিটে!'],['sub','নিচের লেখা','text','চবি B2 · ইবি D'],['badge','ব্যাজ','text','ক্লাস ১২'],['photo','ছবি (মিডিয়া থেকে, ঐচ্ছিক)','image','']],
  build(b){const f=b.f,T=3;tBg(b,0,T,{tin:'none'});tLogos(b,0,T,.07,.1);const side=!!f.photo;
   if(side)P.clips.push(OV({sub:'image',asset:f.photo,track:vtrack(1),start:0,dur:T,w:.46,radius:.06,x:.73,y:.55,tin:'none',dsh:.5,scale:1}));
   tText(b,{start:0,dur:T,text:f.top,size:48,weight:800,color:b.th.onAcc,bg:b.th.acc,radius:.5,shadow:0,align:side?'left':'center',x:side?.3:.5,y:.24,boxW:side?.5:.86,tin:'none',tout:'none'});
   tText(b,{start:0,dur:T,text:f.title,size:side?120:150,weight:900,color:b.th.tx,color2:b.th.acc2,align:side?'left':'center',x:side?.3:.5,y:.45,boxW:side?.52:.9,lineH:1.12,tfx:'sticker',tfxC:'#111827',tfxAmt:.35,tin:'none',tout:'none'});
   tText(b,{start:0,dur:T,text:f.sub,size:54,weight:700,color:b.th.tx2,align:side?'left':'center',x:side?.3:.5,y:.66,boxW:side?.5:.86,shadow:.5,tin:'none',tout:'none'});
   if(f.badge)tText(b,{start:0,dur:T,text:f.badge,size:56,weight:900,color:'#FFFFFF',bg:'#EF4444',radius:.25,shadow:0,rot:-6,x:side?.82:.78,y:.8,tin:'none',tout:'none'});return T;}},
 {id:'breaking',cat:'news',ic:'🚨',name:'জরুরি নোটিস',desc:'লাল ব্যানার, চলমান লেখা — খুব জরুরি কিছু জানাতে',theme:'midnight',
  fields:[['tag','ব্যানার','text','🚨 জরুরি নোটিস'],['title','শিরোনাম','textarea','আজকের লাইভ ক্লাসের সময় বদলেছে'],['body','বিস্তারিত','textarea','নতুন সময়: রাত ৯টা। অ্যাপের নোটিস অংশে বিস্তারিত দেখো।'],['ticker','চলমান লেখা','text','অ্যাপে নোটিফিকেশন চালু রাখো · সব আপডেট সবার আগে']],
  build(b){const f=b.f,T=Math.max(8,vEnd(b)+0.8);tBg(b,0,T);tLogos(b,0,T);
   tText(b,{start:.1,dur:T-.1,text:f.tag,size:66,weight:900,color:'#FFFFFF',bg:'#DC2626',radius:.15,shadow:0,y:.2,tin:'wipe',loop:'blink',loopAmt:.4});
   tText(b,{start:.7,dur:T-.7,text:f.title,size:96,color2:b.th.acc,y:.36,tin:'rise',boxW:.88,lineH:1.25});tText(b,{start:1.6,dur:T-1.6,text:f.body,size:54,weight:600,color:b.th.tx2,y:.53,tin:'words',tdur:1.6,boxW:.84,lineH:1.45});
   P.clips.push(OV({sub:'ticker',track:vtrack(0),start:.5,dur:T-.5,label:'আপডেট',text:f.ticker,speed:170,barY:.8,color:'#FFFFFF',bg:'#DC2626',tin:'fade'}));b.sfx('notify',.1);b.sfx('hit',.7);return T;}}
);
