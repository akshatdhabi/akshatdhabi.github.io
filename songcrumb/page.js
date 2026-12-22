{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const LEN=60,CH=['Intro','In time','Any player','On top','Yours'],N=CH.length;
// Five chapters, three lines each. All original.
const song=['Morning lands without a sound','Kettle hums a note in C','Someone turns the volume up','Every line arrives on time','Softly, one and then the next','Nothing here to hurry for','Kitchen speaker, office chair','Same old tune in every room','Carry it from here to there','Move the windows, shift the page','I’ll be resting up above','Work away, I’m only words','Make me bigger, make me small','Dress me in an evening blue','Leave the lamp and music on'];
const song_=$('.song'),stage=$('.stage'),frame=$('.frame'),scr=$('.scr'),pn=$('.pn'),ls=$('.ls'),caps=$$('.cap'),scrub=$('#scrub'),P=pn.style;
song.forEach(l=>{const d=document.createElement('div');d.textContent=l;ls.append(d)});P.setProperty('--n',song.length);const lines=[...ls.children];
let li=-1;const sing=i=>{if(i===li)return;li=i;P.setProperty('--i',i);lines.forEach((n,k)=>n.classList.toggle('on',k===i))};
CH.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.style.left=i/N*100+'%';b.onclick=()=>{stop();seek((i+(i?.12:0))/N,true)};$('.chs').append(b)});const chs=$$('.chs button');

// Scroll position is song position.
let span=1,w=0,h=0,nar=false,T=0,want=0,playing=false,own=0;
const seek=(t,smooth)=>scrollTo({top:song_.offsetTop+t*span,behavior:smooth&&!calm?'smooth':'instant'});
const face=()=>{$('#pp').classList.toggle('on',playing);$('#pp').setAttribute('aria-label',playing?'Pause the page':'Play the page');$('#tour').textContent=playing?'Pause':'Play this page, 1 min'};
const stop=()=>{if(playing){playing=false;face()}},go=()=>{playing=!playing;if(playing){own=want>.995?0:want;if(want>.995)seek(0)}face()};
$('#pp').onclick=$('#tour').onclick=go;for(const e of['wheel','touchmove'])addEventListener(e,stop,{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('button,input,a')){if(/Page|Home|End/.test(e.key))stop();return}if(e.code==='Space'&&want<1){e.preventDefault();go()}else if(/Arrow|Page|Home|End/.test(e.key))stop()});
scrub.oninput=()=>{stop();seek(scrub.value/LEN)};

// Where the frame sits and how far the camera is in, per chapter: [x, y, width, height, zoom]
let keys=[];const layout=()=>{w=stage.clientWidth;h=stage.clientHeight;nar=w<=820;span=Math.max(1,song_.offsetHeight-h);
  const c=caps[0],b0=c.offsetTop+c.offsetHeight+(nar?26:34),low=h-(nar?96:112);
  if(nar){const y=i=>caps[i].offsetTop+caps[i].offsetHeight+18,f=(i,z)=>{const t=y(i);return[12,t,w-24,Math.max(150,low-t),z]};keys=[[12,b0,w-24,h-b0+20,.72],f(1,.98),f(2,.72),f(3,.76),f(4,.62)]}
  else{const x=w*.4,W=w-x-w*.034,t=84,H=low-t;keys=[[w*.09,b0,w*.82,h-b0+30,1],[x,t,W,H,Math.min(1.7,W/500)],[x,t,W,H,Math.min(1.1,W/720)],[x,t,W,H,Math.min(1.05,W/740)],[x,t,W,H,W/1050]]}};
const at=(s,k)=>{const i=Math.min(N-1,Math.floor(s)),f=i<N-1?ease(cl((s-i-.8)/.2)):0;return lerp(keys[i][k],keys[Math.min(N-1,i+1)][k],f)};

// One day, morning to evening
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),DAY=[['#ffd9bd','#fff0df','#fff8ea','#e9b99b','#c98b76'],['#b9def0','#eaf6f8','#fffdf2','#a9cdb9','#6fa694'],['#9ccfec','#dff1f7','#ffffff','#9cc9ae','#5c9a86'],['#f3b98c','#fde1bd','#fff1cf','#d59a76','#a56a5c'],['#4b3a68','#e08f79','#ffd9a8','#6d4662','#3f2a45']].map(r=>r.map(hex));
const sky=t=>{const s=cl(t)*(DAY.length-1),i=Math.min(DAY.length-2,Math.floor(s)),f=ease(s-i),c=DAY[i].map((a,k)=>`rgb(${a.map((v,j)=>Math.round(lerp(v,DAY[i+1][k][j],f)))})`),S=scr.style;S.setProperty('--s1',c[0]);S.setProperty('--s2',c[1]);S.setProperty('--sn',c[2]);$('#h1').style.fill=c[3];$('#h2').style.fill=c[4];S.setProperty('--sx',lerp(10,90,t)+'%');S.setProperty('--sy',lerp(66,22,Math.sin(cl(t)*Math.PI))+'%');
  const m=Math.round((8.5+t*10.5)*12)*5;$('#clk').textContent=`${(Math.floor(m/60)+11)%12+1}:${String(m%60).padStart(2,'0')} ${m<720?'AM':'PM'}`};

// Windows glide by themselves until someone picks one up.
const wins=[$('#todo'),$('#now')].map(el=>({el,x:0,y:0,free:false})),todo=$$('.todo li');let zoom=1,SW=0,SH=0;
wins.forEach(o=>{let g=null;o.el.onpointerdown=e=>{stop();o.free=true;g=[e.clientX/zoom-o.x,e.clientY/zoom-o.y];o.el.setPointerCapture(e.pointerId);wins.forEach(q=>q.el.style.zIndex=q===o?4:3);e.preventDefault()};o.el.onpointermove=e=>{if(!g)return;o.x=cl(e.clientX/zoom-g[0],-o.el.offsetWidth+70,SW-70);o.y=cl(e.clientY/zoom-g[1],30,SH-40)};o.el.onpointerup=o.el.onpointercancel=()=>g=null});
const homes=(s,n)=>{const a=wins[0].el,b=wins[1].el,on=ease(cl((s-2.8)/.2))*(1-ease(cl((s-3.75)/.2))),sw=calm?.6:.5-.5*Math.cos(n*.9),low=y=>Math.min(y,Math.max(178,SH-60));
  const tight=SW<620,A=[tight?SW*.06:SW*.13,low(SH*.44)],B=[tight?SW-b.offsetWidth-SW*.04:SW*.56,low(tight?SH*.62:SH*.36)];
  // chapter 3 brings the player forward, chapter 4 sends the list up behind the panel
  const pl=ease(cl((s-.8)/.2))*(1-ease(cl((s-2.75)/.2)));B[0]=lerp(B[0],(SW-b.offsetWidth)/2,pl);B[1]=lerp(B[1],Math.max(186,SH*.42),pl);A[0]=lerp(A[0],-a.offsetWidth-20,pl);
  A[0]=lerp(A[0],SW/2-a.offsetWidth*.5+lerp(-40,70,sw),on);A[1]=lerp(A[1],lerp(Math.min(SH*.5,250),66,sw),on);B[0]=lerp(B[0],SW+30,on);return[A,B,on]};

let last=0,seen=true;const draw=n=>{
  if(playing){own=Math.min(1,own+Math.min(.1,n-last)/LEN);seek(own);if(own>=1)stop()}last=n;
  want=cl((scrollY-song_.offsetTop)/span);T=calm||playing?want:T+(want-T)*.16;if(Math.abs(want-T)<1e-4)T=want;
  const s=T*N,i=Math.min(N-1,Math.floor(s)),q=cl(s-i);
  const[x,y,fw,fh]=[0,1,2,3].map(k=>at(s,k));zoom=at(s,4);SW=fw/zoom;SH=fh/zoom;const F=frame.style;F.left=x+'px';F.top=y+'px';F.width=fw+'px';F.height=fh+'px';scr.style.width=SW+'px';scr.style.height=SH+'px';scr.style.transform=`scale(${zoom})`;
  caps.forEach((c,k)=>{const d=s-k,o=(k?ease(cl((d+.07)/.11)):1)*(k<N-1?1-ease(cl((d-.8)/.11)):1);c.style.opacity=o;c.style.visibility=o<.02?'hidden':'visible';c.style.transform=calm?'':`translateY(${(1-o)*(d<.4?26:-26)}px)`});
  // lines follow the song; if nobody moves, the chapter's three lines keep turning
  sing(i*3+(playing||calm?Math.min(2,Math.floor(q*3)):Math.floor(n/2.7)%3));
  sky(T);todo.forEach((l,k)=>l.classList.toggle('ok',T>(k+.6)/5.4));$('.pg i').style.transform=`scaleX(${T})`;
  const[A,B,on]=homes(s,n);wins.forEach((o,k)=>{const H=k?B:A;if(o.free&&on<.02&&Math.abs(want-o.t0)>.12)o.free=false;if(!o.free){o.t0=want;const e=calm||o.x===0?1:.14;o.x+=(H[0]-o.x)*e;o.y+=(H[1]-o.y)*e}else if(o.t0===undefined)o.t0=want;o.el.style.transform=`translate(${o.x}px,${o.y}px)`});
  const c=$('.cur');c.style.opacity=wins[0].free?0:on;c.style.transform=`translate(${wins[0].x+150}px,${wins[0].y+15}px)`;
  const sec=T*LEN;$('#t0').textContent=`${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,'0')}`;if(document.activeElement!==scrub||playing)scrub.value=sec;scrub.style.setProperty('--p',T*100+'%');scrub.setAttribute('aria-valuetext',`${Math.round(sec)} seconds, ${CH[i]}`);chs.forEach((b,k)=>b.classList.toggle('on',k===i));
};
const loop=()=>{if(seen)draw(performance.now()/1000);requestAnimationFrame(loop)};new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);

const choose=(id,f)=>{const b=$$(id+' button');b.forEach((n,i)=>n.onclick=()=>{stop();b.forEach(x=>x.setAttribute('aria-pressed',x===n));f(i,n.textContent)})};
const source=(i,s)=>{$('.hd span').textContent=`Kettle in the Key of C · ${s}`;$('#now-n').textContent=s;$('#pl-n').textContent=i===2?'Needs a browser companion for Chrome, Edge or Brave. Experimental.':'Connects through the Mac app.'};source(0,'Spotify');choose('#pl',source);
choose('#hi',i=>P.setProperty('--tint',['#fff','#ffc29c','#87f5c9','#c7baff'][i]));choose('#tf',i=>P.setProperty('--lf',['ui-monospace,"SF Mono",Menlo,"JetBrains Mono",monospace','ui-rounded,"SF Pro Rounded",Nunito,sans-serif','system-ui,"Instrument Sans",sans-serif'][i]));
for(const[k,v,u,f]of[['fs','--fs',' pt',x=>x+'px'],['wd','--w',' px',x=>x+'px'],['bo','--bo','%',x=>x/100]]){const n=$('#'+k),g=()=>{P.setProperty(v,f(n.value));$('#'+k+'-o').textContent=n.value+u;n.style.setProperty('--p',(n.value-n.min)/(n.max-n.min)*100+'%')};n.oninput=()=>{stop();g()};g()}
layout();T=want=cl((scrollY-song_.offsetTop)/span);addEventListener('resize',layout);document.fonts.ready.then(layout);new ResizeObserver(layout).observe(caps[0]);loop();
}
