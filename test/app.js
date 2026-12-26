/* Pagina de TEST, de aruncat. Nu e aplicatia. */
const VERSIUNE='test 1';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const mem={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('lf-test-'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('lf-test-'+k,JSON.stringify(v));return true}catch{return false}},del:k=>{try{localStorage.removeItem('lf-test-'+k)}catch{}}};
const instalata=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let mod=mem.get('mod','lot'),dom=mem.get('dom',Object.keys(DOMENII)).filter(d=>DOMENII[d]);if(!dom.length)dom=Object.keys(DOMENII);
/* rezultate */
const rez=mem.get('rez',{});
const nota=(k,v)=>{rez[k]=v;mem.set('rez',rez);if($('panel').open)deseneazaRez()};
const NUME={instalat:'Deschisă de pe ecranul principal',date:'Păstrarea datelor',voce:'Vocea după scroll, fără altă atingere',yt:'Clipul YouTube',ytsunet:'Sunetul clipului YouTube',ro:'Vocea românească a telefonului',vocegen:'Vocea la reels generate, după scroll',gen:'Reels generate pe loc',err:'Ultima eroare la generare'};
function deseneazaRez(){$('rez').replaceChildren(...Object.keys(NUME).map(k=>{const l=el('li');l.append(el('b','',NUME[k]),rez[k]??'încă netestat');return l}))}
/* sectiuni */
const L=[],feed=$('feed');
const seg=()=>{const s=el('div','seg');for(let i=0;i<4;i++){const x=el('i');x.append(el('b'));s.append(x)}return s};
const buton=()=>{const b=el('button');b.setAttribute('aria-label','Pauză sau redare');b.append(el('span','','Continuă'));return b};
const leg=(t,u)=>{const a=el('a','',t);if(/^https:\/\//.test(u))a.href=u;a.target='_blank';a.rel='noopener';return a};
function sect(it,cls){const s=el('section',cls),n=el('div','in');s.dataset.s=0;s.append(n);it.el=s;s._it=it;return n}
function pune(it,inainte){if(inainte){feed.insertBefore(it.el,inainte.el);L.splice(L.indexOf(inainte),0,it)}else{feed.append(it.el);L.push(it)}io.observe(it.el)}
function animat(it,cls,desen,nume,sub,surse){const n=sect(it,cls),top=el('div','top'),w=el('div','',nume);if(sub)w.append(el('small','',sub));top.append(w);
 const pic=el('div','pic');desen(pic);const b=buton();b.onclick=()=>{if(L[cur]!=it)return;if(play)stop('Continuă');else{if(t>=it.T[4]-.05)t=0;go()}};pic.append(b);
 const cap=el('div','cap');it.say.forEach((x,i)=>cap.append(el(i?'p':'h2','',x)));
 const src=el('div','src',surse.nota?surse.nota+' ':'');src.append(surse.l.length>1?'Surse: ':'Sursa: ');surse.l.forEach((x,i)=>{if(i)src.append(', ');src.append(leg(...x))});
 n.append(seg(),top,pic,cap,src)}
function dinLot(r){const it={fel:'rec',id:r.id,T:r.T,say:r.say};animat(it,'',p=>p.innerHTML=`<svg viewBox="0 0 390 446" aria-hidden="true">${P[r.id]}</svg>`,r.name,'',{l:r.src,nota:r.note});it.el.id=r.id;return it}
function scena(x){const s=el('div','sc');s.setAttribute('aria-hidden','true');
 if(x.tip=='numar')s.append(el('div','num',x.numar),el('b','',x.eticheta));
 else if(x.tip=='comparatie'){const d=el('div','duo');[[x.emoji_a,x.a],[x.emoji_b,x.b]].forEach(v=>{const c=el('div');c.append(el('i','',v[0]||'•'),el('b','',v[1]));d.append(c)});s.append(el('b','',x.eticheta),d)}
 else if(x.tip=='pasi'){const o=el('ol','steps');x.pasi.slice(0,3).forEach(v=>o.append(el('li','',v)));s.append(el('b','',x.eticheta),o)}
 else s.append(el('div','em',x.emoji||'💡'),el('b','',x.eticheta));return s}
const CUL=[['#0f6b5c','#fff'],['#ffd23f','#2b2100'],['#5b2a86','#fff'],['#ff9b7d','#3a1030'],['#1c3fd8','#fff']];let ncul=0;
function dinGen(g){const T=[0];g.scene.forEach(x=>T.push(T.at(-1)+Math.max(3,x.text.split(/\s+/).length/2.3+.6)));
 const it={fel:'gen',T,say:g.scene.map(x=>x.text)};animat(it,'gen',p=>p.append(...g.scene.map(scena)),g.dom,'generat pe loc, neverificat',{l:[['Wikipedia, '+g.art.titlu,g.art.url]],nota:'Text rescris de AI, poate conține greșeli.'});
 const c=CUL[ncul++%CUL.length];it.el.style.setProperty('--g',c[0]);it.el.style.setProperty('--k',c[1]);return it}
/* YouTube */
const CLIP={id:'WhNyURBiJcU',t:'Cum funcționează un tranzistor',p:'Clip TED-Ed, în engleză. Un tranzistor e un comutator minuscul: lasă sau oprește curentul. Miliarde de astfel de comutatoare fac calculele din telefonul tău.'};
let ytApi;const incarcaYT=()=>ytApi??=new Promise((ok,nu)=>{window.onYouTubeIframeAPIReady=()=>ok(window.YT);const s=el('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytApi=null;nu()};document.head.append(s)});
function clip(){const it={fel:'yt'},n=sect(it,'yt'),h=it.hint=el('p','hint','Derulează de pe text, nu de pe clip.'),src=el('div','src','Sursa: ');src.append(leg('TED-Ed pe YouTube','https://www.youtube.com/watch?v='+CLIP.id));
 it.box=el('div','player');it.box.append(el('div'));n.append(Object.assign(el('div','top'),{textContent:'Electronică'}),it.box,el('h2','',CLIP.t),el('p','',CLIP.p),h,src);return it}
function pregatesteYT(it){if(it.pornit)return;it.pornit=true;
 incarcaYT().then(YT=>{it.pl=new YT.Player(it.box.firstChild,{videoId:CLIP.id,playerVars:{playsinline:1,rel:0,origin:location.origin},events:{
  onReady:()=>{it.gata=true;if(L[cur]==it)redaYT(it)},
  onStateChange:e=>{if(e.data==1&&L[cur]==it){nota('yt','merge'+(instalata?', în aplicația instalată':', în browser'));setTimeout(()=>{if(L[cur]==it)nota('ytsunet',it.pl.isMuted()?'pornit fără sunet':'pornit cu sunet'+(it.blocat?', după o atingere pe clip':', singur'))},800)}},
  onAutoplayBlocked:()=>{it.blocat=true;nota('ytsunet','pornirea automată cu sunet e blocată');if(L[cur]==it){it.hint.textContent='Atinge clipul ca să pornească. Derulează de pe text.'}},
  onError:e=>{nota('yt','eroarea YouTube '+e.data);it.hint.textContent='Clipul nu merge (eroarea '+e.data+'). Derulează mai departe.'}}})})
 .catch(()=>{it.pornit=false;nota('yt','playerul YouTube nu s-a încărcat');it.hint.textContent='Playerul YouTube nu s-a încărcat. Derulează mai departe.'})}
function redaYT(it){if(!it.gata)return;if(sunet)it.pl.unMute();else it.pl.mute();it.pl.playVideo()}
/* capatul feedului + generare */
const cap={fel:'end'};{const n=sect(cap,'end');cap.h=el('h2');cap.p=el('p');cap.b=el('button','btn');n.append(cap.h,cap.p,cap.b)}
function arataCap(h,p,b,f){cap.h.textContent=h;cap.p.textContent=p;cap.b.hidden=!b;cap.b.textContent=b||'';cap.b.onclick=f||null}
const panou=()=>{$('open').click()};
let lucreaza=false,oprit=null,vazute=mem.get('vazute',[]),stat=mem.get('stat',{ok:0,ai:0,max:0});
function stareCap(){const k=mem.get('cheie','');
 if(mod=='lot')arataCap('Ai terminat lotul','Ca să continue cu reels generate pe loc, schimbă modul din Test.','Deschide Test',panou);
 else if(!k)arataCap('Lipsește cheia Gemini','Pune cheia gratuită în Test, iar feedul continuă singur.','Deschide Test',panou);
 else if(oprit)arataCap('Generarea s-a oprit',oprit,'Încearcă din nou',()=>{oprit=null;inainte()});
 else arataCap('Pregătesc următorul reel','Caut un articol și îl transform în reel.')}
/* Cine asteapta la capat trece pe reelul nou; altfel browserul il tine pe ecranul de asteptare. */
function adauga(it){const asteapta=L[cur]==cap;pune(it,cap);if(asteapta){cur=L.indexOf(cap);feed.scrollTo({top:it.el.offsetTop,behavior:'instant'})}}
async function inainte(){stareCap();const k=mem.get('cheie','');
 if(mod!='mix'||!k||lucreaza||oprit||L.length-1-cur>2)return;
 lucreaza=true;let e;
 for(let i=0;i<3;i++){try{const g=await genereaza(k,dom,vazute);e=null;vazute=[...vazute,g.tit].slice(-40);mem.set('vazute',vazute);
   stat.ok++;stat.ai+=g.ai;stat.max=Math.max(stat.max,g.ai);mem.set('stat',stat);nota('gen',`${stat.ok} făcute, în medie ${(stat.ai/stat.ok).toFixed(1)} s, cel mult ${stat.max.toFixed(1)} s, ultimul cu ${g.model}`);
   if(mod=='mix')adauga(dinGen(g));break}
  catch(x){e=x;const m=x instanceof Eroare?x.message:'Eroare neașteptată: '+x.message;nota('err',m+(x.tit?' ('+x.tit+')':''));if(!['articol','cifra','forma','raspuns'].includes(x.cod))break}}
 lucreaza=false;if(e)oprit=e instanceof Eroare?e.message:'Ceva n-a mers.';stareCap();if(!e)inainte()}
/* redare */
const au=new Audio();au.preload='auto';const sp=window.speechSynthesis;
let cur=0,t=0,play=true,sunet=false,rand=0,run=0,vorb=false,last=performance.now(),atins=false;
const say=m=>{$('msg').textContent=m;clearTimeout(say.k);if(m)say.k=setTimeout(()=>$('msg').textContent='',6000)};
const eticheta=()=>{$('snd').textContent=sunet?'Sunet: da':'Sunet: nu';$('snd').setAttribute('aria-pressed',sunet)};
const voceRo=()=>sp?.getVoices().find(v=>/^ro/i.test(v.lang));
function taci(){run++;vorb=false;au.pause();sp?.cancel();const y=L[cur];if(y?.fel=='yt'&&y.gata)y.pl.pauseVideo()}
function vorbeste(it,de){if(!sp){return}const k=++run,scr=!atins;vorb=false;rand=de;
 const v=voceRo();nota('ro',v?'da, '+v.name:'telefonul nu arată o voce română');
 setTimeout(()=>{if(k!=run)return;it.say.slice(de).forEach((x,i)=>{const u=new SpeechSynthesisUtterance(x);u.lang='ro-RO';if(v)u.voice=v;
  u.onstart=()=>{if(k!=run)return;vorb=true;rand=de+i;t=it.T[rand];if(scr)nota('vocegen','merge')};
  u.onend=()=>{if(k==run&&de+i==3){vorb=false;t=it.T[4]}};
  u.onerror=e=>{if(k!=run)return;run++;vorb=false;if(scr)nota('vocegen','blocată ('+e.error+')');say('Vocea telefonului nu a pornit. Textul rămâne pe ecran.')};sp.speak(u)});
  setTimeout(()=>{if(k==run&&!vorb&&play){if(scr)nota('vocegen','nu a pornit în 4 secunde');run++;sp.cancel()}},4000)},60)}
function go(){const it=L[cur];last=performance.now();play=true;it.el.classList.remove('off');
 if(it.fel=='yt'){redaYT(it);return}if(!sunet||!it.T)return;
 if(it.fel=='gen'){let s=0;while(s<3&&t>=it.T[s+1])s++;t=it.T[s];vorbeste(it,s);return}
 const scr=!atins;if(!au.src.endsWith('/'+it.id+'.mp3'))au.src=it.id+'.mp3';const k=++run;try{au.currentTime=t}catch{}
 au.play().then(()=>{if(k==run&&scr)nota('voce','merge')}).catch(e=>{if(k!=run||e.name=='AbortError')return;if(scr)nota('voce','blocată');sunet=false;eticheta();say('Sunetul nu a pornit. Atinge din nou butonul de sunet.')})}
function stop(x){play=false;taci();const s=L[cur].el;s.classList.add('off');const b=s.querySelector('.pic span');if(b)b.textContent=x}
function show(i){taci();L[cur].el.classList.remove('on','off');cur=i;t=0;rand=0;atins=false;const it=L[i];it.el.classList.add('on');
 [L[i],L[i+1]].forEach(x=>x?.fel=='yt'&&pregatesteYT(x));if(it.T)draw();go();inainte()}
function draw(){const it=L[cur],T=it.T;let s=0;while(s<3&&t>=T[s+1])s++;it.el.dataset.s=s;it.el.querySelectorAll('.seg b').forEach((b,i)=>b.style.width=Math.max(0,Math.min(1,(t-T[i])/(T[i+1]-T[i])))*100+'%')}
function tick(n){const d=Math.min(.1,(n-last)/1000),it=L[cur];last=n;
 if(play&&it.T){const T=it.T;
  if(sunet&&it.fel=='rec'){if(!au.paused)t=au.currentTime}
  else if(vorb)t=Math.min(t+d,T[rand+1]-.05);else t+=d;
  if(t>=T[4]-.12&&!vorb||(sunet&&it.fel=='rec'&&au.ended)){t=T[4];draw();stop('Mai vezi o dată')}else draw()}
 requestAnimationFrame(tick)}
/* O atingere deblocheaza ambele feluri de voce, oricare ar fi reelul de pe ecran. */
function deblocheaza(){if(L[cur].fel!='rec'){au.src='electronica.mp3';au.muted=true;au.play().then(()=>{if(L[cur].fel!='rec')au.pause();au.muted=false}).catch(()=>{au.muted=false})}
 if(sp&&L[cur].fel!='gen'){const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='ro-RO';sp.speak(u)}}
$('snd').onclick=()=>{sunet=!sunet;atins=true;eticheta();const it=L[cur];if(!sunet){if(it.fel=='yt'){it.gata&&it.pl.mute()}else taci();return}
 if(it.fel=='yt'){deblocheaza();redaYT(it);return}taci();deblocheaza();t=0;go()};
const io=new IntersectionObserver(es=>es.forEach(e=>{const i=L.indexOf(e.target._it);if(e.isIntersecting&&i!=cur&&i>=0)show(i)}),{root:feed,threshold:.6});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&play)stop('Continuă')});
/* panou */
$('open').onclick=()=>{if(play)stop('Continuă');deseneazaRez();cheieMsg();$('panel').showModal()};
$('close').onclick=()=>$('panel').close();$('panel').addEventListener('close',()=>{oprit=null;inainte();if(L[cur].fel!='end'&&!(L[cur].T&&t>=L[cur].T[4])){atins=true;go()}});
document.querySelectorAll('[name=mod]').forEach(r=>{r.checked=r.value==mod;r.onchange=()=>{mod=r.value;mem.set('mod',mod)}});
Object.keys(DOMENII).forEach(d=>{const l=el('label'),c=el('input');c.type='checkbox';c.checked=dom.includes(d);c.onchange=()=>{const n=[...$('doms').querySelectorAll('input')].filter(x=>x.checked).map(x=>x.value);if(!n.length){c.checked=true;return}dom=n;mem.set('dom',dom)};c.value=d;l.append(c,d);$('doms').append(l)});
const cheieMsg=x=>{$('kmsg').textContent=x||(mem.get('cheie','')?'O cheie e salvată pe acest telefon.':'Nicio cheie salvată.')};
$('kf').onsubmit=e=>{e.preventDefault();const k=$('key').value.trim();if(!k){cheieMsg('Lipește întâi cheia.');return}const ok=mem.set('cheie',k);$('key').value='';cheieMsg(ok?'Cheia e salvată pe acest telefon.':'Telefonul nu m-a lăsat să salvez cheia.')};
$('kdel').onclick=()=>{mem.del('cheie');cheieMsg('Cheia a fost ștearsă.')};
$('copy').onclick=async()=>{const x=`Rezultate ${VERSIUNE}, ${new Date().toLocaleString('ro-RO')}\nmod: ${mod}\n`+Object.keys(NUME).map(k=>NUME[k]+': '+(rez[k]??'încă netestat')).join('\n')+'\n'+navigator.userAgent;
 try{await navigator.clipboard.writeText(x);$('copy').textContent='Copiat'}catch{$('copy').textContent='Nu am putut copia, fă o captură'}setTimeout(()=>$('copy').textContent='Copiază rezultatele',2500)};
$('inst').textContent=instalata?'Rulează ca aplicație instalată.':'Deschide pagina în Safari, apoi Partajează și „Adaugă la ecranul principal”. Pornește testul de pe iconiță, pentru că datele din Safari și cele din aplicație sunt separate.';
/* pornire */
(async()=>{const a=mem.get('azi',null)||{prima:Date.now(),n:0};a.n++;mem.set('azi',a);let p='';try{p=await navigator.storage?.persist?.()?', păstrare permanentă acordată':', păstrare permanentă neacordată'}catch{}
 nota('instalat',instalata?'da':'nu, în browser');nota('date',`deschisă de ${a.n} ori din ${new Date(a.prima).toLocaleString('ro-RO')}${p}`)})();
sp?.getVoices();
[dinLot(R[0]),clip(),dinLot(R[1]),dinLot(R[2]),cap].forEach(x=>pune(x));
L[0].el.classList.add('on');pregatesteYT(L[1]);eticheta();stareCap();requestAnimationFrame(tick);
if(!instalata&&/iPhone|iPad/.test(navigator.userAgent))say('Pentru test: Partajează, apoi „Adaugă la ecranul principal”.');
