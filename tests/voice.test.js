// Run: node tests/voice.test.js  (no dependencies)
const assert=require('assert');
const V=require('../voice-utils.js');
let n=0; const ok=(name,f)=>{ f(); n++; };
const dates={
 '17 march 2007':'2007-03-17','17th March 2007':'2007-03-17','17-03-2007':'2007-03-17','17 3 2007':'2007-03-17','17 March 2007 .':'2007-03-17',
 'seventeen march two thousand seven':'2007-03-17','seventeen march two zero zero seven':'2007-03-17','twenty one august nineteen ninety':'1990-08-21','fifteen august nineteen ninety five':'1995-08-15',
 '17 మార్చి 2007':'2007-03-17','17 మార్చ్ 2007':'2007-03-17','౧౭ మార్చి ౨౦౦౭':'2007-03-17','పదిహేడు మార్చి రెండు వేల ఏడు':'2007-03-17','ఇరవై ఒకటి ఆగస్టు రెండు వేల ఐదు':'2005-08-21','పదిహేను ఆగస్టు తొంభై':null,
 '17 मार्च 2007':'2007-03-17','१७ मार्च २००७':'2007-03-17','सत्रह मार्च दो हज़ार सात':'2007-03-17','इक्कीस अगस्त उन्नीस सौ नब्बे':'1990-08-21','सत्रह मार्च रेंडम':null,
 'nonsense':null,'31 february 2000':null,'17 march 2099':null};
for(const [t,e] of Object.entries(dates)) ok(t,()=>{ const r=V.parseDate(t); assert.strictEqual(r?r.iso:null,e,'date: '+t); });
const digits={'nine eight seven six five four three two one zero':'9876543210','double seven':'77','triple nine':'999','डबल सात आठ':'778','డబుల్ ఒకటి రెండు':'112','ఒకటి ఒకటి':'11','वन टू थ्री':'123','सात सात':'77','9 8 7 6 5':'98765'};
for(const [t,e] of Object.entries(digits)) ok(t,()=>assert.strictEqual(V.toDigits(t),e,'digits: '+t));
ok('day',()=>{ assert.strictEqual(V.parseDayOnly('seventeen'),17); assert.strictEqual(V.parseDayOnly('17th'),17); assert.strictEqual(V.parseDayOnly('పదిహేడు'),17); assert.strictEqual(V.parseDayOnly('सत्रह'),17); assert.strictEqual(V.parseDayOnly('ఇరవై ఒకటి'),21); assert.strictEqual(V.parseDayOnly('one seven'),17); assert.strictEqual(V.parseDayOnly('forty'),null); });
ok('month',()=>{ assert.strictEqual(V.parseMonthOnly('March'),3); assert.strictEqual(V.parseMonthOnly('మార్చ్'),3); assert.strictEqual(V.parseMonthOnly('मार्च'),3); assert.strictEqual(V.parseMonthOnly('three'),3); assert.strictEqual(V.parseMonthOnly('12'),12); assert.strictEqual(V.parseMonthOnly('hello'),null); });
ok('month chips parse',()=>{ for(const l of ['en','hi','te']) V.MONTHCH[l].forEach((m,i)=>assert.strictEqual(V.parseMonthOnly(m),i+1,l+' '+m)); });
ok('year',()=>{ assert.strictEqual(V.parseYearOnly('2007'),2007); assert.strictEqual(V.parseYearOnly('two zero zero seven'),2007); assert.strictEqual(V.parseYearOnly('రెండు సున్నా సున్నా ఏడు'),2007); assert.strictEqual(V.parseYearOnly('दो शून्य शून्य सात'),2007); assert.strictEqual(V.parseYearOnly('two thousand seven'),2007); assert.strictEqual(V.parseYearOnly('1850'),null); assert.strictEqual(V.parseYearOnly('2999'),null); });
ok('speak digits',()=>{ assert.strictEqual(V.speakDigits('11','te'),'ఒకటి, ఒకటి'); assert.strictEqual(V.speakDigits('9876','en'),'nine, eight, seven, six'); assert.strictEqual(V.speakDigits('ABCDE1234F','en'),'A, B, C, D, E, one, two, three, four, F'); assert.strictEqual(V.speakDigits('07','hi'),'शून्य, सात'); });
ok('commands',()=>{ const c=t=>V.detectCommand([t]);
  assert.strictEqual(c('repeat'),'repeat'); assert.strictEqual(c('please say that again'),'repeat'); assert.strictEqual(c('go back'),'back'); assert.strictEqual(c('start over'),'restart'); assert.strictEqual(c('help'),'help'); assert.strictEqual(c('I do not know'),'help');
  assert.strictEqual(c('మళ్లీ చెప్పండి'),'repeat'); assert.strictEqual(c('వెనక్కి'),'back'); assert.strictEqual(c('మొదటి నుండి'),'restart'); assert.strictEqual(c('నాకు తెలియదు'),'help');
  assert.strictEqual(c('दोबारा बोलिए'),'repeat'); assert.strictEqual(c('पीछे जाइए'),'back'); assert.strictEqual(c('शुरू से'),'restart'); assert.strictEqual(c('मदद'),'help');
  for(const n of ['help me with a PAN card','I want to start a new PAN card','Lakshmi Devi','Back Kumar','my name is Ramesh','నాకు పాన్ కార్డు కావాలి','मुझे राशन कार्ड चाहिए']) assert.strictEqual(c(n),null,n); });
ok('roman digits',()=>{ assert.strictEqual(V.toDigits('ek do teen char'),'1234'); assert.strictEqual(V.toDigits('okati rendu moodu'),'123'); assert.strictEqual(V.toDigits('dabal saat aath'),'778'); assert.strictEqual(V.toDigits('okati okati'),'11'); });
console.log(n+' tests passed');
