/* ================= v6: font roles, project fonts, better font picker ================= */
// Role tokens: a clip whose font is '@head' / '@body' / '@ar' / '@en' follows the project's font for that role.
// So one change in "প্রজেক্টের ফন্ট" (or in the template gallery) changes every template text at once,
// while any single text can still get its own font.
const ROLE_FONTS=[['@head','শিরোনাম','বড় লেখা, শিরোনাম, ব্যাজ'],['@body','সাধারণ লেখা','বিস্তারিত, ছোট লেখা'],['@ar','আরবি','আয়াত, হাদিস, আরবি শব্দ'],['@en','ইংরেজি / সংখ্যা','VS, নম্বর, ইংরেজি']];
const ROLE_NAME={'@head':'শিরোনামের ফন্ট','@body':'লেখার ফন্ট','@ar':'আরবি ফন্ট','@en':'ইংরেজি ফন্ট'};

// more online fonts (Google Fonts) — shown only when they are available
[
 ['Noto Sans Bengali','bn'],
 ['Cairo','ar','Cairo — আরবি মডার্ন'],['Tajawal','ar','Tajawal — আরবি পরিষ্কার'],['Lateef','ar','Lateef — আরবি নাসখ'],['Scheherazade New','ar','Scheherazade — কুরআনের মতো'],['El Messiri','ar','El Messiri — আরবি সুন্দর'],['Markazi Text','ar','Markazi — আরবি বইয়ের'],['Noto Kufi Arabic','ar','Noto Kufi — আরবি কুফি'],['Lalezar','ar','Lalezar — আরবি মোটা পোস্টার'],['Rakkas','ar','Rakkas — আরবি ডিসপ্লে'],['Amiri Quran','ar','Amiri Quran — কুরআনের লিপি'],
 ['Montserrat','en','Montserrat — ইংরেজি মডার্ন'],['Oswald','en','Oswald — ইংরেজি লম্বা'],['Anton','en','Anton — ইংরেজি মোটা পোস্টার'],['Bungee','en','Bungee — ইংরেজি ব্লক'],['Righteous','en','Righteous — ইংরেজি রেট্রো'],['Space Grotesk','en','Space Grotesk — ইংরেজি টেক'],['DM Serif Display','en','DM Serif — ইংরেজি এলিগ্যান্ট'],['Archivo Black','en','Archivo Black — ইংরেজি ভারী'],['Pacifico','en','Pacifico — ইংরেজি হাতের লেখা'],['Lobster','en','Lobster — ইংরেজি স্ক্রিপ্ট'],['Dancing Script','en','Dancing Script — ইংরেজি সুন্দর হাতের লেখা'],['Caveat','en','Caveat — ইংরেজি নোটের মতো'],
].forEach(([n,g,l])=>{if(!FONTS.find(f=>f.n===n))FONTS.push({n,g,l:l||n,web:1});});
FONTS.forEach(f=>{if(f.n==='Anek Bangla')f.l='Anek Bangla — বোল্ড ডিসপ্লে (অফলাইনেও)';if(f.n==='Noto Sans Bengali'&&!f.web)f.l='Noto Sans Bengali — পরিষ্কার (অফলাইনেও)';});

function isArFont(n){const f=FONTS.find(x=>x.n===n);return !!(f&&f.g==='ar')||/arab|amiri|naskh|kufi|ruqaa|majalla|scheher|lateef|thuluth|cairo|tajawal|messiri|markazi|lalezar|rakkas/i.test(n||'');}
const hasAr=s=>/[؀-ۿ]/.test(s||''),hasBn=s=>/[ঀ-৿]/.test(s||'');
function roleDefault(r){
  if(r==='@head')return FH();if(r==='@body')return FB();
  if(r==='@ar'){const a=FONTS.find(f=>f.n==='Amiri'&&fontOk(f));return a?'Amiri':(FONTS.find(f=>f.n==='Traditional Arabic')?'Traditional Arabic':'Amiri');}
  if(r==='@en')return 'Outfit';return 'Noto Sans Bengali';}
function resolveFont(f){if(!f)return FH();if(f[0]!=='@')return f;const v=P&&P.fonts&&P.fonts[f.slice(1)];return v&&v[0]!=='@'?v:roleDefault(f);}
// which role a template text should follow
function tplFontRole(o,c){const txt=String(o.text||'');
  if(!o.font||o.font==='@head'){if(hasAr(txt)&&!hasBn(txt))return '@ar';return (o.weight&&o.weight<=600)?'@body':'@head';}
  if(o.font[0]==='@')return o.font;
  if(o.font==='Outfit')return hasBn(txt)?'@head':'@en';
  if(isArFont(o.font))return '@ar';return o.font;}

// lazy-load web fonts: a face counts as available once the stylesheet declared it
async function detectFonts(){
  for(const [n,g] of LOCAL_FONTS){if(FONTS.find(f=>f.n===n))continue;if(fontInstalled(n))FONTS.push({n,l:n+' — তোমার কম্পিউটারের',g,local:1});}
  const declared=()=>{const s=new Set();try{document.fonts.forEach(ff=>s.add(String(ff.family).replace(/["']/g,'')));}catch(e){}return s;};
  let fam=declared();if(!FONTS.some(f=>f.web&&fam.has(f.n))){await sleep(2500);fam=declared();}
  FONTS.forEach(f=>{if(f.web)f.ok=fam.has(f.n);});
  UI.fontsOnline=FONTS.some(f=>f.web&&f.ok);
  // the two default fonts and Amiri are loaded right away so templates look right
  await Promise.all(['Baloo Da 2','Hind Siliguri','Amiri'].filter(n=>FONTS.find(f=>f.n===n&&f.ok)).flatMap(n=>[600,700,800].map(w=>Promise.race([document.fonts.load(`${w} 40px "${n}"`,n==='Amiri'?'ابج':'অআক'),sleep(5000)]).catch(()=>{}))));
  loadProjectFonts();}
function fontsUsed(p){p=p||P;const s=new Set();if(!p)return s;const add=f=>{if(f)s.add(resolveFont(f));};
  for(const c of p.clips||[]){add(c.font);add(c.font2);if(c.style)add(c.style.font);}
  for(const r of ['@head','@body','@ar','@en'])add(r);return s;}
let FONT_LOADING=null;
function loadProjectFonts(){const list=[...fontsUsed()].filter(n=>{const f=FONTS.find(x=>x.n===n);return f&&f.web&&f.ok;});
  if(!list.length)return Promise.resolve();
  FONT_LOADING=Promise.all(list.flatMap(n=>[400,600,700,800].map(w=>Promise.race([document.fonts.load(`${w} 40px "${n}"`,'অআক ابج Abc'),sleep(6000)]).catch(()=>{})))).then(()=>{draw&&draw();});
  return FONT_LOADING;}

/* ---------- font button & picker ---------- */
function fontLabel(cur){if(!cur)return 'প্রজেক্টের ফন্ট';if(cur[0]==='@')return (ROLE_NAME[cur]||cur)+' · '+resolveFont(cur);return cur;}
function fontSampleFor(name,role){const f=FONTS.find(x=>x.n===name)||{g:isArFont(name)?'ar':'bn'};if(role==='@ar')return 'بِسْمِ اللّٰهِ';if(role==='@en')return 'Gen Z 2026';return fontSample(f);}
function fontButton(cur,onPick,opt={}){const b=document.createElement('button');b.className='fontbtn';const real=cur?resolveFont(cur):(opt.dflt||FH());
  b.innerHTML=`<span style="font-family:'${esc(real)}','Noto Sans Bengali'">${fontSampleFor(real,cur&&cur[0]==='@'?cur:opt.role)}</span><small>${esc(opt.label||fontLabel(cur))}</small><i>▾</i>`;
  b.onclick=e=>{e.preventDefault();openFontPop(b,cur,onPick,opt);};return b;}
function openFontPop(anchor,cur,onPick,opt={}){let pop=$('#fontpop');if(!pop){pop=document.createElement('div');pop.id='fontpop';document.body.appendChild(pop);}
  const G=[['bn','বাংলা'],['ar','আরবি'],['en','ইংরেজি']];const order=opt.role==='@ar'?['ar','bn','en']:opt.role==='@en'?['en','bn','ar']:['bn','ar','en'];
  const item=f=>`<button class="fp-i ${f.n===cur?'on':''}" data-f="${esc(f.n)}"><span style="font-family:'${esc(f.n)}','Noto Sans Bengali';font-weight:${f.g==='en'?700:600}">${fontSample(f)}</span><small>${esc(f.l)}${f.web?' · <b class="fp-w">অনলাইন</b>':''}</small></button>`;
  const roles=opt.noRoles?'':`<div class="fp-g">📌 প্রজেক্টের ফন্ট ধরে চলবে (একবারে সব বদলায়)</div>`+ROLE_FONTS.map(([r,l,d])=>`<button class="fp-i fp-r ${cur===r?'on':''}" data-f="${r}"><span style="font-family:'${esc(resolveFont(r))}','Noto Sans Bengali'">${fontSampleFor(resolveFont(r),r)}</span><small><b>${l}</b> — এখন ${esc(resolveFont(r))} · ${d}</small></button>`).join('');
  const dflt=opt.allowDefault?`<button class="fp-i fp-r ${!cur?'on':''}" data-f=""><span>↺ ${esc(opt.defaultLabel||'আগের মতো (ডিফল্ট)')}</span><small>${esc(opt.defaultHint||'থিম/টেমপ্লেটের নিজের ফন্ট')}</small></button>`:'';
  pop.innerHTML=`<div class="fp-h"><b>🔤 ${esc(opt.title||'ফন্ট বাছাই')}</b><button class="btn ic xs fp-x">✕</button></div><input class="in fp-s" placeholder="ফন্টের নাম খোঁজো…"><div class="fp-l">${dflt}${roles}`+
   order.map(g=>{const fs=FONTS.filter(f=>f.g===g&&fontOk(f));return fs.length?`<div class="fp-g">${G.find(x=>x[0]===g)[1]}</div>`+fs.map(item).join(''):'';}).join('')+
   FONTS.filter(f=>!f.g).map(f=>`<button class="fp-i" data-f="${esc(f.n)}"><span style="font-family:'${esc(f.n)}'">${fontSample({g:'bn'})}</span><small>${esc(f.l)}</small></button>`).join('')+
   `</div><div class="fp-foot"><span class="hint">${UI.fontsOnline?'অনলাইন ফন্ট প্রথমবার ইন্টারনেটে আসে, পরে অফলাইনেও থাকে (অ্যাপ ইনস্টল করলে)।':'ইন্টারনেট পেলে আরো ৪০টার বেশি ফন্ট আসবে।'}</span><button class="fp-add">＋ নিজের ফন্ট ফাইল (.ttf/.otf/.woff2)</button></div>`;
  pop.style.display='flex';
  if(isMobile()){pop.classList.add('fpsheet');pop.style.cssText='display:flex';}
  else{pop.classList.remove('fpsheet');const r=anchor.getBoundingClientRect();const h=Math.min(560,innerHeight-40);pop.style.maxHeight=h+'px';pop.style.height=h+'px';pop.style.width=Math.max(320,Math.min(380,r.width+40))+'px';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-10))+'px';pop.style.top=Math.max(10,Math.min(r.bottom+4,innerHeight-h-10))+'px';}
  const s=pop.querySelector('.fp-s');s.oninput=()=>{const q=s.value.trim().toLowerCase();pop.querySelectorAll('.fp-i').forEach(b=>{b.style.display=!q||b.textContent.toLowerCase().includes(q)||String(b.dataset.f).toLowerCase().includes(q)?'':'none';});};
  const close=()=>{pop.style.display='none';removeEventListener('pointerdown',out,true);};
  const out=ev=>{if(!ev.target.closest('#fontpop')&&ev.target!==anchor&&!anchor.contains(ev.target))close();};
  pop.onclick=e=>{const b=e.target.closest('.fp-i');if(b){close();const v=b.dataset.f;onPick(v||null);if(v&&v[0]!=='@'){const f=FONTS.find(x=>x.n===v);if(f&&f.web)loadProjectFonts();}}
    if(e.target.closest('.fp-add')){close();$('#fFont').click();}if(e.target.closest('.fp-x'))close();};
  setTimeout(()=>addEventListener('pointerdown',out,true),0);
  const on=pop.querySelector('.fp-i.on');if(on)on.scrollIntoView({block:'center'});}

/* ---------- project font panel (used in project settings, gallery and the font tool) ---------- */
function projectFontsBox(target,onChange,opt={}){const box=document.createElement('div');box.className='pfonts';target.fonts=target.fonts||{};
  const render=()=>{box.innerHTML='';for(const [r,l,d] of ROLE_FONTS){const row=document.createElement('div');row.className='f';row.innerHTML=`<label>${l}<em>${d}</em></label>`;
      const key=r.slice(1);const cur=target.fonts[key]||null;
      row.appendChild(fontButton(cur,v=>{if(v&&v[0]==='@')v=null;if(v)target.fonts[key]=v;else delete target.fonts[key];render();onChange&&onChange();},{allowDefault:true,noRoles:true,role:r,dflt:withP(Object.assign({},P||{},{fonts:{}}),()=>roleDefault(r)),label:cur?cur:'ডিফল্ট · '+withP(Object.assign({},P||{},{fonts:{}}),()=>roleDefault(r)),title:l+' ফন্ট',defaultLabel:'ডিফল্ট ফন্ট',defaultHint:'Gen Z Studio-র নিজের বাছাই'}));
      box.appendChild(row);}
    if(opt.extra)opt.extra(box);};
  render();return box;}

// convert every text in the project to follow the project fonts (so one change updates all)
function allTextsToRoles(){let n=0;for(const c of P.clips){
    if(c.type==='text'){const r=tplFontRole({font:c.font,weight:c.weight,text:c.text},c);const nr=(r[0]==='@')?r:(isArFont(r)?'@ar':(c.weight&&c.weight<=600?'@body':'@head'));if(c.font!==nr){c.font=nr;n++;}}
    else if(c.type==='caption'){c.style=c.style||{};if(c.style.font!=='@head'){c.style.font='@head';n++;}}
    else if(c.type==='overlay'&&c.font){delete c.font;n++;}}
  commit();renderAll();draw();toast(n?`${bn(n)}টি লেখা এখন প্রজেক্টের ফন্ট ধরে চলবে ✓`:'সব লেখা আগে থেকেই প্রজেক্টের ফন্টে');}
function applyFontToAll(font,kind){let n=0;for(const c of P.clips){if(c.type==='text'&&(kind==='all'||(kind==='same'))){c.font=font;n++;}else if(c.type==='caption'){c.style=c.style||{};c.style.font=font;n++;}else if(c.type==='overlay'&&OVERLAY_HAS_TEXT.includes(c.sub)){c.font=font;n++;}}
  commit();renderAll();draw();loadProjectFonts();toast(`${bn(n)}টি লেখায় ফন্ট বসল ✓`);}
const OVERLAY_HAS_TEXT=['quiz','counter','cta','lower','ticker','wa','bubble','checklist','price','social','follow','qr','timer','pkg','stat','table','tl','poll','flip','live','wbw'];

function projectInspector(R){projectInspector0(R);
  const box=document.createElement('div');box.innerHTML='<div class="hint" style="margin-bottom:8px">টেমপ্লেটের সব লেখা এই ফন্টগুলো ধরে চলে। এখানে বদলালে পুরো ভিডিওর লেখা একসাথে বদলাবে। কোনো একটা লেখা আলাদা করতে চাইলে সেটা বেছে নিয়ে তার নিজের ফন্ট দাও।</div>';
  box.appendChild(projectFontsBox(P,()=>{commit();draw();loadProjectFonts();renderTL();}));
  const r=document.createElement('div');r.className='chips';r.style.marginTop='4px';const b=document.createElement('button');b.className='btn sm';b.textContent='🔗 সব লেখা প্রজেক্টের ফন্টে আনো';b.title='যেসব লেখায় আলাদা ফন্ট দেওয়া আছে, সেগুলোও এই ফন্টগুলো ধরবে';b.onclick=allTextsToRoles;r.appendChild(b);box.appendChild(r);
  const d=details('🔤 প্রজেক্টের ফন্ট',box,true);const first=R.querySelector('details.grp');R.insertBefore(d,first?first.nextSibling:null);}
