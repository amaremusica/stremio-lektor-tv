/* Głos: pobiera nagrania z programu pomocniczego na telewizorze (service.js) i odtwarza je. */
(function(root){'use strict';
var AC=root.AudioContext||root.webkitAudioContext,ac=null;
// gdzie w nagraniu zaczyna się i kończy mowa (sekundy); ciszę na brzegach pomijamy
root.LektorCisza=function(d,rate){var n=Math.max(1,Math.round(rate/100)),a=-1,b=-1;for(var i=0;i+n<=d.length;i+=n){var m=0;for(var j=i;j<i+n;j++){var x=d[j]<0?-d[j]:d[j];if(x>m)m=x;}if(m>0.01){if(a<0)a=i;b=i+n;}}
 return a<0?null:{from:Math.max(0,a/rate-0.03),to:Math.min(d.length/rate,b/rate+0.08)};};
function edges(blob,cb){if(!AC||!blob.arrayBuffer)return cb(null);var over=false;function fin(x){if(!over){over=true;cb(x);}}setTimeout(function(){fin(null);},1500);
 try{ac=ac||new AC();blob.arrayBuffer().then(function(b){return ac.decodeAudioData(b);}).then(function(x){fin(root.LektorCisza(x.getChannelData(0),x.sampleRate));}).catch(function(){fin(null);});}catch(e){fin(null);}}
root.LektorGlos=function(base,onErr){var m={},order=[];
 function drop(){while(order.length>12){var k=order.shift(),e=m[k];if(e&&e.playing){order.push(k);return;}if(e&&e.url)URL.revokeObjectURL(e.url);delete m[k];}}
 function load(t){var e=m[t]={state:'pending',at:Date.now(),tries:(m[t]&&m[t].tries||0)+1};if(order.indexOf(t)<0)order.push(t);drop();
  function bad(why){if(m[t]!==e)return;e.state=e.tries<2?'retry':'error';e.at=Date.now();onErr&&onErr(String(why));}
  fetch(base+'/glos',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({t:t})}).then(function(r){if(!r.ok)throw new Error('głos HTTP '+r.status);return r.blob();}).then(function(b){if(m[t]!==e)return;
   if(!b.size)throw new Error('pusty głos');e.url=URL.createObjectURL(b);var a=e.audio=new Audio();a.preload='auto';
   a.onloadedmetadata=function(){var full=isFinite(a.duration)?a.duration:0;edges(b,function(x){e.from=x?x.from:0;e.to=x?x.to:0;e.dur=x?x.to-x.from:full;e.state='ready';});};a.onerror=function(){bad('odtwarzacz '+(a.error&&a.error.code));};a.src=e.url;}).catch(function(x){bad(x&&x.message||x);});}
 return{reset:function(){order=order.filter(function(k){var e=m[k];if(e&&e.playing)return true;if(e&&e.url)URL.revokeObjectURL(e.url);delete m[k];return false;});},
  prepare:function(t){var e=m[t];if(!e||(e.state==='retry'&&Date.now()-e.at>1500))load(t);},
  state:function(t){var e=m[t];return e?(e.state==='retry'?'pending':e.state):'pending';},
  duration:function(t){return m[t]&&m[t].dur||0;},
  play:function(t,speed,done){var e=m[t],a=e.audio,over=false;var tm=e.to?setInterval(function(){if(a.currentTime>=e.to){a.pause();fin();}},40):0;function fin(){if(over)return;over=true;clearInterval(tm);e.playing=false;a.onended=null;done();}
   e.playing=true;a.currentTime=e.from||0;a.volume=root.Lektor?root.Lektor.loud:1;a.preservesPitch=true;a.playbackRate=speed;a.onended=fin;var p=a.play();if(p&&p.catch)p.catch(function(x){if(!over){onErr&&onErr('play '+x.name);fin();}});
   return{stop:function(){over=true;clearInterval(tm);e.playing=false;a.onended=null;a.pause();}};}};};
})(window);
