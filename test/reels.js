/* Reels din proba: text, timpi, surse si desene. */
const R=[
{id:'electronica',name:'Electronică',T:[0,3.41,11.07,21.87,32.08],
 say:['De ce nu răspunde telefonul când porți mănuși?','Sub sticlă e o grilă fină de linii conductoare. La fiecare intersecție se formează un mic condensator.','Degetul tău conduce electricitatea. Când atinge sticla, schimbă câmpul electric, iar capacitatea din acel loc scade. Așa află telefonul unde ai atins.','O mănușă obișnuită izolează degetul, iar schimbarea poate fi prea mică. De aceea, mănușile pentru ecran au material conductor în vârful degetelor.'],
 src:[['Wikipedia, Capacitive sensing','https://en.wikipedia.org/wiki/Capacitive_sensing'],['The North Face, mănuși pentru ecran','https://www.thenorthface.com/en-gb/help-section/faq/products/how-do-smart-touch-gloves-work']]},
{id:'psihologie',name:'Psihologie',T:[0,4.43,12.99,19.82,28.03],
 say:['Încerci să te relaxezi, dar îți tot vine în minte ceva neterminat?','Într-un studiu din 2011, scopurile neîndeplinite le-au stârnit oamenilor gânduri nedorite în timp ce citeau altceva.','După ce și-au făcut un plan concret, efectul a dispărut. Deși treaba în sine nu era încă făcută.','Încearcă diseară. Scrie ce ai de făcut, când și unde. De exemplu: sun la service, mâine la nouă, de la birou.'],
 src:[['Masicampo și Baumeister, 2011','https://pubmed.ncbi.nlm.nih.gov/21688924/']],note:'Experimente de laborator, la tine poate fi altfel.'},
{id:'politica',name:'Politică',T:[0,3.15,14.95,26.62,35.79],
 say:['Cum poate Parlamentul să dea jos un guvern?','Prin moțiune de cenzură. Ca să fie depusă, trebuie să o semneze cel puțin un sfert dintre deputați și senatori: 116 din 464.','Se votează în ședință comună. Ca să treacă, are nevoie de mai mult de jumătate din toți parlamentarii, nu doar din cei prezenți: 233 de voturi.','Dacă trece, guvernul e demis, iar președintele desemnează un nou candidat la funcția de prim-ministru. Dacă pică, guvernul rămâne.'],
 src:[['Agerpres, procedura (art. 113)','https://agerpres.ro/documentare/2019/10/01/motiunea-de-cenzura-si-calendarul-formarii-unui-nou-guvern-procedura--378454'],['TVR Info, 464 de parlamentari în mai 2026','https://tvrinfo.ro/guvernul-bolojan-la-votul-decisiv-motiunea-de-cenzura-are-nevoie-de-233-de-voturi/']]}];

/* desene */
const xs=[82,127,172,217,262,307],ys=[95,140,185,230,275,320,365,410];
const finger=`<rect x="-36" y="0" width="72" height="420" rx="36" fill="#f2a98c"/><path d="M8 2a36 36 0 0 1 28 34v384H12z" fill="#dd8a6d"/><path d="M-20 34a20 22 0 0 1 40 0v14a20 12 0 0 1-40 0z" fill="#ffd9c9"/>`;
const glove=`<rect x="-50" y="-6" width="100" height="430" rx="50" fill="#ff5a4e"/><path d="M14-4a50 50 0 0 1 36 48v380H20z" fill="#d93c38"/>${[80,112,144,176].map(y=>`<path d="M-50 ${y}q50 16 100 0" fill="none" stroke="#ffb3a8" stroke-width="6"/>`).join('')}<path class="patch f" d="M-50 44a50 50 0 0 1 100 0q-50 20-100 0z" fill="#dfe6f5"/>`;
const lab=(c,x,y,t)=>`<text class="f ${c}" x="${x}" y="${y}" text-anchor="middle" font-size="17" fill="#fff" style="transition:opacity .6s">${t}</text>`;
const P={};
P.electronica=`<defs><clipPath id="cp"><path d="M-300-60H700V452H-300z"/></clipPath></defs><g clip-path="url(#cp)"><rect x="48" y="14" width="298" height="560" rx="50" fill="#0b1c70"/><rect x="58" y="24" width="278" height="540" rx="41" fill="#2d58ff"/><path d="M58 65a41 41 0 0 1 41-41h110L58 300z" fill="#4a72ff"/>
<g class="apps">${[0,1,2,3].flatMap(r=>[0,1,2,3].map(c=>`<rect x="${80+c*62}" y="${72+r*70}" width="46" height="46" rx="12" fill="${['#fff','#ff8f86','#a9d8ff','#ffd0ea'][(r*3+c)%4]}"/>`)).join('')}</g>
${xs.map(x=>`<line class="gl" x1="${x}" x2="${x}" y1="70" y2="460" stroke="#a9c3ff" stroke-width="2"/>`).join('')}${ys.map(y=>`<line class="gl" x1="62" x2="332" y1="${y}" y2="${y}" stroke="#a9c3ff" stroke-width="2"/>`).join('')}
<g class="dots f">${ys.flatMap(y=>xs.map(x=>`<circle class="${Math.hypot(x-217,y-215)<75?'n':''}" cx="${x}" cy="${y}" r="10" fill="#8fe3ff"/>`)).join('')}</g>
${lab('l1',197,58,'fiecare punct: un condensator')}${lab('l2',197,58,'aici capacitatea scade')}${lab('l3',197,58,'vârf conductor: merge')}
<g class="fin bare">${finger}</g><g class="fin glv"><g class="tap">${glove}</g></g>
<circle class="rip" cx="217" cy="225" r="80" fill="none" stroke="#fff" stroke-width="5" opacity="0"/></g>`;
const tag=(n,x,y,w,t)=>`<g class="tag f t${n}"><g class="bob b${n}"><rect x="${x}" y="${y}" width="${w}" height="46" rx="23" fill="#fff"/><circle cx="${x+w/2-8}" cy="${y+60}" r="6" fill="#fff"/><text x="${x+w/2}" y="${y+30}" text-anchor="middle" font-size="18" fill="#3a1030">${t}</text></g></g>`;
P.psihologie=`<g class="moon f"><circle cx="346" cy="26" r="26" fill="#ffe3b8"/><circle cx="335" cy="18" r="23" fill="#3a1846"/></g>
<rect x="38" y="222" width="314" height="190" rx="56" fill="#fff3ea"/><path d="M38 330q157 60 314-30v60a56 56 0 0 1-56 52H94a56 56 0 0 1-56-52z" fill="#f3d3c6"/>
<ellipse cx="122" cy="302" rx="13" ry="18" fill="#d98a68"/><ellipse cx="268" cy="302" rx="13" ry="18" fill="#d98a68"/><rect x="122" y="212" width="146" height="172" rx="72" fill="#eda482"/><path d="M225 220a72 72 0 0 1 43 66v30a72 72 0 0 1-50 66q28-80 7-162z" fill="#dc8c6a"/>
<path d="M114 290q-14-98 84-98 92 0 78 98-14-14-20-44-62 14-104-16-10 40-38 60z" fill="#3a1030"/>
<g class="open"><ellipse cx="166" cy="298" rx="14" ry="15" fill="#fff"/><ellipse cx="226" cy="298" rx="14" ry="15" fill="#fff"/><g class="eye"><circle cx="166" cy="299" r="7" fill="#3a1030"/><circle cx="226" cy="299" r="7" fill="#3a1030"/></g></g>
<g class="shut f" fill="none" stroke="#3a1030" stroke-width="5" stroke-linecap="round"><path d="M152 298q14 12 28 0M212 298q14 12 28 0"/></g>
<g class="worry" fill="none" stroke="#3a1030" stroke-width="5" stroke-linecap="round"><path d="M152 274l24-8M240 274l-24-8M182 346q14-10 28 0"/></g><path class="calm f" d="M180 340q16 14 32 0" fill="none" stroke="#3a1030" stroke-width="5" stroke-linecap="round"/>
<path d="M-400 480V404q300-20 420-34 90 34 176 14 90-22 174-10 120 20 420 24v82z" fill="#7a2a5c"/><path d="M-400 480v-36q300-24 440-36 150 34 310 0 160 12 440 30v42z" fill="#5f1d4a"/>
${tag(1,112,112,166,'sun la service')}${tag(2,-6,44,162,'plătesc factura')}${tag(3,228,40,158,'răspund la mail')}
<g class="book f"><path d="M195 392q-50-28-112-14v78h112zM195 392q50-28 112-14v78H195z" fill="#fff"/><path d="M195 392v64M104 398q38-6 72 8M104 416q38-6 72 8M286 398q-38-6-72 8M286 416q-38-6-72 8" stroke="#c9a5b8" stroke-width="4" fill="none"/></g>
<g class="card f"><rect x="71" y="26" width="236" height="150" rx="16" fill="#00000022"/><rect x="66" y="18" width="236" height="150" rx="16" fill="#fff"/><path d="M66 34a16 16 0 0 1 16-16h204a16 16 0 0 1 16 16v14H66z" fill="#e0386f"/>${[['Ce','sun la service'],['Când','mâine, 9:00'],['Unde','la birou']].map((r,i)=>`<text x="84" y="${80+i*32}" font-size="17" fill="#e0386f">${r[0]}</text><text x="140" y="${80+i*32}" font-size="17" fill="#3a1030">${r[1]}</text>`).join('')}<path class="tick" d="M262 130l9 10 18-24" fill="none" stroke="#e0386f" stroke-width="6" stroke-linecap="round"/></g>`;
const rows=[...Array(10)].map((_,i)=>88+i*11),sum=rows.reduce((a,b)=>a+b),cnt=rows.map(r=>Math.round(464*r/sum));cnt[9]+=464-cnt.reduce((a,b)=>a+b);
const pts=rows.flatMap((r,i)=>[...Array(cnt[i])].map((_,j)=>{const a=Math.PI*(1-j/(cnt[i]-1));return[195+r*Math.cos(a),212-r*Math.sin(a)]}));
let seed=7;const ord=pts.map((_,i)=>i);for(let i=463;i>0;i--){seed=(seed*16807)%2147483647;const j=seed%(i+1);[ord[i],ord[j]]=[ord[j],ord[i]]}
const people=c=>[0,1,2,3,4].map(i=>`<g class="${c}"><circle cx="${-72+i*36}" cy="-62" r="12" fill="${['#eda482','#c98262','#f3bd9f','#a8664a','#eda482'][i]}"/><path d="M${-90+i*36}-22v-8a18 18 0 0 1 36 0v8z" fill="${['#2a1840','#54407a'][i%2]}"/></g>`).join('');
const desk=`<rect x="-104" y="-24" width="208" height="16" rx="5" fill="#a8743f"/><path d="M-94-8H94V44H-94z" fill="#8a5a2c"/><path d="M30-8h64v52H50z" fill="#744a22"/><text x="0" y="26" text-anchor="middle" font-size="20" fill="#fff">Guvern</text>`;
const big=(c,n,t)=>`<g class="f ${c}"><text x="195" y="188" text-anchor="middle" font-size="58" fill="#2a1840">${n}</text><text x="195" y="212" text-anchor="middle" font-size="16" fill="#2a1840">${t}</text></g>`;
P.politica=`<g class="hemi">${pts.map((p,i)=>`<circle class="seat ${ord[i]<116?'a':ord[i]<233?'b':''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.9" style="transition-delay:${(ord[i]%117)*18}ms"/>`).join('')}</g>
${big('c0',464,'parlamentari')}${big('c1',116,'semnături')}${big('c2',233,'voturi')}
<g class="gov"><g transform="translate(195 372) scale(1.15)">${people('')}${desk}</g></g>
<g class="two f"><rect x="6" y="128" width="184" height="300" rx="22" fill="#fff"/><rect x="200" y="128" width="184" height="300" rx="22" fill="#fff"/>
<text x="98" y="168" text-anchor="middle" font-size="24" fill="#d42a6b">Trece</text><text x="292" y="168" text-anchor="middle" font-size="24" fill="#2a1840">Pică</text>
<g transform="translate(98 318) scale(.76)">${people('gone')}<g class="fall">${desk}</g></g><g transform="translate(292 318) scale(.76)">${people('')}${desk}</g>
<text x="98" y="404" text-anchor="middle" font-size="16" fill="#2a1840">guvern demis</text><text x="292" y="404" text-anchor="middle" font-size="16" fill="#2a1840">guvernul rămâne</text></g>`;

