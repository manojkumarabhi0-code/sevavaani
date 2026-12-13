'use strict';
/* ============ helpers ============ */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(en,hi,te)=>({en,hi,te});
const LANGS={en:{n:'English',sr:'en-IN'},hi:{n:'हिन्दी',sr:'hi-IN'},te:{n:'తెలుగు',sr:'te-IN'}};
let lang='en';
const t=o=>typeof o==='string'?o:(o&&(o[lang]||o.en))||'';
const PARAMS=new URLSearchParams(location.search);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class Abort extends Error{}
let sess=0;

/* ============ UI strings ============ */
const U={
 tag:L('Voice-first government service assistant','आवाज़ से चलने वाला सरकारी सेवा सहायक','వాయిస్ ఆధారిత ప్రభుత్వ సేవా సహాయకుడు'),
 stages:[L('Entry','प्रवेश','ప్రవేశం'),L('Identify service','सेवा पहचान','సేవ గుర్తింపు'),L('Prepare application','आवेदन तैयारी','దరఖాస్తు సిద్ధం'),L('Confirm & output','पुष्टि और प्रिंट','నిర్ధారణ & ప్రింట్'),L('Final destination','अंतिम गंतव्य','చివరి గమ్యం')],
 listening:L('Listening…','सुन रहा हूँ…','వింటున్నాను…'),speaking:L('Speaking…','बोल रहा हूँ…','మాట్లాడుతున్నాను…'),tap:L('Tap mic to speak','बोलने के लिए माइक दबाएँ','మాట్లాడటానికి మైక్ నొక్కండి'),
 heard:L('I heard','मैंने सुना','నాకు వినిపించింది'),trySay:L('Try saying','ऐसे बोलकर देखें','ఇలా చెప్పి చూడండి'),eg:L('Example','उदाहरण','ఉదాహరణ'),
 type:L('Or type here…','या यहाँ लिखें…','లేదా ఇక్కడ టైప్ చేయండి…'),send:L('Send','भेजें','పంపండి'),
 yes:L('Yes','हाँ','అవును'),no:L('No','नहीं','కాదు'),
 svcTitle:L('Services available in this demo','इस डेमो में उपलब्ध सेवाएँ','ఈ డెమోలో అందుబాటులో ఉన్న సేవలు'),
 aadh_s:L('New Aadhaar · correction / update','नया आधार · सुधार / अपडेट','కొత్త ఆధార్ · సవరణ / అప్‌డేట్'),
 rat_s:L('New ration card · add / remove / correct','नया राशन कार्ड · जोड़ें / हटाएँ / सुधारें','కొత్త రేషన్ కార్డు · చేర్చు / తొలగించు / సవరణ'),
 pan_s:L('New PAN · correction / update','नया पैन · सुधार / अपडेट','కొత్త పాన్ · సవరణ / అప్‌డేట్'),
 docsH:L('Documents you need','आवश्यक दस्तावेज़','అవసరమైన పత్రాలు'),fee:L('Fee','शुल्क','రుసుము'),nxt:L('What happens next','आगे क्या होगा','తర్వాత ఏమి జరుగుతుంది'),src:L('Official sources','सरकारी स्रोत','అధికారిక వనరులు'),
 guideH:L('Guide','मार्गदर्शन','మార్గదర్శనం'),assistH:L('Your application','आपका आवेदन','మీ దరఖాస్తు'),validH:L('Validation','जाँच','ధృవీకరణ'),sumH:L('Application summary','आवेदन सारांश','దరఖాస్తు సారాంశం'),
 tapEdit:L('Tap a row to correct it','सुधारने के लिए पंक्ति दबाएँ','సవరించడానికి అడ్డు వరుసను నొక్కండి'),
 counter:L('COUNTER','काउंटर','కౌంటర్'),token:L('Token','टोकन','టోకెన్'),
 completed:L('SERVICE COMPLETED','सेवा पूर्ण','సేవ పూర్తయింది'),next:L('Next citizen','अगला नागरिक','తదుపరి పౌరుడు'),printAgain:L('Print again','फिर प्रिंट करें','మళ్లీ ప్రింట్'),
 disc:L('Demo prototype. Information is compiled from official government sources; final verification is done by the counter officer. This is not an official government form.','डेमो प्रोटोटाइप। जानकारी सरकारी स्रोतों से ली गई है; अंतिम सत्यापन काउंटर अधिकारी करेंगे। यह कोई सरकारी फ़ॉर्म नहीं है।','డెమో ప్రోటోటైప్. సమాచారం ప్రభుత్వ అధికారిక వనరుల నుండి సేకరించబడింది; తుది ధృవీకరణ కౌంటర్ అధికారి చేస్తారు. ఇది అధికారిక ప్రభుత్వ ఫారం కాదు.'),
 noVoice:L('No voice for this language was found on this device, so I will show text. On Android, install “Speech Services by Google” voice data for this language.','इस भाषा की आवाज़ इस डिवाइस पर नहीं मिली, इसलिए मैं टेक्स्ट दिखाऊँगा। Android पर “Speech Services by Google” में इस भाषा का वॉइस डेटा इंस्टॉल करें।','ఈ భాషకు వాయిస్ ఈ పరికరంలో లేదు, కాబట్టి టెక్స్ట్ చూపిస్తాను. Android లో “Speech Services by Google” లో ఈ భాష వాయిస్ డేటా ఇన్‌స్టాల్ చేయండి.'),
 noMic:L('Voice input is unavailable — please allow microphone access and check the internet, or use the buttons and the type box.','वॉइस इनपुट उपलब्ध नहीं है — कृपया माइक की अनुमति दें और इंटरनेट जाँचें, या बटन और टाइप बॉक्स का उपयोग करें।','వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు — మైక్ అనుమతి ఇవ్వండి, ఇంటర్నెట్ చూడండి, లేదా బటన్లు, టైప్ బాక్స్ ఉపయోగించండి.')
};
class Back extends Error{}
const HELP=L('You can say your answer, type it, or tap an option. You can also say: repeat, go back, or start over.','आप अपना जवाब बोल सकते हैं, टाइप कर सकते हैं, या विकल्प दबा सकते हैं। आप यह भी कह सकते हैं: दोबारा बोलिए, पीछे जाइए, या शुरू से।','మీరు మీ సమాధానం చెప్పవచ్చు, టైప్ చేయవచ్చు, లేదా ఎంపికను నొక్కవచ్చు. మీరు ఇవి కూడా చెప్పవచ్చు: మళ్లీ చెప్పండి, వెనక్కి వెళ్ళండి, లేదా మొదటి నుండి.');
const EDGE_TIP=L('Tip: for spoken Telugu and Hindi on Windows, open this page in Microsoft Edge.','सुझाव: Windows पर तेलुगु और हिंदी में बोली गई आवाज़ के लिए यह पेज Microsoft Edge में खोलिए।','సూచన: Windows లో తెలుగు, హిందీ మాటల కోసం ఈ పేజీని Microsoft Edge లో తెరవండి.');
const REPROMPT2=L('Please speak a little closer to the microphone, or type your answer in the box.','कृपया माइक के थोड़ा पास बोलिए, या बॉक्स में टाइप कीजिए।','దయచేసి మైక్‌కు కొంచెం దగ్గరగా మాట్లాడండి, లేదా బాక్స్‌లో టైప్ చేయండి.');
const REPROMPT=L("Sorry, I didn't catch that. Please say it again, or tap an option.","माफ़ कीजिए, मैं समझ नहीं पाया। कृपया दोबारा बोलिए या विकल्प दबाइए।","క్షమించండి, నాకు అర్థం కాలేదు. దయచేసి మళ్లీ చెప్పండి లేదా ఎంపికను నొక్కండి.");

/* ============ text normalisation / matching ============ */
/* norm, number words, toDigits, parseDate etc. now live in voice-utils.js (loaded first, unit tested) */
const rxc={};
function rx(w0){ const w=norm(w0)||w0; if(rxc[w])return rxc[w]; const e=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); let r;
  if(/^[a-z0-9' ]+$/.test(w)) r=new RegExp('(^|[^a-z0-9])'+e+(w.length<=3?"($|[^a-z0-9])":''),'i'); else r=new RegExp(e);
  return rxc[w]=r; }
const has=(x,w)=>rx(w).test(x);
const cnt=(x,l)=>l.reduce((n,w)=>n+(has(x,w)?1:0),0);
const ageOf=iso=>{const [y,m,d]=iso.split('-').map(Number);const n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))a--;return a;};
const showDate=iso=>iso.split('-').reverse().join('-');
/* Verhoeff checksum (used by Aadhaar) */
const VD=[[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const VP=[[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
function verhoeff(s){let c=0;s.split('').reverse().map(Number).forEach((d,i)=>{c=VD[c][VP[i%8][d]];});return c===0;}
function cleanName(x){ let s=String(x||'').trim().replace(/[.,!?।]+$/g,'');
  s=s.replace(/^(my (father'?s? )?name is|name is|it is|i am|this is|my name|मेरा नाम है|मेरा नाम|मेरे पिता का नाम|पिता का नाम|नाम है|नाम|నా తండ్రి పేరు|నా పేరు|పేరు)\s+/i,'').replace(/\s+(है|ఉంది|అండి)$/,'').trim();
  if(/^[\x00-\x7f]+$/.test(s)) s=s.replace(/\b\w/g,c=>c.toUpperCase());
  return s; }

/* ============ NLU: services & actions ============ */
const SVCN={aadhaar:L('Aadhaar card','आधार कार्ड','ఆధార్ కార్డు'),ration:L('Ration card','राशन कार्ड','రేషన్ కార్డు'),pan:L('PAN card','पैन कार्ड','పాన్ కార్డు')};
const ACTN={new:{aadhaar:L('new Aadhaar enrolment','नया आधार नामांकन','కొత్త ఆధార్ నమోదు'),ration:L('new ration card application','नए राशन कार्ड का आवेदन','కొత్త రేషన్ కార్డు దరఖాస్తు'),pan:L('new PAN application','नया पैन आवेदन','కొత్త పాన్ దరఖాస్తు')},
 correct:{aadhaar:L('correction / update','सुधार / अपडेट','సవరణ / అప్‌డేట్'),ration:L('correction / change of details','सुधार / विवरण में बदलाव','సవరణ / వివరాల మార్పు'),pan:L('correction / update','सुधार / अपडेट','సవరణ / అప్‌డేట్')}};
const SK={
 aadhaar:{name:['aadhaar','aadhar','adhar','adhaar','aadhar','uidai','आधार','ఆధార్','ఆధార'],
  prob:['fingerprint','biometric','iris','identity card','identity proof','id proof','photo id','unique id','unique identification','enrolment','enrollment','baal','anguthha','ungli','pehchaan','pehchan','bayometrik','बायोमेट्रिक','उंगली','अंगूठा','पहचान','బయోమెట్రిక్','వేలిముద్ర','గుర్తింపు','ఐరిస్']},
 ration:{name:['ration','राशन','రేషన్','food security card'],
  prob:['raashan','rashan','anaaj','anaj','chawal','gehu','biyyam','biyyamu','food grain','foodgrain','grains','rice','wheat','subsidy','subsidised','subsidized','fair price','pds','white card','pink card','bpl','family card','food security','अनाज','चावल','गेहूं','खाद्य','सस्ता','परिवार कार्ड','బియ్యం','ఆహార భద్రత','సబ్సిడీ','ఆహార','తెల్ల కార్డు']},
 pan:{name:['pan','pan card','पैन','పాన్','permanent account'],
  prob:['aaykar','income tax','tax','taxes','itr','tax return','tds','demat','mutual fund','आयकर','इनकम टैक्स','टैक्स','ఆదాయపు పన్ను','ఇన్కమ్ ట్యాక్స్','ట్యాక్స్','పన్ను']}};
const AK={correct:['galat','galti','sudhar','sudhaar','badalna','badlao','badal','tappu','thappu','marchali','marchandi','savarana','correct','correction','update','updating','change','changes','mistake','wrong','error','edit','modify','rectify','fix','add member','add my','add a member','remove','delete','link','सुधार','बदल','गलत','अपडेट','जोड़','हटा','संशोधन','సవరణ','మార్పు','మార్చ','తప్పు','అప్డేట్','అప్‌డేట్','జోడ','తొలగ','దిద్ద'],
 new:['naya','nayi','naye','nayaa','chahiye','chahie','chahiye','banwana','banvana','banana','kavali','kaavali','kavalani','kotha','kothha','kotta','cheyali','cheyinchali','new','apply','application','fresh','first time',"don't have","dont have",'do not have','have no','need','needs','want','wants','need a','want a','get a','make a','नया','नई','नयी','चाहिए','चाहता','चाहती','आवेदन','बनवाना','बनाना','కొత్త','దరఖాస్తు','కావాలి','చేయించ']};
function classify(alts){ const x=norm(alts.join(' | ')); let best=null,bs=0,tie=false,direct=false;
  for(const k in SK){ const nh=cnt(x,SK[k].name), ph=cnt(x,SK[k].prob); const sc=nh*3+ph;
    if(sc>bs){bs=sc;best=k;tie=false;direct=nh>0;} else if(sc===bs&&sc>0){tie=true;} }
  const act=cnt(x,AK.correct)>0?'correct':(cnt(x,AK.new)>0?'new':null);
  return {svc:tie?null:best,direct:direct&&!tie,act}; }
function matchChoice(tx,choices){ const x=norm((tx.alts||[tx.text]).join(' | ')); let best=null,bs=0;
  for(const c of choices){ for(const w of c.syn){ if(has(x,norm(w)||w)){ const s=(c.prio||0)*100+w.length; if(s>bs){bs=s;best=c;} } } }
  if(!best){ const tk=x.split(' ').filter(w=>w.length>=3);          /* speech engines often mishear by one letter (male -> mail) */
    for(const c of choices){ if(!c.fuzzy)continue; for(const w of c.syn){ if(/^[a-z]{4,}$/.test(w)&&tk.some(k=>/^[a-z]+$/.test(k)&&near(k,w))&&w.length>bs){bs=w.length;best=c;} } } }
  return best?{ok:true,v:best.id}:{ok:false}; }
function near(a,b){ if(Math.abs(a.length-b.length)>1)return false; let i=0,j=0,d=0;       /* edit distance <= 1 */
  while(i<a.length&&j<b.length){ if(a[i]===b[j]){i++;j++;continue;} if(++d>1)return false; if(a.length>b.length)i++; else if(a.length<b.length)j++; else{i++;j++;} }
  return d+(a.length-i)+(b.length-j)<=1; }

/* ============ choices ============ */
const YN=[{id:'yes',label:L('Yes','हाँ','అవును'),cls:'y',syn:['yes','yeah','yep','correct','right','ok','okay','sure','confirm','proceed','haan','han','haa','avunu','avnu','sare','sari','అవును','हाँ','हां','जी','सही','ठीक','बिल्कुल','అవును','ఔను','సరే','అలాగే','సరైనది','కరెక్ట్']},
 {id:'no',label:L('No','नहीं','కాదు'),cls:'n',prio:1,syn:['no','nope','not','wrong','incorrect','change','nahi','nahin','kaadu','kadu','ledu','vaddu','నహీ','नहीं','नही','गलत','बदल','కాదు','లేదు','వద్దు','తప్పు','మార్చ']}];
const LANGCH=[{id:'en',label:L('English','English','English'),syn:['english','इंग्लिश','अंग्रेज़ी','अंग्रेजी','ఇంగ్లీష్','ఇంగ్లీషు','inglish']},
 {id:'hi',label:L('हिन्दी','हिन्दी','हिन्दी'),syn:['hindi','हिंदी','हिन्दी','హిందీ','hindhi']},
 {id:'te',label:L('తెలుగు','తెలుగు','తెలుగు'),syn:['telugu','telagu','తెలుగు','तेलुगु','तेलुगू']}];
const SVCCH=[{id:'aadhaar',label:SVCN.aadhaar,syn:SK.aadhaar.name},{id:'ration',label:SVCN.ration,syn:SK.ration.name},{id:'pan',label:SVCN.pan,syn:SK.pan.name}];
const ACTCH=svc=>[{id:'new',label:L('New application','नया आवेदन','కొత్త దరఖాస్తు'),syn:AK.new.concat(['first'])},{id:'correct',label:L('Correction / update','सुधार / अपडेट','సవరణ / అప్‌డేట్'),syn:AK.correct}];
const gOpt=(id,en,hi,te,syn)=>({id,label:L(en,hi,te),syn});
const CH={
 gender:[gOpt('M','Male','पुरुष','పురుషుడు',['male','man','boy','gents','gentleman','mail','mel','males','mayl','meal','मेल','मैल','మేల్','మెయిల్','पुरुष','पुरूष','आदमी','मर्द','लड़का','लडका','पुरुश','మగ','మగవాడు','అబ్బాయి','పురుషుడు','పురుష','పురుషులు']),gOpt('F','Female','महिला','స్త్రీ',['female','woman','girl','lady','ladies','femail','feamle','famale','fe male','fi male','फीमेल','फिमेल','ఫీమేల్','ఫిమేల్','महिला','स्त्री','औरत','लड़की','लडकी','ఆడ','ఆడవారు','అమ్మాయి','స్త్రీ','మహిళ']),gOpt('T','Transgender','ट्रांसजेंडर','ట్రాన్స్‌జెండర్',['transgender','third gender','ट्रांसजेंडर','किन्नर','ట్రాన్స్‌జెండర్','ట్రాన్స్ జెండర్','హిజ్రా'])],
 a_field:[gOpt('name','Name','नाम','పేరు',['name','नाम','పేరు']),gOpt('address','Address','पता','చిరునామా',['address','पता','చిరునామా']),gOpt('dob','Date of birth','जन्म तिथि','పుట్టిన తేదీ',['birth','dob','date','जन्म','పుట్టిన','తేదీ']),gOpt('gender','Gender','लिंग','లింగం',['gender','लिंग','లింగం']),gOpt('mobile','Mobile number','मोबाइल नंबर','మొబైల్ నంబర్',['mobile','phone','number','मोबाइल','फोन','నంబర్','మొబైల్','ఫోన్']),gOpt('bio','Photo / biometrics','फोटो / बायोमेट्रिक','ఫోటో / బయోమెట్రిక్',['photo','biometric','fingerprint','iris','picture','फोटो','बायोमेट्रिक','उंगली','ఫోటో','బయోమెట్రిక్','వేలిముద్ర'])],
 p_field:[gOpt('name','Name','नाम','పేరు',['name','नाम','పేరు']),gOpt('father','Father\'s name','पिता का नाम','తండ్రి పేరు',['father','पिता','తండ్రి']),gOpt('dob','Date of birth','जन्म तिथि','పుట్టిన తేదీ',['birth','dob','date','जन्म','పుట్టిన','తేదీ']),gOpt('address','Address','पता','చిరునామా',['address','पता','చిరునామా']),gOpt('mobile','Mobile number','मोबाइल नंबर','మొబైల్ నంబర్',['mobile','phone','मोबाइल','फोन','మొబైల్','ఫోన్'])],
 rc_change:[gOpt('add','Add a member','सदस्य जोड़ें','సభ్యుడిని చేర్చండి',['add','new member','जोड़','జోడ','చేర్చ']),gOpt('remove','Remove a member','सदस्य हटाएँ','సభ్యుడిని తొలగించండి',['remove','delete','हटा','తొలగ']),gOpt('name','Correct a name','नाम सुधारें','పేరు సవరణ',['name','नाम','పేరు']),gOpt('address','Change address','पता बदलें','చిరునామా మార్పు',['address','पता','చిరునామా'])]
};
CH.gender.forEach(c=>c.fuzzy=true);   // gender answers tolerate a one-letter mishearing

/* ============ slots (questions) ============ */
const E={
 name:L('Please say your name again.','कृपया अपना नाम दोबारा बताइए।','దయచేసి మీ పేరు మళ్లీ చెప్పండి.'),
 dob:L('I could not understand the date. Please say day, month and year, for example 15 August 1990.','मैं तारीख़ नहीं समझ पाया। कृपया दिन, महीना और साल बोलिए, जैसे 15 अगस्त 1990।','నాకు తేదీ అర్థం కాలేదు. రోజు, నెల, సంవత్సరం చెప్పండి, ఉదాహరణకు 15 ఆగస్టు 1990.'),
 mob:L('A mobile number has 10 digits and starts with 6, 7, 8 or 9. Please say it digit by digit.','मोबाइल नंबर 10 अंकों का होता है और 6, 7, 8 या 9 से शुरू होता है। कृपया अंक-अंक करके बोलिए।','మొబైల్ నంబర్ 10 అంకెలు, 6, 7, 8 లేదా 9తో మొదలవుతుంది. అంకె అంకె చెప్పండి.'),
 aad:L('An Aadhaar number has 12 digits and does not start with 0 or 1. Please say it digit by digit.','आधार नंबर 12 अंकों का होता है और 0 या 1 से शुरू नहीं होता। कृपया अंक-अंक करके बोलिए।','ఆధార్ నంబర్ 12 అంకెలు, 0 లేదా 1తో మొదలవదు. అంకె అంకె చెప్పండి.'),
 pan:L('A PAN has 10 characters: five letters, four digits and one letter. Please say it slowly, or type it.','पैन 10 अक्षरों का होता है: पाँच अक्षर, चार अंक और एक अक्षर। कृपया धीरे बोलिए या टाइप कीजिए।','పాన్ 10 అక్షరాలు: ఐదు అక్షరాలు, నాలుగు అంకెలు, ఒక అక్షరం. నెమ్మదిగా చెప్పండి లేదా టైప్ చేయండి.'),
 rc:L('Please say or type your ration card number.','कृपया अपना राशन कार्ड नंबर बोलिए या टाइप कीजिए।','దయచేసి మీ రేషన్ కార్డు నంబర్ చెప్పండి లేదా టైప్ చేయండి.'),
 cnt:L('Please say how many members, as a number.','कृपया सदस्यों की संख्या अंक में बताइए।','దయచేసి సభ్యుల సంఖ్యను అంకెలో చెప్పండి.'),
 addr:L('Please give a little more detail in your address.','कृपया पता थोड़ा विस्तार से बताइए।','దయచేసి చిరునామాను కొంచెం వివరంగా చెప్పండి.')
};
const pText=(min,msg)=>tx=>{const v=cleanName(tx.text);return v.length>=min?{ok:true,v}:{ok:false,msg}};
const E2={pin:L('A PIN code has 6 digits. Please say it digit by digit.','पिन कोड 6 अंकों का होता है। कृपया अंक-अंक बोलिए।','పిన్ కోడ్‌లో 6 అంకెలు ఉంటాయి. దయచేసి అంకె అంకె చెప్పండి.'),place:L('Please say that again, a little more clearly.','कृपया इसे थोड़ा साफ़ दोबारा बोलिए।','దయచేసి కొంచెం స్పష్టంగా మళ్లీ చెప్పండి.')};
const pPin=tx=>{const d=toDigits(tx.text);return /^[1-9]\d{5}$/.test(d)?{ok:true,v:d}:{ok:false,msg:E2.pin}};
const pPlace=tx=>{const v=String(tx.text||'').trim();return v.length>=2?{ok:true,v:v.replace(/(^|\s)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase())}:{ok:false,msg:E2.place}};
const pAddr=tx=>{const v=String(tx.text||'').trim();return v.length>=6?{ok:true,v}:{ok:false,msg:E.addr}};
const pDob=tx=>{const d=parseDate(tx.text);return d?{ok:true,v:d.iso}:{ok:false,msg:E.dob}};
const pMob=tx=>{let d=toDigits(tx.text);if(d.length===12&&d.startsWith('91'))d=d.slice(2);if(d.length===11&&d[0]==='0')d=d.slice(1);return /^[6-9]\d{9}$/.test(d)?{ok:true,v:d}:{ok:false,msg:E.mob}};
const pAad=tx=>{const d=toDigits(tx.text);return /^[2-9]\d{11}$/.test(d)?{ok:true,v:d}:{ok:false,msg:E.aad}};
const pPan=tx=>{const s=spell(tx.text);return /^[A-Z]{5}\d{4}[A-Z]$/.test(s)?{ok:true,v:s}:{ok:false,msg:E.pan}};
const pCard=tx=>{const s=spell(tx.text);return s.length>=6&&s.length<=20?{ok:true,v:s}:{ok:false,msg:E.rc}};
const pCnt=tx=>{const n=parseCount(tx.text);return n>=1&&n<=25?{ok:true,v:n}:{ok:false,msg:E.cnt}};
const EXD=L('15 August 1990','15 अगस्त 1990','15 ఆగస్టు 1990');
const EXA=L('2 3 4 5 6 7 8 9 0 1 2 3','2 3 4 5 6 7 8 9 0 1 2 3','2 3 4 5 6 7 8 9 0 1 2 3');
const EXN=L('9 8 7 6 5 4 3 2 1 0','9 8 7 6 5 4 3 2 1 0','9 8 7 6 5 4 3 2 1 0');
const SL={
 name:{label:L('Full name','पूरा नाम','పూర్తి పేరు'),q:L('Please tell me your full name, as written on your documents.','कृपया अपना पूरा नाम बताइए, जैसा आपके दस्तावेज़ों में लिखा है।','దయచేసి మీ పూర్తి పేరు చెప్పండి, పత్రాలలో ఉన్నట్లుగా.'),parse:pText(2,E.name)},
 head:{label:L('Head of family','परिवार के मुखिया','కుటుంబ పెద్ద'),q:L('Please tell me the full name of the head of the family.','कृपया परिवार के मुखिया का पूरा नाम बताइए।','దయచేసి కుటుంబ పెద్ద పూర్తి పేరు చెప్పండి.'),parse:pText(2,E.name)},
 father:{label:L("Father's name",'पिता का नाम','తండ్రి పేరు'),q:L("What is your father's name?",'आपके पिता का नाम क्या है?','మీ తండ్రి పేరు ఏమిటి?'),parse:pText(2,E.name)},
 dob:{label:L('Date of birth','जन्म तिथि','పుట్టిన తేదీ'),q:L('What is your date of birth? Say the day, month and year.','आपकी जन्म तिथि क्या है? दिन, महीना और साल बोलिए।','మీ పుట్టిన తేదీ ఏమిటి? రోజు, నెల, సంవత్సరం చెప్పండి.'),parse:pDob,ex:EXD,input:'date'},
 gender:{label:L('Gender','लिंग','లింగం'),q:L('Your gender: male, female or transgender?','आपका लिंग: पुरुष, महिला या ट्रांसजेंडर?','మీ లింగం: పురుషుడు, స్త్రీ లేదా ట్రాన్స్‌జెండర్?'),choices:CH.gender},
 mobile:{label:L('Mobile number','मोबाइल नंबर','మొబైల్ నంబర్'),q:L('Please say your 10-digit mobile number, digit by digit.','कृपया अपना 10 अंकों का मोबाइल नंबर अंक-अंक बोलिए।','దయచేసి మీ 10 అంకెల మొబైల్ నంబర్ అంకె అంకె చెప్పండి.'),parse:pMob,numeric:1,ex:EXN,input:'tel'},
 address:{label:L('Address','पता','చిరునామా'),q:L('Please tell me your address: house number, village or town, and district.','कृपया अपना पता बताइए: मकान नंबर, गाँव या शहर, और ज़िला।','మీ చిరునామా చెప్పండి: ఇంటి నంబర్, గ్రామం లేదా పట్టణం, జిల్లా.'),parse:pAddr},
 house:{label:L('House / street','मकान / गली','ఇల్లు / వీధి'),q:L('Please say your house number and street name.','कृपया अपना मकान नंबर और गली का नाम बोलिए।','దయచేసి మీ ఇంటి నంబర్ మరియు వీధి పేరు చెప్పండి.'),parse:pPlace},
 locality:{label:L('Village / town','गाँव / शहर','గ్రామం / పట్టణం'),q:L('Which village or town?','कौन सा गाँव या शहर?','ఏ గ్రామం లేదా పట్టణం?'),parse:pPlace},
 district:{label:L('District','ज़िला','జిల్లా'),q:L('Which district?','कौन सा ज़िला?','ఏ జిల్లా?'),parse:pPlace},
 state:{label:L('State','राज्य','రాష్ట్రం'),q:L('Which state?','कौन सा राज्य?','ఏ రాష్ట్రం?'),parse:pPlace},
 pincode:{label:L('PIN code','पिन कोड','పిన్ కోడ్'),q:L('Please say your 6-digit PIN code, digit by digit.','कृपया अपना 6 अंकों का पिन कोड अंक-अंक बोलिए।','దయచేసి మీ 6 అంకెల పిన్ కోడ్ అంకె అంకె చెప్పండి.'),parse:pPin,numeric:1,ex:L('5 2 2 0 0 1','5 2 2 0 0 1','5 2 2 0 0 1'),input:'tel'},
 aadhaar_no:{label:L('Aadhaar number','आधार नंबर','ఆధార్ నంబర్'),q:L('Please say your 12-digit Aadhaar number, digit by digit.','कृपया अपना 12 अंकों का आधार नंबर अंक-अंक बोलिए।','దయచేసి మీ 12 అంకెల ఆధార్ నంబర్ అంకె అంకె చెప్పండి.'),parse:pAad,numeric:1,ex:EXA,input:'tel'},
 head_aadhaar:{label:L("Head of family's Aadhaar",'मुखिया का आधार नंबर','కుటుంబ పెద్ద ఆధార్'),q:L("Please say the head of the family's 12-digit Aadhaar number.",'कृपया परिवार के मुखिया का 12 अंकों का आधार नंबर बोलिए।','దయచేసి కుటుంబ పెద్ద 12 అంకెల ఆధార్ నంబర్ చెప్పండి.'),parse:pAad,numeric:1,ex:EXA,input:'tel'},
 a_field:{label:L('Detail to update','अपडेट का विवरण','అప్‌డేట్ చేయాల్సిన వివరం'),q:L('What do you want to update: name, address, date of birth, gender, mobile number, or photo and biometrics?','आप क्या अपडेट करना चाहते हैं: नाम, पता, जन्म तिथि, लिंग, मोबाइल नंबर, या फोटो और बायोमेट्रिक?','మీరు ఏమి అప్‌డేట్ చేయాలనుకుంటున్నారు: పేరు, చిరునామా, పుట్టిన తేదీ, లింగం, మొబైల్ నంబర్, లేదా ఫోటో, బయోమెట్రిక్?'),choices:CH.a_field},
 p_field:{label:L('Detail to correct','सुधार का विवरण','సవరించాల్సిన వివరం'),q:L("What do you want to correct: name, father's name, date of birth, address, or mobile number?",'आप क्या सुधारना चाहते हैं: नाम, पिता का नाम, जन्म तिथि, पता, या मोबाइल नंबर?','మీరు ఏమి సవరించాలనుకుంటున్నారు: పేరు, తండ్రి పేరు, పుట్టిన తేదీ, చిరునామా, లేదా మొబైల్ నంబర్?'),choices:CH.p_field},
 newvalue:{label:L('New value','नया विवरण','కొత్త వివరం'),dyn:true},
 pan_no:{label:L('PAN number','पैन नंबर','పాన్ నంబర్'),q:L('Please say your 10-character PAN, letter by letter, in English.','कृपया अपना 10 अक्षरों का पैन, अंग्रेज़ी में एक-एक अक्षर बोलिए।','దయచేసి మీ 10 అక్షరాల పాన్‌ను ఇంగ్లీషులో ఒక్కో అక్షరంగా చెప్పండి.'),parse:pPan,numeric:1,ex:L('A B C P K 1 2 3 4 H','A B C P K 1 2 3 4 H','A B C P K 1 2 3 4 H')},
 members:{label:L('Family members','परिवार के सदस्य','కుటుంబ సభ్యులు'),q:L('How many members are in your family?','आपके परिवार में कितने सदस्य हैं?','మీ కుటుంబంలో ఎంతమంది సభ్యులు ఉన్నారు?'),parse:pCnt,numeric:1},
 rc_no:{label:L('Ration card number','राशन कार्ड नंबर','రేషన్ కార్డు నంబర్'),q:L('Please say your ration card number.','कृपया अपना राशन कार्ड नंबर बोलिए।','దయచేసి మీ రేషన్ కార్డు నంబర్ చెప్పండి.'),parse:pCard,numeric:1},
 rc_change:{label:L('Change requested','अनुरोधित बदलाव','కోరిన మార్పు'),q:L('What do you want to do: add a member, remove a member, correct a name, or change the address?','आप क्या करना चाहते हैं: सदस्य जोड़ना, सदस्य हटाना, नाम सुधारना, या पता बदलना?','మీరు ఏమి చేయాలనుకుంటున్నారు: సభ్యుడిని చేర్చడం, తొలగించడం, పేరు సవరణ, లేదా చిరునామా మార్పు?'),choices:CH.rc_change},
 rc_detail:{label:L('Details','विवरण','వివరాలు'),q:L('Please tell me the details: the name of the member concerned and the reason for the change.','कृपया विवरण बताइए: संबंधित सदस्य का नाम और बदलाव का कारण।','దయచేసి వివరాలు చెప్పండి: సంబంధిత సభ్యుని పేరు, మార్పుకు కారణం.'),parse:pText(3,E.name)}
};
function slotDef(id){ if(id!=='newvalue')return SL[id];
  const f=st.data.a_field||st.data.p_field; if(!f)return SL.newvalue; const chs=st.data.a_field?CH.a_field:CH.p_field; const fl=chs.find(c=>c.id===f).label;
  const base={label:L('New value','नया विवरण','కొత్త వివరం'),q:L('Please tell me the new '+fl.en.toLowerCase()+'.','कृपया नया '+fl.hi+' बताइए।','దయచేసి కొత్త '+fl.te+' చెప్పండి.')};
  if(f==='gender')return {...base,choices:CH.gender};
  if(f==='dob')return {...base,parse:pDob,ex:EXD,input:'date'};
  if(f==='mobile')return {...base,parse:pMob,numeric:1,ex:EXN,input:'tel'};
  if(f==='address')return {...base,q:L('Please say the full new address: house number, street, village or town, district, state and PIN code.','कृपया पूरा नया पता बोलिए: मकान नंबर, गली, गाँव या शहर, ज़िला, राज्य और पिन कोड।','దయచేసి పూర్తి కొత్త చిరునామా చెప్పండి: ఇంటి నంబర్, వీధి, గ్రామం లేదా పట్టణం, జిల్లా, రాష్ట్రం మరియు పిన్ కోడ్.'),parse:tx=>{const v=String(tx.text||'').trim();return v.length>=12?{ok:true,v}:{ok:false,msg:E.addr}}};
  return {...base,parse:pText(2,E.name)}; }
const PLAN={'aadhaar:new':['name','dob','gender','mobile','house','locality','district','state','pincode'],'aadhaar:correct':['aadhaar_no','name','a_field','newvalue'],
 'pan:new':['name','father','dob','mobile','aadhaar_no'],'pan:correct':['pan_no','name','p_field','newvalue'],
 'ration:new':['head','head_aadhaar','members','mobile','address'],'ration:correct':['rc_no','head','rc_change','rc_detail']};
const fieldKey=()=>st.data.a_field||st.data.p_field||st.data.rc_change||'';
function fmt(id,v){ if(v===null||v===undefined)return '—';
  if(id==='aadhaar_no'||id==='head_aadhaar')return 'XXXX XXXX '+String(v).slice(8);
  if(id==='pan_no')return String(v).slice(0,5)+'••••'+String(v).slice(9);
  if(id==='dob')return showDate(v);
  if(id==='newvalue'&&st.data.a_field==='dob'||id==='newvalue'&&st.data.p_field==='dob')return showDate(v);
  const d=slotDef(id); if(d.choices){const c=d.choices.find(c=>c.id===v);return c?t(c.label):v;}
  return v; }

/* ============ guide content (official-source based) ============ */
const dd=(en,hi,te,f)=>({t:L(en,hi,te),f});
const GUIDE={
'aadhaar:new':{
 say:L('For a new Aadhaar, enrolment is free. You need one proof of identity, one proof of address and one proof of date of birth, all in original. Your photo, fingerprints and iris are captured at the counter.','नए आधार के लिए नामांकन निःशुल्क है। आपको एक पहचान प्रमाण, एक पते का प्रमाण और एक जन्म तिथि का प्रमाण, सभी मूल रूप में, चाहिए। आपकी फोटो, उंगलियों के निशान और आइरिस काउंटर पर ली जाएगी।','కొత్త ఆధార్ నమోదు ఉచితం. మీకు ఒక గుర్తింపు రుజువు, ఒక చిరునామా రుజువు, ఒక పుట్టిన తేదీ రుజువు అసలు రూపంలో కావాలి. మీ ఫోటో, వేలిముద్రలు, కనుపాపలు కౌంటర్ వద్ద తీసుకుంటారు.'),
 docs:[dd('Proof of Identity – any one: Passport, PAN card, Voter ID, Driving licence or Government photo ID','पहचान प्रमाण – कोई एक: पासपोर्ट, पैन कार्ड, वोटर आईडी, ड्राइविंग लाइसेंस या सरकारी फोटो पहचान पत्र','గుర్తింపు రుజువు – ఏదైనా ఒకటి: పాస్‌పోర్ట్, పాన్ కార్డు, ఓటరు ఐడి, డ్రైవింగ్ లైసెన్స్ లేదా ప్రభుత్వ ఫోటో గుర్తింపు కార్డు'),
  dd('Proof of Address – any one: Passport, bank passbook, ration card, Voter ID, driving licence, or electricity / water bill (not older than 3 months)','पते का प्रमाण – कोई एक: पासपोर्ट, बैंक पासबुक, राशन कार्ड, वोटर आईडी, ड्राइविंग लाइसेंस, या बिजली / पानी का बिल (3 महीने से पुराना नहीं)','చిరునామా రుజువు – ఏదైనా ఒకటి: పాస్‌పోర్ట్, బ్యాంక్ పాస్‌బుక్, రేషన్ కార్డు, ఓటరు ఐడి, డ్రైవింగ్ లైసెన్స్, లేదా కరెంట్ / నీటి బిల్లు (3 నెలలకు మించి పాతది కాకూడదు)'),
  dd('Proof of Date of Birth – any one: Birth certificate, Class 10 (SSLC) certificate or Passport','जन्म तिथि का प्रमाण – कोई एक: जन्म प्रमाणपत्र, 10वीं (SSLC) प्रमाणपत्र या पासपोर्ट','పుట్టిన తేదీ రుజువు – ఏదైనా ఒకటి: జనన ధృవీకరణ పత్రం, 10వ తరగతి (SSLC) సర్టిఫికెట్ లేదా పాస్‌పోర్ట్'),
  dd('For a child below 5: birth certificate, and a parent / guardian must come with their own Aadhaar (Baal Aadhaar – no fingerprints or iris)','5 वर्ष से छोटे बच्चे के लिए: जन्म प्रमाणपत्र, और माता-पिता / अभिभावक अपने आधार के साथ आएँ (बाल आधार – उंगलियों के निशान/आइरिस नहीं)','5 ఏళ్లలోపు పిల్లలకు: జనన ధృవీకరణ పత్రం, తల్లిదండ్రులు / సంరక్షకులు తమ ఆధార్‌తో రావాలి (బాల ఆధార్ – వేలిముద్రలు/కనుపాపలు ఉండవు)')],
 fee:L('Free of charge','निःशुल्क','ఉచితం'),
 next:L('You receive an acknowledgement slip with a 14-digit Enrolment ID. Track the status on uidai.gov.in.','आपको 14 अंकों की नामांकन आईडी वाली पावती पर्ची मिलेगी। स्थिति uidai.gov.in पर देखें।','14 అంకెల నమోదు ఐడితో రసీదు స్లిప్ ఇస్తారు. స్థితిని uidai.gov.inలో చూడవచ్చు.'),
 srcs:['uidai.gov.in']},
'aadhaar:correct':{
 say:L('To update Aadhaar, you need your Aadhaar number and a supporting document for the change. Mobile number, photo and biometric updates are done at the counter. A demographic update costs 75 rupees and a biometric update 125 rupees.','आधार अपडेट के लिए आपका आधार नंबर और बदलाव का सहायक दस्तावेज़ चाहिए। मोबाइल नंबर, फोटो और बायोमेट्रिक अपडेट काउंटर पर होते हैं। जनसांख्यिकीय अपडेट का शुल्क 75 रुपये और बायोमेट्रिक अपडेट का 125 रुपये है।','ఆధార్ అప్‌డేట్‌కు మీ ఆధార్ నంబర్, మార్పునకు సహాయక పత్రం కావాలి. మొబైల్ నంబర్, ఫోటో, బయోమెట్రిక్ అప్‌డేట్‌లు కౌంటర్ వద్ద జరుగుతాయి. పేరు, చిరునామా వంటి వివరాల అప్‌డేట్‌కు 75 రూపాయలు, బయోమెట్రిక్ అప్‌డేట్‌కు 125 రూపాయలు.'),
 docs:[dd('Your 12-digit Aadhaar number','आपका 12 अंकों का आधार नंबर','మీ 12 అంకెల ఆధార్ నంబర్'),
  dd('Name / Date of birth / Gender change: a valid proof from the UIDAI list showing the correct detail, e.g. Passport, PAN card, Birth certificate, Class 10 certificate','नाम / जन्म तिथि / लिंग बदलाव: UIDAI की सूची का सही विवरण वाला मान्य प्रमाण, जैसे पासपोर्ट, पैन कार्ड, जन्म प्रमाणपत्र, 10वीं प्रमाणपत्र','పేరు / పుట్టిన తేదీ / లింగ మార్పు: UIDAI జాబితాలోని సరైన వివరం ఉన్న చెల్లుబాటు అయ్యే రుజువు, ఉదా. పాస్‌పోర్ట్, పాన్ కార్డు, జనన ధృవీకరణ పత్రం, 10వ తరగతి సర్టిఫికెట్',['name','dob','gender']),
  dd('Address change: any valid Proof of Address, e.g. bank passbook, ration card, electricity bill, passport','पता बदलाव: कोई मान्य पते का प्रमाण, जैसे बैंक पासबुक, राशन कार्ड, बिजली बिल, पासपोर्ट','చిరునామా మార్పు: ఏదైనా చెల్లుబాటు అయ్యే చిరునామా రుజువు, ఉదా. బ్యాంక్ పాస్‌బుక్, రేషన్ కార్డు, కరెంట్ బిల్లు, పాస్‌పోర్ట్',['address']),
  dd('Mobile number / photo / fingerprints / iris: updated at the counter after your biometric authentication','मोबाइल नंबर / फोटो / उंगलियों के निशान / आइरिस: आपके बायोमेट्रिक प्रमाणीकरण के बाद काउंटर पर अपडेट होता है','మొబైల్ నంబర్ / ఫోటో / వేలిముద్రలు / కనుపాపలు: మీ బయోమెట్రిక్ ధృవీకరణ తర్వాత కౌంటర్ వద్ద అప్‌డేట్ అవుతుంది',['mobile','bio'])],
 fee:L('₹75 demographic update · ₹125 biometric update · biometric update free for ages 5–7 and 15–17 · online document update on myAadhaar free until 14 June 2027','₹75 जनसांख्यिकीय अपडेट · ₹125 बायोमेट्रिक अपडेट · 5–7 और 15–17 वर्ष के लिए बायोमेट्रिक अपडेट निःशुल्क · myAadhaar पर ऑनलाइन दस्तावेज़ अपडेट 14 जून 2027 तक निःशुल्क','₹75 డెమోగ్రాఫిక్ అప్‌డేట్ · ₹125 బయోమెట్రిక్ అప్‌డేట్ · 5–7, 15–17 ఏళ్లకు బయోమెట్రిక్ అప్‌డేట్ ఉచితం · myAadhaarలో ఆన్‌లైన్ డాక్యుమెంట్ అప్‌డేట్ 14 జూన్ 2027 వరకు ఉచితం'),
 next:L('Keep the acknowledgement slip with the Update Request Number (URN) and track it on uidai.gov.in.','अपडेट रिक्वेस्ट नंबर (URN) वाली पावती पर्ची संभालकर रखें और uidai.gov.in पर स्थिति देखें।','అప్‌డేట్ రిక్వెస్ట్ నంబర్ (URN) ఉన్న రసీదు స్లిప్ భద్రపరచండి, uidai.gov.inలో స్థితి చూడండి.'),
 srcs:['uidai.gov.in']},
'pan:new':{
 say:L('For a new PAN, you apply on Form 93, which replaced Form 49A. You must give your Aadhaar number, and your name must match Aadhaar. The fee is 91 rupees plus GST, about 107 rupees in total, for an Indian address. If your Aadhaar mobile is linked, an instant e-PAN is free on the income tax portal.','नए पैन के लिए आप फ़ॉर्म 93 में आवेदन करते हैं, जिसने फ़ॉर्म 49A की जगह ली है। आपको आधार नंबर देना होगा और आपका नाम आधार से मेल खाना चाहिए। भारतीय पते के लिए शुल्क 91 रुपये और जीएसटी, यानी कुल लगभग 107 रुपये है। यदि आपका आधार मोबाइल लिंक है, तो आयकर पोर्टल पर तुरंत ई-पैन मुफ़्त मिल सकता है।','కొత్త పాన్ కోసం ఫారం 93లో దరఖాస్తు చేయాలి; ఇది ఫారం 49A స్థానంలో వచ్చింది. మీ ఆధార్ నంబర్ ఇవ్వాలి, మీ పేరు ఆధార్‌తో సరిపోలాలి. భారతీయ చిరునామాకు రుసుము 91 రూపాయలు ప్లస్ జీఎస్టీ, అంటే మొత్తం సుమారు 107 రూపాయలు. ఆధార్‌కు మొబైల్ లింక్ అయి ఉంటే, ఆదాయపు పన్ను పోర్టల్‌లో తక్షణ ఇ-పాన్ ఉచితంగా పొందవచ్చు.'),
 docs:[dd('Aadhaar number (required) – your name on the PAN application must match Aadhaar exactly','आधार नंबर (अनिवार्य) – पैन आवेदन में आपका नाम आधार से हू-बहू मेल खाना चाहिए','ఆధార్ నంబర్ (తప్పనిసరి) – పాన్ దరఖాస్తులో మీ పేరు ఆధార్‌తో ఖచ్చితంగా సరిపోలాలి'),
  dd('Proof of Identity and Address, e.g. Aadhaar, Passport, Voter ID, Driving licence','पहचान और पते का प्रमाण, जैसे आधार, पासपोर्ट, वोटर आईडी, ड्राइविंग लाइसेंस','గుర్తింపు, చిరునామా రుజువు, ఉదా. ఆధార్, పాస్‌పోర్ట్, ఓటరు ఐడి, డ్రైవింగ్ లైసెన్స్'),
  dd('Proof of Date of Birth: Birth certificate, Passport, Class 10 (matriculation) certificate, Driving licence or Voter ID','जन्म तिथि का प्रमाण: जन्म प्रमाणपत्र, पासपोर्ट, 10वीं (मैट्रिक) प्रमाणपत्र, ड्राइविंग लाइसेंस या वोटर आईडी','పుట్టిన తేదీ రుజువు: జనన ధృవీకరణ పత్రం, పాస్‌పోర్ట్, 10వ తరగతి (మెట్రిక్యులేషన్) సర్టిఫికెట్, డ్రైవింగ్ లైసెన్స్ లేదా ఓటరు ఐడి'),
  dd('Your mobile number, for the Aadhaar OTP and status updates','आपका मोबाइल नंबर, आधार OTP और स्थिति अपडेट के लिए','ఆధార్ OTP, స్థితి అప్‌డేట్‌ల కోసం మీ మొబైల్ నంబర్')],
 fee:L('₹91 + GST (about ₹107 in total) for an Indian address · Instant e-PAN with Aadhaar OTP is free','भारतीय पते के लिए ₹91 + जीएसटी (कुल लगभग ₹107) · आधार OTP से तुरंत ई-पैन निःशुल्क','భారతీయ చిరునామాకు ₹91 + జీఎస్టీ (మొత్తం సుమారు ₹107) · ఆధార్ OTPతో తక్షణ ఇ-పాన్ ఉచితం'),
 next:L('You receive an acknowledgement number to track the application on the Protean / Income Tax e-filing portal.','आवेदन को ट्रैक करने के लिए आपको पावती संख्या मिलेगी (प्रोटीन / आयकर ई-फाइलिंग पोर्टल पर)।','దరఖాస్తును ట్రాక్ చేయడానికి రసీదు సంఖ్య ఇస్తారు (ప్రోటీన్ / ఆదాయపు పన్ను ఇ-ఫైలింగ్ పోర్టల్‌లో).'),
 srcs:['incometax.gov.in','proteantech.in']},
'pan:correct':{
 say:L('To correct or update your PAN details, apply for Changes or Correction in PAN data on the Protean or UTIITSL portal. Your PAN number stays the same. Keep your PAN card, Aadhaar, and a proof for the detail you want to change. A fee applies, shown at the time of payment.','पैन विवरण सुधारने या अपडेट करने के लिए प्रोटीन या यूटीआईआईटीएसएल पोर्टल पर पैन डेटा में बदलाव या सुधार का आवेदन करें। आपका पैन नंबर वही रहता है। अपना पैन कार्ड, आधार और बदले जाने वाले विवरण का प्रमाण साथ रखें। शुल्क लगता है, जो भुगतान के समय दिखता है।','పాన్ వివరాలు సవరించడానికి, ప్రోటీన్ లేదా యూటీఐఐటీఎస్ఎల్ పోర్టల్‌లో పాన్ డేటాలో మార్పులు లేదా సవరణ కోసం దరఖాస్తు చేయండి. మీ పాన్ నంబర్ మారదు. మీ పాన్ కార్డు, ఆధార్, మార్చాల్సిన వివరానికి రుజువు తీసుకురండి. రుసుము ఉంటుంది, చెల్లింపు సమయంలో చూపిస్తారు.'),
 docs:[dd('Your existing PAN number / copy of PAN card','आपका मौजूदा पैन नंबर / पैन कार्ड की प्रति','మీ ప్రస్తుత పాన్ నంబర్ / పాన్ కార్డు కాపీ'),
  dd('Aadhaar number – the corrected name must match Aadhaar','आधार नंबर – सुधारा हुआ नाम आधार से मेल खाना चाहिए','ఆధార్ నంబర్ – సవరించిన పేరు ఆధార్‌తో సరిపోలాలి'),
  dd('Proof for the changed detail: Aadhaar, Passport, Voter ID or Driving licence (name / address / father\'s name)','बदले गए विवरण का प्रमाण: आधार, पासपोर्ट, वोटर आईडी या ड्राइविंग लाइसेंस (नाम / पता / पिता का नाम)','మార్చిన వివరానికి రుజువు: ఆధార్, పాస్‌పోర్ట్, ఓటరు ఐడి లేదా డ్రైవింగ్ లైసెన్స్ (పేరు / చిరునామా / తండ్రి పేరు)',['name','father','address','mobile']),
  dd('Date of birth change: Birth certificate, Passport or Class 10 certificate','जन्म तिथि बदलाव: जन्म प्रमाणपत्र, पासपोर्ट या 10वीं प्रमाणपत्र','పుట్టిన తేదీ మార్పు: జనన ధృవీకరణ పత్రం, పాస్‌పోర్ట్ లేదా 10వ తరగతి సర్టిఫికెట్',['dob'])],
 fee:L('Fee is shown on the portal at the time of payment','शुल्क भुगतान के समय पोर्टल पर दिखता है','రుసుము చెల్లింపు సమయంలో పోర్టల్‌లో చూపిస్తారు'),
 next:L('Keep the acknowledgement number to track the correction request.','सुधार अनुरोध को ट्रैक करने के लिए पावती संख्या संभालकर रखें।','సవరణ అభ్యర్థనను ట్రాక్ చేయడానికి రసీదు సంఖ్యను భద్రపరచండి.'),
 srcs:['proteantech.in','incometax.gov.in']},
'ration:new':{
 say:L('In Telangana, new Food Security ration card applications are accepted at MeeSeva centres and Praja Palana Seva Kendras. Eligibility depends on income, land ownership and vulnerabilities, and the department verifies it. Please keep the Aadhaar of every family member, an address proof and a passport photo ready.','तेलंगाना में नए खाद्य सुरक्षा राशन कार्ड के आवेदन मीसेवा केंद्रों और प्रजा पालना सेवा केंद्रों पर स्वीकार किए जाते हैं। पात्रता आय, भूमि स्वामित्व और विशेष स्थितियों पर निर्भर करती है, और विभाग इसकी जाँच करता है। कृपया परिवार के हर सदस्य का आधार, पते का प्रमाण और पासपोर्ट फोटो तैयार रखें।','తెలంగాణలో కొత్త ఆహార భద్రత రేషన్ కార్డు దరఖాస్తులను మీసేవ కేంద్రాలు, ప్రజాపాలన సేవా కేంద్రాల్లో స్వీకరిస్తారు. అర్హత ఆదాయం, భూమి యాజమాన్యం, ప్రత్యేక పరిస్థితులపై ఆధారపడి ఉంటుంది; శాఖ దీన్ని పరిశీలిస్తుంది. కుటుంబంలో ప్రతి సభ్యుని ఆధార్, చిరునామా రుజువు, పాస్‌పోర్ట్ ఫోటో సిద్ధంగా ఉంచండి.'),
 docs:[dd('Aadhaar card of every family member','परिवार के हर सदस्य का आधार कार्ड','కుటుంబంలో ప్రతి సభ్యుని ఆధార్ కార్డు'),
  dd('Address proof, e.g. electricity bill, rent agreement or Voter ID','पते का प्रमाण, जैसे बिजली बिल, किराया समझौता या वोटर आईडी','చిరునామా రుజువు, ఉదా. కరెంట్ బిల్లు, అద్దె ఒప్పందం లేదా ఓటరు ఐడి'),
  dd('Passport-size photograph of the head of the family','परिवार के मुखिया की पासपोर्ट साइज़ फोटो','కుటుంబ పెద్ద పాస్‌పోర్ట్ సైజ్ ఫోటో'),
  dd('Income certificate, if the officer asks for it','आय प्रमाणपत्र, यदि अधिकारी माँगें','అధికారి అడిగితే ఆదాయ ధృవీకరణ పత్రం'),
  dd('Birth certificate for new-born children','नवजात बच्चों के लिए जन्म प्रमाणपत्र','నవజాత శిశువులకు జనన ధృవీకరణ పత్రం')],
 fee:L('As notified by the Civil Supplies Department – please confirm at the counter','नागरिक आपूर्ति विभाग की अधिसूचना के अनुसार – कृपया काउंटर पर पुष्टि करें','పౌర సరఫరాల శాఖ నోటిఫై చేసినట్లు – దయచేసి కౌంటర్ వద్ద నిర్ధారించుకోండి'),
 next:L('You get an acknowledgement number. The department verifies the application before approving the card. Ration card rules are set by each state – this demo follows Telangana.','आपको पावती संख्या मिलेगी। कार्ड मंज़ूर करने से पहले विभाग आवेदन की जाँच करता है। राशन कार्ड के नियम हर राज्य के अलग होते हैं – यह डेमो तेलंगाना के अनुसार है।','రసీదు సంఖ్య ఇస్తారు. కార్డు మంజూరు చేసే ముందు శాఖ దరఖాస్తును పరిశీలిస్తుంది. రేషన్ కార్డు నిబంధనలు ప్రతి రాష్ట్రానికి వేరుగా ఉంటాయి – ఈ డెమో తెలంగాణ ప్రకారం.'),
 srcs:['meeseva.telangana.gov.in']},
'ration:correct':{
 say:L('To add or remove a family member, or correct details on your Telangana ration card, apply at a MeeSeva centre or Praja Palana Seva Kendra. Keep your ration card number, the Aadhaar of the member concerned, and the supporting certificate.','अपने तेलंगाना राशन कार्ड में सदस्य जोड़ने या हटाने, या विवरण सुधारने के लिए मीसेवा केंद्र या प्रजा पालना सेवा केंद्र पर आवेदन करें। अपना राशन कार्ड नंबर, संबंधित सदस्य का आधार और सहायक प्रमाणपत्र साथ रखें।','మీ తెలంగాణ రేషన్ కార్డులో సభ్యుడిని చేర్చడానికి, తొలగించడానికి లేదా వివరాలు సవరించడానికి మీసేవ కేంద్రం లేదా ప్రజాపాలన సేవా కేంద్రంలో దరఖాస్తు చేయండి. మీ రేషన్ కార్డు నంబర్, సంబంధిత సభ్యుని ఆధార్, సహాయక ధృవపత్రం తీసుకురండి.'),
 docs:[dd('Your existing ration card number / copy of the card','आपका मौजूदा राशन कार्ड नंबर / कार्ड की प्रति','మీ ప్రస్తుత రేషన్ కార్డు నంబర్ / కార్డు కాపీ'),
  dd('Aadhaar card of the member concerned','संबंधित सदस्य का आधार कार्ड','సంబంధిత సభ్యుని ఆధార్ కార్డు'),
  dd('Add a member: birth certificate (new-born child) or marriage certificate (spouse)','सदस्य जोड़ना: जन्म प्रमाणपत्र (नवजात) या विवाह प्रमाणपत्र (पति/पत्नी)','సభ్యుడిని చేర్చడం: జనన ధృవీకరణ పత్రం (నవజాత శిశువు) లేదా వివాహ ధృవీకరణ పత్రం (జీవిత భాగస్వామి)',['add']),
  dd('Remove a member: death certificate, or proof that the member has moved out','सदस्य हटाना: मृत्यु प्रमाणपत्र, या सदस्य के अन्यत्र जाने का प्रमाण','సభ్యుడిని తొలగించడం: మరణ ధృవీకరణ పత్రం, లేదా సభ్యుడు వేరే చోటికి వెళ్లినట్లు రుజువు',['remove']),
  dd('Name correction: Aadhaar showing the correct name','नाम सुधार: सही नाम वाला आधार','పేరు సవరణ: సరైన పేరు ఉన్న ఆధార్',['name']),
  dd('Address change: new address proof','पता बदलाव: नए पते का प्रमाण','చిరునామా మార్పు: కొత్త చిరునామా రుజువు',['address'])],
 fee:L('As notified by the Civil Supplies Department – please confirm at the counter','नागरिक आपूर्ति विभाग की अधिसूचना के अनुसार – कृपया काउंटर पर पुष्टि करें','పౌర సరఫరాల శాఖ నోటిఫై చేసినట్లు – దయచేసి కౌంటర్ వద్ద నిర్ధారించుకోండి'),
 next:L('You get an acknowledgement number. The department verifies the request before updating the card.','आपको पावती संख्या मिलेगी। कार्ड अपडेट करने से पहले विभाग अनुरोध की जाँच करता है।','రసీదు సంఖ్య ఇస్తారు. కార్డు అప్‌డేట్ చేసే ముందు శాఖ అభ్యర్థనను పరిశీలిస్తుంది.'),
 srcs:['meeseva.telangana.gov.in']}
};
const COUNTER={aadhaar:'04',ration:'02',pan:'06'};

/* ============ speech: TTS ============ */
const synth=window.speechSynthesis;
let voices=[]; const loadV=()=>{try{voices=synth.getVoices()||[];}catch(e){voices=[];}};
if(synth){loadV();synth.onvoiceschanged=loadV;}
function pickVoice(code){ const c=code.toLowerCase(),p=c.split('-')[0];
  const ex=voices.filter(v=>v.lang.replace('_','-').toLowerCase()===c), pr=voices.filter(v=>v.lang.toLowerCase().startsWith(p));
  const l=ex.length?ex:pr; return l.find(v=>/google|neural|natural|online/i.test(v.name))||l[0]||null; }
let curSpeak=null;
function speak(text,code){ return new Promise(res=>{
  if(!synth||PARAMS.get('mute')==='1'){setTimeout(res,Math.min(1500,text.length*12));return;}
  try{synth.cancel();}catch(e){}
  if(!voices.length)loadV();
  const parts=text.match(/[^.!?।]+[.!?।]?/g)||[text]; const chunks=[]; let cur='';
  for(const s of parts){ const lim=chunks.length?170:90; if((cur+s).length>lim&&cur){chunks.push(cur);cur=s;}else cur+=s; } if(cur.trim())chunks.push(cur);
  let i=0,done=false,timer; const v=pickVoice(code);
  const finish=()=>{ if(done)return; done=true; clearTimeout(timer); curSpeak=null; setOrb(''); res(); };
  curSpeak=()=>{ done=true; clearTimeout(timer); try{synth.cancel();}catch(e){} curSpeak=null; setOrb(''); res(); };
  const next=()=>{ if(done)return; if(i>=chunks.length)return finish();
    const txt=chunks[i++].trim(); let tried=0;
    const go=()=>{ const u=new SpeechSynthesisUtterance(txt); u.lang=code; if(v)u.voice=v; u.rate=0.95;
      u.onend=next; u.onerror=e=>{ if(done)return; if(tried++<1&&e&&e.error&&!/cancel|interrupt/.test(e.error)){ setTimeout(go,300); } else next(); };
      clearTimeout(timer); timer=setTimeout(next,txt.length*120+4000);
      try{synth.speak(u);}catch(e){next();} };
    go(); };
  setOrb('speaking'); next(); }); }

/* ============ speech: recognition ============ */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null, micOK=!!SR;
function listenOnce(code,ms=9000){ return new Promise(res=>{
  if(!SR){res({err:'unsupported'});return;}
  let r; try{r=new SR();}catch(e){res({err:'unsupported'});return;}
  rec=r; r.lang=code; r.interimResults=true; r.maxAlternatives=3; r.continuous=false;
  let final=null,alts=[],ended=false,tmo;
  const end=o=>{ if(ended)return; ended=true; clearTimeout(tmo); if(rec===r)rec=null; try{r.abort();}catch(e){} setOrb(''); res(o); };
  tmo=setTimeout(()=>end({err:'no-speech'}),ms);
  r.onstart=()=>setOrb('listening');
  r.onspeechstart=()=>{clearTimeout(tmo);tmo=setTimeout(()=>end(final?{text:final,alts}:{err:'no-speech'}),15000);};
  r.onresult=e=>{ let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const rs=e.results[i];
      if(rs.isFinal){ final=rs[0].transcript; alts=Array.from(rs).map(a=>a.transcript); } else interim+=rs[0].transcript; }
    showHeard(final||interim,!final); if(final)end({text:final,alts}); };
  r.onerror=e=>end({err:e.error||'error'});
  r.onend=()=>end(final?{text:final,alts}:{err:'no-speech'});
  try{r.start();}catch(e){end({err:'start'});} }); }
let actx=null;
function chime(){ return new Promise(res=>{ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended')actx.resume();
  const o=actx.createOscillator(),g=actx.createGain(),n=actx.currentTime; o.type='sine'; o.frequency.setValueAtTime(660,n); o.frequency.setValueAtTime(880,n+0.09);
  g.gain.setValueAtTime(0.0001,n); g.gain.exponentialRampToValueAtTime(0.25,n+0.02); g.gain.exponentialRampToValueAtTime(0.0001,n+0.22);
  o.connect(g); g.connect(actx.destination); o.start(n); o.stop(n+0.24); setTimeout(res,260); }catch(e){res();} }); }
const LISTENING=L("I'm listening.","मैं सुन रहा हूँ।","వింటున్నాను.");
let listenedSess=-1;
const stopListen=()=>{ if(rec){try{rec.abort();}catch(e){} rec=null;} };

/* ============ UI primitives ============ */
function setOrb(s){ $('#orbwrap').className=s; $('#status').textContent=s==='listening'?t(U.listening):s==='speaking'?t(U.speaking):(uiResolve?t(U.tap):' '); }
function setSay(x){ $('#say').textContent=x; $('#heard').innerHTML=''; }
function showHeard(x,interim){ $('#heard').innerHTML=x?`${esc(t(U.heard))}: <b>${esc(x)}</b>${interim?' …':''}`:''; }
let voiceMissing=false, lastErr='';
const inFrame=(()=>{try{return window.self!==window.top;}catch(e){return true;}})();
function refreshBanner(){ const m=[]; if(!micOK)m.push(t(U.noMic)+(lastErr?' ['+lastErr+']':'')+(inFrame?' — Open the hosted https link in its own Chrome tab: previews block the microphone.':'')); if(voiceMissing)m.push(t(U.noVoice)+(/Edg\//.test(navigator.userAgent)||/Android/.test(navigator.userAgent)?'':' '+t(EDGE_TIP))); banner(m.join(' ')); }
function banner(x){ const b=$('#banner'); b.style.display=x?'block':'none'; b.textContent=x||''; }
let uiResolve=null, queued=null;
function pushUI(v){ if(curSpeak)curSpeak(); if(uiResolve){const r=uiResolve;uiResolve=null;r(v);} else queued=v; }
function setChoices(chs){ const c=$('#choices'); c.innerHTML=''; if(!chs)return;
  chs.forEach(ch=>{ const b=document.createElement('button'); b.className='big '+(ch.cls||''); b.textContent=t(ch.label); b.onclick=()=>pushUI({id:ch.id}); c.appendChild(b); }); }
function setHints(list,clickable,title){ const h=$('#hints'); h.innerHTML=''; if(!list||!list.length)return;
  h.innerHTML=`<small>${esc(t(title||U.trySay))}</small>`;
  list.forEach(x=>{ const e=document.createElement(clickable?'button':'span'); e.className='chip'; e.textContent=clickable?'“'+x+'”':x; if(clickable)e.onclick=()=>pushUI({text:x,alts:[x]}); h.appendChild(e); }); }
function setType(kind){ const f=$('#typeform'),i=$('#tin'); f.style.display=kind===false?'none':'flex'; if(kind===false)return;
  i.type=kind||'text'; i.value=''; i.placeholder=t(U.type); $('#tsend').textContent=t(U.send); }
$('#typeform').onsubmit=e=>{ e.preventDefault(); const v=$('#tin').value.trim(); if(!v)return; $('#tin').value=''; showHeard(v); pushUI({text:v,alts:[v]}); };
$('#orb').onclick=()=>{ if(!micOK&&SR){micOK=true;lastErr='';refreshBanner();} if(curSpeak){curSpeak();return;} if(rec){try{rec.stop();}catch(e){}return;} pushUI({retry:true}); };

async function say(o,code){ const s=sess; const x=t(o); setSay(x); await speak(x,code||LANGS[lang].sr); if(s!==sess)throw new Abort(); }

const GIVEUP={giveUp:true};
async function ask(o){ const s=sess;
  setChoices(o.choices); setHints(o.hints,o.hintsClick,o.hintTitle); setType(o.input!==undefined?o.input:(o.choices?false:'text')); refreshBanner();
  if(o.ex){ setHints([t(o.ex)],false,U.eg); }
  queued=null; uiResolve=null;
  if(o.parts&&o.earlyListen&&micOK){
    /* the citizen already knows their language: listen from the start, stop the greeting as soon as it is understood */
    let stopParts=false; const uiP=new Promise(r=>{uiResolve=r;});
    const spk=(async()=>{ for(const p of o.parts){ if(stopParts)break; setSay(p.t); await speak(p.t,p.c); if(s!==sess)throw new Abort(); if(queued)break; } return 'spoken'; })();
    const t0=Date.now(), WIN=15000; let over=false; const seq=o.srSeq||['en-IN'];
    const win=(async()=>{ let k=0; while(!over&&Date.now()-t0<WIN){ const r=await listenOnce(seq[k++%seq.length],Math.max(2500,Math.min(5000,WIN-(Date.now()-t0))));
        if(over||s!==sess)return null; if(r&&r.text!==undefined){ const m=matchChoice({text:r.text,alts:r.alts},o.choices); if(m.ok)return {heard:r}; } if(r&&r.err&&/not-allowed|service-not|audio-capture|unsupported|network/.test(r.err))return null; } return null; })();
    spk.catch(()=>{});
    const first=await Promise.race([win.then(h=>h||{none:true}),uiP.then(r=>({ui:r}))]);
    over=true; uiResolve=null; stopListen();
    if(first&&first.heard){ stopParts=true; if(curSpeak)curSpeak(); queued=first.heard; }
    else if(first&&first.ui){ stopParts=true; if(curSpeak)curSpeak(); queued=first.ui; }
    else { await spk; await chime(); }
  }
  else if(o.parts){ for(const p of o.parts){ setSay(p.t); await speak(p.t,p.c); if(s!==sess)throw new Abort(); if(queued)break; } }
  else if(o.prompt) await say(o.prompt,o.code);
  let fails=0,tries=0,netFails=0;
  while(true){
    if(s!==sess)throw new Abort();
    let res;
    if(queued){res=queued;queued=null;}
    else{
      const uiP=new Promise(r=>{uiResolve=r;}); setOrb('');
      let vp;
      if(micOK&&fails<3){ if(listenedSess!==s&&!o.parts){ listenedSess=s; await say(LISTENING,o.code); if(s!==sess)throw new Abort(); } await chime(); if(s!==sess)throw new Abort(); const seq=o.numeric?(lang==='hi'?['hi-IN','en-IN']:['en-IN',LANGS[lang].sr]):(o.srSeq||[LANGS[lang].sr]); vp=listenOnce(seq[tries++%seq.length]); }
      else vp=new Promise(()=>{});
      res=await Promise.race([uiP,vp]); uiResolve=null; stopListen();
    }
    if(s!==sess)throw new Abort();
    if(res.retry){ fails=0; continue; }
    if(res.svcTap){ setChoices(null); setHints(null); return res; }
    if(res.err){
      if(['not-allowed','service-not-allowed','audio-capture'].includes(res.err)){ OOS.show('microphone: '+res.err); micOK=false; lastErr=res.err; continue; }   // voice kiosk cannot work: Not in service
      if(res.err==='network'&&++netFails>=2){ OOS.show('speech service unreachable'); micOK=false; lastErr=res.err; continue; }
      if(['unsupported','start','language-not-supported','network'].includes(res.err)){ micOK=false; lastErr=res.err; refreshBanner(); continue; }
      if(res.err==='aborted')continue;
      fails++; if(o.giveUp&&fails>=o.giveUp)return GIVEUP; if(fails<3)await say(fails===2?REPROMPT2:REPROMPT,o.code); else {setSay(t(REPROMPT2)); setOrb('');} continue; }
    const alts=res.alts||[res.text]; const tx={text:res.text,alts};
    if(!o.parts&&res.text!==undefined){ const cmd=detectCommand(alts);   /* works at any question */
      if(cmd){
        if(cmd==='restart'){ $('#restartBtn').click(); throw new Abort(); }
        if(cmd==='back'&&o.canBack)throw new Back();
        if(cmd==='help'){ await say(HELP,o.code); if(o.ex)await say(L('For example: '+t(o.ex),'उदाहरण: '+t(o.ex),'ఉదాహరణ: '+t(o.ex)),o.code); }
        if(o.prompt)await say(o.prompt,o.code); fails=0; continue; } }
    let out;
    if(o.choices){ out=res.id!==undefined?{ok:true,v:res.id}:matchChoice(tx,o.choices); }
    else { out={ok:false}; for(const a of alts){ out=o.parse({text:a,alts}); if(out.ok)break; } }
    if(out.ok){ setChoices(null); setHints(null); return out.v; }
    fails++; if(o.giveUp&&fails>=o.giveUp)return GIVEUP; await say(out.msg||(fails===2?REPROMPT2:REPROMPT),o.code); if(fails>=2)$('#tin').focus(); }
}

/* ============ flow tracker / stages / panel ============ */
const NODES=[['entry','Citizen enters MeeSeva'],['lang','Select preferred language'],['understand','Understand (citizen speaks)'],['decide','Knows the service name?'],['identified','Correct service identified'],['guide','Guide: eligibility & documents'],['assist','Assist: collect information'],['validate','Validate: check data'],['summary','Generate application summary'],['confirm','Citizen confirms?'],['output','Print form / correct details'],['navigate','Navigate: counter & QR'],['done','Service completed']];
function buildNodes(){ $('#nodes').innerHTML=NODES.map(([id,l])=>`<li id="n-${id}">${l}<em></em></li>`).join(''); }
function mark(id){ let seen=false; NODES.forEach(([n])=>{ const e=$('#n-'+n); e.classList.remove('act','done'); if(n===id){e.classList.add('act');seen=true;} else if(!seen)e.classList.add('done'); }); }
function note(id,x){ const e=$('#n-'+id+' em'); if(e)e.textContent=x; }
function setStage(n){ $('#stages').innerHTML=U.stages.map((s,i)=>`<div class="stg ${i+1<n?'done':i+1===n?'act':''}"><i>${i+1<n?'✓':'0'+(i+1)}</i><span>${esc(t(s))}</span></div>`).join(''); }
const panel=h=>{$('#panel').innerHTML=h;};
function applyLang(){ document.documentElement.lang=lang; $('#langBtn').textContent='🌐 '+LANGS[lang].n; $('#tag').textContent=t(U.tag); $('#foot').textContent=t(U.disc); }

function panelUnderstand(){ panel(`<h3>${esc(t(U.svcTitle))}</h3><div class="svcs">
 <button class="svc" data-s="aadhaar"><span class="ic">🪪</span><b>${esc(t(SVCN.aadhaar))}</b><small>${esc(t(U.aadh_s))}</small></button>
 <button class="svc" data-s="ration"><span class="ic">🍚</span><b>${esc(t(SVCN.ration))}</b><small>${esc(t(U.rat_s))}</small></button>
 <button class="svc" data-s="pan"><span class="ic">💳</span><b>${esc(t(SVCN.pan))}</b><small>${esc(t(U.pan_s))}</small></button></div>`);
 document.querySelectorAll('.svc').forEach(b=>b.onclick=()=>pushUI({svcTap:b.dataset.s})); }
function panelGuide(){ const g=GUIDE[st.svc+':'+st.act];
  panel(`<h3>${esc(t(U.guideH))} · ${esc(t(SVCN[st.svc]))} — ${esc(t(ACTN[st.act][st.svc]))}</h3>
  <b>${esc(t(U.docsH))}</b><ul class="docs">${g.docs.map(d=>`<li>${esc(t(d.t))}</li>`).join('')}</ul>
  <div class="kv"><b>${esc(t(U.fee))}</b><span>${esc(t(g.fee))}</span></div>
  <div class="kv"><b>${esc(t(U.nxt))}</b><span>${esc(t(g.next))}</span></div>
  <div class="note">${esc(t(U.src))}: ${g.srcs.map(esc).join(' · ')}</div>`); }
function panelFields(cur,editable){ const rows=st.plan.filter(id=>!(id==='newvalue'&&st.data.a_field==='bio')).map(id=>{
    const has=st.data[id]!==undefined; const d=slotDef(id);
    return `<tr class="${id===cur?'cur':''} ${has?'':'pend'} ${editable?'fx':''}" data-id="${id}"><td>${esc(t(d.label))}</td><td>${has?esc(fmt(id,st.data[id])):'…'}</td></tr>`; }).join('');
  return `<table class="f">${rows}</table>`; }
function panelAssist(cur){ panel(`<h3>${esc(t(U.assistH))} · ${esc(t(SVCN[st.svc]))}</h3>${panelFields(cur)}`); }

/* ============ validation ============ */
function validate(){ const out=[]; const d=st.data;
  const need=st.plan.filter(id=>!(id==='newvalue'&&d.a_field==='bio')); const filled=need.filter(id=>d[id]!==undefined&&d[id]!=='').length;
  out.push({k:filled===need.length?'ok':'warn',m:L(`All ${need.length} mandatory fields are filled`,`सभी ${need.length} ज़रूरी विवरण भरे हैं`,`అన్ని ${need.length} తప్పనిసరి వివరాలు నింపబడ్డాయి`)});
  for(const id of ['aadhaar_no','head_aadhaar']) if(d[id]){ out.push({k:'ok',m:L('Aadhaar number format is valid (12 digits)','आधार नंबर का प्रारूप सही है (12 अंक)','ఆధార్ నంబర్ ఫార్మాట్ సరైనది (12 అంకెలు)')});
    out.push(verhoeff(d[id])?{k:'ok',m:L('Aadhaar checksum verified','आधार चेकसम सत्यापित','ఆధార్ చెక్‌సమ్ ధృవీకరించబడింది')}:{k:'warn',m:L('Aadhaar checksum does not match – please re-check the digits','आधार चेकसम मेल नहीं खाता – कृपया अंक दोबारा जाँचें','ఆధార్ చెక్‌సమ్ సరిపోలలేదు – అంకెలను మళ్లీ సరిచూడండి')}); }
  if(d.pincode)out.push({k:'ok',m:L('PIN code is valid (6 digits)','पिन कोड सही है (6 अंक)','పిన్ కోడ్ సరైనది (6 అంకెలు)')});
  if(d.mobile)out.push({k:'ok',m:L('Mobile number is valid (10 digits)','मोबाइल नंबर सही है (10 अंक)','మొబైల్ నంబర్ సరైనది (10 అంకెలు)')});
  if(d.pan_no){ out.push({k:'ok',m:L('PAN format is valid (AAAAA9999A)','पैन का प्रारूप सही है (AAAAA9999A)','పాన్ ఫార్మాట్ సరైనది (AAAAA9999A)')});
    if(!'ABCFGHLJPT'.includes(d.pan_no[3]))out.push({k:'warn',m:L('4th letter of PAN is not a valid holder-type code – please re-check','पैन का चौथा अक्षर मान्य धारक-प्रकार कोड नहीं है – कृपया जाँचें','పాన్ 4వ అక్షరం చెల్లుబాటు అయ్యే హోల్డర్ కోడ్ కాదు – సరిచూడండి')}); }
  if(d.dob){ const a=ageOf(d.dob);
    if(st.svc==='aadhaar'&&st.act==='new'&&a<5)out.push({k:'info',m:L('Applicant is below 5: Baal Aadhaar – no fingerprints or iris; a parent must come with their Aadhaar','आवेदक 5 वर्ष से छोटा है: बाल आधार – उंगलियों के निशान/आइरिस नहीं; माता-पिता आधार के साथ आएँ','దరఖాస్తుదారు 5 ఏళ్లలోపు: బాల ఆధార్ – వేలిముద్రలు/కనుపాపలు లేవు; తల్లిదండ్రులు ఆధార్‌తో రావాలి')});
    if(st.svc==='pan'&&st.act==='new'&&a<18)out.push({k:'info',m:L('Applicant is a minor: a parent or guardian must apply on their behalf','आवेदक नाबालिग है: माता-पिता या अभिभावक को उनकी ओर से आवेदन करना होगा','దరఖాస్తుదారు మైనర్: తల్లిదండ్రులు లేదా సంరక్షకులు వారి తరఫున దరఖాస్తు చేయాలి')});
    if(a>=0)out.push({k:'ok',m:L(`Date of birth is valid (age ${a})`,`जन्म तिथि सही है (आयु ${a})`,`పుట్టిన తేదీ సరైనది (వయస్సు ${a})`)}); }
  if(st.svc==='pan')out.push({k:'info',m:L('Your name must match Aadhaar exactly','आपका नाम आधार से हू-बहू मेल खाना चाहिए','మీ పేరు ఆధార్‌తో ఖచ్చితంగా సరిపోలాలి')});
  if(st.svc==='ration'&&st.act==='new')out.push({k:'info',m:L('Aadhaar of every family member is needed at the counter','काउंटर पर परिवार के हर सदस्य का आधार चाहिए','కౌంటర్ వద్ద కుటుంబంలో ప్రతి సభ్యుని ఆధార్ కావాలి')});
  out.push({k:'info',m:L('Carry the original documents listed in the guide','गाइड में बताए मूल दस्तावेज़ साथ लाएँ','గైడ్‌లో చెప్పిన అసలు పత్రాలు తీసుకురండి')});
  return out; }
function panelValidate(res){ panel(`<h3>${esc(t(U.validH))}</h3>${res.map(r=>`<div class="ck ${r.k}">${r.k==='ok'?'✅':r.k==='warn'?'⚠️':'ℹ️'}<span>${esc(t(r.m))}</span></div>`).join('')}`); }
const slipDocs=()=>{ const g=GUIDE[st.svc+':'+st.act],k=fieldKey(); return g.docs.filter(d=>!d.f||d.f.includes(k)); };
function panelSummary(){ const g=GUIDE[st.svc+':'+st.act];
  panel(`<h3>${esc(t(U.sumH))}</h3><div style="margin-bottom:8px"><span class="tag">${esc(t(SVCN[st.svc]))}</span> <span class="tag" style="background:var(--grn)">${esc(t(ACTN[st.act][st.svc]))}</span></div>
  ${panelFields(null,true)}<div class="note">${esc(t(U.tapEdit))}</div>
  <b>${esc(t(U.docsH))}</b><ul class="docs">${slipDocs().map(d=>`<li>${esc(t(d.t))}</li>`).join('')}</ul>
  <div class="kv"><b>${esc(t(U.fee))}</b><span>${esc(t(g.fee))}</span></div>`);
  document.querySelectorAll('tr.fx').forEach(r=>r.onclick=()=>pushUI({id:r.dataset.id})); }

/* ============ token, QR, slip ============ */
function nextToken(){ let n=0; try{n=+localStorage.getItem('sv_tok')||0;}catch(e){} n=n%999+1; try{localStorage.setItem('sv_tok',n);}catch(e){} return 'SV-'+String(n).padStart(3,'0'); }
function qrSvg(txt){ try{ const q=qrcode(0,'M'); q.addData(txt); q.make(); return q.createSvgTag(4,0); }catch(e){ return ''; } }
function buildSlip(){ const g=GUIDE[st.svc+':'+st.act]; const now=new Date();
  const when=now.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
  const rows=st.plan.filter(id=>!(id==='newvalue'&&st.data.a_field==='bio')).map(id=>`<tr><td>${esc(SL[id]?SL[id].label.en:'New value')}</td><td>${esc(fmt(id,st.data[id]))}</td></tr>`).join('');
  st.qrText=['SEVAVAANI',st.token,st.svc.toUpperCase()+'-'+st.act.toUpperCase(),'C'+COUNTER[st.svc],now.toISOString().slice(0,16)].join('|');
  st.qr=qrSvg(st.qrText);
  $('#slip').innerHTML=`<div class="h"><div><h2>SevaVaani – Application Summary</h2><div>Pre-filled by voice assistant · for the MeeSeva counter officer</div></div><div style="text-align:right"><b style="font-size:18px">${esc(st.token)}</b><br>${esc(when)}</div></div>
  <table><tr><td>Service</td><td>${esc(SVCN[st.svc].en)} — ${esc(ACTN[st.act][st.svc].en)}</td></tr>${rows}</table>
  <div class="row"><div style="flex:1"><b>Documents to carry (originals)</b><ul>${slipDocs().map(d=>`<li>${esc(d.t.en)}</li>`).join('')}</ul><b>Fee:</b> ${esc(g.fee.en)}<br><b>Next:</b> ${esc(g.next.en)}</div>
  <div style="text-align:center"><div class="cn">COUNTER ${COUNTER[st.svc]}</div><div class="qr" style="margin:8px auto 0">${st.qr}</div><small>${esc(st.token)}</small><br><small>Token only – no personal data</small></div></div>
  <div class="dis">This is a pre-filled summary generated by a demo voice assistant to help the counter officer. It is NOT an official UIDAI / Income Tax / Civil Supplies form. Fees and rules are as published by the respective departments and must be verified at the counter.</div>`; }
function doPrint(){ if(PARAMS.get('print')==='0')return; try{window.print();}catch(e){} }

/* ============ phrases ============ */
const P={
 greet:[{t:'Welcome to MeeSeva. I am SevaVaani. Please say your language.',c:'en-IN'},{t:'कृपया अपनी भाषा बोलिए।',c:'hi-IN'},{t:'దయచేసి మీ భాష చెప్పండి.',c:'te-IN'}],
 understand:L('Tell me what you need today. You can say the service name, or simply describe your problem in your own words.','आज आपको क्या चाहिए, बताइए। आप सेवा का नाम बोल सकते हैं, या अपनी समस्या अपने शब्दों में बता सकते हैं।','ఈ రోజు మీకు ఏమి కావాలో చెప్పండి. సేవ పేరు చెప్పవచ్చు, లేదా మీ సమస్యను మీ మాటల్లో చెప్పండి.'),
 hints:{en:['I want a new PAN card','My name is wrong on my Aadhaar card','My family needs a ration card','I want to file income tax but I have no tax number'],
  hi:['मुझे नया पैन कार्ड चाहिए','मेरे आधार कार्ड में नाम गलत है','मेरे परिवार को राशन कार्ड चाहिए','मुझे इनकम टैक्स भरना है पर मेरे पास कोई नंबर नहीं है'],
  te:['నాకు కొత్త పాన్ కార్డు కావాలి','నా ఆధార్ కార్డులో పేరు తప్పుగా ఉంది','మా కుటుంబానికి రేషన్ కార్డు కావాలి','నా రేషన్ కార్డులో చిరునామా మార్చాలి']},
 noProb:L("No problem — you don't need to know the service name. I will find the right one for you.","कोई बात नहीं — आपको सेवा का नाम जानने की ज़रूरत नहीं। मैं आपके लिए सही सेवा ढूँढ लूँगा।","సమస్య లేదు — సేవ పేరు తెలియాల్సిన అవసరం లేదు. మీకు సరైన సేవను నేను కనుగొంటాను."),
 notSure:L('Sorry, I could not tell which service you need. In this demo I can help with Aadhaar, Ration card and PAN card. Which one do you need?','माफ़ कीजिए, मैं समझ नहीं पाया कि आपको कौन सी सेवा चाहिए। इस डेमो में मैं आधार, राशन कार्ड और पैन कार्ड में मदद कर सकता हूँ। आपको कौन सी चाहिए?','క్షమించండి, మీకు ఏ సేవ కావాలో నాకు అర్థం కాలేదు. ఈ డెమోలో ఆధార్, రేషన్ కార్డు, పాన్ కార్డులో సహాయం చేయగలను. మీకు ఏది కావాలి?'),
 askAct:s=>L(`Is this a new ${SVCN[s].en} application, or a correction or update to an existing one?`,`क्या यह नया ${SVCN[s].hi} आवेदन है, या मौजूदा कार्ड में सुधार या अपडेट?`,`ఇది కొత్త ${SVCN[s].te} దరఖాస్తా, లేక ఉన్న కార్డులో సవరణ లేదా అప్‌డేటా?`),
 confirmSvc:(s,a)=>L(`I understood: ${SVCN[s].en}, ${ACTN[a][s].en}. Is that correct?`,`मैंने समझा: ${SVCN[s].hi}, ${ACTN[a][s].hi}। क्या यह सही है?`,`నాకు అర్థమైంది: ${SVCN[s].te}, ${ACTN[a][s].te}. ఇది సరైనదేనా?`),
 readBack:(l,v)=>L(`${l}: ${v}. Is that correct?`,`${l}: ${v}। क्या यह सही है?`,`${l}: ${v}. ఇది సరైనదేనా?`),
 reask:L('Okay, let me ask again.','ठीक है, दोबारा पूछता हूँ।','సరే, మళ్లీ అడుగుతాను.'),
 retry:L("Let's try again.","चलिए दोबारा कोशिश करते हैं।","మళ్లీ ప్రయత్నిద్దాం."),
 startAsk:L('Now I will ask a few questions to fill in your application. You can also tap any option or type.','अब मैं आपका आवेदन भरने के लिए कुछ सवाल पूछूँगा। आप विकल्प दबा सकते हैं या टाइप भी कर सकते हैं।','ఇప్పుడు మీ దరఖాస్తును నింపడానికి కొన్ని ప్రశ్నలు అడుగుతాను. మీరు ఎంపికలను నొక్కవచ్చు లేదా టైప్ కూడా చేయవచ్చు.'),
 gotIt:L('Got it.','ठीक है।','సరే.'),
 valOk:L('I checked your details. Everything looks complete.','मैंने आपका विवरण जाँचा। सब कुछ पूरा दिख रहा है।','మీ వివరాలను పరిశీలించాను. అన్నీ పూర్తిగా ఉన్నాయి.'),
 valWarn:n=>L(`I checked your details. ${n} item needs your attention. Please see the screen.`,`मैंने आपका विवरण जाँचा। ${n} बात पर आपका ध्यान चाहिए। कृपया स्क्रीन देखें।`,`మీ వివరాలను పరిశీలించాను. ${n} విషయంపై మీ దృష్టి అవసరం. దయచేసి స్క్రీన్ చూడండి.`),
 summary:(s,a,n)=>L(`Here is your application summary for ${SVCN[s].en}, ${ACTN[a][s].en}. Applicant: ${n}. Please check all details on the screen. Do you confirm the application?`,`यह ${SVCN[s].hi}, ${ACTN[a][s].hi} का आपका आवेदन सारांश है। आवेदक: ${n}। कृपया स्क्रीन पर सभी विवरण जाँचिए। क्या आप आवेदन की पुष्टि करते हैं?`,`ఇది ${SVCN[s].te}, ${ACTN[a][s].te} కోసం మీ దరఖాస్తు సారాంశం. దరఖాస్తుదారు: ${n}. దయచేసి స్క్రీన్‌పై అన్ని వివరాలను చూడండి. మీరు దరఖాస్తును నిర్ధారిస్తున్నారా?`),
 whichFix:L('Which detail would you like to correct? Say it, or tap it on the screen.','आप कौन सा विवरण सुधारना चाहते हैं? बोलिए, या स्क्रीन पर दबाइए।','మీరు ఏ వివరాన్ని సవరించాలనుకుంటున్నారు? చెప్పండి, లేదా స్క్రీన్‌పై నొక్కండి.'),
 printing:L('Thank you. I am printing your completed application form.','धन्यवाद। मैं आपका पूरा किया हुआ आवेदन फ़ॉर्म प्रिंट कर रहा हूँ।','ధన్యవాదాలు. మీ పూర్తి చేసిన దరఖాస్తు ఫారాన్ని ప్రింట్ చేస్తున్నాను.'),
 navigate:n=>L(`Please take your documents and proceed to Counter ${n}. Show this pre-filled application to the officer.`,`कृपया अपने दस्तावेज़ लेकर काउंटर ${n} पर जाइए। अधिकारी को यह भरा हुआ आवेदन दिखाइए।`,`దయచేసి మీ పత్రాలతో కౌంటర్ ${n} వద్దకు వెళ్లండి. అధికారికి ఈ ముందుగా నింపిన దరఖాస్తును చూపించండి.`),
 done:L('Service completed. Thank you for using SevaVaani.','सेवा पूर्ण हुई। सेवावाणी का उपयोग करने के लिए धन्यवाद।','సేవ పూర్తయింది. సేవావాణిని ఉపయోగించినందుకు ధన్యవాదాలు.')
};

/* ============ the journey (follows the flow chart) ============ */
let st=null, idleT=null;
LANGCH.find(c=>c.id==='en').syn.push('angrezi','angrezee','ingleesh','inglis');
LANGCH.find(c=>c.id==='hi').syn.push('hindi mein','hindi me','hindee','hindhi');
LANGCH.find(c=>c.id==='te').syn.push('telgu','telegu','tellugu','telugulo','telugu lo','తెలుగులో','तेलुगु','तेलुगू');
async function journey(){ const s=++sess; clearTimeout(idleT);
  st={svc:null,act:null,data:{},plan:[]}; lang='en'; voiceMissing=false; applyLang(); buildNodes(); setChoices(null); setHints(null); setType(false); banner(''); $('#slip').innerHTML='';
  try{
    /* 01 ENTRY */
    setStage(1); mark('entry'); panelUnderstand(); mark('lang');
    lang=await ask({parts:P.greet,choices:LANGCH,earlyListen:true,srSeq:['en-IN','hi-IN','te-IN']}); applyLang();
    voiceMissing=!!(synth&&voices.length&&!pickVoice(LANGS[lang].sr)); refreshBanner();
    /* understand + identify */
    let svc=null,act=null,branch='yes';
    while(true){
      setStage(1); mark('understand'); panelUnderstand();
      const raw=await ask({prompt:P.understand,input:'text',hints:P.hints[lang],hintsClick:true,
        parse:tx=>({ok:true,v:tx}), choices:null});
      let r=raw;
      setStage(2); mark('decide');
      if(r&&r.svcTap){ svc=r.svcTap; act=null; branch='yes'; }
      else { const c=classify(r.alts||[r.text]); svc=c.svc; act=c.act; branch=c.direct?'yes':'no'; }
      if(!svc){ branch='no'; note('decide','NO – describes the problem'); await say(P.notSure); svc=await ask({choices:SVCCH}); act=null; }
      else { note('decide',branch==='yes'?'YES – knows the service':'NO – describes the problem'); if(branch==='no')await say(P.noProb); }
      if(!act){ act=await ask({prompt:P.askAct(svc),choices:ACTCH(svc)}); }
      mark('identified');
      const ok=await ask({prompt:P.confirmSvc(svc,act),choices:YN});
      if(ok==='yes')break; await say(P.retry);
    }
    st.svc=svc; st.act=act; st.plan=PLAN[svc+':'+act];
    /* 03 APPLICATION PREPARATION – GUIDE */
    setStage(3); mark('guide'); panelGuide(); await say(GUIDE[svc+':'+act].say);
    /* ASSIST */
    mark('assist'); await say(P.startAsk);
    for(let i=0;i<st.plan.length;i++){ const id=st.plan[i];
      if(id==='newvalue'&&st.data.a_field==='bio'){st.data.newvalue=null;continue;}
      try{ await collect(id,i>0); }catch(e){ if(e instanceof Back){ i=Math.max(-1,i-2); continue; } throw e; } }
    /* VALIDATE + 04 CONFIRMATION */
    while(true){
      setStage(3); mark('validate'); const res=validate(); panelValidate(res); const w=res.filter(r=>r.k==='warn').length;
      await say(w?P.valWarn(w):P.valOk); await sleep(600);
      setStage(4); mark('summary'); panelSummary();
      const nm=st.data.name||st.data.head||''; await say(P.summary(svc,act,nm));
      mark('confirm'); let yn=await ask({choices:YN,input:false}), pick=null;
      if(yn!=='yes'&&yn!=='no'){ pick=yn; yn='no'; }
      if(yn==='yes'){ note('confirm','YES → print form'); break; }
      note('confirm','NO → correct details'); mark('output'); note('output','Correct details → assistant');
      if(!pick){ await say(P.whichFix);
        const fchoices=st.plan.filter(id=>!(id==='newvalue'&&st.data.a_field==='bio')).map(id=>({id,label:slotDef(id).label,syn:fieldSyn(id)}));
        pick=await ask({choices:fchoices,input:false}); }
      mark('assist'); setStage(3); await collect(pick);
      if(pick==='a_field'||pick==='p_field'){ if(st.data.a_field==='bio')st.data.newvalue=null; else await collect('newvalue'); }
    }
    /* OUTPUT */
    mark('output'); note('output','Print completed form'); st.token=nextToken(); buildSlip();
    await say(P.printing); doPrint();
    /* 05 FINAL DESTINATION */
    setStage(5); mark('navigate'); renderNavigate(); await say(P.navigate(COUNTER[svc]));
    mark('done'); setStage(6); renderNavigate(true); await say(P.done); mark('_');
    idleT=setTimeout(()=>{ if(s===sess)resetToWelcome(); },60000);
  }catch(e){ if(!(e instanceof Abort))console.error(e); }
}
const XSYN={house:['house','street','door','मकान','घर','गली','ఇల్లు','ఇంటి','వీధి'],locality:['village','town','locality','area','गाँव','शहर','గ్రామం','పట్టణం'],district:['district','जिला','ज़िला','జిల్లా'],state:['state','राज्य','రాష్ట్రం'],pincode:['pin','pincode','postal','पिन','పిన్']};
function fieldSyn(id){ const x={name:['name','नाम','పేరు'],head:['head','name','मुखिया','नाम','పెద్ద','పేరు'],father:['father','पिता','తండ్రి'],dob:['birth','dob','date','जन्म','పుట్టిన','తేదీ'],gender:['gender','लिंग','లింగం'],mobile:['mobile','phone','मोबाइल','फोन','మొబైల్','ఫోన్'],address:['address','पता','చిరునామా'],aadhaar_no:['aadhaar','aadhar','आधार','ఆధార్'],head_aadhaar:['aadhaar','aadhar','आधार','ఆధార్'],a_field:['update','detail','अपडेट','विवरण','అప్‌డేట్','వివరం'],p_field:['correct','detail','सुधार','विवरण','సవరణ','వివరం'],newvalue:['new','नया','కొత్త'],pan_no:['pan','पैन','పాన్'],members:['members','family','सदस्य','కుటుంబ','సభ్యులు'],rc_no:['ration','card number','राशन','రేషన్'],rc_change:['change','add','remove','बदलाव','సవరణ','మార్పు'],rc_detail:['detail','reason','विवरण','कारण','వివరాలు','కారణం']};
  return (XSYN[id]||x[id]||[id]).concat(id==='name'||id==='head'?[]:[]); }
function spokenOf(id,v){ const f=st.data.a_field||st.data.p_field;
  if(id==='dob'||(id==='newvalue'&&f==='dob')){ try{return new Date(v+'T00:00:00Z').toLocaleDateString(LANGS[lang].sr,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});}catch(e){} }
  if(['mobile','aadhaar_no','head_aadhaar','pincode','pan_no','rc_no'].includes(id)||(id==='newvalue'&&f==='mobile'))return speakDigits(v,lang);
  return fmt(id,v); }
/* high-risk answers (names, date of birth, mobile, PIN, ID numbers) are read back and confirmed; the rest are checked on the review screen */
const CONFIRM=new Set(['name','head','dob','mobile','pincode','aadhaar_no','head_aadhaar','pan_no','rc_no']);
const needsConfirm=id=>CONFIRM.has(id)||(id==='newvalue'&&['name','dob','mobile'].includes(st.data.a_field||st.data.p_field));
/* every answer is read back and must be confirmed (yes) before the next question; "no" asks only this field again */
const DS={step:L("Let us do it step by step.","चलिए, एक-एक करके पूछते हैं।","సరే, ఒక్కొక్కటిగా అడుగుతాను."),
 day:L("Which day of the month? For example, say seventeen.","महीने की कौन सी तारीख़? जैसे, सत्रह।","నెలలో ఏ తేదీ? ఉదాహరణకు, పదిహేడు."),
 month:L("Which month? For example, March. You can also tap it.","कौन सा महीना? जैसे, मार्च। आप दबा भी सकते हैं।","ఏ నెల? ఉదాహరణకు, మార్చి. మీరు నొక్కవచ్చు కూడా."),
 year:L("Which year? Say it digit by digit, for example two zero zero seven.","कौन सा साल? अंक-अंक बोलिए, जैसे दो शून्य शून्य सात।","ఏ సంవత్సరం? అంకెలను ఒక్కొక్కటిగా చెప్పండి, ఉదాహరణకు రెండు సున్నా సున్నా ఏడు.")};
/* date fallback: day, then month, then year (easier than one long sentence in a noisy hall) */
async function dateStepByStep(){ await say(DS.step);
  const part=(q,fn,o)=>ask({prompt:q,parse:tx=>{const n=fn(tx.text);return n?{ok:true,v:n}:{ok:false,msg:q};},...o});
  for(;;){
    const d=await part(DS.day,parseDayOnly,{numeric:1,input:'tel'});
    const m=await part(DS.month,parseMonthOnly,{srSeq:[LANGS[lang].sr,'en-IN'],hints:MONTHCH[lang],hintsClick:true,input:'text'});
    const y=await part(DS.year,parseYearOnly,{numeric:1,input:'tel'});
    const r=buildDate(d,m,y); if(r)return r.iso; await say(E.dob); } }
async function collect(id,canBack){ const d=slotDef(id); panelAssist(id);
  for(;;){
    const isDob=id==='dob'||(id==='newvalue'&&(st.data.a_field==='dob'||st.data.p_field==='dob'));
    let v=await ask({prompt:d.q,choices:d.choices,parse:d.parse,numeric:d.numeric,ex:d.ex,input:d.choices?false:(d.input||'text'),
      canBack, giveUp:isDob?2:0, srSeq:isDob&&lang!=='en'?[LANGS[lang].sr,'en-IN']:undefined});
    if(v===GIVEUP)v=await dateStepByStep();
    st.data[id]=v;
    if(!needsConfirm(id))break;
    const yn=await ask({prompt:P.readBack(t(d.label),spokenOf(id,v)),choices:YN,input:false,canBack});
    if(yn==='yes')break;
    delete st.data[id]; await say(P.reask);
  }
  panelAssist(null); }
function renderNavigate(done){ const c=COUNTER[st.svc];
  panel(`<div id="counterBox"><div class="cnum"><small>${esc(t(U.counter))}</small>${c}</div>
  <div id="qr">${st.qr||''}</div><div><span class="tag">${esc(t(U.token))}: ${esc(st.token)}</span></div>
  <p style="color:var(--mut);margin:8px 0">${esc(t(SVCN[st.svc]))} — ${esc(t(ACTN[st.act][st.svc]))}</p>
  ${done?`<div class="fin">✔ ${esc(t(U.completed))}</div>
  <button class="pbtn sec" id="pa">🖨 ${esc(t(U.printAgain))}</button><button class="pbtn" id="nx">${esc(t(U.next))} →</button>`:''}</div>`);
  if(done){ $('#pa').onclick=()=>{try{window.print();}catch(e){}}; $('#nx').onclick=resetToWelcome; } }

/* ============ app chrome ============ */
function resetToWelcome(){ sess++; clearTimeout(idleT); try{synth&&synth.cancel();}catch(e){} stopListen(); if(uiResolve){const r=uiResolve;uiResolve=null;r({retry:true});} queued=null; curSpeak=null; $('#welcome').style.display='flex'; setOrb(''); }
$('#start').onclick=()=>{ $('#welcome').style.display='none'; try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{});}catch(e){} journey(); };
$('#restartBtn').onclick=()=>{ sess++; try{synth&&synth.cancel();}catch(e){} stopListen(); if(uiResolve){const r=uiResolve;uiResolve=null;r({retry:true});} queued=null; journey(); };
$('#fsBtn').onclick=()=>{ const e=document.documentElement; if(!document.fullscreenElement)(e.requestFullscreen||e.webkitRequestFullscreen||(()=>{})).call(e); else document.exitFullscreen&&document.exitFullscreen(); };
$('#flowBtn').onclick=()=>$('#trace').classList.toggle('show');
$('#langBtn').onclick=()=>{ const o=['en','hi','te']; lang=o[(o.indexOf(lang)+1)%3]; applyLang(); };
if(inFrame&&SR){ const w=$('#wwarn'); w.style.display='block'; w.textContent='This page is inside a preview frame, which blocks the microphone. Open your hosted https link (e.g. Netlify) directly in Chrome.'; }
if(!SR){ const w=$('#wwarn'); w.style.display='block'; w.textContent='Voice input needs Google Chrome (Android / desktop) or Microsoft Edge. You can still use the buttons and the type box.'; }
buildNodes(); setStage(1); applyLang();
/* reached only if every line above ran: hide the not-in-service screen (?oos=1 keeps it for staff tests) */
if(PARAMS.get('oos')==='1')OOS.show('forced by ?oos=1 (staff test)'); else OOS.hide();
