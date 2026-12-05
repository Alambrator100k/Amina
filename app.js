(function(){
var d=document, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var W=innerWidth, mobile=W<600, hover=matchMedia('(hover:hover)').matches;
var raf=window.requestAnimationFrame.bind(window);

/* ---------- lazy confetti (not on the critical path) ---------- */
var cfLoading=false, cfQueue=[];
function withConfetti(fn){
  if(window.confetti){fn();return}
  cfQueue.push(fn);
  if(cfLoading)return;
  cfLoading=true;
  var s=d.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js';
  s.async=true;
  s.onload=function(){var q=cfQueue;cfQueue=[];q.forEach(function(f){f()})};
  s.onerror=function(){cfQueue=[]};
  d.head.appendChild(s);
}
function cf(o){if(reduce)return;withConfetti(function(){if(window.confetti)confetti(o)})}
if('requestIdleCallback' in window)requestIdleCallback(function(){withConfetti(function(){})},{timeout:4000});
else setTimeout(function(){withConfetti(function(){})},2500);

/* ---------- sky: canvas, 30fps, no shadowBlur, pauses off-screen ---------- */
var cv=d.getElementById('sky'),cx=cv.getContext('2d'),SW=0,SH=0,S=[],P=[],vis=!d.hidden,heroVis=true,frame=0;
var dpr=Math.min(devicePixelRatio||1,mobile?1.5:2);
function rs(){SW=innerWidth;SH=innerHeight;cv.width=SW*dpr;cv.height=SH*dpr;cv.style.width=SW+'px';cv.style.height=SH+'px';cx.setTransform(dpr,0,0,dpr,0,0)}
rs();
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(rs,250)},{passive:true});
var ns=mobile?32:64, np=mobile?9:14;
for(var i=0;i<ns;i++)S.push({x:Math.random()*SW,y:Math.random()*SH,r:Math.random()*1.4+.4,p:Math.random()*6.3,s:Math.random()*.02+.005});
for(var j=0;j<np;j++)P.push({x:Math.random()*SW,y:Math.random()*SH,r:Math.random()*2+1,v:Math.random()*.4+.15,a:Math.random()*6.3});
function loop(){
  if(!vis||!heroVis)return;
  raf(loop);
  if((frame++&1))return;              /* ~30fps */
  cx.clearRect(0,0,SW,SH);
  cx.fillStyle='#fff6d6';
  for(var i=0;i<S.length;i++){var s=S[i];s.p+=s.s;cx.globalAlpha=.3+.6*Math.abs(Math.sin(s.p));cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.3);cx.fill()}
  cx.fillStyle='#f4cf72';cx.globalAlpha=.5;
  for(var k=0;k<P.length;k++){var p=P[k];p.y-=p.v;p.a+=.015;p.x+=Math.sin(p.a)*.4;if(p.y<-10){p.y=SH+10;p.x=Math.random()*SW}cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.3);cx.fill()}
  cx.globalAlpha=1;
}
d.addEventListener('visibilitychange',function(){vis=!d.hidden;if(vis)loop()});
if('IntersectionObserver' in window){
  new IntersectionObserver(function(e){heroVis=e[0].isIntersecting;if(heroVis)loop()}).observe(d.querySelector('.hero'));
}
if(!reduce)loop();

/* ---------- sound: synthesised in the browser (no files, no download) ---------- */
var au=d.getElementById('bgAudio'),ab=d.getElementById('audio'),ai=d.getElementById('aicon');
var AC=null,act=[],soundOn=true,athanOn=false,noiseBuf=null;
function ac(){
  if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C()}catch(e){return null}}
  if(AC.state==='suspended')AC.resume();
  return AC;
}
function stopAll(){for(var i=0;i<act.length;i++){try{act[i].stop()}catch(e){}}act=[]}
function env(c,t,a,d,peak){
  var g=c.createGain();g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(peak,t+a);
  g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
  return g;
}
function beep(c,t,f1,f2,dur,peak,type){
  var o=c.createOscillator(),g=env(c,t,.01,dur,peak);
  o.type=type||'sine';o.frequency.setValueAtTime(f1,t);
  if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.05);act.push(o);
}
function noise(c){
  if(!noiseBuf){
    var n=Math.floor(c.sampleRate*.5),b=c.createBuffer(1,n,c.sampleRate),ch=b.getChannelData(0);
    for(var i=0;i<n;i++)ch[i]=(Math.random()*2-1)*.6;
    noiseBuf=b;
  }
  var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;
  s.buffer=noiseBuf;f.type='bandpass';f.Q.value=1.1;
  f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2200,t+.42);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
  s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);s.stop(t+.6);act.push(s);
}
var SND={
  tap:function(c,t){beep(c,t,1500,780,.05,.07)},
  whoosh:function(c,t){noise(c)},
  chime:function(c,t){beep(c,t,659,659,1.1,.10);beep(c,t,1318,1318,.7,.05)},
  win:function(c,t){beep(c,t,523.25,523.25,.45,.09);beep(c,t+.13,659.25,659.25,.5,.09);beep(c,t+.26,783.99,783.99,.8,.10)}
};
function ui(name){
  if(!soundOn||athanOn)return;
  var c=ac();if(!c||!SND[name])return;
  try{stopAll();SND[name](c,c.currentTime+.02)}catch(e){}
}
function setA(on){soundOn=on;ai.querySelector('use').setAttribute('href',on?'#i-volume-high':'#i-volume-xmark');ab.setAttribute('aria-label',on?'إيقاف الصوت':'تشغيل الصوت');if(!on)ab.classList.remove('on')}
function stopAthan(){try{au.pause()}catch(e){}athanOn=false;ab.classList.remove('on')}
ab.onclick=function(){
  ui('tap');
  if(soundOn){setA(false);stopAthan();stopAll()}
  else{
    setA(true);au.volume=.7;
    var pr=au.play();
    if(pr&&pr.then)pr.then(function(){athanOn=true;ab.classList.add('on')}).catch(function(){});
  }
};
setA(true);

/* ---------- intro gate ---------- */
var gate=d.getElementById('gate'),scs=[].slice.call(d.querySelectorAll('.sc')),gp=d.getElementById('gp'),
    si=-1,gdone=false,tm,T=[3000,3100,3100,3300,3400,3000];
var tot=T.reduce(function(x,y){return x+y},0),t0=Date.now(),fxh=d.getElementById('fxh'),fxg=d.getElementById('fxg');
function finish(){
  if(gdone)return;gdone=true;clearTimeout(tm);
  gate.classList.add('off');
  d.body.classList.remove('lock');
  setTimeout(function(){d.querySelector('.hero').classList.add('in')},120);
  setTimeout(function(){fxh.classList.add('grow')},900);
  setTimeout(function(){cf({particleCount:70,spread:105,startVelocity:40,origin:{y:.6},colors:['#f4cf72','#fff6d6','#c99a2e','#2fbf7f'],zIndex:200})},1100);
}
function next(){
  if(gdone)return;
  if(si>=0){var p=scs[si];p.classList.remove('on');p.classList.add('out');setTimeout(function(){p.classList.remove('out')},900)}
  si++;
  if(si>=scs.length){finish();return}
  setTimeout(function(){if(!gdones())scs[si].classList.add('on')},330);
  tm=setTimeout(next,T[si]);
}
function gdones(){return gdone}
(function pg(){if(gdone)return;gp.style.width=Math.min(100,(Date.now()-t0)/tot*100)+'%';raf(pg)})();
d.getElementById('skip').onclick=function(){ui('whoosh');finish()};
next();

/* ---------- reveal on scroll (IntersectionObserver, no library) ---------- */
var rvs=[].slice.call(d.querySelectorAll('.rv'));
if(reduce||!('IntersectionObserver' in window)){rvs.forEach(function(el){el.classList.add('in')})}
else{
  var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){if(es[i].isIntersecting){es[i].target.classList.add('in');io.unobserve(es[i].target)}}},{rootMargin:'0px 0px -10% 0px'});
  rvs.forEach(function(el){io.observe(el)});
}

/* ---------- light hero parallax (desktop, transform only) ---------- */
if(!reduce){
  var hero=d.querySelector('.hero'),moon=d.querySelector('.moon'),h1=d.getElementById('h1'),hvis=true,ticking=false;
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){hvis=e[0].isIntersecting}).observe(hero);
  addEventListener('scroll',function(){
    if(!hvis||ticking)return;ticking=true;
    raf(function(){ticking=false;
      var hh=hero.offsetHeight||innerHeight,p=Math.min(1,Math.max(0,scrollY/hh));
      moon.style.translate='0 '+(-.4*moon.offsetHeight*p).toFixed(1)+'px';
      moon.style.opacity=(1-.8*p).toFixed(2);
      h1.style.translate='0 '+(-.18*h1.offsetHeight*p).toFixed(1)+'px'});
  },{passive:true});
}

/* ---------- scroll progress bar ---------- */
var bar=d.getElementById('bar'),bt=false;
function prog(){var h=d.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
addEventListener('scroll',function(){if(bt)return;bt=true;raf(function(){bt=false;prog()})},{passive:true});prog();

/* ---------- gift boxes ---------- */
var M=[
{t:'تاج الوقار',i:'crown',fx:'burst',a:'يُقال لصاحب القرآن: اقرأ وارتقِ، ورتّل كما كنتِ ترتّلين في الدنيا، فإن منزلتكِ عند آخر آية تقرئينها.'},
{t:'نور الآيات',i:'lightbulb',fx:'glow',a:'كل آية حفظتِها نورٌ في قلبكِ، فاجعليها نورًا في خُلُقكِ وفي دربكِ، يراه كل من حولكِ.'},
{t:'دعوة صادقة',i:'hands-praying',fx:'rise',a:'اللهم اجعل أمينة من أهل القرآن، أهلكَ وخاصتكَ، وثبّت حفظها، ولا تنسها منه شيئًا، وانفع بها.'},
{t:'ثمرة الصبر',i:'hourglass-half',fx:'rain',a:'حفظكِ لم يكن صدفة. هو ساعات صبرٍ وإخلاصٍ ومراجعة، كتبها الله لكِ. هنيئًا لكِ ثمرة تعبكِ.'},
{t:'فرحة الوالدين',i:'heart',fx:'burst',a:'والداكِ اليوم تاجٌ على رأسيهما بفضل الله ثم بكِ، وفرحتهما بكِ من بركة القرآن.'},
{t:'بداية الطريق',i:'road',fx:'glow',a:'ختمتِ الحفظ، لكن الرحلة بدأت للتو: مراجعة، وتدبّر، وعمل. فاحفظي القرآن يحفظكِ.'}
];
var cin=d.getElementById('cin'),done={},cnt=0,busy=false;
function fire(fx,col){
  if(reduce)return;
  var cols=[col,'#fff6d6','#f4cf72'];
  if(fx==='burst'){cf({particleCount:55,spread:100,startVelocity:36,origin:{y:.55},colors:cols,zIndex:200})}
  else if(fx==='rise'){var e=Date.now()+1300;(function f(){cf({particleCount:2,angle:90,spread:120,startVelocity:12,gravity:-.25,ticks:180,origin:{x:Math.random(),y:1},colors:cols,scalar:1.2,zIndex:200});if(Date.now()<e)raf(f)})()}
  else if(fx==='rain'){var e2=Date.now()+1400;(function f(){cf({particleCount:2,angle:270,spread:60,startVelocity:8,gravity:.5,ticks:220,origin:{x:Math.random(),y:-.05},colors:cols,zIndex:200});if(Date.now()<e2)raf(f)})()}
  else{cf({particleCount:34,spread:360,startVelocity:16,origin:{x:.5,y:.45},colors:cols,gravity:.3,ticks:160,zIndex:200,scalar:.9})}
}
function show(i,el){
  if(busy)return;busy=true;ui('chime');
  var m=M[i],col=getComputedStyle(el).getPropertyValue('--c').trim();
  cin.style.setProperty('--c',col);
  d.getElementById('cicon').querySelector('use').setAttribute('href','#i-'+m.i);
  d.getElementById('ct').textContent=m.t;
  var tx=d.getElementById('cm'),frag=d.createDocumentFragment(),ws=m.a.split(' ');
  for(var w=0;w<ws.length;w++){var s=d.createElement('span');s.textContent=ws[w]+' ';s.style.animationDelay=(1.9+w*.12).toFixed(2)+'s';frag.appendChild(s)}
  tx.textContent='';tx.appendChild(frag);
  cin.setAttribute('data-fx',m.fx);
  var xb=d.getElementById('cx');
  xb.style.animationDelay=(1.9+ws.length*.12+.35).toFixed(2)+'s';
  cin.classList.add('on');d.body.classList.add('lock');
  setTimeout(function(){fire(m.fx,col)},1000);
  if(!done[i]){done[i]=1;cnt++;el.classList.add('done');d.getElementById('n').textContent=cnt}
}
function close(){
  ui('tap');
  cin.classList.remove('on');d.body.classList.remove('lock');
  setTimeout(function(){
    busy=false;
    if(cnt===6&&!window.__fin){
      window.__fin=1;
      d.getElementById('game').scrollIntoView({block:'center'});
      if(!reduce){var e=Date.now()+1800;(function f(){cf({particleCount:5,angle:60,spread:70,origin:{x:0,y:.7},colors:['#f4cf72','#fff6d6','#2fbf7f'],zIndex:200});cf({particleCount:5,angle:120,spread:70,origin:{x:1,y:.7},colors:['#f4cf72','#fff6d6','#2fbf7f'],zIndex:200});if(Date.now()<e)raf(f)})()}
      var c=d.querySelector('.cnt');c.innerHTML='<svg class="i" aria-hidden="true"><use href="#i-star"/></svg> فتحتِ كل الصناديق، مبارك لكِ يا أمينة <svg class="i" aria-hidden="true"><use href="#i-star"/></svg>';
    }
  },600);
}
d.getElementById('cx').onclick=close;
addEventListener('keydown',function(e){if(e.key==='Escape'&&cin.classList.contains('on'))close()});
d.querySelectorAll('.bx').forEach(function(b){b.addEventListener('click',function(){show(+b.dataset.i,b)})});

/* ---------- rotating praise line + duas ---------- */
var rs2=d.querySelectorAll('#rot span'),ri=0;
setInterval(function(){rs2[ri].classList.remove('on');ri=(ri+1)%rs2.length;rs2[ri].classList.add('on')},3600);
var D=['اللهم اجعل القرآن العظيم ربيع قلبها، ونور صدرها، وجلاء حزنها، وذهاب همّها.','اللهم ارفع بالقرآن درجتها في الجنة، واجعله شافعًا لها لا عليها.','اللهم بارك لها في علمها وعمرها، وثبّت حفظها وأعنها على المراجعة.','اللهم اجعلها من أهل القرآن الذين هم أهلك وخاصتك، وأقرّ به عين والديها.','اللهم علّمها منه ما جهلت، وذكّرها منه ما نسيت، وارزقها تلاوته آناء الليل وأطراف النهار.'];
var di=0,dt=d.getElementById('dt'),dd=d.getElementById('dd');
D.forEach(function(){dd.appendChild(d.createElement('i'))});
function sd(){dt.textContent=D[di];[].forEach.call(dd.children,function(e,k){e.classList.toggle('on',k===di)})}
sd();
d.getElementById('dn').onclick=function(){ui('tap');dt.classList.add('o');setTimeout(function(){di=(di+1)%D.length;sd();dt.classList.remove('o')},350)};

/* ---------- butterflies + flowers ---------- */
var BC=[['#ffb347','#ff7eb3'],['#7fd8ff','#a98bff'],['#fff07a','#ffa15a'],['#ff9ec7','#ffd36e'],['#9affc8','#4fc3f7']];
function mkB(box,list){if(reduce)return;list.forEach(function(o,i){var el=d.createElement('div'),c=BC[i%BC.length];el.className='bf '+o[0];el.style.cssText='--b1:'+c[0]+';--b2:'+c[1]+';animation-delay:'+o[1]+'s';el.innerHTML='<svg viewBox="0 0 60 52"><use href="#bfs"/></svg>';box.appendChild(el)})}
var FC=['#ff8fb8','#ffd36e','#c9a6ff','#ff9a8a','#ffffff'];
function mkF(box,n){for(var i=0;i<n;i++){var c=FC[i%FC.length],el=d.createElement('div'),L=(100*(i+.5)/n+(Math.random()*4-2)).toFixed(1),s=(.7+Math.random()*.35).toFixed(2),dl=(Math.random()*1.2).toFixed(2);
el.className='flw';el.style.cssText='left:'+L+'%;margin-left:-30px;--d:'+dl+'s;transform:scale('+s+')';
var p='';for(var k=0;k<6;k++)p+='<ellipse cx="30" cy="12" rx="6" ry="11" fill="'+c+'" transform="rotate('+(k*60)+' 30 24)" opacity=".92"/>';
el.innerHTML='<svg viewBox="0 0 60 130"><path class="st1" pathLength="100" d="M30 130C30 100 24 80 30 40" stroke="#3fbf7f" stroke-width="3" fill="none" stroke-linecap="round"/><path class="lf" d="M29 100C14 96 8 84 10 76c12 2 20 10 19 24z" fill="#2f9f66"/><path class="lf" d="M31 84C46 80 52 68 50 60c-12 2-20 10-19 24z" fill="#3fbf7f"/><g class="bl">'+p+'<circle cx="30" cy="24" r="7" fill="#ffe08a"/></g></svg>';box.appendChild(el)}}
mkB(fxh,[['a',0],['b',4],['c',2],['a',9],['b',11]].slice(0,mobile?3:5));
mkF(fxh,mobile?7:12);
mkB(fxg,[['a',0],['b',1.5],['c',.6]]);
mkF(fxg,mobile?6:11);
var nmS=d.querySelector('.sc.nm');
if(nmS)new MutationObserver(function(){
  if(nmS.classList.contains('on'))fxg.classList.add('grow');
  else setTimeout(function(){if(!nmS.classList.contains('on'))fxg.classList.remove('grow')},900)
}).observe(nmS,{attributes:true,attributeFilter:['class']});
if('IntersectionObserver' in window)new IntersectionObserver(function(en){fxh.classList.toggle('pz',!en[0].isIntersecting)}).observe(d.querySelector('.hero'));

/* ---------- tabs ---------- */
var tbs=d.querySelectorAll('.tab'),pns=d.querySelectorAll('.pan');
tbs.forEach(function(t){t.onclick=function(){ui('tap');tbs.forEach(function(x){x.classList.remove('on')});pns.forEach(function(x){x.classList.remove('on')});t.classList.add('on');pns[+t.dataset.p].classList.add('on')}});

var gb=d.querySelector('.gamebtn a.btn');if(gb)gb.addEventListener('click',function(){ui('win')});

/* ---------- pointer extras (desktop only) ---------- */
if(!reduce){
  d.querySelectorAll('.fb').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(700px) rotateY('+(-x*12)+'deg) rotateX('+(y*12)+'deg) translateY(-4px)'});
    c.addEventListener('pointerleave',function(){c.style.transform=''});
  });
  d.querySelectorAll('.glass').forEach(function(g){
    var s=g.querySelector('.spot');if(!s)return;
    g.addEventListener('pointermove',function(e){var r=g.getBoundingClientRect();s.style.setProperty('--sx',(e.clientX-r.left-210)+'px');s.style.setProperty('--sy',(e.clientY-r.top-210)+'px')});
  });
}
})();
