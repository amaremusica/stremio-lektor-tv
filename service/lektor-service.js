/* Lektor PL dla Stremio – program głosu na telewizorze (Node.js, bez zależności).
   127.0.0.1:8098 – głos dla aplikacji.   Sieć domowa :8099 – ustawienia i podgląd zapisu.
   Osobne porty niż w dodatku do YouTube (8096, 8097), wspólny token Home Assistant.
   Token Home Assistant zapisuje się tylko na telewizorze i nigdy nie jest pokazywany. */
(function(){'use strict';
var http=require('http'),https=require('https'),url=require('url'),fs=require('fs'),os=require('os'),crypto=require('crypto');
var env=(typeof process!=='undefined'&&process.env)||{},FILE=env.LEKTOR_CONFIG||'/home/owner/share/lektorPL.json',P1=+(env.LEKTOR_P1||8098),P2=+(env.LEKTOR_P2||8099),NAME=FILE.replace(/\.json$/,''),SETF=NAME+'-ustawienia-stremio.json',GF=NAME+'-google-stremio.json',GF2=NAME+'-google.json';
var ORIGINS=['http://127.0.0.1:8081'].concat(env.LEKTOR_ORIGIN||[]),pin=newPin(),wrong=0,log=[],cfg=null,last='';
// Osobna aplikacja nie ma adresu http: nie podaje go wcale albo przedstawia się jako null, file:// itp.
// Przyjmujemy to tylko od telewizora; strony internetowe zawsze podają swój adres http(s).
function osobna(q){return !/^https?:/i.test(q.headers.origin||'')&&/Tizen/.test(q.headers['user-agent']||'');}
function newPin(){return String(100000+crypto.randomBytes(4).readUInt32BE(0)%900000);}
// ustawienia: [najmniej, najwięcej, domyślnie] w procentach
var RANGE={glos:[80,130,100],nadganianie:[0,50,20],film:[0,100,45],lektor:[30,100,100]},set={};
function clean(o){var r={},k;for(k in RANGE){var v=Math.round(+(o&&o[k]));r[k]=o&&o[k]!==undefined&&o[k]!==''&&isFinite(v)?Math.min(RANGE[k][1],Math.max(RANGE[k][0],v)):(set[k]===undefined?RANGE[k][2]:set[k]);}r.mowa=o&&VOICES[o.mowa]?o.mowa:(set.mowa||'marek');
 // serwer 5.1: pusty = ten sam komputer co Home Assistant
 var a=o&&o.serwer!==undefined?String(o.serwer).trim().replace(/\/+$/,''):null;r.serwer=a===''||/^http:\/\/\d{1,3}(\.\d{1,3}){3}:\d{2,5}$/.test(a||'x')?a:(set.serwer||'');return r;}
// klucz TMDB wklejony na stronie ustawień: tylko w pamięci, do chwili odebrania przez aplikację
var tmdb='';
function serwer(){if(set.serwer)return set.serwer;var h=cfg&&url.parse(cfg.url).hostname;return /^[\d.]+$/.test(h||'')?'http://'+h+':8100':'';}
// głosy: grupa cloud = Home Assistant Cloud, google = Google Cloud w Home Assistant, piper = lokalny
var VOICES={marek:{n:'Marek',g:'cloud',v:'MarekNeural'},zofia:{n:'Zofia',g:'cloud',v:'ZofiaNeural'},agnieszka:{n:'Agnieszka',g:'cloud',v:'AgnieszkaNeural'},piper:{n:'Piper',g:'piper'}};
var GM='Charon Orus Achird Algenib Algieba Alnilam Enceladus Fenrir Iapetus Puck Rasalgethi Sadachbia Sadaltager Schedar Umbriel Zubenelgenubi'.split(' '),GK='Kore Achernar Aoede Autonoe Callirrhoe Despina Erinome Gacrux Laomedeia Leda Pulcherrima Sulafat Vindemiatrix Zephyr'.split(' ');
GM.concat(GK).forEach(function(n){VOICES['g-'+n]={n:n,g:'google',v:'pl-PL-Chirp3-HD-'+n};});
// Google: darmowy jest pierwszy milion znaków miesięcznie, zatrzymujemy się wcześniej. Bez sprawnego licznika Google nie czyta.
var LIMIT=+(env.LEKTOR_LIMIT||900000),gEnt=null,gAt=0;
function month(){return new Date(Date.now()-8*3600000).toISOString().slice(0,7);}
// wspólny limit z dodatkiem do YouTube: liczymy oba pliki; uszkodzony plik = limit wyczerpany
function readCount(f){try{var x=JSON.parse(fs.readFileSync(f,'utf8'));if(!/^\d{4}-\d\d$/.test(x.m)||!(x.n>=0))return LIMIT;return x.m===month()?x.n:0;}catch(e){return e&&e.code==='ENOENT'?0:LIMIT;}}
function count(n){var own=readCount(GF),all=own+readCount(GF2);if(!n)return Math.min(all,LIMIT);if(all+n>LIMIT)return -1;
 try{fs.writeFileSync(GF+'.tmp',JSON.stringify({m:month(),n:own+n}));fs.renameSync(GF+'.tmp',GF);}catch(e){return -1;}return all+n;}
set=clean();
// pierwsze uruchomienie: ustawienia z dodatku do YouTube
try{set=clean(JSON.parse(fs.readFileSync(fs.existsSync(SETF)?SETF:NAME+'-ustawienia.json','utf8')));}catch(e){}
var bad='';function readCfg(){try{var c=JSON.parse(fs.readFileSync(FILE,'utf8'));if(c.token!==bad)cfg=c;}catch(e){}}readCfg();
// zajęty port nie może wywrócić całego TizenBrew; próbujemy przez minutę
function listen(srv,port,host){var n=0;srv.on('error',function(e){if(++n<12)setTimeout(go,5000);else note({port:port,blad:e.code});});function go(){srv.listen(port,host);}go();}
// Plik Samsunga z odtwarzaczem AVPlay: TizenBrew nie daje go stronie aplikacji, a leży na telewizorze.
var WA=null;function webapis(){if(WA)return WA;var P=[env.LEKTOR_WEBAPIS||'/usr/share/webapis/webapis/webapis.js','/usr/share/webapis/webapis.js','/usr/tizen/webapis/webapis/webapis.js','/usr/lib/webapis/webapis/webapis.js'],i,e1=[];
 for(i=0;i<P.length;i++){try{var t=fs.readFileSync(P[i],'utf8');note({webapis:P[i],znaki:t.length,poczatek:t.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').slice(0,160)});return WA=t;}catch(e){e1.push(e.code||String(e.message).slice(0,40));}}
 var d={};['/usr/share','/usr/share/webapis','/usr/lib'].forEach(function(k){try{d[k]=fs.readdirSync(k).filter(function(n){return /webapi|avplay/i.test(n);}).slice(0,6);}catch(e){d[k]=e.code||'?';}});
 note({webapis:'brak',powody:e1,katalogi:d});return 'window.__webapisBrak=1;';}
function note(o){var j=JSON.stringify(o);if(j===last)return;last=j;log.push(new Date().toISOString().slice(11,19)+' '+JSON.stringify(o).slice(0,400));if(log.length>300)log.shift();}
function body(q,cb){var a=[],n=0;q.on('data',function(d){n+=d.length;if(n>16384){q.destroy();return;}a.push(d);});q.on('end',function(){cb(Buffer.concat(a).toString('utf8'));});}
function ha(c,method,path,data,cb){var u=url.parse(c.url),lib=u.protocol==='https:'?https:http,done=false,b=data?JSON.stringify(data):'';function fin(e,s,buf,t){if(done)return;done=true;cb(e,s,buf,t);}
 var h={Authorization:'Bearer '+c.token};if(b){h['Content-Type']='application/json';h['Content-Length']=Buffer.byteLength(b);}
 var r=lib.request({hostname:u.hostname,port:u.port||(u.protocol==='https:'?443:80),path:path,method:method,headers:h},function(s){var a=[];s.on('data',function(d){a.push(d);});s.on('end',function(){fin(null,s.statusCode,Buffer.concat(a),s.headers['content-type']);});s.on('error',fin);});
 r.setTimeout(12000,function(){r.abort();fin(new Error('timeout'));});r.on('error',fin);r.end(b);}
function speak(v,t,cb){ha(cfg,'POST','/api/tts_get_url',{engine_id:v.engine_id,language:v.language,options:v.options||{},message:t,cache:false},function(e,s,b){if(!e&&s===401){bad=cfg&&cfg.token;cfg=null;pin=newPin();wrong=0;note({token:'odrzucony przez Home Assistant'});}if(e||s!==200)return cb(e||new Error('HA '+s));var p;try{p=JSON.parse(b.toString()).path;}catch(x){}
  if(!/^\/api\/tts_proxy\/[\w.\-]+$/.test(p||''))return cb(new Error('zła odpowiedź HA'));ha(cfg,'GET',p,null,function(e2,s2,b2,ct){if(e2||s2!==200||!b2.length)return cb(e2||new Error('nagranie '+s2));cb(null,b2,ct);});});}
// najwyżej dwa nagrania naraz
var queue=[],busy=0;function next(){if(busy>=2||!queue.length)return;var j=queue.shift();busy++;j(function(){busy--;next();});next();}
// czy w Home Assistant jest integracja Google Cloud (nie mylić z Google Translate)
function google(cb){if(!cfg)return cb(null);if(Date.now()-gAt<60000)return cb(gEnt);ha(cfg,'GET','/api/states',null,function(e,s,b){if(!e&&s===200){try{gEnt=(JSON.parse(b.toString()).map(function(x){return x.entity_id;}).filter(function(x){return /^tts\.\w*google\w*$/.test(x)&&!/translate/.test(x);})[0])||null;gAt=Date.now();}catch(x){}}cb(gEnt);});}
function say(k,t,cb){var v=VOICES[k];if(v.g==='piper')return speak({engine_id:'tts.piper',language:'pl_PL'},t,cb);if(v.g==='cloud')return speak({engine_id:'tts.home_assistant_cloud',language:'pl-PL',options:{voice:v.v}},t,cb);
 google(function(id){if(!id)return cb(new Error('brak integracji Google Cloud'));if(count(t.length)<0)return cb(new Error('koniec darmowego limitu Google'));speak({engine_id:id,language:'pl-PL',options:{voice:v.v,preferred_format:'mp3'}},t,cb);});}
// gdy głos zawodzi: Google -> Marek -> Piper; po 3 błędach z rzędu przerwa 30 minut
var fails={},pause={};
function voice(t,cb){queue.push(function(free){if(!cfg){free();return cb(new Error('brak konfiguracji'));}function out(e,b,ct){free();cb(e,b,ct);}
 var c=[set.mowa];if(VOICES[set.mowa].g==='google')c.push('marek');if(set.mowa!=='piper')c.push('piper');
 (function go(i,err){if(i>=c.length)return out(err);var k=c[i],g=VOICES[k].g;if(i<c.length-1&&Date.now()<(pause[g]||0))return go(i+1,err);
  say(k,t,function(e,b,ct){if(!e){fails[g]=0;return out(null,b,ct);}if(!cfg)return out(e);note({glos:VOICES[k].n,blad:e.message});if((fails[g]=(fails[g]||0)+1)>=3&&i<c.length-1){fails[g]=0;pause[g]=Date.now()+30*60000;note({glos:VOICES[c[i+1]].n+' przez 30 minut'});}go(i+1,e);});})(0);});next();}
// próbka głosu dla strony ustawień; zapamiętana, żeby nie zużywać limitu
var demo={};function sample(k,cb){if(demo[k])return cb(null,demo[k].b,demo[k].t);queue.push(function(free){if(!cfg){free();return cb(new Error('brak konfiguracji'));}say(k,'Dzień dobry. Tak będzie brzmiał lektor w Twoich filmach. Czy ten głos Ci odpowiada?',function(e,b,ct){free();if(!e)demo[k]={b:b,t:ct||'audio/mpeg'};cb(e,b,ct||'audio/mpeg');});});next();}
function send(r,s,t,b,h){h=h||{};h['Content-Type']=t;h['Content-Length']=Buffer.byteLength(b);h['Cache-Control']='no-store';r.writeHead(s,h);r.end(b);}
function lan(){var n=os.networkInterfaces(),k,i;for(k in n)for(i=0;i<n[k].length;i++)if(n[k][i].family==='IPv4'&&!n[k][i].internal)return n[k][i].address;return '127.0.0.1';}
var J='application/json';
// ---- aktualizacja aplikacji: paczka z domowego serwera, instalacja przez tryb programisty telewizora (Host PC IP = 127.0.0.1) ----
// Telewizor sam sprawdza podpis: przyjmie tylko paczkę podpisaną tym samym kluczem autora co zainstalowana.
var WER=typeof LEKTOR_WERSJA==='string'?LEKTOR_WERSJA:'0',PAK='/home/owner/share/tmp/sdk_tools/lektor.wgt',akt={trwa:false,stan:''};
function nowsza(a,b){a=String(a).split('.');b=String(b).split('.');for(var i=0;i<3;i++){var d=(+a[i]||0)-(+b[i]||0);if(d)return d>0;}return false;}
function pobierz(adres,max,cb){var done=false,r;function fin(e,b){if(done)return;done=true;cb(e,b);}
 r=http.get(url.parse(adres),function(s){var a=[],n=0;if(s.statusCode!==200){s.resume();return fin(new Error('serwer lektora: '+s.statusCode));}s.on('data',function(d){n+=d.length;if(n>max){r.abort();return fin(new Error('za duży plik'));}a.push(d);});s.on('end',function(){fin(null,Buffer.concat(a));});});
 r.setTimeout(20000,function(){r.abort();fin(new Error('serwer lektora nie odpowiada'));});r.on('error',function(){fin(new Error('serwer lektora nie odpowiada'));});}
function dostepna(cb){var s=serwer();if(!s)return cb(new Error('brak adresu serwera lektora'));pobierz(s+'/apka',4096,function(e,b){if(e)return cb(e);var x;try{x=JSON.parse(b.toString());}catch(f){}
 if(!x||!/^\d+\.\d+\.\d+$/.test(x.wersja||'')||!/^[0-9a-f]{64}$/.test(x.sha256||''))return cb(new Error('na serwerze nie ma aplikacji'));cb(null,x);});}
// minimalny klient SDB (protokół ADB): wysłanie pliku i jedno polecenie
function sdb(gotowe){var k=require('net').connect(+(env.LEKTOR_SDB||26101),'127.0.0.1'),buf=Buffer.alloc(0),nr=0,max=4096,str=null,koniec=false,na=null;
 function zle(m){if(koniec)return;koniec=true;k.destroy();var f=na||gotowe;f(new Error(m));}
 function tx(c,a,b,d){d=d||Buffer.alloc(0);var h=Buffer.alloc(24),n,i,s=0;h.write(c,0,4,'latin1');n=h.readUInt32LE(0);for(i=0;i<d.length;i++)s+=d[i];h.writeUInt32LE(a,4);h.writeUInt32LE(b,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(s%4294967296,16);h.writeUInt32LE((n^0xffffffff)>>>0,20);k.write(Buffer.concat([h,d]));}
 k.setTimeout(90000,function(){zle('telewizor nie odpowiada');});k.on('error',function(e){zle('tryb programisty niedostępny ('+(e.code||'błąd')+')');});k.on('close',function(){zle('telewizor przerwał połączenie');});
 k.on('connect',function(){tx('CNXN',0x01000000,4096,Buffer.from('host::\0'));});
 k.on('data',function(d){buf=Buffer.concat([buf,d]);while(buf.length>=24){var l=buf.readUInt32LE(12);if(buf.length<24+l)return;var c=buf.toString('latin1',0,4),a=buf.readUInt32LE(4),b=buf.readUInt32LE(8),x=buf.slice(24,24+l);buf=buf.slice(24+l);
  if(c==='CNXN'){max=Math.min(a&&b||4096,4096);gotowe(null,{otworz:otworz,koniec:function(){koniec=true;k.destroy();}});continue;}
  if(c==='AUTH')return zle('telewizor wymaga zgody na połączenie');
  if(!str||b!==str.l)continue;
  if(c==='OKAY'){str.r=a;str.kolej();}else if(c==='WRTE'){tx('OKAY',str.l,a);str.dane(x);}else if(c==='CLSE'){tx('CLSE',str.l,a);var s=str;str=null;s.zamkniety();}}});
 function otworz(nazwa,dane,zamkniety,blad){na=blad;var q=[],wolne=false,me={l:++nr,r:0,dane:dane,zamkniety:zamkniety,kolej:function(){wolne=true;dalej();},pisz:function(d){for(var i=0;i<d.length;i+=max)q.push(d.slice(i,i+max));dalej();},zamknij:function(){tx('CLSE',me.l,me.r);}};
  function dalej(){if(wolne&&q.length){wolne=false;tx('WRTE',me.l,me.r,q.shift());}}str=me;tx('OPEN',me.l,0,Buffer.from(nazwa+'\0'));return me;}}
function le(n){var b=Buffer.alloc(4);b.writeUInt32LE(n,0);return b;}
function instaluj(plik,cb){var juz=false;function fin(e,t){if(juz)return;juz=true;cb(e,t);}
 sdb(function(e,c){if(e)return fin(e);var odp=Buffer.alloc(0),s,cel=PAK+','+0x81ed,i,a=[Buffer.concat([Buffer.from('SEND'),le(cel.length),Buffer.from(cel)])];
  for(i=0;i<plik.length;i+=4000){var x=plik.slice(i,i+4000);a.push(Buffer.concat([Buffer.from('DATA'),le(x.length),x]));}a.push(Buffer.concat([Buffer.from('DONE'),le(Math.floor(Date.now()/1000))]));
  function wyslany(){if(s===null)return;s=null;if(odp.toString('latin1',0,4)!=='OKAY'){c.koniec();return fin(new Error('telewizor nie przyjął pliku'));}
   akt.stan='instaluję';note({aktualizacja:'plik na telewizorze, instaluję'});var w='',po=function(){c.koniec();w=w.replace(/\s+/g,' ').trim();note({aktualizacja:'odpowiedź telewizora',tekst:w.slice(-240)});fin(/fail|error|not |invalid/i.test(w)||!/install completed|successfully|key\[end\] val\[ok\]/i.test(w)?new Error('telewizor odrzucił: '+w.slice(-120)):null);};
   setTimeout(function(){c.otworz('shell:0 vd_appinstall LektorSt51 '+PAK,function(d){w+=d.toString('utf8');if(/spend time/.test(w)&&po){var p=po;po=null;p();}},function(){if(po){var p=po;po=null;p();}},fin);},200);}
  s=c.otworz('sync:',function(d){odp=Buffer.concat([odp,d]);if(odp.length>=8&&s){var q=s;q.zamknij();wyslany();}},wyslany,fin);a.forEach(function(x){s.pisz(x);});});}
function aktualizuj(cb){if(akt.trwa)return cb(null,akt.stan);dostepna(function(e,x){if(e)return cb(e);if(!nowsza(x.wersja,WER))return cb(null,'Masz najnowszą wersję: '+WER);
  if(akt.trwa)return cb(null,akt.stan);akt.trwa=true;akt.stan='pobieram '+x.wersja;note({aktualizacja:WER+' -> '+x.wersja});cb(null,'Pobieram wersję '+x.wersja+'. Aplikacja zamknie się sama; potem otwórz ją ponownie.');
  function kon(f){akt.trwa=false;akt.stan=f?'Nie udało się: '+f.message:'Zainstalowano '+x.wersja+'. Zamknij i otwórz aplikację.';note({aktualizacja:akt.stan});}
  pobierz(serwer()+'/apka/plik',30e6,function(f,b){if(f)return kon(f);if(crypto.createHash('sha256').update(b).digest('hex')!==x.sha256)return kon(new Error('plik uszkodzony'));akt.stan='wysyłam do telewizora';instaluj(b,kon);});});}
function wersje(cb){dostepna(function(e,x){cb({wersja:WER,nowa:x&&nowsza(x.wersja,WER)?x.wersja:'',blad:e?e.message:'',trwa:akt.trwa,stan:akt.stan});});}
// szukanie wpisane lub podyktowane na telefonie; aplikacja odbiera je raz
var szukane='',szukaneAt=0;
listen(http.createServer(function(q,r){var o=q.headers.origin;if(ORIGINS.indexOf(o)<0&&!osobna(q)){note({odmowa:String(o).slice(0,60),telewizor:/Tizen/.test(q.headers['user-agent']||'')});return send(r,403,'text/plain','');}var h={'Access-Control-Allow-Origin':o||'*','Vary':'Origin'};
 if(q.method==='OPTIONS'){h['Access-Control-Allow-Headers']='Content-Type';h['Access-Control-Allow-Private-Network']='true';return send(r,204,'text/plain','',h);}
 if(q.method==='GET'&&q.url==='/webapis.js')return send(r,200,'text/javascript; charset=utf-8',webapis(),h);
 if(q.method==='GET'&&q.url==='/stan'){if(!cfg)readCfg();return send(r,200,J,JSON.stringify(cfg?{gotowy:true,serwer:serwer(),ustawienia:set,imie:VOICES[set.mowa].n,adres:'http://'+lan()+':'+P2}:{ustawienia:set,serwer:serwer(),gotowy:false,pin:pin,adres:'http://'+lan()+':'+P2}),h);}
 if(q.method==='GET'&&q.url==='/klucz')return send(r,200,J,JSON.stringify({tmdb:tmdb}),h);
 if(q.method==='POST'&&q.url==='/klucz')return body(q,function(){if(tmdb)note({kluczTMDB:'zapisany w aplikacji'});tmdb='';send(r,204,'text/plain','',h);});
 if(q.method==='GET'&&q.url==='/szukaj'){var fr=Date.now()-szukaneAt<300000?szukane:'';szukane='';return send(r,200,J,JSON.stringify({q:fr}),h);}
 if(q.method==='GET'&&q.url==='/wersja')return wersje(function(x){send(r,200,J,JSON.stringify(x),h);});
 if(q.method==='POST'&&q.url==='/aktualizuj')return body(q,function(){aktualizuj(function(e,m){send(r,200,J,JSON.stringify({tekst:e?'Nie udało się: '+e.message:m}),h);});});
 if(q.method==='POST'&&q.url==='/log')return body(q,function(b){try{note(JSON.parse(b));}catch(e){}send(r,204,'text/plain','',h);});
 if(q.method==='POST'&&q.url==='/glos')return body(q,function(b){var t;try{t=String(JSON.parse(b).t).slice(0,400).trim();}catch(e){}if(!cfg||!t)return send(r,400,'text/plain','',h);
  voice(t,function(e,buf,ct){if(e){note({glosBlad:e.message});return send(r,502,'text/plain','',h);}h['Content-Type']=ct||'audio/mpeg';h['Content-Length']=buf.length;r.writeHead(200,h);r.end(buf);});});
 send(r,404,'text/plain','',h);}),P1,'127.0.0.1');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';';});}
var LABEL={glos:['Szybkość głosu','Zwykłe tempo czytania'],nadganianie:['Nadganianie filmu','O ile lektor może przyspieszyć, gdy nie nadąża. 0% oznacza stałe tempo, ale część zdań może zostać pominięta'],film:['Głośność filmu pod lektorem','Jak głośno słychać oryginał, gdy lektor mówi'],lektor:['Głośność lektora','']};
function opts(a){return a.map(function(k){return '<option value="'+k+'"'+(k===set.mowa?' selected':'')+'>'+VOICES[k].n+'</option>';}).join('');}
function gopts(a){return opts(a.map(function(n){return 'g-'+n;}));}
function sliders(){var h='<label>Głos lektora<select name="mowa"><optgroup label="Home Assistant">'+opts(['marek','zofia','agnieszka','piper'])+'</optgroup><optgroup label="Google, męskie" class="g">'+gopts(GM)+'</optgroup><optgroup label="Google, żeńskie" class="g">'+gopts(GK)+'</optgroup></select><small id="g"></small></label><p><button type="button" id="p">Posłuchaj</button></p>',k;for(k in LABEL)h+='<label>'+LABEL[k][0]+' <output id="o-'+k+'">'+set[k]+'%</output><input type="range" name="'+k+'" min="'+RANGE[k][0]+'" max="'+RANGE[k][1]+'" step="5" value="'+set[k]+'"><small>'+LABEL[k][1]+'</small></label>';return h+'<label>Serwer 5.1<input name="serwer" placeholder="'+esc(cfg?(serwer()||'http://192.168.1.10:8100'):'http://192.168.1.10:8100')+'" value="'+esc(set.serwer||'')+'"><small>Puste pole: ten sam komputer co Home Assistant</small></label>';}
var JS="var f=document.getElementById('u'),s=document.getElementById('s'),t;function save(){var b=[];[].forEach.call(f.querySelectorAll('input,select'),function(i){b.push(i.name+'='+i.value);});fetch('/ustawienia',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:b.join('&')}).then(function(r){s.textContent=r.ok?'Zapisano. Zmiana zadziała od następnego zdania.':'Nie udało się zapisać.';}).catch(function(){s.textContent='Telewizor nie odpowiada.';});}function out(i){var o=document.getElementById('o-'+i.name);if(o)o.textContent=i.value+'%';}f.addEventListener('input',function(e){out(e.target);clearTimeout(t);t=setTimeout(save,300);});document.getElementById('r').addEventListener('click',function(){[].forEach.call(f.querySelectorAll('input,select'),function(i){i.value=D[i.name];out(i);});save();});"
+"var au=new Audio();document.getElementById('p').addEventListener('click',function(){s.textContent='Wczytuję próbkę…';au.src='/probka?'+f.elements.mowa.value;au.defaultPlaybackRate=au.playbackRate=f.elements.glos.value/100;au.play().then(function(){s.textContent='';}).catch(function(e){if(e.name!=='AbortError')s.textContent='Nie udało się odtworzyć tego głosu.';});});"
+"function stan(){fetch('/glosy').then(function(r){return r.json();}).then(function(x){[].forEach.call(f.querySelectorAll('.g'),function(o){o.disabled=!x.google;});document.getElementById('g').textContent=x.google?'Google w tym miesiącu: '+x.znaki.toLocaleString('pl')+' z '+x.limit.toLocaleString('pl')+' znaków. Potem czyta Marek.':'Głosy Google pojawią się po dodaniu integracji Google Cloud w Home Assistant.';}).catch(function(){});}stan();setInterval(stan,15000);";
var JST="var tf=document.getElementById('t'),ts=document.getElementById('ts');function czeka(n){fetch('/klucz').then(function(r){return r.json();}).then(function(x){if(!x.czeka)ts.textContent='Klucz zapisany na telewizorze.';else if(n)setTimeout(function(){czeka(n-1);},2000);else ts.textContent='Klucz czeka. Otwórz Stremio z lektorem na telewizorze.';}).catch(function(){ts.textContent='Telewizor nie odpowiada.';});}tf.addEventListener('submit',function(e){e.preventDefault();var k=tf.elements.tmdb.value.trim();fetch('/klucz',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'tmdb='+encodeURIComponent(k)}).then(function(r){if(!r.ok){ts.textContent='To nie jest klucz TMDB (API Key). Skopiuj krótszy z dwóch: 32 znaki.';return;}tf.reset();ts.textContent='Wysyłam…';czeka(10);}).catch(function(){ts.textContent='Telewizor nie odpowiada.';});});";
var JSK="var sf=document.getElementById('sz'),ss=document.getElementById('sss');sf.addEventListener('submit',function(e){e.preventDefault();var q=sf.elements.q.value.trim();if(q.length<2){ss.textContent='Wpisz co najmniej 2 litery.';return;}sf.elements.q.blur();ss.textContent='Wysyłam…';fetch('/szukaj',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'q='+encodeURIComponent(q)}).then(function(r){if(!r.ok)throw 0;setTimeout(function(){fetch('/szukaj').then(function(r){return r.json();}).then(function(x){ss.textContent=x.czeka?'Otwórz Stremio z lektorem na telewizorze.':'Wyniki są na telewizorze.';});},3500);}).catch(function(){ss.textContent='Telewizor nie odpowiada.';});});"
+"var ab=document.getElementById('ab'),as=document.getElementById('as');function wer(){fetch('/wersja').then(function(r){return r.json();}).then(function(x){as.textContent=(x.stan?x.stan+' · ':'')+'Wersja '+x.wersja+(x.nowa?', dostępna '+x.nowa:x.blad?' ('+x.blad+')':', najnowsza');ab.hidden=!x.nowa||x.trwa;}).catch(function(){as.textContent='Telewizor nie odpowiada.';});}ab.addEventListener('click',function(){ab.hidden=true;fetch('/aktualizuj',{method:'POST'}).then(function(r){return r.text();}).then(function(x){as.textContent=x;}).catch(function(){as.textContent='Telewizor nie odpowiada.';});});wer();setInterval(wer,20000);";
function page(m,nonce,addr){var D={},k;for(k in RANGE)D[k]=RANGE[k][2];D.mowa='marek';D.serwer='';
 return '<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lektor PL dla Stremio</title><style>:root{color-scheme:light dark}body{font:17px system-ui,sans-serif;max-width:560px;margin:24px auto;padding:0 16px}label{display:block;margin:0 0 22px}output{float:right;font-weight:600}input,select{width:100%;font:inherit;margin:8px 0 4px;box-sizing:border-box}input:not([type=range]),select{padding:10px}small{opacity:.7}button{font:inherit;padding:12px 22px}#s{min-height:1.4em}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}</style><h1>Lektor PL dla Stremio</h1><p><b>'+esc(m||(cfg?'Połączono z Home Assistant.':'Brak połączenia z Home Assistant.'))+'</b></p>'
 +(cfg?'':'<form method="post" action="/zapisz" autocomplete="off"><label>PIN z ekranu telewizora<input name="pin" inputmode="numeric" required></label><label>Adres Home Assistant<input name="url" placeholder="http://192.168.1.10:8123" value="'+esc(addr||'')+'" required></label><label>Token dostępu<input name="token" type="password" required></label><button>Zapisz</button></form>')
 +'<h2>Ustawienia</h2><form id="u">'+sliders()+'<button type="button" id="r">Przywróć domyślne</button></form><p id="s" role="status"></p>'
 +'<h2>Opisy filmów po polsku</h2><form id="t" autocomplete="off"><label>Klucz TMDB<input name="tmdb" type="password" autocomplete="off" spellcheck="false"><small>API Key: 32 znaki, cyfry i litery od a do f. Aplikacja Stremio na telewizorze musi być otwarta.</small></label><button>Wyślij do telewizora</button></form><p id="ts" role="status"></p>'
 +'<details><summary>Zapis działania</summary><pre>'+esc(log.slice(-120).join('\n'))+'</pre></details>'+(cfg?'<p><small>Aby zmienić token, usuń obecny w Home Assistant. Telewizor poprosi wtedy o nowy.</small></p>':'')+'<script nonce="'+nonce+'">var D='+JSON.stringify(D)+';'+JS+JST+'</script></html>';}
// mały panel do Home Assistant (karta „strona internetowa”): szukanie z telefonu i ustawienia lektora
function karta(nonce){var D={},k;for(k in RANGE)D[k]=RANGE[k][2];D.mowa='marek';D.serwer=set.serwer||'';
 return '<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lektor</title><style>:root{color-scheme:light dark;--k:#6750a4;--t:#fff}@media(prefers-color-scheme:dark){:root{--k:#d0bcff;--t:#381e72}}body{font:16px system-ui,sans-serif;max-width:620px;margin:0 auto;padding:12px 16px 24px}h2{font-size:18px;font-weight:600;margin:20px 0 12px}h2:first-of-type{margin-top:4px}label{display:block;margin:0 0 20px}label:has([name=serwer]){display:none}output{float:right;font-weight:600}input,select{width:100%;font:inherit;margin:8px 0 4px;box-sizing:border-box;accent-color:var(--k)}input:not([type=range]),select{padding:12px;border-radius:12px;border:1px solid #8886}input[type=range]{height:28px}small{opacity:.75}button{font:inherit;padding:12px 20px;border:0;border-radius:24px;background:var(--k);color:var(--t)}#sz{display:flex;gap:8px;align-items:center}#sz input{margin:0;flex:1;min-width:0}p{margin:8px 0;min-height:1.3em}#p{margin:0 0 22px}</style>'
 +'<h2>Szukaj na telewizorze</h2><form id="sz" autocomplete="off"><input name="q" type="search" enterkeyhint="search" maxlength="80" aria-label="Tytuł filmu, serialu lub nazwisko" placeholder="Tytuł lub nazwisko"><button>Szukaj</button></form><p id="sss" role="status"><small>Możesz podyktować tytuł mikrofonem na klawiaturze telefonu.</small></p>'
 +'<h2>Lektor</h2><form id="u">'+sliders()+'<button type="button" id="r">Przywróć domyślne</button></form><p id="s" role="status"></p>'
 +'<h2>Aplikacja</h2><p id="as" role="status"></p><button type="button" id="ab" hidden>Aktualizuj</button><script nonce="'+nonce+'">var D='+JSON.stringify(D)+';'+JS+JSK+'</script></html>';}
function haOrigin(){var u=cfg&&url.parse(cfg.url);return 'http://homeassistant.local:8123'+(u&&/^[\w.\-]+(:\d+)?$/.test(u.host||'')?' '+u.protocol+'//'+u.host:'');}
listen(http.createServer(function(q,r){var a=String(q.socket.remoteAddress||'').replace('::ffff:',''),H='text/html; charset=utf-8',nonce=crypto.randomBytes(12).toString('hex'),hd={'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; connect-src 'self'; media-src 'self'; form-action 'self'",'X-Frame-Options':'DENY'},host=String(q.headers.host||'');
 if(!/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a))return send(r,403,'text/plain','');
 // tylko wejście po adresie z cyframi i tylko z własnej strony
 if(!/^[\d.]+:\d+$/.test(host)||(q.method==='POST'&&q.headers.origin&&q.headers.origin!=='http://'+host))return send(r,403,'text/plain','');
 if(q.method==='GET'&&q.url==='/')return send(r,200,H,page('',nonce),hd);
 if(q.method==='GET'&&q.url==='/karta')return send(r,200,H,karta(nonce),{'Content-Security-Policy':hd['Content-Security-Policy']+'; frame-ancestors '+haOrigin()});
 if(q.method==='GET'&&q.url==='/szukaj')return send(r,200,J,JSON.stringify({czeka:!!szukane}));
 if(q.method==='POST'&&q.url==='/szukaj')return body(q,function(b){var t=String(require('querystring').parse(b).q||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,80);if(t.length<2)return send(r,400,'text/plain','');szukane=t;szukaneAt=Date.now();send(r,204,'text/plain','');});
 if(q.method==='GET'&&q.url==='/wersja')return wersje(function(x){send(r,200,J,JSON.stringify(x));});
 if(q.method==='POST'&&q.url==='/aktualizuj')return body(q,function(){aktualizuj(function(e,m){send(r,200,'text/plain; charset=utf-8',e?'Nie udało się: '+e.message:m);});});
 if(q.method==='GET'&&q.url==='/glosy')return google(function(id){send(r,200,J,JSON.stringify({google:!!id,znaki:count(0),limit:LIMIT}));});
 if(q.method==='GET'&&q.url.indexOf('/probka?')===0){var k=q.url.slice(8);if(!VOICES[k])return send(r,404,'text/plain','');return sample(k,function(e,b,t){if(e){note({probka:VOICES[k].n,blad:e.message});return send(r,502,'text/plain','');}
  // Safari wymaga obsługi zakresów
  var m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||''),x=m?+m[1]:0,y=m&&m[2]?Math.min(+m[2],b.length-1):b.length-1,h={'Accept-Ranges':'bytes'};if(!m)return send(r,200,t,b,h);if(x>y){h['Content-Range']='bytes */'+b.length;return send(r,416,'text/plain','',h);}h['Content-Range']='bytes '+x+'-'+y+'/'+b.length;send(r,206,t,b.slice(x,y+1),h);});}
 if(q.method==='POST'&&q.url==='/ustawienia')return body(q,function(b){var was=set.mowa;set=clean(require('querystring').parse(b));if(set.mowa!==was){fails={};pause={};}try{fs.writeFileSync(SETF,JSON.stringify(set));}catch(x){return send(r,500,'text/plain','');}note({ustawienia:set});send(r,200,'application/json',JSON.stringify(set));});
 if(q.method==='POST'&&q.url==='/klucz')return body(q,function(b){var k=String(require('querystring').parse(b).tmdb||'').trim();if(!/^[0-9a-f]{32}$/i.test(k))return send(r,400,'text/plain','');tmdb=k;send(r,204,'text/plain','');});
 if(q.method==='GET'&&q.url==='/klucz')return send(r,200,J,JSON.stringify({czeka:!!tmdb}));
 if(q.method==='POST'&&q.url==='/zapisz')return body(q,function(b){var f=require('querystring').parse(b);if(cfg)return send(r,403,H,page('Telewizor jest już połączony.',nonce),hd);
  if(wrong>=5)return send(r,429,H,page('Za dużo błędnych PIN-ów. Uruchom ponownie dodatek.',nonce,f.url),hd);if(String(f.pin).trim()!==pin){wrong++;return send(r,403,H,page('Błędny PIN.',nonce,f.url),hd);}
  var c={url:String(f.url||'').trim().replace(/\/+$/,''),token:String(f.token||'').trim()};if(!/^https?:\/\/[^\/\s]+$/.test(c.url)||!/^[\w.\-]+$/.test(c.token))return send(r,400,H,page('Sprawdź adres i token.',nonce,f.url),hd);
  ha(c,'GET','/api/',null,function(e,s){if(e||s!==200)return send(r,400,H,page(e?'Nie mogę połączyć się z Home Assistant. Użyj adresu z cyframi, na przykład http://192.168.1.10:8123. Telewizor zwykle nie zna nazw .local.':'Home Assistant odrzucił token.',nonce,f.url),hd);
   try{fs.writeFileSync(FILE,JSON.stringify(c),{mode:384});}catch(x){return send(r,500,H,page('Nie udało się zapisać: '+x.message,nonce,f.url),hd);}cfg=c;wrong=0;pin=newPin();note({konfiguracja:'zapisana'});send(r,200,H,page('Zapisano. Wróć do filmu na telewizorze.',nonce,f.url),hd);});});
 send(r,404,'text/plain','');}),P2);
})();
