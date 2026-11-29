/* "Not in service" screen. Loaded FIRST and depends on nothing else, so it still works if
   every other script fails. It is visible by default; app.js hides it only after a clean boot.
   Touching it speaks the message in Telugu, Hindi and English. Staff test: add ?oos=1 to the URL. */
(function () {
  'use strict';
  var el = document.getElementById('oos'), busy = false;
  var LINES = [
    ['te-IN', 'సేవ అందుబాటులో లేదు. అసౌకర్యానికి క్షమించండి. దయచేసి కౌంటర్ సిబ్బందిని కలవండి.'],
    ['hi-IN', 'सेवा उपलब्ध नहीं है। असुविधा के लिए खेद है। कृपया काउंटर पर कर्मचारी से मिलें।'],
    ['en-IN', 'Not in service. Sorry for the inconvenience. Please meet the counter staff.']
  ];
  function voiceFor(tag) {
    var vs = window.speechSynthesis.getVoices() || [], base = tag.split('-')[0], i;
    for (i = 0; i < vs.length; i++) if (vs[i].lang.replace('_', '-') === tag) return vs[i];
    for (i = 0; i < vs.length; i++) if (vs[i].lang.toLowerCase().indexOf(base) === 0) return vs[i];
    return null;
  }
  function speakAll() {
    var s = window.speechSynthesis;
    if (!s || busy) return;
    busy = true;
    try { s.cancel(); } catch (e) {}
    var i = 0;
    (function next() {
      if (i >= LINES.length) { busy = false; return; }
      var line = LINES[i++], done = false, t;
      var go = function () { if (done) return; done = true; clearTimeout(t); next(); };
      try {
        var u = new SpeechSynthesisUtterance(line[1]);
        u.lang = line[0];
        var v = voiceFor(line[0]); if (v) u.voice = v;
        u.onend = go; u.onerror = go; t = setTimeout(go, 12000);
        s.speak(u);
      } catch (e) { go(); }
    })();
  }
  el.addEventListener('pointerdown', speakAll);
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') speakAll(); });
  window.OOS = {
    show: function (reason) {
      el.classList.add('show');
      document.getElementById('oosReason').textContent = reason ? 'Technical note for staff: ' + reason : '';
      try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
    },
    hide: function () { el.classList.remove('show'); },
    visible: function () { return el.classList.contains('show'); }
  };
  window.addEventListener('error', function (e) { if (e && e.message && !window.OOS.visible()) window.OOS.show(e.message); });
})();
