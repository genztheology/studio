/* ================= v6: animated backgrounds, text effects, more loops, blend/flip/shadow ================= */
const BG_ANIMS=[['none','নেই'],['aurora','অরোরা (আলোর ঢেউ)'],['bokeh','বোকে (ঝাপসা আলো)'],['particles','কণা ও রেখা'],['stars','তারা মিটমিট'],['waves','ঢেউ'],['stripes','চলমান স্ট্রাইপ'],['rays','আলোর রশ্মি'],['geo','ঘুরন্ত ইসলামিক নকশা'],['snow','হালকা ঝরনা'],['grain','ফিল্ম দানা']];
function bgAnimCol(c){return c.animC||c.c3||c.c2||'#A3E635';}
function drawBgAnim(g,c,t,W,H){const k=c.animAmt??0.6,sp=c.animSpd??1,T=t*sp,col=bgAnimCol(c),col2=c.c2||'#53BDEB';g.save();
  switch(c.anim){
  case'aurora':{g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const cc=i%2?col:col2;const yb=H*(0.18+i*0.16);g.beginPath();g.moveTo(-50,H);
      for(let x=-50;x<=W+50;x+=30){const y=yb+Math.sin(x/W*Math.PI*(1.2+i*0.35)+T*(0.5+i*0.17)+i)*H*0.07+Math.sin(x/W*7+T*0.9+i*2)*H*0.015;g.lineTo(x,y);}g.lineTo(W+50,H);g.closePath();
      const gr=g.createLinearGradient(0,yb-H*0.12,0,yb+H*0.35);gr.addColorStop(0,hexA(cc,0));gr.addColorStop(0.25,hexA(cc,0.32*k));gr.addColorStop(1,hexA(cc,0));g.fillStyle=gr;g.filter=`blur(${Math.round(W*0.02*CURQ)}px)`;g.fill();}g.filter='none';break;}
  case'bokeh':{g.globalCompositeOperation='lighter';const N=Math.round(18+22*k);for(let i=0;i<N;i++){const r=(0.02+rnd(i+3)*0.07)*W,x=(rnd(i)*1.2-0.1)*W+Math.sin(T*0.3+i)*W*0.03,y=((rnd(i+9)-T*0.025*(0.4+rnd(i+5)))%1+1)%1*(H+2*r)-r;
      const gr=g.createRadialGradient(x,y,0,x,y,r);const cc=i%3?col:col2;gr.addColorStop(0,hexA(cc,0.28*k));gr.addColorStop(0.7,hexA(cc,0.12*k));gr.addColorStop(1,hexA(cc,0));g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}break;}
  case'particles':{const N=Math.round(26+30*k),pts=[];for(let i=0;i<N;i++){pts.push([((rnd(i)+Math.sin(T*0.13*(0.5+rnd(i+1))+i)*0.08)%1+1)%1*W,((rnd(i+40)+Math.cos(T*0.11*(0.5+rnd(i+2))+i*1.7)*0.08)%1+1)%1*H]);}
      const md=W*0.2;g.lineWidth=1.6;for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const d=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);if(d<md){g.strokeStyle=hexA(col,(1-d/md)*0.35*k);g.beginPath();g.moveTo(...pts[i]);g.lineTo(...pts[j]);g.stroke();}}
      g.fillStyle=hexA(col,0.75*k+0.2);for(const p of pts){g.beginPath();g.arc(p[0],p[1],3.4,0,6.283);g.fill();}break;}
  case'stars':{const N=Math.round(70+90*k);for(let i=0;i<N;i++){const x=rnd(i)*W,y=rnd(i+77)*H,tw=0.4+0.6*(0.5+0.5*Math.sin(T*(1+rnd(i+5)*3)+i));const r=(0.8+rnd(i+11)*2.6)*(W/1080);
      g.fillStyle=hexA(i%7?'#FFFFFF':col,tw*(0.5+0.5*k));g.beginPath();g.arc(x,y,r,0,6.283);g.fill();if(rnd(i+2)>0.93){g.strokeStyle=hexA('#FFFFFF',tw*0.5*k);g.lineWidth=1.2;g.beginPath();g.moveTo(x-r*5,y);g.lineTo(x+r*5,y);g.moveTo(x,y-r*5);g.lineTo(x,y+r*5);g.stroke();}}break;}
  case'waves':{for(let i=0;i<4;i++){const yb=H*(0.72+i*0.07),a=H*0.025*(1+i*0.3);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,yb+Math.sin(x/W*Math.PI*2*(1+i*0.5)+T*(1+i*0.3))*a);g.lineTo(W,H);g.closePath();g.fillStyle=hexA(i%2?col:col2,(0.10+i*0.05)*k*1.6);g.fill();}break;}
  case'stripes':{g.translate(W/2,H/2);g.rotate(-Math.PI/5);const s=W*0.09,off=(T*60)%(s*2);g.fillStyle=hexA(col,0.09*k);for(let x=-H*1.5-s*2+off;x<H*1.5;x+=s*2)g.fillRect(x,-H*1.5,s,H*3);break;}
  case'rays':{g.translate(W/2,H*0.38);g.rotate(T*0.12);g.globalCompositeOperation='lighter';const n=18,R=Math.hypot(W,H);for(let i=0;i<n;i++){g.rotate(Math.PI*2/n);const gr=g.createLinearGradient(0,0,R,0);gr.addColorStop(0,hexA(col,0.22*k));gr.addColorStop(1,hexA(col,0));g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(R,-R*0.07);g.lineTo(R,R*0.07);g.closePath();g.fill();}break;}
  case'geo':{g.strokeStyle=hexA(col,0.16*k+0.04);g.lineWidth=2;const s=W*0.22;for(let y=-s;y<H+s;y+=s)for(let x=-s;x<W+s;x+=s){g.save();g.translate(x+((y/s)%2?s/2:0),y);g.rotate(T*0.15*((x/s+y/s)%2?1:-1));for(let i=0;i<2;i++){g.rotate(Math.PI/4);g.strokeRect(-s*0.3,-s*0.3,s*0.6,s*0.6);}g.beginPath();g.arc(0,0,s*0.16,0,6.283);g.stroke();g.restore();}break;}
  case'snow':{const N=Math.round(50+80*k);g.fillStyle=hexA(c.animC||'#FFFFFF',0.7);for(let i=0;i<N;i++){const r=(1.5+rnd(i+3)*4)*(W/1080),x=((rnd(i)+Math.sin(T*0.5+i)*0.02)%1+1)%1*W,y=((rnd(i+9)+T*0.05*(0.5+rnd(i+5)))%1)*(H+20)-10;g.globalAlpha=0.35+0.65*rnd(i+1);g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}g.globalAlpha=1;break;}
  case'grain':{const gc=grainCanvas();g.globalAlpha=0.12+0.25*k;g.globalCompositeOperation='overlay';const o=Math.floor(T*24)%4;g.drawImage(gc,-o*37%256,-o*53%256,W+256,H+256);break;}
  }g.restore();}

/* ---------- text effects ---------- */
const TEXT_FX=[['none','নেই'],['neon','নিয়ন'],['3d','৩D'],['long','লম্বা ছায়া'],['retro','রেট্রো ছায়া'],['outline','শুধু আউটলাইন'],['sticker','স্টিকার'],['glitch','গ্লিচ'],['rainbow','রংধনু'],['gold','সোনালি'],['chrome','ক্রোম'],['fire','আগুন']];
function tfxFill(g,c,fill,bw,bh,t){const k=c.tfx;
  if(k==='rainbow'){const gr=g.createLinearGradient(-bw/2,0,bw/2,0);const o=(t*0.4)%1;for(let i=0;i<=6;i++)gr.addColorStop(i/6,`hsl(${((i/6+o)*360)%360},90%,62%)`);return gr;}
  if(k==='gold'){const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,'#FFF3B0');gr.addColorStop(0.35,'#F5C542');gr.addColorStop(0.5,'#B8860B');gr.addColorStop(0.65,'#F7D774');gr.addColorStop(1,'#8C6A12');return gr;}
  if(k==='chrome'){const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,'#FFFFFF');gr.addColorStop(0.45,'#B8C4D6');gr.addColorStop(0.5,'#4B5563');gr.addColorStop(0.55,'#E5E7EB');gr.addColorStop(1,'#9CA3AF');return gr;}
  if(k==='fire'){const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,'#FEF08A');gr.addColorStop(0.5,'#FB923C');gr.addColorStop(1,'#DC2626');return gr;}
  return null;}
function textFx(g,c,txt,x,y,S,fill,t,li){const k=c.tfx,a=c.tfxAmt??1,col=c.tfxC||(k==='sticker'?'#FFFFFF':k==='3d'||k==='long'||k==='retro'?darken(c.color||'#FFFFFF',0.55):(c.color||'#A3E635'));g.lineJoin='round';
  switch(k){
  case'neon':{g.save();g.shadowColor=c.tfxC||c.color||'#A3E635';for(const b of [S*0.9*a,S*0.45*a,S*0.15]){g.shadowBlur=b;g.strokeStyle=c.tfxC||c.color||'#A3E635';g.lineWidth=S*0.05;g.strokeText(txt,x,y);}g.restore();g.fillStyle=lighten(c.color||'#A3E635',0.75);g.fillText(txt,x,y);return true;}
  case'3d':{const n=Math.round(10*a)+2,d=S*0.012;g.fillStyle=col;for(let i=n;i>0;i--)g.fillText(txt,x+i*d,y+i*d);g.fillStyle=fill;g.fillText(txt,x,y);return true;}
  case'long':{const n=Math.round(30*a)+4,d=S*0.01;for(let i=n;i>0;i--){g.fillStyle=hexA(col,0.55*(1-i/n)+0.08);g.fillText(txt,x+i*d,y+i*d);}g.fillStyle=fill;g.fillText(txt,x,y);return true;}
  case'retro':{const d=S*0.07*a;g.fillStyle=c.tfxC||'#F472B6';g.fillText(txt,x+d,y+d);g.lineWidth=S*0.04;g.strokeStyle=c.tfxC?darken(c.tfxC,0.5):'#111';g.strokeText(txt,x+d,y+d);g.fillStyle=fill;g.fillText(txt,x,y);g.strokeStyle='#111';g.lineWidth=S*0.03;g.strokeText(txt,x,y);return true;}
  case'outline':{g.lineWidth=Math.max(2,S*0.045*a);g.strokeStyle=c.tfxC||c.color||'#FFFFFF';g.strokeText(txt,x,y);return true;}
  case'sticker':{g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=S*0.25;g.shadowOffsetY=S*0.08;g.lineWidth=S*0.22*a;g.strokeStyle=col;g.strokeText(txt,x,y);g.restore();g.lineWidth=S*0.22*a;g.strokeStyle=col;g.strokeText(txt,x,y);g.fillStyle=fill;g.fillText(txt,x,y);return true;}
  case'glitch':{const j=Math.floor(t*14),o=S*0.035*a*(rnd(j+li*7)>0.6?2.2:1);g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,0,80,.85)';g.fillText(txt,x-o,y+(rnd(j)-0.5)*o);g.fillStyle='rgba(0,229,255,.85)';g.fillText(txt,x+o,y-(rnd(j+3)-0.5)*o);g.restore();g.fillStyle=fill;g.fillText(txt,x,y);
      if(rnd(j+11)>0.7){const h=S*0.18;g.save();g.beginPath();g.rect(-P.W,y-h/2+(rnd(j+5)-0.5)*S*0.6,P.W*2,h);g.clip();g.fillStyle=fill;g.fillText(txt,x+(rnd(j+9)-0.5)*S*0.35,y);g.restore();}return true;}
  case'gold':case'chrome':case'fire':{g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=S*0.2;g.shadowOffsetY=S*0.06;g.fillStyle=fill;g.fillText(txt,x,y);g.restore();g.lineWidth=S*0.018;g.strokeStyle=k==='gold'?'#7A5A0A':k==='fire'?'#7F1D1D':'#374151';g.strokeText(txt,x,y);g.fillStyle=fill;g.fillText(txt,x,y);return true;}
  case'rainbow':{g.fillStyle=fill;g.fillText(txt,x,y);return true;}
  }return false;}

/* ---------- more loops ---------- */
const LOOP6={jelly:(r,lt,k)=>{const s=Math.sin(lt*6.5);r.sx*=1+0.07*k*s;r.sy=(r.sy||1)*(1-0.07*k*s);},rainbow:(r,lt,k)=>{r.hue=(lt*120*k)%360;},hop:(r,lt,k)=>{r.dy-=Math.abs(Math.sin(lt*4))*P.H*0.018*k;},wiggle:(r,lt,k)=>{r.rot+=Math.sin(lt*10)*3.5*k;r.dx+=Math.sin(lt*7)*3*k;},
  tada:(r,lt,k)=>{const p=lt%2.4;if(p<0.8){const e=Math.sin(p/0.8*Math.PI);r.s*=1+0.1*k*e;r.rot+=Math.sin(p*40)*5*k*e;}},orbit:(r,lt,k)=>{r.dx+=Math.cos(lt*1.6)*P.W*0.012*k;r.dy+=Math.sin(lt*1.6)*P.H*0.008*k;},breathe:(r,lt,k)=>{r.a*=0.75+0.25*(0.5+0.5*Math.sin(lt*2));r.s*=1+0.025*k*Math.sin(lt*2);}};
LOOPS.push(['jelly','জেলি'],['rainbow','রংধনু রং'],['hop','লাফানো'],['wiggle','নড়াচড়া'],['tada','টা-ডা!'],['orbit','গোল ঘোরা'],['breathe','নিঃশ্বাস']);

/* animated background presets */
BG_PRESETS.push(['🌌 অরোরা রাত',{grad:'radial',c1:'#050A18',c2:'#0E2A4A',animC:'#A3E635',anim:'aurora',animAmt:.7,vignette:true}],['✨ বোকে সোনালি',{grad:'radial',c1:'#0B0B12',c2:'#3D2E0A',anim:'bokeh',animC:'#E7C46A',animAmt:.6,vignette:true}],['🔗 টেক কণা',{grad:'linear',c1:'#060B16',c2:'#0B2545',angle:160,anim:'particles',animC:'#53BDEB',animAmt:.6}],
  ['⭐ তারার আকাশ',{grad:'linear',c1:'#02040C',c2:'#0D1B3E',angle:180,anim:'stars',animC:'#FDE68A',animAmt:.7}],['🌊 ঢেউ',{grad:'linear',c1:'#05223A',c2:'#0C7DB5',angle:180,anim:'waves',animC:'#7DD3FC',animAmt:.7}],['☀ আলোর রশ্মি',{grad:'radial',c1:'#0A0A10',c2:'#3D2E0A',anim:'rays',animC:'#F5E6B8',animAmt:.5,vignette:true}],
  ['🕌 ইসলামিক চলমান',{grad:'radial',c1:'#03120A',c2:'#166534',anim:'geo',animC:'#86EFAC',animAmt:.5,vignette:true}],['🎞 স্ট্রাইপ পপ',{grad:'linear',c1:'#0E1A04',c2:'#2F5208',angle:150,anim:'stripes',animC:'#D9F99D',animAmt:.6}],['❄ হালকা ঝরনা',{grad:'linear',c1:'#0B1020',c2:'#1E3A5F',angle:180,anim:'snow',animAmt:.5}]);

const BLENDS=[['normal','স্বাভাবিক'],['screen','স্ক্রিন (উজ্জ্বল)'],['lighter','আলো যোগ'],['multiply','মাল্টিপ্লাই (গাঢ়)'],['overlay','ওভারলে'],['soft-light','সফট লাইট'],['hard-light','হার্ড লাইট'],['color-dodge','কালার ডজ'],['darken','গাঢ়টা'],['lighten','হালকাটা'],['difference','পার্থক্য'],['luminosity','উজ্জ্বলতা'],['color','রং'],['hue','হিউ'],['saturation','স্যাচুরেশন']];

/* ---------- inspector extras (called at the end of renderInspector) ---------- */
function inspExtra6(R,c){
  if(c.type==='text'){const after=[...R.querySelectorAll('details.grp')].find(d=>d.querySelector('summary').textContent.includes('রং ও স্টাইল'));R.insertBefore(details('🌟 লেখার ইফেক্ট',form(c,[['chips','ইফেক্ট','tfx',{opts:TEXT_FX}],['row','',[['color','ইফেক্টের রং','tfxC'],['range','মাত্রা','tfxAmt',{min:0.2,max:2.5,step:0.05,def:1,fmt:x=>x.toFixed(2)+'x'}]]],['hint','নিয়ন, ৩D, সোনালি, গ্লিচ… লেখার রং আর ইফেক্টের রং মিলিয়ে নিজের স্টাইল বানাও, তারপর "⭐ স্টাইল সেভ"।']],{live,done:doneFn,defaults:{tfx:'none',tfxAmt:1}}),false),after?after.nextSibling:null);}
  if(c.type==='color')R.appendChild(details('🌌 চলমান ব্যাকগ্রাউন্ড',form(c,[['select','নড়াচড়া','anim',{opts:BG_ANIMS}],['color','আলো/কণার রং','animC'],['row','',[['range','মাত্রা','animAmt',{min:0.1,max:1,step:0.01,def:.6,fmt:pct}],['range','গতি','animSpd',{min:0.1,max:4,step:0.05,def:1,fmt:x=>x.toFixed(2)+'x'}]]]],{live,done:doneFn,defaults:{anim:'none',animAmt:.6,animSpd:1}}),true));
  if(['image','video','text','overlay'].includes(c.type)&&c.sub!=='wa')R.appendChild(details('🎭 মিশ্রণ, ছায়া ও উল্টানো',form(c,[['select','মিশ্রণ (ব্লেন্ড মোড)','blend',{opts:BLENDS}],['row','',[['toggle','আড়াআড়ি উল্টাও','flipX'],['toggle','খাড়া উল্টাও','flipY']]],
    ['sec','ছায়া'],['row','',[['range','ছায়ার গাঢ়ত্ব','dsh',{min:0,max:1,step:0.01,def:0,fmt:pct}],['color','ছায়ার রং','dshC']]],['row','',[['range','ঝাপসা','dshB',{min:0,max:150,step:1,def:40,fmt:x=>x+'px'}],['range','নিচে সরানো','dshY',{min:-80,max:80,step:1,def:18,fmt:x=>x+'px'}]]],
    c.type!=='image'&&c.type!=='video'?['toggle','রং-ফিল্টার এতেও লাগাও (নিচের ফিল্টার অংশ)','flt6']:null,
    ['hint','স্ক্রিন/আলো যোগ: কালো অংশ মুছে আলো বা ইফেক্ট ভিডিও বসাতে। মাল্টিপ্লাই: সাদা অংশ মুছতে।']].filter(Boolean),{live,done:doneFn,defaults:{blend:'normal',dsh:0,dshB:40,dshY:18,dshC:'#000000'}}),false));
  if((c.type==='text'||c.type==='overlay')&&c.flt6)R.appendChild(details('🎨 রং ও ফিল্টার',form(c,filterSpecs(),{live,done:doneFn,defaults:{flt:'none',bri:1,con:1,sat:1,hue:0,fblur:0}}),false));
  if(typeof inspVideo6==='function')inspVideo6(R,c);if(typeof inspVoice6==='function')inspVoice6(R,c);if(typeof inspLib6==='function')inspLib6(R,c);}
