/* ================= v6 boot ================= */
function migrate6(p){if(!p)return p;p.fonts=p.fonts||{};p.v6=1;return p;}
async function boot(){busy(true,'Gen Z Studio চালু হচ্ছে…');
  try{await Promise.all(['Anek Bangla','Noto Sans Bengali','Outfit','Plus Jakarta Sans','Noto Sans'].flatMap(f=>[400,700,800].map(w=>document.fonts.load(`${w} 20px "${f}"`,'অআ Aa'))).concat([500,600,700,800].map(w=>document.fonts.load(`${w} 20px Inter`))));}catch(e){}
  await loadPrefs();if(typeof loadBrandAssets==='function')await loadBrandAssets();
  logoImg('gzt');logoImg('gzm');
  const saved=await idbGet('kv','project');
  if(saved){try{P=JSON.parse(saved);}catch(e){P=null;}}
  if(!P)P=newProject();migrate6(P);
  await restoreAssets();await restoreFonts();markTrashedAssets();
  if(P.vfx)for(const id in P.vfx)if(A[id])A[id].fx=P.vfx[id];
  detectFonts().then(()=>{if(UI.sel.size)renderInspector();draw();});
  document.fonts.addEventListener('loadingdone',()=>{draw();if($('#mTpl').classList.contains('show'))reprev();});
  HIST.last=snapshot();setRatio(P.ratio,true);bind();bind6();buildMNav();setZoom(55);renderAll();setPlayIcon();busy(false);
  if(typeof libInit==='function')libInit();
  pwaInit();
  if(!P.clips.length&&!new URLSearchParams(location.search).get('do'))setTimeout(openWelcome,350);
  window.GZ={P:()=>P,A,UI,addFiles,addAssetToTL,seek,play,stop,mixdown,splitAt,importTiming,renderAll,draw,recordVideo,projectZip,openProjectFile,silenceCut,setTab,deleteSel,buildExport,makeZip,readZip,capCards,buildTpl,TPLS,openGallery,selectTpl,applyTpl,resolveFont,openSheet,closeSheets,dockAction,dockTool,renderFrame,withP,THEMES,GAL};
}
boot();
