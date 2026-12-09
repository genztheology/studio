/* ================= v6: video tools — transitions, green screen, circle PIP, freeze frame ================= */
const TRANS=[['none','নেই','none','none'],['fade','ফেড','fade','fade'],['slide','স্লাইড','slideLeft','slideLeft'],['zoom','জুম','zoom','zoom'],['wipe','পর্দা','wipe','wipe'],['blur','ঝাপসা','blur','blur'],['flip','উল্টে','flip','flip'],['spin','ঘুরে','spin','spin'],['drop','পড়ে যাওয়া','drop','drop']];
function setTrans(c,k,all){const t=TRANS.find(x=>x[0]===k);if(!t)return;const list=all?P.clips.filter(x=>x.track===c.track&&(x.type==='image'||x.type==='video')):[c];
  for(const x of list){x.tin=t[2];x.tout=t[3];x.tdur=x.tdur&&x.tdur!==0.45?x.tdur:0.5;}doneFn();renderInspector();toast(all?`🔀 ট্র্যাকের ${bn(list.length)}টি দৃশ্যে "${t[1]}" বসল`:`🔀 "${t[1]}" বসল`);}
// green / blue screen removal (processed on a small canvas for speed)
const CK={};
function chromaFrame(src,iw,ih,c){const max=UI.exporting?960:640;const s=Math.min(1,max/Math.max(iw,ih));const w=Math.max(2,Math.round(iw*s)),h=Math.max(2,Math.round(ih*s));
  let k=CK[c.id];if(!k){const cv=document.createElement('canvas');k=CK[c.id]={cv,g:cv.getContext('2d',{willReadFrequently:true})};}if(k.cv.width!==w||k.cv.height!==h){k.cv.width=w;k.cv.height=h;}
  try{k.g.clearRect(0,0,w,h);k.g.drawImage(src,0,0,w,h);const im=k.g.getImageData(0,0,w,h),d=im.data;
    const key=(c.keyC||'#00FF00').replace('#','');const kr=parseInt(key.slice(0,2),16),kg=parseInt(key.slice(2,4),16),kb=parseInt(key.slice(4,6),16);
    const tol=(c.keyTol??0.38)*255*1.7,soft=Math.max(1,(c.keySoft??0.15)*255*1.7),spill=c.keySpill!==false;const gk=kg>=kr&&kg>=kb,bk=kb>kg&&kb>kr;
    for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];const dist=Math.sqrt((r-kr)*(r-kr)+(g-kg)*(g-kg)+(b-kb)*(b-kb));
      if(dist<tol)d[i+3]=0;else if(dist<tol+soft)d[i+3]=Math.round(d[i+3]*(dist-tol)/soft);
      if(spill&&d[i+3]>0){if(gk&&g>Math.max(r,b))d[i+1]=Math.max(r,b);else if(bk&&b>Math.max(r,g))d[i+2]=Math.max(r,g);}}
    k.g.putImageData(im,0,0);return k.cv;}catch(e){return null;}}
async function freezeFrame(c){const v=videoEl(c);const a=A[c.asset];if(!v||!a)return;stop();const t=(c.in||0)+(UI.t-c.start)*(c.speed||1);v.currentTime=clamp(t,0,a.dur-0.05);await new Promise(r=>{v.onseeked=r;setTimeout(r,1200);});
  const cv=document.createElement('canvas');cv.width=a.w;cv.height=a.h;cv.getContext('2d').drawImage(v,0,0);const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const [id]=await addFiles([new File([blob],`ফ্রেম ${fmtT(UI.t)}.png`,{type:'image/png'})]);if(!id)return;const vt=P.tracks.filter(t=>t.kind==='visual');const i=vt.findIndex(t=>t.id===c.track);const tk=vt[Math.max(0,i-1)].id;
  addClip({type:'image',asset:id,track:tk,start:UI.t,dur:2,fit:c.fit||'cover',x:c.x??.5,y:c.y??.5,scale:c.scale??1,tin:'none',tout:'fade'});toast('📸 ফ্রেমটা ছবি হয়ে ২ সেকেন্ডের জন্য বসল (থেমে থাকা দৃশ্য)');}
function inspVideo6(R,c){if(c.type!=='video'&&c.type!=='image')return;
  const tr=document.createElement('div');const ch=document.createElement('div');ch.className='chips';ch.style.marginBottom='8px';
  const cur=(TRANS.find(x=>x[2]===(c.tin||'none')&&x[3]===(c.tout||'none'))||[''])[0];
  ch.innerHTML=TRANS.map(([k,l])=>`<button class="chip ${cur===k?'on':''}" data-k="${k}">${l}</button>`).join('');ch.onclick=e=>{const k=e.target.dataset.k;if(k)setTrans(c,k,false);};tr.appendChild(ch);
  const all=document.createElement('button');all.className='btn sm';all.textContent='⇶ এই ট্র্যাকের সব দৃশ্যে একই';all.onclick=()=>{const k=cur||'fade';setTrans(c,k==='none'?'fade':k,true);};tr.appendChild(all);
  tr.insertAdjacentHTML('beforeend','<div class="hint" style="margin-top:6px">ট্রানজিশন = দৃশ্য শুরু ও শেষের নড়াচড়া। সময় বদলাতে "✨ অ্যানিমেশন" অংশে "অ্যানিমেশনের সময়"।</div>');
  R.insertBefore(details('🔀 ট্রানজিশন',tr,false),R.querySelector('details.grp:nth-of-type(3)')||null);
  R.appendChild(details('🟩 গ্রিন স্ক্রিন / ব্যাকগ্রাউন্ড মোছা',form(c,[['toggle','রং মুছে ফেলো (ক্রোমা কি)','chroma'],['color','কোন রং মুছবে','keyC'],['row','',[['range','কতটা কাছের রং','keyTol',{min:0.05,max:0.9,step:0.01,def:.38,fmt:pct}],['range','কিনারা নরম','keySoft',{min:0,max:0.6,step:0.01,def:.15,fmt:pct}]]],['toggle','সবুজ আভা কমাও','keySpill'],['btns','',[['🟩 সবুজ',()=>{c.keyC='#00FF00';c.chroma=true;doneFn();renderInspector();}],['🟦 নীল',()=>{c.keyC='#0047FF';c.chroma=true;doneFn();renderInspector();}],['⬛ কালো',()=>{c.keyC='#000000';c.chroma=true;doneFn();renderInspector();}],['⬜ সাদা',()=>{c.keyC='#FFFFFF';c.chroma=true;doneFn();renderInspector();}]]],['hint','সবুজ কাপড়ের সামনে রেকর্ড করা ভিডিওর পেছনটা মুছে দেয় — নিচের ট্র্যাকে ব্যাকগ্রাউন্ড বা অন্য ভিডিও দাও।']],{live,done:doneFn,defaults:{keyC:'#00FF00',keyTol:.38,keySoft:.15,keySpill:true}}),!!c.chroma));
  R.appendChild(details('⭕ গোল ফ্রেম / ছবির ভেতরে ছবি',form(c,[['chips','আকার','mask',{opts:[['none','চারকোনা'],['circle','গোল']]}],['row','',[['range','বর্ডার','ring',{min:0,max:40,step:1,def:0,fmt:x=>x+'px'}],['color','বর্ডারের রং','ringC']]],['btns','',[['↘ কোণে ছোট করে বসাও',()=>{c.scale=.36;c.x=.78;c.y=.8;doneFn();renderInspector();}],['↙ বাম কোণে',()=>{c.scale=.36;c.x=.22;c.y=.8;doneFn();renderInspector();}],['⤢ পুরো পর্দা',()=>{c.scale=1;c.x=.5;c.y=.5;c.mask='none';doneFn();renderInspector();}]]],['hint','শিক্ষকের ভিডিও গোল করে কোণে বসাও, পেছনে স্লাইড/স্ক্রিনশট — টিউটোরিয়ালের জন্য দারুণ।']],{live,done:doneFn,defaults:{mask:'none',ring:0,ringC:'#A3E635'}}),!!(c.mask&&c.mask!=='none')));
  if(c.type==='video'){const b=document.createElement('div');b.className='chips';const f=document.createElement('button');f.className='btn sm';f.textContent='📸 এই ফ্রেম থামিয়ে রাখো (ছবি বানাও)';f.onclick=()=>freezeFrame(c);b.appendChild(f);R.appendChild(details('🎞 আরো',b,false));}}
