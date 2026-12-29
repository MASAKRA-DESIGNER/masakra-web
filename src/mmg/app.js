// MMG grafika na Instagram: spoločný kód barberskej stránky (index.html) a stránky hlavného účtu pre SOMME menežérku (hlavny/index.html).
// Režim určuje <html data-mode="hlavny" data-root="../">; bez atribútov beží barberský generátor presne ako doteraz.
{
// ── Štýl grafiky: farby, rozmery a prevádzky sa menia tu ──
const STYLE={bg:'#000000',line:'rgba(255,255,255,.28)',ink:'#ffffff',mute:'#a6a6a6',red:'#ce202c'};
// režim stránky: barberský generátor (predvolené) alebo hlavný účet pre SOMME menežérku (hlavny/index.html: <html data-mode="hlavny" data-root="../">)
const MODE=document.documentElement.dataset.mode||'barber',HL=MODE==='hlavny',ROOT=document.documentElement.dataset.root||'';
// head/big = nadpis, tag = červený štítok, tbl = dni a časy (zmenšia sa, keď sa nezmestia), min = najvyššie miesto, kam smie text siahať
const FMT={story:{w:1080,h:1920,x:80,top:250,bot:250,head:112,big:112,tag:46,tbl:48,min:900},
           post:{w:1080,h:1350,x:80,top:80,bot:80,head:104,big:104,tag:42,tbl:44,min:640},
           reels:{w:1080,h:1920,x:80,top:285,bot:365,head:112,big:112,tag:46,tbl:48,min:900}}; // obálka Reels (hlavný účet): plátno story, ale obsah v strede 4:5 (y 285–1635), logo na spodnej hrane mriežky
// id, názov v zozname, adresa na grafiku (mesto, miesto, zdroj mmgbarbers.sk/kontakt 28. 12.), značka, fotka, výrez post [cx,cy,zoom], výrez story [cx,cy,zoom], hlavy vo fotke [hore,dole]
const LOC=[
['freedom-ba',"Freedom – Bratislava, Námestie 1. mája 2","Bratislava, Námestie 1. mája 2",'FREEDOM','Freedom_Bratislava',[.47,.62,1],[.45,.7,1.15],[.33,.61]],
['zilina',"Freedom – Žilina, Aupark","Žilina, Aupark",'FREEDOM','Freedom_Zilina-Aupark',[.55,.5,1],[.55,.5,1],[.26,.56]],
['bbeuropa',"Freedom – Banská Bystrica, Na Troskách 25","Banská Bystrica, Na Troskách 25",'FREEDOM','Freedom_BanskaBystrica-Europa',[.5,.45,1],[.6,.5,1],[.345,.69]],
['samorin',"Freedom – Šamorín, Kováčska 21","Šamorín, Kováčska 21",'FREEDOM','Freedom_Samorin',[.5,.5,1],[.5,.5,1],[.29,.58]],
['trnava',"Freedom – Trnava, City Arena","Trnava, City Arena",'FREEDOM','Freedom_Trnava-CityArena',[.5,.42,1],[.45,.5,1],[.3,.51]],
['peschi',"Peschi – Nitra, Štefánikova trieda 65","Nitra, Štefánikova trieda 65",'PESCHI','Peschi_Nitra',[.5,.6,1],[.5,1,1.05],[.32,.64]],
['padro',"Padro – Banská Bystrica, Československej armády 24A","Banská Bystrica, Československej armády 24A",'PADRO','Padro_BanskaBystrica',[.65,.55,1.3],[.67,.55,1.3],[.4,.55]],
['johnny',"Johnny's – Malacky, Javorová 2","Malacky, Javorová 2","JOHNNY'S",'Johnnys_Malacky',[.5,.6,1],[.5,.5,1],[.3,.58]],
['jofre',"Jofre's – Senica, Robotnícka 85/64","Senica, Robotnícka 85/64","JOFRE'S",'Jofres_Senica',[.5,.38,1],[.5,.5,1],[.16,.51]],
['ronald',"Ronald – Bratislava, Zuzany Chalupovej 14","Bratislava, Zuzany Chalupovej 14",'RONALD','Ronald_Bratislava',[.5,.65,1],[.45,1,1.1],[.27,.56]],
['toscano',"Toscano – Bratislava, Laurinská 8","Bratislava, Laurinská 8",'TOSCANO','Toscano_Bratislava',[.52,1,1.15],[.51,1,1.35],[.33,.7]],
['fresh',"Fresh – Bratislava, Rožňavská 1/B","Bratislava, Rožňavská 1/B",'FRESH','Fresh_Bratislava',[.5,.65,1],[.6,1,1.15],[.37,.66]],
['gringo',"Gringo – Bratislava, Vajnorská 46","Bratislava, Vajnorská 46",'GRINGO','Gringo_Bratislava',[.5,.4,1],[.52,.5,1],[.25,.49]]];
// druhy oznamov: id, názov, predvolený červený tag (údaj), 1. riadok nadpisu (rez 800), 2. riadok (rez 300), má tabuľku termínov, len dnešok
const MON=['JANUÁR','FEBRUÁR','MAREC','APRÍL','MÁJ','JÚN','JÚL','AUGUST','SEPTEMBER','OKTÓBER','NOVEMBER','DECEMBER'];
const KIND_B=[
['terminy','Voľné termíny','{dni}','VOĽNÉ','TERMÍNY',1,0],
['dnes','Dnes voľné','DNES {dnes}','VOĽNÉ','TERMÍNY',1,1],
['vikend','Víkendové strihanie','SOBOTA A NEDEĽA','VÍKENDOVÉ','STRIHANIE',0,0],
['hladame','Hľadáme barbera','PRIDAJ SA K NÁM','HĽADÁME','BARBERA',0,0],
['novy','Nový barber','NOVÝ BARBER','VITAJ','V TÍME',0,0],
['mesiac','Barber mesiaca','{mesiac}','BARBER','MESIACA',0,0],
['oznam','Oznam','OZNAM','','',0,0], // ako šablóna: v tagu OZNAM, pod ním rovno text (bez nadpisu)
['vlastny','Vlastný nadpis','','','',0,0],
['predpo','Pred a Po (dve fotky)','PRED / PO','','',0,0]]; // štítky nad fotkami sú v poli štítku, oddelené lomkou; vymazané = bez štítkov
// hlavný účet (SOMME menežérka), schválené 23. 12.: päť šablón, v pätke len monogram. Predvyplnený tag a nadpis sa dajú prepísať; [7] = príklad textu pod nadpisom (len ako nápoveda)
const KIND_H=[
['kampan','Kampaň / ponuka','PONUKA','DARČEKOVÝ','POUKAZ',0,0,'Napr. Strih alebo strih s bradou.\nPlatí vo všetkých prevádzkach.'],
['novinka','Novinka / nová prevádzka','NOVINKA','NOVÁ','PREVÁDZKA',0,0,'Napr. Otvárame 1. 2.\nRezervácie už bežia.'],
['nabor','Nábor','PRIDAJ SA K NÁM','HĽADÁME','BARBERA',0,0,'Napr. Bratislava, Trnava alebo Nitra.\nNapíš nám do správy.'],
['predpo','Pred a Po (dve fotky)','PRED / PO','','',0,0,''],
['reels','Obálka Reels','ZA KULISAMI','DEŇ','BARBERA',0,0,'']];
const KIND=HL?KIND_H:KIND_B;
const D=['Ne','Po','Ut','St','Št','Pi','So'],KEY=HL?'mmg-ig-hlavny':'mmg-ig';
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const show=t=>t, // vždy HH:MM s dvojbodkou (Miro 23. 12.)
mins=t=>+t.slice(0,2)*60+ +t.slice(3);
const NB='\u00a0';
let s={loc:'',bg:'black',blur:false,cta:{},pp:{a:{z:100,x:50,y:30},b:{z:100,x:50,y:30}},fmt:'story',kind:'terminy',src:'shop',own:{z:100,x:50,y:35},alpha:false,auto:true,tag:'',l1:'',l2:'',txt:'',day:iso(new Date()),slots:{}};
let ownPhoto=null;const pp={a:null,b:null}; // fotky Pred a Po (len v pamäti)
let hint=''; // krátka poznámka pod náhľadom po automatickej zmene (napr. trhliny pri príspevku)
const dynTag=K=>/\{/.test(K[2]); // štítok s údajom (dni, dátum, mesiac) sa dopĺňa sám; ostatné sa predvyplnia a dajú sa vymazať
const fillTag=K=>{s.tag=dynTag(K)?'':K[2];s.auto=true}; // Miro 16:22: aj štítok s dátumom je v poli; kým sa ho človek nedotkne (s.auto), dopĺňa sa sám, po úprave platí, čo napísal, vymazaný zmizne
const autoTag=K=>s.auto&&dynTag(K); // štítok sa práve dopĺňa sám
const tagText=K=>autoTag(K)?defTag(K):s.tag.trim();
const GRID=[];for(let m=8*60;m<20*60;m+=15) // po 15 minútach (Miro 28. 12., spätná väzba barberov); v mriežke je riadok = hodina
  GRID.push(pad(m/60|0)+':'+pad(m%60));
const cache={};
const img=src=>cache[src]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const kind=()=>KIND.find(k=>k[0]===s.kind)||KIND[0];

function load(o){
  if(o&&typeof o==='object'){if(o.pp&&typeof o.pp==='object')for(const k of['a','b'])if(o.pp[k]&&typeof o.pp[k]==='object')for(const q of['z','x','y'])if(typeof o.pp[k][q]==='number')s.pp[k][q]=o.pp[k][q];if(typeof o.blur==='boolean')s.blur=o.blur;s.auto=typeof o.auto==='boolean'?o.auto:null;if(o.cta&&typeof o.cta==='object')s.cta=Object.fromEntries(Object.entries(o.cta).filter(([k,v])=>typeof v==='boolean'));for(const k of['loc','bg','fmt','day','kind','src','tag','l1','l2','txt'])if(typeof o[k]==='string')s[k]=o[k];
    if(typeof o.pos==='number')s.own.y=o.pos; // staršie uložené nastavenie: len posun hore/dole
    if(o.own&&typeof o.own==='object')for(const q of['z','x','y'])if(typeof o.own[q]==='number')s.own[q]=o.own[q];if(typeof o.alpha==='boolean')s.alpha=o.alpha;if(o.slots&&typeof o.slots==='object')s.slots=o.slots}
  const t=iso(new Date());
  for(const k in s.slots)if(k<t||!Array.isArray(s.slots[k])||!s.slots[k].length)delete s.slots[k];
  if(s.day<t)s.day=t;if(!FMT[s.fmt]||(s.fmt==='reels'&&!HL))s.fmt='story';if(!KIND.some(k=>k[0]===s.kind))s.kind=KIND[0][0];
  if(!LOC.some(l=>l[0]===s.loc))s.loc='';if(!['shop','own','bg'].includes(s.src)||(s.src==='own'&&!ownPhoto))s.src='shop';if(!['black','mono','sive','cervene'].includes(s.bg))s.bg='black';if(typeof s.blur!=='boolean')s.blur=false;
  // Miro 23. 12. 16:14: vymazaný text sa na grafike nenahrádza. Predvyplnený štítok je odteraz v poli (nie len ako náhrada), staršie uložené stavy ho dostanú raz pri prechode (v2).
  if(typeof s.auto!=='boolean')s.auto=!s.tag.trim(); // staršie uložené stavy bez auto: prázdne pole = štítok sa dopĺňal sám, vyplnené = vlastný text
  if(!(o&&o.v===2)){if(!s.tag.trim()){const K=kind();if(!dynTag(K))s.tag=K[2]}try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}s.v=2; // verzia stavu vždy, nie len pri migrácii (inak by sa vymazaný štítok po obnovení vrátil)
  const lim=(o)=>{o.z=Math.min(250,Math.max(100,o.z));o.x=Math.min(100,Math.max(0,o.x));o.y=Math.min(100,Math.max(0,o.y))};lim(s.own);lim(s.pp.a);lim(s.pp.b);
}
function changed(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}ui();draw()}
function toggle(t){const a=new Set(s.slots[s.day]||[]);a.has(t)?a.delete(t):a.add(t);
  if(a.size)s.slots[s.day]=[...a].sort();else delete s.slots[s.day];changed()}

// miesto na odkaz: predvolené pri termínoch, dnes a víkende; barber si ho pri každom druhu prepne, voľba sa pamätá
const wantCta=K=>K[0] in s.cta?!!s.cta[K[0]]:(!!K[5]||K[0]==='vikend');
const hid=(id,v)=>{const e=$(id);if(e)e.hidden=v}; // prvok nemusí na stránke byť (hlavný účet nemá tabuľku časov)
// posuvníky fotky: pri 100 % fotka vyplní rám presne v jednom smere, tam sa nemá kam posúvať (Miro 23. 12.: „nedá sa posúvať hore a dole“), preto sa ten posuvník vypne a popisok povie prečo
const slackUi=(ix,iy,ph,o,w,h)=>{const sc=ph?Math.max(w/ph.width,h/ph.height)*o.z/100:1,sx=!ph||ph.width*sc-w>1,sy=!ph||ph.height*sc-h>1;
  const lab=(id,t,ok,dim)=>{$(id).disabled=!ok;const l=document.querySelector('label[for="'+id+'"]');if(l)l.textContent=ok?t:t+' (fotka vypĺňa celú '+dim+', najprv ju priblíž)'};
  lab(ix,'Posun doľava / doprava',sx,'šírku');lab(iy,'Posun hore / dole',sy,'výšku')};
const applyKind=()=>{const K=kind();s.tag=K[2];s.auto=true;s.l1=K[3];s.l2=K[4];s.txt=''}; // hlavný účet: šablóna predvyplní tag a nadpis
function ui(){
  const K=kind();hint='';
  const PP=K[0]==='predpo';
  if(HL){if(K[0]==='reels')s.fmt='reels';else if(s.fmt==='reels')s.fmt='story'} // obálka Reels má pevný formát
  hid('fmtbox',HL&&K[0]==='reels');
  // políčko je nad tlačidlami Story / Príspevok (Miro 23. 12. 16:04); pri príspevku sa neskrýva, len stlmí a vypne, aby tlačidlá pod prstom neposkočili
  $('ctabox').classList.toggle('off',s.fmt!=='story');$('cta').disabled=s.fmt!=='story';$('cta').checked=wantCta(K);
  const F=FMT[s.fmt];
  $('fotobox').hidden=PP;$('ppbox').hidden=!PP;$('tag').hidden=false;for(const k of['a','b']){$('pz'+k).value=s.pp[k].z;$('px'+k).value=s.pp[k].x;$('py'+k).value=s.pp[k].y;slackUi('px'+k,'py'+k,pp[k],s.pp[k],F.w/2,F.h)}
  $('loc').value=s.loc;$('kind').value=s.kind;hid('locbox',HL&&s.src!=='shop'); // hlavný účet: prevádzka je len zdroj fotky
  for(const b of $('src').children)b.setAttribute('aria-pressed',b.dataset.s===s.src);
  // trhliny (Miro 23. 12. 16:13): len v story, aby nešli do feedu ani do obálky Reels; pri inom formáte sa vráti čierna a človek sa to dozvie
  const TX=s.fmt==='story';if(!TX&&(s.bg==='sive'||s.bg==='cervene')){s.bg='black';hint='Trhliny sú len pre story, aby nešli do feedu. Tu je pozadie čierne.';try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
  for(const b of $('bgbox').children)if(b.dataset.b==='sive'||b.dataset.b==='cervene')b.hidden=!TX;
  $('bgbox').hidden=s.src!=='bg';$('blurbox').hidden=s.src==='bg'||K[0]==='predpo';$('blur').checked=s.blur;for(const b of $('bgbox').children)b.setAttribute('aria-pressed',b.dataset.b===s.bg);
  $('ownbox').hidden=s.src!=='own';for(const q of['z','x','y'])$('o'+q).value=s.own[q];slackUi('ox','oy',ownPhoto,s.own,F.w,F.h);
  // obálka Reels bez pozadia (hlavný účet, Miro 23. 12.): priehľadné PNG na video, fotka sa nevyberá
  const RE=HL&&K[0]==='reels',AL=RE&&s.alpha;hid('alphabox',!RE);if($('alpha'))$('alpha').checked=AL;hid('src',AL);if(AL)for(const i of['locbox','bgbox','blurbox','ownbox'])hid(i,true);
  $('custom').hidden=HL?PP:s.kind!=='vlastny';if($('l1').value!==s.l1)$('l1').value=s.l1;const tv=autoTag(K)?defTag(K):s.tag;if($('tag').value!==tv)$('tag').value=tv;$('tag').placeholder=PP?'Štítky nad fotkami, napr. PRED / PO':'Červený štítok (dátum, mesto)';if($('l2').value!==s.l2)$('l2').value=s.l2;
  hid('slotsbox',!K[5]);hid('textbox',!!K[5]||PP);if($('txt').value!==s.txt)$('txt').value=s.txt;if(HL)$('txt').placeholder=K[7]||'Text pod nadpisom (nepovinné, max 3 riadky)';
  for(const b of $('fmt').children)b.setAttribute('aria-pressed',b.dataset.f===s.fmt);
  if(HL)return;
  $('days').hidden=!!K[6];if(K[6])s.day=iso(new Date());
  const n=new Date(),today=iso(n);
  const keep=document.activeElement?.dataset?.k;
  $('days').replaceChildren(...Array.from({length:14},(_,i)=>{
    const d=new Date(n.getFullYear(),n.getMonth(),n.getDate()+i),k=iso(d),b=document.createElement('button');
    b.type='button';b.dataset.k=k;b.setAttribute('aria-pressed',k===s.day);b.className=s.slots[k]?'has':'';
    const m=document.createElement('small');m.textContent=d.getDate()+'.';
    b.append(D[d.getDay()],m);b.onclick=()=>{s.day=k;changed()};return b}));
  const on=s.slots[s.day]||[],now=n.getHours()*60+n.getMinutes();
  const all=[...GRID,...on.filter(t=>!GRID.includes(t))]; // vlastné časy (napr. 09:10) idú za mriežku, aby nerozhodili riadky po hodinách
  $('times').replaceChildren(...all.map(t=>{const b=document.createElement('button');
    b.type='button';b.dataset.k='t'+t;b.textContent=show(t);b.setAttribute('aria-pressed',on.includes(t));
    b.disabled=s.day===today&&mins(t)<=now&&!on.includes(t);b.onclick=()=>toggle(t);return b}));
  if(keep)document.querySelector('[data-k="'+keep+'"]')?.focus({preventScroll:true});
  const d=parse(s.day);$('th').textContent=(K[6]?'Dnes voľné, ':'Voľné časy, ')+D[d.getDay()]+NB+d.getDate()+'.'+NB+(d.getMonth()+1)+'.';
}

const font=(w,px)=>w+' '+px+'px MMG';
// text vycentrovaný na výšku verzálok, nie podľa diakritiky
function capText(x,t,cx,cy,w,px,al='center'){x.font=font(w,px);x.textAlign=al;x.textBaseline='alphabetic';
  x.fillText(t,cx,cy+x.measureText('H').actualBoundingBoxAscent/2)}
function layout(x,F,rows,px){
  x.font=font(600,px);const left=Math.max(...rows.map(r=>x.measureText(r.label).width));
  x.font=font(400,px);const col=x.measureText('00:00').width+px*.72;
  const av=F.w-2*F.x-(left?left+px*.9:0)+px*.72,per=Math.max(1,Math.floor(av/col));
  const lh=px*1.45,padY=px*.4;
  const hs=rows.map(r=>Math.ceil(r.t.length/per)*lh-(lh-px)+2*padY);
  return{px,col,per,lh,padY,hs,h:hs.reduce((a,b)=>a+b,0)};
}
function wrap(x,text,maxW){const out=[];for(const para of text.split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t}out.push(line)}return out.filter((l,i)=>l||i<out.length-1).slice(0,3)}

function defTag(K){const L=LOC.find(l=>l[0]===s.loc),n=new Date(),today=iso(n);
  const days=Object.keys(s.slots).filter(k=>k>=today).sort(),dm=k=>{const d=parse(k);return d.getDate()+'.'+NB+(d.getMonth()+1)+'.'};
  const dni=!days.length?'':days.length===1?D[parse(days[0]).getDay()].toUpperCase()+NB+dm(days[0]):dm(days[0])+NB+'–'+NB+dm(days[days.length-1]);
  return K[2].replace('{dni}',dni).replace('{dnes}',D[n.getDay()].toUpperCase()+NB+dm(today)).replace('{mesiac}',MON[n.getMonth()]).trim()}
let job=0;

// Pred a Po (podľa šablóny): dve fotky vedľa seba, biela deliaca linka 4 px, červené tagy PRED / PO hore, logo dole; každá fotka má vlastné priblíženie a posun
function drawPP(c,x,F,L,K,logo,mono,LW,logoH,CEN,cxm,adrFn){
  const H=F.h,hw=F.w/2,bottom=H-F.bot,ts=F.tag,tcap=ts*.72,tagH=2*tcap;
  const CTA=CEN&&wantCta(K)?'TU VLOŽ ODKAZ':'',ctaW=540,ctaH=CTA?112:0;
  [['a',0],['b',hw]].forEach(([k,x0])=>{const ph=pp[k],o=s.pp[k];
    x.save();x.beginPath();x.rect(x0,0,hw,H);x.clip();
    if(ph){const sc=Math.max(hw/ph.width,H/ph.height)*o.z/100,dx=x0+(hw-ph.width*sc)*o.x/100,dy=(H-ph.height*sc)*o.y/100;x.imageSmoothingQuality='high';x.drawImage(ph,dx,dy,ph.width*sc,ph.height*sc)}
    else{x.fillStyle='#141414';x.fillRect(x0,0,hw,H);x.fillStyle=STYLE.mute;capText(x,k==='a'?'Fotka PRED':'Fotka PO',x0+hw/2,H/2,400,40,'center')}
    x.restore()});
  // tmavý prechod dole pre logo
  const ADRP=!HL&&L,g=ADRP?x.createLinearGradient(0,bottom-logoH-H*.18,0,bottom+ADR.gap):x.createLinearGradient(0,H*.66,0,H);for(let i=0;i<=16;i++){const u=i/16;g.addColorStop(u,'rgba(0,0,0,'+(.88*u*u*(3-2*u)).toFixed(3)+')')} // s adresou je plná tma už pri nej, aby sa sivá čítala aj na bielom plášti
  x.fillStyle=g;x.fillRect(0,0,F.w,H);
  // deliaca linka sa stráca nad logom (alebo nad rámikom na odkaz)
  const lineEnd=bottom-logoH-40-(CTA?ctaH+72:0),lg=x.createLinearGradient(0,lineEnd-420,0,lineEnd);lg.addColorStop(0,'rgba(255,255,255,1)');lg.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=STYLE.ink;x.fillRect(hw-2,0,4,lineEnd-420);x.fillStyle=lg;x.fillRect(hw-2,lineEnd-420,4,420);
  // tagy PRED / PO na stred polovíc
  x.font=font(600,ts);x.textAlign='left';x.textBaseline='alphabetic';
  const pt=s.tag.split('/').map(t=>t.trim().toUpperCase()); // štítky z poľa (PRED / PO), prázdne = bez štítkov
  [[pt[0]||'',0],[pt[1]||'',hw]].forEach(([tx,x0])=>{if(!tx)return;const tw=x.measureText(tx).width+2*tcap*.9,px=x0+hw/2-tw/2;
    x.fillStyle=STYLE.red;x.fillRect(px,F.top,tw,tagH);x.fillStyle=STYLE.ink;x.font=font(600,ts);x.fillText(tx,px+tcap*.9,F.top+tcap*1.5)});
  if(CTA){const y=bottom-logoH-72-ctaH;x.save();x.globalAlpha=.5;x.strokeStyle=STYLE.ink;x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.roundRect(cxm-ctaW/2+1.5,y+1.5,ctaW-3,ctaH-3,32);x.stroke();x.fillStyle=STYLE.ink;capText(x,CTA,cxm,y+ctaH/2,600,34,'center');x.restore()}
  // logo dole na stred v oboch formátoch
  if(logo)x.drawImage(logo,cxm-LW/2,bottom-logoH,LW,logoH);else if(mono){const mh=104,mw=mh*mono.width/mono.height;x.drawImage(mono,cxm-mw/2,bottom-mh,mw,mh)}
  adrFn();
  const v=$('c');v.dataset.blur='';v.dataset.alpha='';v.width=F.w;v.height=H;v.getContext('2d').drawImage(c,0,0);
  const need=!pp.a||!pp.b;$('msg').textContent=hint;
  const needLoc=!L&&!HL; // hlavný účet: logo je monogram, prevádzka netreba
  $('go').textContent=needLoc?'Vyber prevádzku':need?'Nahraj obe fotky':'Vytvoriť obrázok';$('go').disabled=needLoc||need;
  return{c,L,K};
}
// jeden riadok „Mesto, miesto“, sivá, aby sa nebila s logom (Miro 28. 12.); 22 px je Mirova výnimka z minima 28 px
const ADR={px:22,gap:19};
// story a Pred a Po: na stred pod logom, na hrane zóny. príspevok (Miro 28. 12.): vpravo na okraji zóny, v línii s logom, ktoré ostáva vľavo dole
function drawAdr(x,F0,t,cen,up=0){if(!t)return;x.font=font(400,ADR.px);x.textAlign=cen?'center':'right';x.textBaseline='alphabetic';x.fillStyle='#a6a6a6';x.fillText(t,cen?F0.w/2:F0.w-F0.x,F0.h-F0.bot-up)}
async function draw(){
  const id=++job,L=LOC.find(l=>l[0]===s.loc),K=kind();
  // adresa prevádzky pod logom (28. 12., MMG ju chce vždy, preto bez vypínača): stojí na hrane zóny, logo a všetko nad ním sa posunie vyššie
  const adr=!HL&&L?L[2]:'',F0=FMT[s.fmt],F=adr&&(s.fmt!=='post'||K[0]==='predpo')?{...F0,bot:F0.bot+ADR.gap+ADR.px*.72}:F0;
  const today=iso(new Date());
  let rows=K[5]?Object.keys(s.slots).filter(k=>k>=today&&(!K[6]||k===today)).sort().map(k=>{const d=parse(k);return{label:K[6]?'':D[d.getDay()]+NB+d.getDate()+'.'+NB+(d.getMonth()+1)+'.',t:s.slots[k].map(show)}}):[];
  const count=rows.reduce((a,r)=>a+r.t.length,0);
  const c=document.createElement('canvas');c.width=F.w;c.height=F.h;const x=c.getContext('2d');
  await Promise.all([...[200,400,600].map(w=>document.fonts.load(font(w,40),'Ľž0')),...[300,800].map(w=>document.fonts.load(w+' 40px MMGX','ĽŽÝÁÍ'))]);
  const own=s.src==='own'&&ownPhoto,noPhoto=s.src==='bg',BG=noPhoto?s.bg:'',BLUR=!noPhoto&&s.blur,ALPHA=HL&&K[0]==='reels'&&s.alpha; // BLUR = barber chce rozmazanú fotku; ALPHA = obálka Reels bez pozadia (priehľadné PNG na video)
  const ph=ALPHA?null:own?ownPhoto:(L&&await img(ROOT+'media/'+L[4]+'.webp').catch(()=>null)),mono=await img(ROOT+'media/mono.webp').catch(()=>null);
  const tex=noPhoto&&s.fmt==='story'&&(BG==='sive'||BG==='cervene')?await img(ROOT+'media/pozadie_trhliny-'+BG+'.webp').catch(()=>null):null; // trhliny len v story
  // dole vpravo logo vybranej prevádzky (biele PNG zo sady), bez prevádzky monogram
  // hlavný účet (Miro 23. 12.): v pätke len monogram, bez ohľadu na prevádzku
  const logo=HL?await img(ROOT+'assets/loga/MMG_monogram_biele.png').catch(()=>null):L&&await img(ROOT+'assets/loga/MMG_'+L[4].split('_')[0]+'_logo_biele.png').catch(()=>null);
  // dole vľavo pod textom biele logo vybranej prevádzky (zo sady v assets/loga), bez prevádzky monogram
  // post: všetko vľavo. story (Miro 23. 12.): všetko na stred, medzi tabuľkou a logom CTA „REZERVUJ SA“, na ktoré barber položí IG nálepku s odkazom; logo menšie
  const CEN=s.fmt!=='post',cxm=F.w/2;let LW=CEN?290:270, // logo: story 290, post 270 (Miro 23. 12.)
  logoH=logo?LW*logo.height/logo.width:104;
  if(HL&&logo){logoH=CEN?138:128;LW=logoH*logo.width/logo.height} // monogram hlavného účtu: post 128, story a obálka 138
  // placeholder na IG nálepku s odkazom (Miro 23. 12.): čiarkovaný rámik s oblými rohmi, 50 % krytie, len v story pri termínoch, dnes a víkende
  const CTA=CEN&&wantCta(K)?'TU VLOŽ ODKAZ':'',ctaPx=34,ctaW=540,ctaH=CTA?112:0,gCta=CTA?64:0;
  if(id!==job)return;
  if(!ALPHA){x.fillStyle=STYLE.bg;x.fillRect(0,0,F.w,F.h)}
  if(K[0]==='predpo')return drawPP(c,x,F,L,K,logo,mono,LW,logoH,CEN,cxm,()=>drawAdr(x,F0,adr,true));
  // Mirov layout (23. 12.): všetko na ľavej osi. Červený tag s údajom, pod ním veľký nadpis Zalando Sans Expanded verzálky (1. riadok 800, 2. riadok 300), tabuľka časov, dole logo prevádzky. Bez hlavičky, mesta a mena.
  const tagT=tagText(K).toUpperCase(); // prázdny štítok = bez štítku; štítok s údajom sa dopĺňa sám, kým ho človek neupraví
  const ownHead=K[0]==='vlastny'||HL; // hlavný účet: nadpis každej šablóny sa dá prepísať
  let l1=ownHead?s.l1.trim().toUpperCase():K[3],l2=ownHead?s.l2.trim().toUpperCase():K[4];
  if(K[5]&&K[0]!=='dnes'&&count===1){l1='VOĽNÝ';l2='TERMÍN'}
  const xf=(w,px)=>w+' '+px+'px MMGX',avail=F.w-2*F.x,right=F.w-F.x;
  // nadpis: keď sa riadok nezmestí na šírku, zmenší sa
  let hs=K[5]?F.head:F.big;x.font=xf(800,hs);let w1=l1?x.measureText(l1).width:0;x.font=xf(300,hs);let w2=l2?x.measureText(l2).width:0;
  // story: oba riadky nadpisu do jedného riadku, ak to nevyžaduje zmenšenie pod 80 %
  let one=false;if(CEN&&l1&&l2&&K[0]!=='vlastny'){ // vlastný nadpis: hrubý riadok a pod ním tenký, vždy dva riadky (Miro)
  const n=Math.min(hs,Math.floor(hs*avail/(w1+hs*.3+w2)));if(n>=hs*.8){one=true;w1*=n/hs;w2*=n/hs;hs=n}}
  if(!one&&Math.max(w1,w2)>avail){const n=Math.floor(hs*avail/Math.max(w1,w2));w1*=n/hs;w2*=n/hs;hs=n}
  const ts=F.tag,tcap=ts*.72,tagH=tagT?tcap+2*tcap*.5:0,gTag=tagT?tagH*.6:0;
  let headH=one?hs:(l1?hs:0)+(l2?hs:0),g1=rows.length||K[5]?40:0,g2=CTA?72:adr&&CEN?40:52;
  // bez nadpisu (oznam) je text hlavný obsah, preto väčší
  const tp=l1||l2?40:52,tlh=tp*1.35,tgap=l1||l2?hs*.45:0;
  x.font=font(400,tp);const txtLines=K[5]?[]:wrap(x,s.txt.trim(),avail); // bez náhradného textu: prázdne pole = nič na grafike
  const txtH=txtLines.length?txtLines.length*tlh+tgap:0;
  let fixed=tagH+gTag+headH+txtH+g1+gCta+ctaH+g2+logoH;
  const bottom=F.h-F.bot,room=bottom-F.top-fixed;
  let T=null,over=false,blurred=false;
  if(rows.length){
    for(let px=F.tbl;px>=F.tbl-6&&!T;px-=2){const t=layout(x,F,rows,px);if(t.h<=bottom-F.min-fixed)T=t}
    for(let px=F.tbl-6;px>=34&&!T;px-=2){const t=layout(x,F,rows,px);if(t.h<=room)T=t}
    while(!T){over=true;rows=rows.length>1?rows.slice(0,-1):[{...rows[0],t:rows[0].t.slice(0,-1)}];const t=layout(x,F,rows,34);if(t.h<=room)T=t}
  }else T=K[5]?layout(x,F,[{label:K[6]?'':'Po 1. 1.',t:['00:00']}],F.tbl):{h:0,hs:[],padY:0,px:0,per:1,col:0,lh:0};
  let topY=bottom-fixed-T.h;
  // adresa pod logom berie miesto hlavám: kým by sa fotka rozmazala, skús najprv o kúsok menší nadpis a časy (nadpis najmenej 80 %, časy o 6 px)
  if(adr&&!over&&ph&&!own&&!noPhoto&&!BLUR){
    const[ht,hb]=L[7],need=(hb-ht)*ph.height*F.w/ph.width+18+(s.fmt==='post'?24:F.top);
    if(topY<need)for(const[k,d]of[[.95,0],[.9,0],[.9,2],[.85,4],[.8,6]]){
      const n=Math.floor(hs*k),hh=headH?headH/hs*n:0,t=rows.length&&d?layout(x,F,rows,Math.max(34,T.px-d)):T,f=fixed-headH+hh;
      if(bottom-f-t.h>=need){w1*=n/hs;w2*=n/hs;hs=n;headH=hh;fixed=f;T=t;topY=bottom-f-t.h;break}
    }
  }
  const fade=(a,b,m)=>{const g=x.createLinearGradient(0,a,0,b);for(let i=0;i<=16;i++){const t=i/16;g.addColorStop(t,'rgba(0,0,0,'+(m*t*t*(3-2*t)).toFixed(3)+')')}x.fillStyle=g;x.fillRect(0,0,F.w,F.h)};
  // rozmazané tmavé pozadie z fotky: silné rozmazanie reťazcom zmenšení, stmavenie 72 % (rovnaké, či ho zapne barber alebo nastúpi samo, keď sa hlavy nezmestia)
  const blurBg=(src,dark)=>{const small=(s0,w)=>{const q=document.createElement('canvas');q.width=w;q.height=Math.round(w*F.h/F.w);const k=q.getContext('2d');k.imageSmoothingQuality='high';
      const v=Math.max(q.width/s0.width,q.height/s0.height);k.drawImage(s0,(q.width-s0.width*v)/2,(q.height-s0.height*v)/2,s0.width*v,s0.height*v);return q};
    let q=src;for(const w of[540,180,60,14,40,120,540])q=small(q,w);x.drawImage(q,0,0,F.w,F.h);x.fillStyle='rgba(0,0,0,'+dark+')';x.fillRect(0,0,F.w,F.h)};
  if(ALPHA){
    // bez pozadia: len tmavý prechod pod textom, aby bol čitateľný na akomkoľvek videu; hore ostáva priehľadno
    fade(topY-F.h*.2,topY+F.h*.11,.9);
  }else if(noPhoto){
    // bez fotky (Miro 23. 12.): čierna, alebo monogram tón v tóne (v story na stred, v poste veľký vpravo hore)
    if(tex){x.imageSmoothingQuality='high';x.drawImage(tex,0,0,F.w,F.h);fade(topY-F.h*.2,topY+F.h*.11,.55)} // text podložený prechodom, aby ho trhliny nerušili a červený štítok nesplynul
    else if(BG==='mono'&&mono){x.save();x.globalAlpha=.06;if(CEN){const mh=F.h*.6,mw=mh*mono.width/mono.height;x.drawImage(mono,cxm-mw/2,F.h*.1,mw,mh)}else{const mh=F.h*1.05,mw=mh*mono.width/mono.height;x.drawImage(mono,F.w-mw*.78,-mh*.08,mw,mh)}x.restore()}
  }else if(ph&&BLUR){blurBg(ph,.72)}
  else if(ph&&own){
    // vlastná fotka: na celú plochu, priblíženie a posun oboma smermi podľa posuvníkov (ako Pred a Po)
    const o=s.own,pw=ph.width,p=ph.height,sc=Math.max(F.w/pw,F.h/p)*o.z/100,dx=(F.w-pw*sc)*o.x/100,dy=(F.h-p*sc)*o.y/100;
    x.imageSmoothingQuality='high';x.drawImage(ph,dx,dy,pw*sc,p*sc);
    fade(topY-F.h*.2,topY+F.h*.11,.9);
  }else if(ph){
    // fotka prevádzky: obe hlavy musia ostať nad nadpisom; fotka sa posunie, prípadne zmenší; ak sa nezmestia, ostane z nej rozmazaná tmavá atmosféra
    const[cx,cy,z]=L[s.fmt==='post'?5:6],[ht,hb]=L[7],pw=ph.width,p=ph.height,min=F.w/pw,def=Math.max(min,F.h/p)*z,hdr=s.fmt==='post'?24:F.top; // v poste nič neprekrýva vrch, hlavy môžu začať vyššie
    let sc=0;for(let i=0;i<=12&&!sc;i++){const v=def+(min-def)*i/12;if((hb-ht)*p*v<=topY-18-hdr)sc=v}
    if(sc){
      const dx=Math.min(0,Math.max(F.w-pw*sc,F.w/2-cx*pw*sc));
      const dy=Math.min(0,Math.max(F.h-p*sc,F.h/2-cy*p*sc),topY-18-hb*p*sc);
      x.imageSmoothingQuality='high';x.drawImage(ph,dx,dy,pw*sc,p*sc);
      fade(topY-F.h*.14,topY+F.h*.11,.9);
      const end=dy+p*sc;if(end<F.h)fade(end-F.h*.25,end,1);
    }else{
      blurred=true;blurBg(ph,.72);
    }
  }
  let y=topY;x.textAlign='left';x.textBaseline='alphabetic';const lx=CEN?null:F.x;
  // tag + nadpis
  const hcap=hs*.72,hpad=(hs-hcap)/2;
  if(tagT){x.font=font(600,ts);const tw=x.measureText(tagT).width+2*tcap*.9,tx=CEN?cxm-tw/2:F.x;x.fillStyle=STYLE.red;x.fillRect(tx,y,tw,tagH);x.fillStyle=STYLE.ink;x.fillText(tagT,tx+tcap*.9,y+tcap*.5+tcap);y+=tagH+gTag}
  x.fillStyle=STYLE.ink;
  if(one){const sx=cxm-(w1+hs*.3+w2)/2;x.font=xf(800,hs);x.fillText(l1,sx,y+hpad+hcap);x.font=xf(300,hs);x.fillText(l2,sx+w1+hs*.3,y+hpad+hcap);y+=hs}
  else{
    if(l1){x.font=xf(800,hs);x.fillText(l1,CEN?cxm-w1/2:F.x-3,y+hpad+hcap);y+=hs}
    if(l2){x.font=xf(300,hs);x.fillText(l2,CEN?cxm-w2/2:F.x-2,y+hpad+hcap);y+=hs}
  }
  if(txtLines.length){y+=tgap;x.font=font(400,tp);x.fillStyle=s.txt.trim()?STYLE.ink:STYLE.mute;for(const q of txtLines){x.fillText(q,CEN?cxm-x.measureText(q).width/2:F.x-1,y+tp);y+=tlh}}
  y+=g1;
  // tabuľka: tenké linky, deň vľavo, časy vpravo v stĺpcoch
  const cols=Math.min(T.per,Math.max(0,...rows.map(q=>q.t.length)));
  x.font=font(600,T.px);const labW=rows.length?Math.max(...rows.map(r=>x.measureText(r.label).width)):0;
  const tabW=CEN?(labW?labW+T.px*.9:0)+(cols-1)*T.col+(T.col-T.px*.72):avail,tl=CEN?cxm-tabW/2:F.x,tr=tl+tabW;
  rows.forEach((r,i)=>{const cy=y+T.padY+T.px/2;
    if(i){x.fillStyle=STYLE.line;x.fillRect(tl,Math.round(y),tabW,2)}
    x.fillStyle=STYLE.ink;if(r.label)capText(x,r.label,tl,cy,600,T.px,'left');
    // s popiskom dňa sú časy vpravo v stĺpcoch, bez popisku (Dnes voľné) idú zľava
    r.t.forEach((t,j)=>r.label?capText(x,t,tr-(cols-1-j%T.per)*T.col,cy+(j/T.per|0)*T.lh,400,T.px,'right'):capText(x,t,tl+(j%T.per)*T.col,cy+(j/T.per|0)*T.lh,400,T.px,'left'));
    y+=T.hs[i]});
  if(K[5]&&!rows.length){x.fillStyle=STYLE.mute;capText(x,'Sem prídu tvoje časy',CEN?cxm:F.x,y+T.h/2,400,40,CEN?'center':'left');y+=T.h}
  // story: CTA ako tenký rámik s textom; barber naň položí IG nálepku s odkazom, bez nálepky funguje ako výzva
  if(CTA){y+=gCta;x.save();x.globalAlpha=.5;x.strokeStyle=STYLE.ink;x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.roundRect(cxm-ctaW/2+1.5,y+1.5,ctaW-3,ctaH-3,32);x.stroke();x.fillStyle=STYLE.ink;capText(x,CTA,cxm,y+ctaH/2,600,ctaPx,'center');x.restore();y+=ctaH}
  // logo prevádzky dole (post vľavo, story v strede), bez prevádzky monogram
  const lgx=CEN?cxm-LW/2:F.x;
  if(logo)x.drawImage(logo,lgx,bottom-logoH,LW,logoH);
  else if(mono){const mh=104,mw=mh*mono.width/mono.height;x.drawImage(mono,CEN?cxm-mw/2:F.x,bottom-mh,mw,mh)}
  drawAdr(x,F0,adr,CEN,CEN?0:logoH/2-ADR.px*.36); // v príspevku stred verzálok na strede loga
  const v=$('c');v.dataset.blur=blurred?'1':'';v.dataset.alpha=ALPHA?'1':'';v.width=F.w;v.height=F.h;v.getContext('2d').drawImage(c,0,0);
  const needSlots=K[5]&&!count,needLoc=!L&&(!HL||(s.src==='shop'&&!ALPHA)); // prázdne texty nebránia uloženiu (ostane pozadie a logo)
  $('msg').textContent=over?'Všetky časy sa nezmestia, na obrázku chýbajú posledné. Uber dni alebo časy.':blurred?'Pri toľkom texte sa barber a klient nezmestia nad nadpis, fotka je preto rozmazaná. Pomôže menej dní alebo formát story.':ALPHA?'Šachovnica je priehľadná plocha, tam bude vidieť video. Súbor ulož ako PNG, nie JPG.':hint;
  $('go').textContent=needLoc?'Vyber prevádzku':needSlots?'Pridaj aspoň jeden čas':over?'Uber dni alebo časy':'Vytvoriť obrázok';
  $('go').disabled=needLoc||needSlots||over;
  return{c,L,K,alpha:ALPHA};
}

// ── Uloženie: v Claude cez downloads, na vlastnom webe cez zdieľanie alebo stiahnutie, inak podržaním prsta ──
let file=null,saver=null;
const touch=matchMedia('(pointer:coarse)').matches,alone=self===top&&!self.claude;
// web appka: offline cache a tip na pridanie na plochu (len na vlastnom webe, nie v Claude)
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(alone&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register(ROOT+'sw.js').catch(()=>{}));
$('installhint').hidden=!(alone&&touch&&!standalone);
function how(kind){$('save').hidden=!saver;$('save').textContent=kind==='asset'?'Uložiť PNG':kind==='video'?'Uložiť video':'Uložiť obrázok';
  $('how').textContent=saver?(kind==='asset'?'Súbor je pripravený.':kind==='video'?'Video je pripravené, ulož si ho do telefónu.':'Obrázok je hotový.'):touch?(kind==='video'?'Podrž prst na videu a zvoľ uloženie.':'Podrž prst na obrázku a zvoľ uloženie do fotiek.'):(kind==='video'?'Klikni na video pravým tlačidlom a zvoľ uloženie.':'Klikni na obrázok pravým tlačidlom a zvoľ uloženie.')}
if(alone)saver=async()=>{
  const fl=new File([file.blob],file.name,{type:file.blob.type||'image/png'});
  if(touch&&navigator.canShare?.({files:[fl]}))return navigator.share({files:[fl]});
  const a=document.createElement('a');a.href=URL.createObjectURL(file.blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
else self.claude?.use?.('downloads').then(d=>{if(d){saver=()=>d.save({filename:file.name,data:file.blob});how(file?.kind)}}).catch(()=>{});
function open(blob,name,src,kind){file={blob,name,kind};$('out').dataset.alpha='';const vid=kind==='video',v=$('outv');$('out').hidden=vid;if(!vid)$('out').src=src;if(v){v.hidden=!vid;if(vid)v.src=src;else v.removeAttribute('src')}
  $('err').textContent='';how(kind);$('d').showModal();$('d').scrollTop=0}
$('go').onclick=async()=>{
  const r=await draw();if(!r)return;
  const blob=await new Promise(o=>r.c.toBlob(o,'image/png'));
  open(blob,r.alpha?'MMG_Barbers_obalka-reels_bez-pozadia_1080x1920.png':(HL?'MMG_Barbers':'MMG_'+r.L[4])+'_'+r.K[0]+'_'+s.fmt+'.png',r.c.toDataURL('image/png'),'image');$('out').dataset.alpha=r.alpha?'1':''};
$('save').onclick=async()=>{$('err').textContent='';try{await saver()}catch(e){if(e?.name!=='AbortError')$('err').textContent=touch?'Uloženie neprešlo. Podrž prst na obrázku a ulož ho do fotiek.':'Uloženie neprešlo. Klikni na obrázok pravým tlačidlom a ulož ho.'}};
$('back').onclick=()=>$('d').close();

// ── Assety: zoznam je v assets/assety.json (robí ho sada IG šablón), súbory sa vymieňajú bez zásahu do stránky ──
const CAT={loga:'Logá',stickery:'Stickery',ikony:'Ikony'};
// hlavný účet, Na stiahnutie (Miro 23. 12.): rámček rohy nad Reels a dve schválené outrá, len so zvukom (Miro 23. 12. 15:54 vyradil verzie bez zvuku); videá sa nevkladajú do cache (sw.js)
const DL=[['assets/ramcek/MMG_Barbers_ramcek_rohy_1080x1920.png','Rámček na Reels','rohy s monogramom, priehľadné PNG 1080×1920','asset'],
['media/outro/MMG_Barbers_outro-prevadzky_1080x1920.mp4','Outro – prevádzky (3,6 s)','so zvukom','video'],
['media/outro/MMG_Barbers_outro-logo_1080x1920.mp4','Outro – logo (3,5 s)','so zvukom','video']];
function card(url,thumb,label,sub,kind,light){
  const b=document.createElement('button');b.type='button';b.className='card';
  const im=document.createElement('div');im.className='im'+(light?' light':'');const i=document.createElement('img');i.loading='lazy';i.alt='';i.src=thumb;im.append(i);
  const sp=document.createElement('span');sp.textContent=[label,sub].filter(Boolean).map(String).join(', ');b.append(im,sp);
  b.onclick=async()=>{try{const r=await fetch(url);const blob=await r.blob();open(blob,decodeURIComponent(url.split('/').pop()),URL.createObjectURL(blob),kind)}catch{$('msg').textContent='Súbor sa nepodarilo načítať.'}};
  return b}
async function assets(){
  let list=[];try{list=await(await fetch(ROOT+'assets/assety.json')).json()}catch{}
  const box=$('assets');box.replaceChildren();
  if(HL){const h=document.createElement('h3');h.textContent='Rámček a outro na videá';box.append(h);const grid=document.createElement('div');grid.className='grid';
    for(const[f,label,sub,kind]of DL)grid.append(card(ROOT+f,ROOT+(kind==='video'?f.replace(/\.mp4$/,'.jpg'):f),label,sub,kind,false));box.append(grid)}
  if(!Array.isArray(list)||!list.length){box.append('Logá a stickery sa nepodarilo načítať.');return}
  const L=LOC.find(l=>l[0]===s.loc),brand=HL?'barbers':L&&L[4].split('_')[0].toLowerCase();
  const cats=[...new Set(list.map(a=>a.category))].sort((p,q)=>Object.keys(CAT).indexOf(p)-Object.keys(CAT).indexOf(q));
  for(const g of cats){
    const h=document.createElement('h3');h.textContent=CAT[g]||String(g);box.append(h);const grid=document.createElement('div');grid.className='grid';
    let items=list.filter(a=>a.category===g);
    items=[...items.filter(a=>a.info),...items.filter(a=>!a.info)];
    const mine=a=>String(a.brand||'').toLowerCase()===brand||(HL&&/monogram/i.test(String(a.file)));
    if(brand&&items.some(mine))items=[...items.filter(mine),...items.filter(a=>!mine(a))];
    for(const a of items){const f=String(a.file);if(!/^[\w\-\/. ]+\.png$/i.test(f))continue;
      const url=ROOT+'assets/'+f.split('/').map(encodeURIComponent).join('/');
      grid.append(card(url,url,a.label,a.variant,'asset',/čiern|ciern/i.test(String(a.variant))))}
    box.append(grid)}
}

// ── Hlavný účet: pozadie do story za zdieľaný príspevok (Miro 23. 12.: sivé trhliny, červené trhliny, čierna s monogramom; textúry sú jeho exporty, otočené zvislo) ──
const BGS=[['sive','Sivé trhliny','pozadie_trhliny-sive.webp'],['cervene','Červené trhliny','pozadie_trhliny-cervene.webp'],['mono','Čierna s monogramom','']];
const BKEY='mmg-ig-hlavny-pozadie';let bgS={bg:'sive',tag:'NOVÝ PRÍSPEVOK',notag:false},bgJob=0;
try{const o=JSON.parse(localStorage.getItem(BKEY));if(o&&typeof o==='object'){if(BGS.some(b=>b[0]===o.bg))bgS.bg=o.bg;if(typeof o.tag==='string')bgS.tag=o.tag.slice(0,26);if(typeof o.notag==='boolean')bgS.notag=o.notag}}catch{}
async function renderBg(){
  const W=1080,H=1920,ZY=250,id=++bgJob,B=BGS.find(b=>b[0]===bgS.bg)||BGS[0];
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  await document.fonts.load(font(600,46),'Ľ');
  const mono=await img(ROOT+'assets/loga/MMG_monogram_biele.png').catch(()=>null),tex=B[2]?await img(ROOT+'media/'+B[2]).catch(()=>null):null;
  if(id!==bgJob)return null;
  x.fillStyle=STYLE.bg;x.fillRect(0,0,W,H);
  if(tex){x.imageSmoothingQuality='high';x.drawImage(tex,0,0,W,H);if(mono){const mh=100,mw=mh*mono.width/mono.height;x.drawImage(mono,(W-mw)/2,ZY,mw,mh)}} // hore malý monogram na hrane zóny
  else if(mono){x.save();x.globalAlpha=.06;const mh=H*.78,mw=mh*mono.width/mono.height;x.drawImage(mono,W-mw*.72,-mh*.06,mw,mh);x.restore()} // veľký monogram tón v tóne vpravo hore, orezaný okrajom
  const t=bgS.notag?'':bgS.tag.trim().toUpperCase();
  if(t){const ts=46,tcap=ts*.72,tagH=2*tcap;x.font=font(600,ts);x.textAlign='left';x.textBaseline='alphabetic';const tw=x.measureText(t).width+2*tcap*.9,tx=(W-tw)/2,ty=H-ZY-40-tagH; // spodok 40 px nad zónou
    x.fillStyle=STYLE.red;x.fillRect(tx,ty,tw,tagH);x.fillStyle=STYLE.ink;x.fillText(t,tx+tcap*.9,ty+tcap*1.5)}
  return c}
async function drawBg(){
  if(!HL)return;for(const b of $('bgs').children)b.setAttribute('aria-pressed',b.dataset.b===bgS.bg);if($('bgtag').value!==bgS.tag)$('bgtag').value=bgS.tag;$('bgtag').disabled=bgS.notag;$('bgnotag').checked=bgS.notag;
  const c=await renderBg();if(!c)return;const v=$('cbg');v.width=c.width;v.height=c.height;const x=v.getContext('2d');x.drawImage(c,0,0);
  // len v náhľade: kam Instagram položí zdieľaný príspevok (karta 660 px na stred); do uloženého obrázka sa nekreslí
  const w=660,h=96+Math.round(660*1350/1080),px=(1080-w)/2,py=(1920-h)/2;x.save();x.globalAlpha=.6;x.fillStyle='#000';x.beginPath();x.roundRect(px,py,w,h,28);x.fill();x.globalAlpha=.9;x.strokeStyle='#fff';x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();x.roundRect(px+1.5,py+1.5,w-3,h-3,28);x.stroke();x.fillStyle='#fff';capText(x,'SEM PRÍDE TVOJ PRÍSPEVOK',540,960,600,34,'center');x.restore()}
const bgChanged=()=>{try{localStorage.setItem(BKEY,JSON.stringify(bgS))}catch{}drawBg()};
if(HL){$('bgs').onclick=e=>{const v=e.target.dataset.b;if(v){bgS.bg=v;bgChanged()}};$('bgtag').oninput=e=>{bgS.tag=e.target.value;bgChanged()};$('bgnotag').onchange=e=>{bgS.notag=e.target.checked;bgChanged()};
  $('gobg').onclick=async()=>{const c=await renderBg();if(!c)return;const blob=await new Promise(o=>c.toBlob(o,'image/png'));open(blob,'MMG_Barbers_pozadie_'+bgS.bg+'_story.png',c.toDataURL('image/png'),'image')}}

// ── Navigácia na hash podľa sekcií na stránke: barberi #generator, #assety, #navod; hlavný účet #prispevok, #pozadie, #stiahnut, #navod ──
const SEC=[...document.querySelectorAll('main[id]')].map(m=>m.id);
function route(){const h=SEC.includes(location.hash.slice(1))?location.hash.slice(1):SEC[0];
  for(const id of SEC){$(id).hidden=id!==h;const n=$('n-'+id);n?.toggleAttribute('aria-current',id===h)}
  $('gobar').hidden=h!==SEC[0];hid('bgbar',h!=='pozadie');if(h==='assety'||h==='stiahnut')assets();if(h==='pozadie')drawBg();scrollTo(0,0)}
addEventListener('hashchange',route);

$('loc').append(new Option('Vyber prevádzku',''),...LOC.map(l=>new Option(l[1],l[0])));
$('kind').append(...KIND.map(k=>new Option(k[1],k[0])));
$('loc').onchange=e=>{s.loc=e.target.value;changed()};
$('kind').onchange=e=>{s.kind=e.target.value;if(HL)applyKind();else fillTag(kind());changed()};
$('tag').oninput=e=>{s.tag=e.target.value;s.auto=false;changed()};$('l1').oninput=e=>{s.l1=e.target.value;changed()};$('l2').oninput=e=>{s.l2=e.target.value;changed()};
$('txt').oninput=e=>{s.txt=e.target.value;changed()};
for(const q of['z','x','y'])$('o'+q).oninput=e=>{s.own[q]=+e.target.value;changed()};
if($('alpha'))$('alpha').onchange=e=>{s.alpha=e.target.checked;changed()};
$('cta').onchange=e=>{s.cta[s.kind]=e.target.checked;changed()};
$('fmt').onclick=e=>{const f=e.target.dataset.f;if(f){s.fmt=f;changed()}};
$('src').onclick=e=>{const v=e.target.dataset.s;if(!v)return;if(v==='own'&&!ownPhoto){s.src='own';ui();$('file').click();return}s.src=v;changed()};
$('bgbox').onclick=e=>{const v=e.target.dataset.b;if(v){s.bg=v;changed()}};
$('blur').onchange=e=>{s.blur=e.target.checked;changed()};
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const bmp=await createImageBitmap(f,{imageOrientation:'from-image'});const m=2200,k=Math.min(1,m/Math.max(bmp.width,bmp.height));
    const q=document.createElement('canvas');q.width=Math.round(bmp.width*k);q.height=Math.round(bmp.height*k);q.getContext('2d').drawImage(bmp,0,0,q.width,q.height);ownPhoto=q;s.src='own';changed()}
  catch{$('msg').textContent='Fotku sa nepodarilo načítať, skús inú (JPG alebo PNG).'}};
if($('clear'))$('clear').onclick=()=>{s.slots={};changed()};
const loadPhoto=async f=>{const bmp=await createImageBitmap(f,{imageOrientation:'from-image'});const m=2200,k=Math.min(1,m/Math.max(bmp.width,bmp.height));
  const q=document.createElement('canvas');q.width=Math.round(bmp.width*k);q.height=Math.round(bmp.height*k);q.getContext('2d').drawImage(bmp,0,0,q.width,q.height);return q};
for(const k of['a','b']){$('pf'+k).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{pp[k]=await loadPhoto(f);changed()}catch{$('msg').textContent='Fotku sa nepodarilo načítať, skús inú (JPG alebo PNG).'}};
  for(const q of['z','x','y'])$('p'+q+k).oninput=e=>{s.pp[k][q]=+e.target.value;changed()}}
if($('addb'))$('addb').onclick=()=>{const t=$('own').value.slice(0,5);if(/^\d\d:\d\d$/.test(t)){if(!(s.slots[s.day]||[]).includes(t))toggle(t);$('own').value=''}else $('own').focus()};
$('f').onsubmit=e=>{e.preventDefault();$('addb')?.click()};
const start=o=>{load(o);if(HL&&!o)applyKind();ui();draw();route()};
let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch{}
start(saved);
const hot=self.claude?.hot;hot?.snapshot(()=>({s}));hot?.ready?.(d=>{if(d?.s)start(d.s)});
}
