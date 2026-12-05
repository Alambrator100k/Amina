(function(){
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var hasG=!!window.gsap&&!reduce;
if(hasG){document.documentElement.classList.add('gs');gsap.registerPlugin(ScrollTrigger)}
/* sky */
var cv=document.getElementById('sky'),cx=cv.getContext('2d'),W,H,S=[],P=[],vis=true,dpr=Math.min(devicePixelRatio||1,2);
function rs(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';cx.setTransform(dpr,0,0,dpr,0,0)}
rs();addEventListener('resize',rs);
var n=W<600?55:95;
for(var i=0;i<n;i++)S.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.4,p:Math.random()*6.3,s:Math.random()*.02+.005});
for(var j=0;j<22;j++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+1,v:Math.random()*.4+.15,d:Math.random()*6.3});
document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)loop()});
function loop(){if(!vis)return;cx.clearRect(0,0,W,H);
S.forEach(function(s){s.p+=s.s;cx.globalAlpha=.35+.65*Math.abs(Math.sin(s.p));cx.fillStyle='#fff6d6';cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.3);cx.fill()});
P.forEach(function(p){p.y-=p.v;p.d+=.015;p.x+=Math.sin(p.d)*.4;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}cx.globalAlpha=.55;cx.fillStyle='#f4cf72';cx.shadowColor='#f4cf72';cx.shadowBlur=10;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.3);cx.fill();cx.shadowBlur=0});
requestAnimationFrame(loop)}
if(!reduce)loop();
/* audio */
var au=document.getElementById('bgAudio'),ab=document.getElementById('audio'),ai=document.getElementById('aicon'),playing=false;
function setA(on){playing=on;ai.className='fa-solid '+(on?'fa-volume-high':'fa-volume-xmark');ab.classList.toggle('on',on)}
ab.onclick=function(){if(playing){au.pause();setA(false)}else{au.play().then(function(){setA(true)}).catch(function(){})}};
/* gate */
function intro(){
  if(!hasG)return;
  var tl=gsap.timeline({defaults:{ease:'power3.out'}});
  tl.from('.moon',{scale:.3,opacity:0,duration:1.2,ease:'back.out(1.6)'})
    .from('.kicker',{y:20,opacity:0,duration:.8},'-=.6')
    .from('#h1 .w',{y:70,opacity:0,stagger:.18,duration:1},'-=.4')
    .from('#sub',{y:24,opacity:0,duration:.9},'-=.5')
    .from('.chip',{y:20,opacity:0,stagger:.15,duration:.7},'-=.5')
    .from('.scroll',{opacity:0,duration:.6},'-=.2');
}
var gate=document.getElementById('gate'),scs=[].slice.call(document.querySelectorAll('.sc')),gp=document.getElementById('gp'),si=-1,gdone=false,tm,T=[3200,3300,3300,3500,3600,3200];
var tot=T.reduce(function(x,y){return x+y},0),t0=Date.now();
function finish(){
  if(gdone)return;gdone=true;clearTimeout(tm);
  gate.classList.add('off');document.body.classList.remove('lock');
  setTimeout(intro,350);setTimeout(function(){fxh.classList.add('grow')},1200);
  if(window.confetti&&!reduce){setTimeout(function(){var cols=['#f4cf72','#fff6d6','#c99a2e','#2fbf7f'];confetti({particleCount:90,spread:110,startVelocity:42,origin:{y:.6},colors:cols,zIndex:200})},700)}
}
function next(){
  if(gdone)return;
  if(si>=0){var p=scs[si];p.classList.remove('on');p.classList.add('out');setTimeout(function(){p.classList.remove('out')},900)}
  si++;if(si>=scs.length){finish();return}
  setTimeout(function(){scs[si].classList.add('on')},350);
  tm=setTimeout(next,T[si]);
}
(function pg(){if(gdone)return;gp.style.width=Math.min(100,(Date.now()-t0)/tot*100)+'%';requestAnimationFrame(pg)})();
document.getElementById('skip').onclick=finish;
next();
if(!hasG){}
/* scroll */
var bar=document.getElementById('bar');
function prog(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}
addEventListener('scroll',prog,{passive:true});prog();
if(hasG){
  gsap.utils.toArray('.rv').forEach(function(el,i){
    gsap.to(el,{opacity:1,y:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
  gsap.to('.moon',{yPercent:-40,opacity:.2,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('#h1',{yPercent:-18,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
}

/* boxes */
var M=[
{t:'تاج الوقار',i:'fa-crown',fx:'burst',a:'يُقال لصاحب القرآن: اقرأ وارتقِ، ورتّل كما كنتِ ترتّلين في الدنيا، فإن منزلتكِ عند آخر آية تقرئينها.'},
{t:'نور الآيات',i:'fa-lightbulb',fx:'glow',a:'كل آية حفظتِها نورٌ في قلبكِ، فاجعليها نورًا في خُلُقكِ وفي دربكِ، يراه كل من حولكِ.'},
{t:'دعوة صادقة',i:'fa-hands-praying',fx:'rise',a:'اللهم اجعل أمينة من أهل القرآن، أهلكَ وخاصتكَ، وثبّت حفظها، ولا تنسها منه شيئًا، وانفع بها.'},
{t:'ثمرة الصبر',i:'fa-hourglass-half',fx:'rain',a:'حفظكِ لم يكن صدفة. هو ساعات صبرٍ وإخلاصٍ ومراجعة، كتبها الله لكِ. هنيئًا لكِ ثمرة تعبكِ.'},
{t:'فرحة الوالدين',i:'fa-heart',fx:'burst',a:'والداكِ اليوم تاجٌ على رأسيهما بفضل الله ثم بكِ، وفرحتهما بكِ من بركة القرآن.'},
{t:'بداية الطريق',i:'fa-road',fx:'glow',a:'ختمتِ الحفظ، لكن الرحلة بدأت للتو: مراجعة، وتدبّر، وعمل. فاحفظي القرآن يحفظكِ.'}
];
var cin=document.getElementById('cin'),done={},cnt=0,busy=false;
function fire(fx,col){
  if(!window.confetti||reduce)return;
  var cols=[col,'#fff6d6','#f4cf72'];
  if(fx==='burst'){confetti({particleCount:70,spread:100,startVelocity:38,origin:{y:.55},colors:cols,zIndex:200});}
  else if(fx==='rise'){var e=Date.now()+1400;(function f(){confetti({particleCount:2,angle:90,spread:120,startVelocity:12,gravity:-.25,ticks:200,origin:{x:Math.random(),y:1},colors:cols,scalar:1.2,zIndex:200});if(Date.now()<e)requestAnimationFrame(f)})()}
  else if(fx==='rain'){var e2=Date.now()+1600;(function f(){confetti({particleCount:2,angle:270,spread:60,startVelocity:8,gravity:.5,ticks:260,origin:{x:Math.random(),y:-.05},colors:cols,zIndex:200});if(Date.now()<e2)requestAnimationFrame(f)})()}
  else{confetti({particleCount:40,spread:360,startVelocity:18,origin:{x:.5,y:.45},colors:cols,gravity:.3,ticks:180,zIndex:200,scalar:.9});}
}
function show(i,el){
  if(busy)return;busy=true;var m=M[i],col=getComputedStyle(el).getPropertyValue('--c').trim();
  cin.style.setProperty('--c',col);
  document.getElementById('cicon').className='fa-solid '+m.i;
  document.getElementById('ct').textContent=m.t;
  var tx=document.getElementById('cm');tx.innerHTML='';
  m.a.split(' ').forEach(function(w){var s=document.createElement('span');s.textContent=w+' ';tx.appendChild(s)});
  var x=document.getElementById('cx');
  cin.classList.add('on');document.body.classList.add('lock');
  var sp=tx.children;
  if(hasG){
    gsap.set(x,{opacity:0});
    var tl=gsap.timeline({delay:.7});
    tl.from('#cin .cic',{scale:0,rotate:-180,duration:.9,ease:'back.out(1.7)'})
      .from('#ct',{y:30,opacity:0,letterSpacing:'.3em',duration:.9,ease:'power3.out'},'-=.4');
    var from=m.fx==='glow'?{opacity:0,filter:'blur(10px)'}:m.fx==='rain'?{opacity:0,y:-30}:m.fx==='rise'?{opacity:0,y:30,scale:.8}:{opacity:0,scale:1.6};
    from.duration=.7;from.stagger=.12;from.ease='power2.out';
    tl.from(sp,from,'-=.2').add(function(){fire(m.fx,col)},'-=.9').to(x,{opacity:1,duration:.5});
  }else{x.style.opacity=1;setTimeout(function(){fire(m.fx,col)},500)}
  if(!done[i]){done[i]=1;cnt++;el.classList.add('done');document.getElementById('n').textContent=cnt}
}
function close(){cin.classList.remove('on');document.body.classList.remove('lock');setTimeout(function(){busy=false;
  if(cnt===6&&!window.__fin){window.__fin=1;document.getElementById('game').scrollIntoView({block:'center'});
    if(window.confetti&&!reduce){var e=Date.now()+2200;(function f(){confetti({particleCount:6,angle:60,spread:70,origin:{x:0,y:.7},colors:['#f4cf72','#fff6d6','#2fbf7f'],zIndex:200});confetti({particleCount:6,angle:120,spread:70,origin:{x:1,y:.7},colors:['#f4cf72','#fff6d6','#2fbf7f'],zIndex:200});if(Date.now()<e)requestAnimationFrame(f)})()}
    var c=document.querySelector('.cnt');c.innerHTML='<i class="fa-solid fa-star"></i> فتحتِ كل الصناديق، مبارك لكِ يا أمينة <i class="fa-solid fa-star"></i>';}
},600)}
document.getElementById('cx').onclick=close;
addEventListener('keydown',function(e){if(e.key==='Escape'&&cin.classList.contains('on'))close()});
document.querySelectorAll('.bx').forEach(function(b){b.addEventListener('click',function(){show(+b.dataset.i,b)})});

/* rotating line + duas */
var rs2=document.querySelectorAll('#rot span'),ri=0;
setInterval(function(){rs2[ri].classList.remove('on');ri=(ri+1)%rs2.length;rs2[ri].classList.add('on')},3600);
var D=['اللهم اجعل القرآن العظيم ربيع قلبها، ونور صدرها، وجلاء حزنها، وذهاب همّها.','اللهم ارفع بالقرآن درجتها في الجنة، واجعله شافعًا لها لا عليها.','اللهم بارك لها في علمها وعمرها، وثبّت حفظها وأعنها على المراجعة.','اللهم اجعلها من أهل القرآن الذين هم أهلك وخاصتك، وأقرّ به عين والديها.','اللهم علّمها منه ما جهلت، وذكّرها منه ما نسيت، وارزقها تلاوته آناء الليل وأطراف النهار.'];
var di=0,dt=document.getElementById('dt'),dd=document.getElementById('dd');
D.forEach(function(){dd.appendChild(document.createElement('i'))});
function sd(){dt.textContent=D[di];[].forEach.call(dd.children,function(e,k){e.classList.toggle('on',k===di)})}
sd();
document.getElementById('dn').onclick=function(){dt.classList.add('o');setTimeout(function(){di=(di+1)%D.length;sd();dt.classList.remove('o')},350)};

/* butterflies + flowers */
var BC=[['#ffb347','#ff7eb3'],['#7fd8ff','#a98bff'],['#fff07a','#ffa15a'],['#ff9ec7','#ffd36e'],['#9affc8','#4fc3f7']];
function mkB(box,list){if(reduce)return;list.forEach(function(o,i){var d=document.createElement('div'),c=BC[i%BC.length];d.className='bf '+o[0];d.style.cssText='--b1:'+c[0]+';--b2:'+c[1]+';animation-delay:'+o[1]+'s';d.innerHTML='<svg viewBox="0 0 60 52"><use href="#bfs"/></svg>';box.appendChild(d)})}
var FC=['#ff8fb8','#ffd36e','#c9a6ff','#ff9a8a','#ffffff'];
function mkF(box,n){for(var i=0;i<n;i++){var c=FC[i%FC.length],d=document.createElement('div'),L=(100*(i+.5)/n+(Math.random()*4-2)).toFixed(1),s=(.7+Math.random()*.35).toFixed(2),dl=(Math.random()*1.2).toFixed(2);
d.className='flw';d.style.cssText='left:'+L+'%;margin-left:-30px;--d:'+dl+'s;transform:scale('+s+')';
var p='';for(var k=0;k<6;k++)p+='<ellipse cx="30" cy="12" rx="6" ry="11" fill="'+c+'" transform="rotate('+(k*60)+' 30 24)" opacity=".92"/>';
d.innerHTML='<svg viewBox="0 0 60 130"><path class="st1" pathLength="100" d="M30 130C30 100 24 80 30 40" stroke="#3fbf7f" stroke-width="3" fill="none" stroke-linecap="round"/><path class="lf" d="M29 100C14 96 8 84 10 76c12 2 20 10 19 24z" fill="#2f9f66"/><path class="lf" d="M31 84C46 80 52 68 50 60c-12 2-20 10-19 24z" fill="#3fbf7f"/><g class="bl">'+p+'<circle cx="30" cy="24" r="7" fill="#ffe08a"/></g></svg>';box.appendChild(d)}}
var fxh=document.getElementById('fxh'),fxg=document.getElementById('fxg');
mkB(fxh,[['a',0],['b',4],['c',2],['a',9],['b',11]].slice(0,innerWidth<600?3:5));
mkF(fxh,innerWidth<600?7:12);
mkB(fxg,[['a',0],['b',1.5],['c',.6]]);mkF(fxg,innerWidth<600?6:11);
var nmS=document.querySelector('.sc.nm');
new MutationObserver(function(){if(nmS.classList.contains('on'))fxg.classList.add('grow');else setTimeout(function(){if(!nmS.classList.contains('on'))fxg.classList.remove('grow')},900)}).observe(nmS,{attributes:true,attributeFilter:['class']});
if('IntersectionObserver' in window)new IntersectionObserver(function(en){fxh.classList.toggle('pz',!en[0].isIntersecting)}).observe(document.querySelector('.hero'));
/* tabs */
var tbs=document.querySelectorAll('.tab'),pns=document.querySelectorAll('.pan');
tbs.forEach(function(t){t.onclick=function(){tbs.forEach(function(x){x.classList.remove('on')});pns.forEach(function(x){x.classList.remove('on')});t.classList.add('on');pns[+t.dataset.p].classList.add('on')}});
/* tilt + spotlight */
document.querySelectorAll('.fb').forEach(function(c){
  c.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(700px) rotateY('+(-x*14)+'deg) rotateX('+(y*14)+'deg) translateY(-4px)'});
  c.addEventListener('pointerleave',function(){c.style.transform=''});
});
document.querySelectorAll('.glass').forEach(function(g){
  var s=g.querySelector('.spot');if(!s)return;
  g.addEventListener('pointermove',function(e){var r=g.getBoundingClientRect();s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px'});
});
})();
