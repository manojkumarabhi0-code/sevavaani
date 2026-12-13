/* SevaVaani voice helpers: text normalisation, spoken numbers and dates.
   Pure functions (no DOM) so they can be unit tested: node tests/voice.test.js
   Loaded before app.js; app.js uses these as globals. */
'use strict';
const normDigits=s=>s.replace(/[०-९]/g,c=>c.charCodeAt(0)-0x0966).replace(/[౦-౯]/g,c=>c.charCodeAt(0)-0x0C66);
const norm=s=>normDigits(String(s||'').normalize('NFC').toLowerCase().replace(/[‘’]/g,"'")).replace(/[^\p{L}\p{M}\p{N}\s']/gu,' ').replace(/\s+/g,' ').trim();
const normKeys=o=>{const r={};for(const k of Object.keys(o))r[norm(k)]=o[k];return r;};

/* ---- single digits spoken as words (English, Hindi, Telugu) + common English-in-native-script spellings ---- */
const WORDDIG0={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,
 'शून्य':0,'ज़ीरो':0,'जीरो':0,'एक':1,'दो':2,'तीन':3,'चार':4,'पांच':5,'पाँच':5,'छह':6,'छः':6,'छे':6,'सात':7,'आठ':8,'नौ':9,
 'సున్నా':0,'ఒకటి':1,'రెండు':2,'మూడు':3,'నాలుగు':4,'ఐదు':5,'ఆరు':6,'ఏడు':7,'ఎనిమిది':8,'తొమ్మిది':9};
Object.assign(WORDDIG0,{
 'ఒక్కటి':1,'ఒకటీ':1,'రెండూ':2,'అయిదు':5,'ఐదూ':5,'జీరో':0,'సున్న':0,'ఆరూ':6,'ఎనిమిదీ':8,
 'వన్':1,'టూ':2,'త్రీ':3,'ఫోర్':4,'ఫైవ్':5,'సిక్స్':6,'సెవెన్':7,'ఎయిట్':8,'నైన్':9,
 'वन':1,'टू':2,'थ्री':3,'फोर':4,'फाइव':5,'सिक्स':6,'सेवन':7,'एट':8,'नाइन':9,'सिफर':0,'पाँच':5,'पांच':5});
const WORDDIG=normKeys(WORDDIG0);
const WORDNUM={...WORDDIG,ten:10,'दस':10,'పది':10};
/* "double seven" = 77, "triple nine" = 999 */
const MULTW=normKeys({double:2,dabal:2,'डबल':2,'డబుల్':2,triple:3,tripal:3,'ट्रिपल':3,'ట్రిపుల్':3});
/* Hindi / Telugu digits written in English letters (what an English recogniser returns for "ek do teen", "okati rendu") */
const ROMDIG=normKeys({shunya:0,sunna:0,ek:1,okati:1,okkati:1,do:2,rendu:2,teen:3,tin:3,moodu:3,mudu:3,char:4,chaar:4,naalugu:4,nalugu:4,paanch:5,panch:5,aidu:5,chhe:6,chhah:6,che:6,aaru:6,aru:6,saat:7,sat:7,edu:7,yedu:7,aath:8,ath:8,enimidi:8,nau:9,tommidi:9});
function toDigits(text){ let rep=1, out='';
  for(const w of norm(text).split(' ')){
    if(MULTW[w]){rep=MULTW[w];continue;}
    let d=/^\d+$/.test(w)?w:(WORDDIG[w]!==undefined?String(WORDDIG[w]):(ROMDIG[w]!==undefined?String(ROMDIG[w]):''));
    if(d&&rep>1&&d.length===1)d=d.repeat(rep); rep=1; out+=d; }
  return out; }
function spell(text){ return norm(text).split(' ').map(w=>WORDDIG[w]!==undefined?String(WORDDIG[w]):w).join('').replace(/[^a-z0-9]/g,'').toUpperCase(); }
function parseCount(text){ const x=norm(text); const m=x.match(/\d+/); if(m)return +m[0]; for(const w of x.split(' ')) if(WORDNUM[w]!==undefined&&WORDNUM[w]>0)return WORDNUM[w]; return null; }

/* ---- number words for dates: 1-31, tens, hundred, thousand ---- */
const NUMW=normKeys({
 zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,
 twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,oh:0,
 'एक':1,'दो':2,'तीन':3,'चार':4,'पाँच':5,'पांच':5,'छह':6,'छः':6,'छे':6,'सात':7,'आठ':8,'नौ':9,'दस':10,'ग्यारह':11,'बारह':12,'तेरह':13,'चौदह':14,'पंद्रह':15,'पन्द्रह':15,'सोलह':16,'सत्रह':17,'अठारह':18,'उन्नीस':19,
 'बीस':20,'इक्कीस':21,'बाईस':22,'तेईस':23,'चौबीस':24,'पच्चीस':25,'छब्बीस':26,'सत्ताईस':27,'अट्ठाईस':28,'अठाईस':28,'उनतीस':29,'तीस':30,'इकतीस':31,
 'चालीस':40,'पचास':50,'साठ':60,'सत्तर':70,'अस्सी':80,'नब्बे':90,'शून्य':0,
 'ఒకటి':1,'రెండు':2,'మూడు':3,'నాలుగు':4,'ఐదు':5,'అయిదు':5,'ఆరు':6,'ఏడు':7,'ఎనిమిది':8,'తొమ్మిది':9,'పది':10,'పదకొండు':11,'పన్నెండు':12,'పదమూడు':13,'పద్నాలుగు':14,'పధ్నాలుగు':14,'పదునాలుగు':14,'పదిహేను':15,'పదహారు':16,'పదిహేడు':17,'పదునేడు':17,'పద్దెనిమిది':18,'పధ్ధెనిమిది':18,'పంతొమ్మిది':19,
 'ఇరవై':20,'ముప్పై':30,'నలభై':40,'యాభై':50,'ఏభై':50,'అరవై':60,'డెబ్భై':70,'ఎనభై':80,'తొంభై':90,'సున్నా':0});
const HUNDW=new Set(Object.keys(normKeys({hundred:1,'सौ':1,'వంద':1,'వందల':1,'వందలు':1})));
const THOUW=new Set(Object.keys(normKeys({thousand:1,'हज़ार':1,'हजार':1,'వేల':1,'వెయ్యి':1,'వేలు':1})));
/* tokens -> number, or null. "two thousand seven"=2007, "nineteen ninety"=1990, "రెండు వేల ఏడు"=2007, "ఇరవై ఒకటి"=21 */
function wordsValue(tokens,asYear){
  if(!tokens.length)return null;
  let total=0,cur=0,mult=false;
  const vals=[];
  for(const w of tokens){
    if(/^\d+$/.test(w)){cur+=+w;vals.push(+w);continue;}
    if(NUMW[w]!==undefined){cur+=NUMW[w];vals.push(NUMW[w]);continue;}
    if(HUNDW.has(w)){cur=(cur||1)*100;mult=true;continue;}
    if(THOUW.has(w)){total+=(cur||1)*1000;cur=0;mult=true;continue;}
    return null; }
  if(asYear&&!mult&&vals.length>=2&&(vals[0]===19||vals[0]===20)){ const rest=vals.slice(1).reduce((a,b)=>a+b,0); if(rest>=0&&rest<=99)return vals[0]*100+rest; }
  return total+cur; }
const tokensOf=s=>norm(s).split(' ').filter(Boolean);
/* year from "2007", "2 0 0 7", "two zero zero seven", "two thousand seven", "nineteen ninety" */
function yearFromTokens(tk){
  if(!tk.length)return null;
  const single=tk.map(w=>/^\d$/.test(w)?w:(WORDDIG[w]!==undefined&&WORDDIG[w]<10?String(WORDDIG[w]):null));
  if(single.every(x=>x!==null)&&single.length===4)return +single.join('');
  if(tk.length===1&&/^\d{4}$/.test(tk[0]))return +tk[0];
  const v=wordsValue(tk,true); return v; }
function validYear(y){ return Number.isInteger(y)&&y>=1900&&y<=new Date().getFullYear(); }

const MONTHS0={jan:1,january:1,feb:2,february:2,mar:3,march:3,apr:4,april:4,may:5,jun:6,june:6,jul:7,july:7,aug:8,august:8,sep:9,sept:9,september:9,oct:10,october:10,nov:11,november:11,dec:12,december:12,
 'जनवरी':1,'फरवरी':2,'फ़रवरी':2,'मार्च':3,'अप्रैल':4,'मई':5,'जून':6,'जुलाई':7,'अगस्त':8,'सितंबर':9,'सितम्बर':9,'अक्टूबर':10,'नवंबर':11,'नवम्बर':11,'दिसंबर':12,'दिसम्बर':12,
 'జనవరి':1,'ఫిబ్రవరి':2,'మార్చి':3,'ఏప్రిల్':4,'మే':5,'జూన్':6,'జులై':7,'జూలై':7,'ఆగస్టు':8,'ఆగష్టు':8,'సెప్టెంబర్':9,'అక్టోబర్':10,'నవంబర్':11,'డిసెంబర్':12};
Object.assign(MONTHS0,{mar:3,
 'మార్చ్':3,'జనవరీ':1,'ఫిబ్రవరీ':2,'ఫెబ్రవరి':2,'పిబ్రవరి':2,'ఏప్రిల్':4,'జులై':7,'జూలై':7,'ఆగస్ట్':8,'ఆగష్ట్':8,'సెప్టెంబరు':9,'సెప్టెంబర్':9,'అక్టోబరు':10,'నవంబరు':11,'డిసెంబరు':12,
 'अक्तूबर':10,'सेप्टेंबर':9,'सितम्बर':9,'दिसंबर':12,'जनवरी':1,'फ़रवरी':2,'फरवरी':2,'अगस्त':8});
const MONTHSN=normKeys(MONTHS0);
const MONTHCH={en:['January','February','March','April','May','June','July','August','September','October','November','December'],
 hi:['जनवरी','फरवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],
 te:['జనవరి','ఫిబ్రవరి','మార్చి','ఏప్రిల్','మే','జూన్','జులై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్']};
const pad=n=>String(n).padStart(2,'0');
function parseDateDigits(text){ const raw=String(text||''); let d,mo,y;
  let m=raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m){y=+m[1];mo=+m[2];d=+m[3];}
  else{ const s=norm(raw); let mw=null; for(const k of s.split(' ')) if(MONTHSN[k]){mw=MONTHSN[k];break;}
    const nums=s.match(/\d+/g)||[];
    if(mw){ mo=mw; const dd=nums.find(n=>n.length<=2&&+n>=1&&+n<=31); const yy=nums.find(n=>n.length===4); d=dd?+dd:0; y=yy?+yy:0; }
    else if(nums.length>=3){ d=+nums[0];mo=+nums[1];y=+nums[2]; }
    else if(nums.length===1&&nums[0].length===8){ d=+nums[0].slice(0,2);mo=+nums[0].slice(2,4);y=+nums[0].slice(4); } }
  if(!d||!mo||!y||y<1900||mo>12)return null;
  const dt=new Date(y,mo-1,d); if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
  if(dt>new Date())return null;
  return {iso:`${y}-${pad(mo)}-${pad(d)}`,y,mo,d}; }
/* a real, past calendar date or null */
function buildDate(d,mo,y){ if(!d||!mo||!y||y<1900||mo>12||mo<1)return null;
  const dt=new Date(y,mo-1,d); if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
  if(dt>new Date())return null;
  return {iso:`${y}-${pad(mo)}-${pad(d)}`,y,mo,d}; }
/* day month year all in one sentence, numbers spoken as words: "seventeen march two thousand seven" */
function parseDateWords(text){
  const tk=tokensOf(text); const mi=tk.findIndex(w=>MONTHSN[w]);
  if(mi<1)return null;
  const dTk=tk.slice(0,mi), yTk=tk.slice(mi+1);
  const d=dTk.length===1&&/^\d+$/.test(dTk[0])?+dTk[0]:wordsValue(dTk);
  const y=yearFromTokens(yTk);
  if(!d||d<1||d>31||!validYear(y))return null;
  return buildDate(d,MONTHSN[tk[mi]],y); }
function parseDate(text){ return parseDateDigits(text)||parseDateWords(text); }
/* one part at a time (fallback: "Day?" "Month?" "Year?") */
function parseDayOnly(text){ const tk=tokensOf(text); const m=norm(text).match(/\d+/);
  const allSingle=tk.length===2&&tk.every(w=>/^\d$/.test(w)||(WORDDIG[w]!==undefined&&WORDDIG[w]<10));
  let n=m?+m[0]:(allSingle?+toDigits(text):wordsValue(tk));
  return n>=1&&n<=31?n:null; }
function parseMonthOnly(text){ const tk=tokensOf(text); for(const w of tk) if(MONTHSN[w])return MONTHSN[w];
  const m=norm(text).match(/\d+/); const n=m?+m[0]:wordsValue(tk); return n>=1&&n<=12?n:null; }
function parseYearOnly(text){ const y=yearFromTokens(tokensOf(text)); return validYear(y)?y:null; }

/* ---- reading numbers back: digit by digit, as words, with a pause (fixes Telugu "1 1" read as "one o'clock") ---- */
const DIGW={en:['zero','one','two','three','four','five','six','seven','eight','nine'],
 hi:['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ'],
 te:['సున్నా','ఒకటి','రెండు','మూడు','నాలుగు','ఐదు','ఆరు','ఏడు','ఎనిమిది','తొమ్మిది']};
const speakDigits=(v,lg)=>String(v).split('').map(c=>/\d/.test(c)?(DIGW[lg]||DIGW.en)[+c]:c).join(', ');

/* ---- spoken commands usable at any question: repeat / help / go back / start over (English, Hindi, Telugu) ---- */
const CMDS=[
 ['restart',["start over","restart","begin again","from the beginning","शुरू से","फिर से शुरू","दोबारा शुरू","नए सिरे से","మళ్లీ మొదలు","మళ్ళీ మొదలు","మొదటి నుండి","మొదటి నుంచి","రీస్టార్ట్"]],
 ['back',["go back","previous","undo","back","पीछे जाओ","पीछे जाइए","पिछला","वापस जाओ","पीछे","వెనక్కి వెళ్ళు","వెనక్కి వెళ్లు","వెనక్కి","వెనుకకు","బ్యాక్"]],
 ['repeat',["repeat","say again","say that again","once more","come again","pardon","दोबारा बोलिए","दोबारा बोलो","फिर से बोलिए","फिर से बोलो","फिर से कहिए","दोहराइए","एक बार फिर","दोबारा","रिपीट","మళ్లీ చెప్పండి","మళ్ళీ చెప్పండి","మళ్లీ చెప్పు","మళ్ళీ చెప్పు","మరోసారి","రిపీట్"]],
 ['help',["help me","help","what can i say","what do i say","i don't know","i do not know","don't know","not sure","मदद","सहायता","मुझे नहीं पता","पता नहीं","मालूम नहीं","నాకు తెలియదు","తెలియదు","సహాయం","సాయం"]]];
const FILL=new Set(Object.keys(normKeys({please:1,pls:1,can:1,you:1,could:1,it:1,that:1,this:1,the:1,a:1,me:1,sorry:1,ok:1,okay:1,now:1,sir:1,madam:1,kindly:1,once:1,'कृपया':1,'प्लीज':1,'ज़रा':1,'जरा':1,'जी':1,'దయచేసి':1,'ప్లీజ్':1,'ఒకసారి':1})));
/* returns 'restart' | 'back' | 'repeat' | 'help' | null. Only when the phrase is (nearly) the whole sentence,
   so "help me with a PAN card" is NOT a help command. */
function detectCommand(alts){
  for(const a of (alts||[])){
    const s=' '+norm(a)+' '; if(s.trim().length<2)continue;
    for(const [name,phrases] of CMDS) for(const ph of phrases){
      const p=norm(ph); const i=s.indexOf(' '+p+' ');
      const latin=/^[a-z' ]+$/.test(p);
      const at=latin?i:s.indexOf(p);
      if(at<0)continue;
      const rest=(s.slice(0,at)+' '+s.slice(at+p.length+(latin?2:0))).split(' ').filter(w=>w&&!FILL.has(w));
      if(rest.length<=((name==='help'||name==='back')?0:1))return name; } }
  return null; }

if(typeof module!=='undefined')module.exports={norm,toDigits,spell,parseCount,parseDate,parseDayOnly,parseMonthOnly,parseYearOnly,buildDate,speakDigits,MONTHCH,wordsValue,detectCommand};
