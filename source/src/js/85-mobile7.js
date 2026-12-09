/* ================= v6.1 mobile: on-screen keyboard, visible typing, safe layout ================= */
/* The on-screen keyboard used to cover the field being typed in (template form, inspector, on-canvas text).
   We follow window.visualViewport: the visible height goes to --vvh, the keyboard height to --kb,
   body gets .kb while a keyboard is up, and the focused field is scrolled to the middle of what is visible. */
(function(){
  const R=document.documentElement,B=document.body,vv=window.visualViewport;
  const NOKEY=/^(checkbox|radio|range|button|submit|reset|color|file|image|hidden)$/i;
  const isEd=el=>!!el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&!NOKEY.test(el.type||''))||el.isContentEditable);
  window.isTypingField=isEd;
  let full=0,raf=0,lastKb=false;
  function measure(){raf=0;
    const h=vv?vv.height:innerHeight,top=vv?Math.max(0,vv.offsetTop):0;
    const ed=isEd(document.activeElement);
    if(!ed||!full)full=Math.max(innerHeight,h);
    // keyboard: a text field has focus and the visible height dropped clearly below the full height
    const kb=ed&&isMobile()&&h<full*0.82;
    const kbH=Math.max(0,Math.round(innerHeight-h-top));
    R.style.setProperty('--vvh',Math.round(h)+'px');
    R.style.setProperty('--vvt',Math.round(top)+'px');
    R.style.setProperty('--kb',(kb?kbH:0)+'px');
    B.classList.toggle('kb-room',kb&&h>420);
    if(kb!==lastKb){lastKb=kb;B.classList.toggle('kb',kb);if(kb)setTimeout(reveal,60);requestAnimationFrame(()=>{try{fitStage();}catch(e){}});}
    else if(kb)reveal();
  }
  const sched=()=>{if(!raf)raf=requestAnimationFrame(measure);};
  // keep the focused field in the middle of the visible area (not under the keyboard / sticky bars)
  let rvT=0;
  function reveal(){clearTimeout(rvT);rvT=setTimeout(()=>{const el=document.activeElement;if(!isEd(el)||el.id==='inlineTA'&&el.classList.contains('dock'))return;
    const r=el.getBoundingClientRect(),vh=vv?vv.height:innerHeight,vt=vv?vv.offsetTop:0;
    const topLim=vt+(B.classList.contains('kb')?8:60),botLim=vt+vh-12;
    if(r.top<topLim||r.bottom>botLim){
      // tall textareas: show the caret line rather than the whole box
      let block='center';if(r.height>vh*0.55)block='nearest';
      try{el.scrollIntoView({block,inline:'nearest'});}catch(e){el.scrollIntoView();}
    }
    // iOS may pan the whole page under a fixed body; put it back
    if(window.scrollY)window.scrollTo(0,0);
  },40);}
  if(vv){vv.addEventListener('resize',sched);vv.addEventListener('scroll',sched);}
  addEventListener('resize',sched);
  addEventListener('orientationchange',()=>{full=0;setTimeout(sched,350);});
  document.addEventListener('focusin',e=>{if(!isEd(e.target))return;sched();setTimeout(sched,250);setTimeout(()=>{sched();reveal();},450);},true);
  document.addEventListener('focusout',()=>setTimeout(sched,120),true);
  // typing a long text: keep the line being typed visible
  document.addEventListener('input',e=>{if(B.classList.contains('kb')&&e.target.tagName==='TEXTAREA')reveal();},true);
  measure();
})();

/* ---- on-canvas typing (⌨ লেখো) on phones: a bar that sits right above the keyboard, live preview on the canvas ---- */
(function(){const orig=inlineEdit;
  window.inlineEdit=inlineEdit=function(c){if(!isMobile())return orig(c);
    let ta=$('#inlineTA');if(ta)ta.remove();const old=$('#inlineBar');if(old)old.remove();
    const bar=document.createElement('div');bar.id='inlineBar';
    bar.innerHTML='<div class="ib-h"><b>⌨ লেখা বদলাও</b><button class="btn xs" data-k="no">বাতিল</button><button class="btn xs pri" data-k="ok">✓ ঠিক আছে</button></div>';
    ta=document.createElement('textarea');ta.id='inlineTA';ta.className='dock in';ta.value=c.text||'';ta.rows=3;ta.dir='auto';ta.setAttribute('enterkeyhint','enter');
    ta.style.fontFamily=`'${resolveFontSafe(c.font)}','Noto Sans Bengali',sans-serif`;
    bar.appendChild(ta);document.body.appendChild(bar);
    const orig0=c.text;let fin=false;
    const done=ok=>{if(fin)return;fin=true;if(!ok)c.text=orig0;bar.remove();commit();renderTL();renderInspector();draw();renderDock();};
    ta.oninput=()=>{c.text=ta.value;draw();};
    ta.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')done(false);if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))done(true);};
    bar.querySelector('[data-k=ok]').onpointerdown=e=>{e.preventDefault();done(true);};
    bar.querySelector('[data-k=no]').onpointerdown=e=>{e.preventDefault();done(false);};
    ta.onblur=()=>setTimeout(()=>{if(document.activeElement!==ta)done(true);},150);
    ta.focus({preventScroll:true});try{const n=ta.value.length;ta.setSelectionRange(n,n);}catch(e){}
  };
  function resolveFontSafe(f){try{return (typeof resolveFont==='function'?resolveFont(f||'@head'):f)||'Noto Sans Bengali';}catch(e){return 'Noto Sans Bengali';}}
})();

/* phones: open the on-canvas editor in the same tap, so the keyboard comes up (iOS needs the tap) */
(function(){const prev=dockAction;
  window.dockAction=dockAction=function(a){if(a==='type'&&isMobile()){const c=[...UI.sel].map(clipById).filter(Boolean)[0];if(!c)return;if(UI.t<c.start||UI.t>=c.start+c.dur)seek(c.start+Math.min(c.dur/2,1));closeSheets();inlineEdit(c);return;}return prev(a);};
})();

/* template preview keeps the design's shape on phones */
(function(){const o=startPrev;
  window.startPrev=startPrev=function(){const r=o.apply(this,arguments);const pv=document.querySelector('.tg-pv');if(pv&&GAL.prev&&GAL.prev.p)pv.style.setProperty('--pvr',GAL.prev.p.W+'/'+GAL.prev.p.H);return r;};
})();

/* ---- error log: keeps the last 25 errors so the owner can paste them to Claude/Gemini ---- */
const ERRLOG=(()=>{let a=[];try{a=JSON.parse(localStorage.getItem('gzs-errlog')||'[]');}catch(e){a=[];}return a;})();
function logErr(kind,msg,where){try{const m=String(msg||'').slice(0,300);if(!m||/ResizeObserver loop/.test(m))return;ERRLOG.push({t:new Date().toISOString(),v:STUDIO_VER,k:kind,m,w:String(where||'').slice(0,200)});while(ERRLOG.length>25)ERRLOG.shift();localStorage.setItem('gzs-errlog',JSON.stringify(ERRLOG));}catch(e){}}
addEventListener('error',e=>logErr('error',e.message,(e.filename||'')+':'+(e.lineno||'')+':'+(e.colno||'')));
addEventListener('unhandledrejection',e=>{const r=e.reason;logErr('promise',r&&r.message||r,r&&r.stack&&r.stack.split('\n')[1]);});
function copyErrLog(){const lines=[`Gen Z Studio ${STUDIO_VER} · ${navigator.userAgent}`,`স্ক্রিন ${innerWidth}×${innerHeight} · ${matchMedia('(display-mode: standalone)').matches?'ইনস্টল করা অ্যাপ':'ব্রাউজার'}`,''];
  if(!ERRLOG.length)lines.push('(কোনো এরর জমা নেই)');else ERRLOG.forEach(x=>lines.push(`${x.t} [${x.v}] ${x.k}: ${x.m} ${x.w?'@ '+x.w:''}`));
  const txt=lines.join('\n');const ok=()=>toast(ERRLOG.length?`🐞 ${bn(ERRLOG.length)}টি এরর কপি হয়েছে — Claude/Gemini-কে পেস্ট করে দাও`:'✓ কোনো এরর নেই — তথ্য কপি হয়েছে',4000);
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(ok,()=>{prompt('কপি করে নাও:',txt);});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#bErrLog');if(!b)return;if(typeof ddClose==='function')ddClose();copyErrLog();});
