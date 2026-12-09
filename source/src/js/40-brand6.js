/* ================= v6: brand kit — any brand, own logos, saved profiles ================= */
// logo slots: gzt = প্রধান লোগো, gzm = দ্বিতীয় লোগো, qr = QR কোড. A slot can hold an uploaded image or 'none'.
const BRAND_LOGOS={};
const LOGO_SLOTS=[['gzt','প্রধান লোগো','টেমপ্লেটের ওপরে, CTA, অডিওগ্রামের মাঝে'],['gzm','দ্বিতীয় লোগো','প্রধানটার পাশে (না চাইলে সরাও)'],['qr','QR কোড','QR এলিমেন্টে']];
async function loadBrandAssets(){const v=await idbGet('kv','brandLogos');if(v)Object.assign(BRAND_LOGOS,v);syncTopLogos();}
function saveBrandLogos(){idbPut('kv','brandLogos',Object.assign({},BRAND_LOGOS));syncTopLogos();}
function logoSrc(k){const v=BRAND_LOGOS[k];if(v==='none')return null;return v||LOGOS[k]||null;}
function logoImg(k){const src=logoSrc(k);const key=k+'|'+(src?src.length+':'+src.slice(-40):'none');if(!LOGO_IMG[key]){const im=new Image();if(src){im.onload=()=>draw();im.src=src;}LOGO_IMG[key]=im;}return LOGO_IMG[key];}
function syncTopLogos(){$$('#tlogos img').forEach(im=>{const s=logoSrc(im.dataset.logo);im.style.display=s?'':'none';if(s)im.src=s;});const l=$('.brand .lg img');if(l){const s=logoSrc('gzt');if(s)l.src=s;}}
const logoName=k=>(P&&P.brand&&(k==='gzt'?P.brand.name:P.brand.name2))||(k==='gzt'?'প্রধান লোগো':'দ্বিতীয় লোগো');
// template logos: one or two, centred
function tLogos(b,start,dur,y=0.075,w=0.11){const two=!!logoSrc('gzm'),one=!!logoSrc('gzt');if(!one&&!two)return;
  if(one&&two){P.clips.push(OV({sub:'logo',logo:'gzt',track:vtrack(1),start,dur,w,x:.5-w*0.62,y,plate:b.th.plate,tin:'pop',tout:'fade',scale:b.os}));P.clips.push(OV({sub:'logo',logo:'gzm',track:vtrack(1),start:start+0.08,dur:dur-0.08,w,x:.5+w*0.62,y,plate:b.th.plate,tin:'pop',tout:'fade',scale:b.os}));}
  else P.clips.push(OV({sub:'logo',logo:one?'gzt':'gzm',track:vtrack(1),start,dur,w,x:.5,y,plate:b.th.plate,tin:'pop',tout:'fade',scale:b.os}));}
function ctaContacts(B){const p=[];if(B.fb)p.push('Facebook: '+B.fb);if(B.tg)p.push('Telegram: '+B.tg);if(B.wa&&p.length<2)p.push('WhatsApp: '+B.wa);if(B.web&&p.length<2)p.push(B.web);return p.join('   ·   ');}

// new projects keep the last brand and project fonts
function newProject(){
  const tr=(kind,name,extra)=>Object.assign({id:uid(),kind,name,mute:false,hide:false,lock:false},extra||{});
  const defBrand={name:'Gen Z Theology',name2:'Gen Z Madrasah',line:'সব আপডেট পাবেন Gen Z Theology অ্যাপে',sub:'চবি B2 · ইবি D ভর্তি প্রস্তুতি',price:'৳১৯৯ থেকে',badge:'ভর্তি চলছে',fb:'Gen Z Madrasah',tg:'@ToGenZMadrasah',phone:'01886262313',wa:'01410800313',web:'',yt:'',disc:'ছবি প্রতীকী · প্রাতিষ্ঠানিক সম্পর্ক নেই · ভর্তির নিশ্চয়তা নয়',c1:'#A3E635',c2:'#53BDEB',dark:'#0D1326'};
  return {v:1,v6:1,name:'নতুন প্রজেক্ট',ratio:(P&&P.ratio)||'9:16',W:(P&&P.W)||1080,H:(P&&P.H)||1920,fps:30,bg:'#0B1020',
    duck:{on:true,level:0.25},markers:[],fonts:P&&P.fonts?deep(P.fonts):{},
    brand:Object.assign(defBrand,PREFS.lastBrand?deep(PREFS.lastBrand):{},P&&P.brand?deep(P.brand):{}),
    tracks:[tr('visual','লেখা ও ক্যাপশন'),tr('visual','এলিমেন্ট'),tr('visual','দৃশ্য / ভিডিও'),tr('audio','ভয়েস',{role:'voice'}),tr('audio','মিউজিক',{role:'music'}),tr('audio','SFX',{role:'sfx'})],
    clips:[]};}

/* ---------- profiles ---------- */
function brandProfiles(){PREFS.brands=PREFS.brands||[];return PREFS.brands;}
function saveBrandProfile(){const name=prompt('প্রোফাইলের নাম (যেমন: Gen Z, আল-ইত্তিহাদ):',P.brand.name||'আমার ব্র্যান্ড');if(!name)return;const ps=brandProfiles();let p=ps.find(x=>x.name===name);
  if(p&&!confirm(`"${name}" প্রোফাইল আগে থেকে আছে — বদলে দেবে?`))return;if(!p){p={id:uid(),name};ps.push(p);}p.brand=deep(P.brand);p.logos=Object.assign({},BRAND_LOGOS);p.fonts=deep(P.fonts||{});PREFS.activeBrand=p.id;savePrefs();renderLeft();toast('💾 ব্র্যান্ড প্রোফাইল রাখা হলো: '+name);}
function useBrandProfile(id){const p=brandProfiles().find(x=>x.id===id);if(!p)return;P.brand=Object.assign({},P.brand,deep(p.brand));for(const k of Object.keys(BRAND_LOGOS))delete BRAND_LOGOS[k];Object.assign(BRAND_LOGOS,p.logos||{});if(p.fonts&&Object.keys(p.fonts).length)P.fonts=deep(p.fonts);
  PREFS.activeBrand=id;PREFS.lastBrand=deep(P.brand);savePrefs();saveBrandLogos();commit();renderAll();draw();loadProjectFonts();toast('🏷 '+p.name+' ব্র্যান্ড চালু হলো');}
function defaultBrand(){if(!confirm('Gen Z-এর আসল ব্র্যান্ড (লোগো, নাম, নম্বর) ফিরিয়ে আনবে?'))return;for(const k of Object.keys(BRAND_LOGOS))delete BRAND_LOGOS[k];P.brand=Object.assign({},P.brand,{name:'Gen Z Theology',name2:'Gen Z Madrasah',line:'সব আপডেট পাবেন Gen Z Theology অ্যাপে',sub:'চবি B2 · ইবি D ভর্তি প্রস্তুতি',price:'৳১৯৯ থেকে',badge:'ভর্তি চলছে',fb:'Gen Z Madrasah',tg:'@ToGenZMadrasah',c1:'#A3E635',c2:'#53BDEB'});PREFS.activeBrand=null;PREFS.lastBrand=deep(P.brand);savePrefs();saveBrandLogos();commit();renderAll();draw();}
async function pickLogo(slot){const inp=$('#fLogo');inp.onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f);});
    BRAND_LOGOS[slot]=await shrinkDataUrl(url,900);saveBrandLogos();draw();renderLeft();toast('লোগো বসল ✓ সব টেমপ্লেট ও এলিমেন্টে এটাই দেখাবে');};inp.click();}
async function shrinkDataUrl(url,max){try{const im=new Image();im.src=url;await im.decode();if(Math.max(im.width,im.height)<=max)return url;const s=max/Math.max(im.width,im.height);const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/png');}catch(e){return url;}}

function leftBrand(L){head(L,'ব্র্যান্ড কিট','যেকোনো প্রতিষ্ঠান বা পেজের জন্য — নিজের লোগো, নাম, নম্বর, রং। একবার লিখলে সব টেমপ্লেট, CTA কার্ড আর এলিমেন্টে বসে যায়। প্রোফাইল রাখলে এক চাপে বদলানো যায়।');
  const ps=brandProfiles();const pr=document.createElement('div');pr.innerHTML=`<div class="sec">ব্র্যান্ড প্রোফাইল</div>`;const ch=document.createElement('div');ch.className='bprof';
  ch.innerHTML=`<button class="chip ${!PREFS.activeBrand?'on':''}" data-d="1">Gen Z (আসল)</button>`+ps.map(p=>`<button class="chip ${PREFS.activeBrand===p.id?'on':''}" data-id="${p.id}">${esc(p.name)} <i data-x="${p.id}" title="মুছো" style="font-style:normal;opacity:.6;margin-left:4px">✕</i></button>`).join('')+`<button class="chip" data-s="1">＋ এখনকারটা রাখো</button>`;
  ch.onclick=e=>{const x=e.target.closest('[data-x]');if(x){e.stopPropagation();const p=ps.find(q=>q.id===x.dataset.x);if(p){binPrefItem('brands',p,'ব্র্যান্ড: '+p.name);if(PREFS.activeBrand===p.id)PREFS.activeBrand=null;savePrefs();renderLeft();}return;}
    const b=e.target.closest('.chip');if(!b)return;if(b.dataset.s)saveBrandProfile();else if(b.dataset.d)defaultBrand();else useBrandProfile(b.dataset.id);};pr.appendChild(ch);L.appendChild(pr);
  L.insertAdjacentHTML('beforeend','<div class="sec">লোগো</div>');
  for(const [k,l,d] of LOGO_SLOTS){const s=logoSrc(k);const r=document.createElement('div');r.className='logo-slot';r.innerHTML=`<div class="lth">${s?`<img src="${s}">`:'<span class="hint">নেই</span>'}</div><div class="lm"><b>${l}</b><small>${d}${BRAND_LOGOS[k]&&BRAND_LOGOS[k]!=='none'?' · নিজের':''}</small></div>`;
    const bx=document.createElement('div');bx.className='chips';bx.style.flexDirection='column';
    const b1=document.createElement('button');b1.className='btn xs';b1.textContent='⬆ বদলাও';b1.onclick=()=>pickLogo(k);
    const b2=document.createElement('button');b2.className='btn xs';b2.textContent=s?'✕ সরাও':'↺ আসলটা';b2.onclick=()=>{if(s)BRAND_LOGOS[k]='none';else delete BRAND_LOGOS[k];saveBrandLogos();draw();renderLeft();};
    bx.append(b1,b2);if(BRAND_LOGOS[k]&&BRAND_LOGOS[k]!=='none'){const b3=document.createElement('button');b3.className='btn xs';b3.textContent='↺ আসলটা';b3.onclick=()=>{delete BRAND_LOGOS[k];saveBrandLogos();draw();renderLeft();};bx.appendChild(b3);}
    r.appendChild(bx);L.appendChild(r);}
  L.appendChild(form(P,[['sec','নাম ও লেখা'],['row','',[['text','প্রধান নাম','brand.name'],['text','দ্বিতীয় নাম','brand.name2']]],['text','CTA-র মূল লাইন','brand.line'],['text','নিচের লাইন','brand.sub'],['row','',[['text','ব্যাজ','brand.badge'],['text','দাম','brand.price']]],
    ['sec','যোগাযোগ (খালি রাখলে দেখাবে না)'],['row','',[['text','Facebook পেইজ','brand.fb'],['text','Telegram','brand.tg']]],['row','',[['text','WhatsApp','brand.wa'],['text','ফোন / পেমেন্ট','brand.phone']]],['row','',[['text','ওয়েবসাইট / অ্যাপ লিংক','brand.web'],['text','YouTube','brand.yt']]],
    ['textarea','দায়মুক্তি','brand.disc',{rows:2}],['sec','রং'],['row','',[['color','মূল রং','brand.c1'],['color','দ্বিতীয় রং','brand.c2']]]],{live:()=>draw(),done:()=>{PREFS.lastBrand=deep(P.brand);savePrefs();commit();draw();}}));
  L.insertAdjacentHTML('beforeend','<div class="hint" style="margin-top:8px">💡 "প্রজেক্টের ফন্ট"ও প্রোফাইলের সাথে রাখা হয় — যেমন আল-ইত্তিহাদের জন্য আলাদা ফন্ট।</div>');}
