/* Miary amerykańskie na nasze: 6 stóp -> 1,8 metra, 350 stopni Fahrenheita -> 175 stopni Celsjusza. Działa na polskim tekście przed czytaniem. */
(function(root){'use strict';
// --- liczby: cyfry i słowa. DOPL = słowa, które mówią, że liczba stoi w dopełniaczu
var SL={zero:0,pół:.5,ćwierć:.25,półtora:1.5,półtorej:1.5,jeden:1,jedna:1,jedną:1,jedno:1,jednej:1,jednego:1,dwa:2,dwie:2,trzy:3,cztery:4,sto:100,dwieście:200,trzysta:300,czterysta:400,tysiąc:1e3,tysiące:1e3,tysięcy:1e3,tysiąca:1e3,milion:1e6,miliony:1e6,milionów:1e6,miliona:1e6,miliard:1e9,miliardy:1e9,miliardów:1e9,miliarda:1e9},DOPL={jednej:1,jednego:1};
function dod(s,g){s.split(' ').forEach(function(x){var p=x.split(':');SL[p[0]]=+p[1];if(g)DOPL[p[0]]=1;});}
dod('pięć:5 sześć:6 siedem:7 osiem:8 dziewięć:9 dziesięć:10 jedenaście:11 dwanaście:12 trzynaście:13 czternaście:14 piętnaście:15 szesnaście:16 siedemnaście:17 osiemnaście:18 dziewiętnaście:19 dwadzieścia:20 trzydzieści:30 czterdzieści:40 pięćdziesiąt:50 sześćdziesiąt:60 siedemdziesiąt:70 osiemdziesiąt:80 dziewięćdziesiąt:90 pięćset:500 sześćset:600 siedemset:700 osiemset:800 dziewięćset:900');
dod('dwóch:2 dwu:2 trzech:3 czterech:4 pięciu:5 sześciu:6 siedmiu:7 ośmiu:8 dziewięciu:9 dziesięciu:10 jedenastu:11 dwunastu:12 trzynastu:13 czternastu:14 piętnastu:15 szesnastu:16 siedemnastu:17 osiemnastu:18 dziewiętnastu:19 dwudziestu:20 trzydziestu:30 czterdziestu:40 pięćdziesięciu:50 sześćdziesięciu:60 siedemdziesięciu:70 osiemdziesięciu:80 dziewięćdziesięciu:90 stu:100 dwustu:200 trzystu:300 czterystu:400 pięciuset:500 sześciuset:600 siedmiuset:700 ośmiuset:800 dziewięciuset:900',1);
var WL='(?:'+Object.keys(SL).sort(function(a,b){return b.length-a.length;}).map(function(x){return'['+x.charAt(0)+x.charAt(0).toUpperCase()+']'+x.slice(1);}).join('|')+')(?!\\p{L})';
var CY='\\d{1,3}(?:[ \\u00a0]\\d{3})+(?!\\d)|\\d+(?:[.,]\\d+)*(?: \\d\\/\\d{1,2})?|\\d{1,2}\\/\\d{1,2}|[½¼¾]';
var N='(?:trzy czwarte|(?:'+CY+')(?: ?[½¼¾])?|'+WL+')(?: '+WL+')*(?: i (?:pół|ćwierć|trzy czwarte)(?!\\p{L}))?(?: (?:tysi[ąę]c[ye]?a?|milion\\p{L}*|miliard\\p{L}*)(?!\\p{L}))?';
var P0='(?<![\\p{L}\\d.,:\\/$€£#-])',LACZ='(?: ?[-–—] ?| do | lub | albo | czy |, (?:a )?(?:może|a nawet|nawet) | (?:a|może|a może|lub może|do nawet) | na | x | × |, | i (?!pół|ćwierć))',ILE='('+N+'(?:'+LACZ+N+'){0,2})';
var UL={'½':.5,'¼':.25,'¾':.75};
function cyfry(s){var m=/^(\d+)\/(\d+)$/.exec(s);if(m)return +m[2]?m[1]/m[2]:NaN;if(UL[s])return UL[s];if(/^[1-9]\d{0,2}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,'');return +s.replace(',','.');}
// „dwa i pół tysiąca” -> {v:2500, c:ile cyfr znaczących, d:dopełniacz, m:mnożnik}
function licz(s){s=s.toLowerCase().replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g,'$1').replace(/(\d)([½¼¾])/g,'$1 $2').replace(/trzy czwarte/g,'¾');var a=s.trim().split(/ /),v=0,g=0,d=0,mn=1,c=0,i,x;
 for(i=0;i<a.length;i++){x=a[i];if(x==='i'||!x)continue;if(/^(tysi|mili)/.test(x)){x=/^tysi/.test(x)?1e3:/^milion/.test(x)?1e6:1e9;if(i===a.length-1)mn=x;v+=(g||1)*x;g=0;continue;}
  if(/^[\d½¼¾]/.test(x)){g+=cyfry(x);c=Math.max(c,x.replace(/\D/g,'').replace(/^0+|0+$/g,'').length);}else{if(SL[x]===undefined)return{v:NaN};g+=SL[x];if(DOPL[x])d=1;}}
 v+=g;return{v:v,c:Math.max(v>10&&v<100?2:1,c,String(+v.toPrecision(3)).replace(/\D/g,'').replace(/^0+|0+$/g,'').length),d:d,m:mn};}
function ile(s){var re=new RegExp('('+N+')('+LACZ+'|$)','giu'),o=[],m;while((m=re.exec(s))){var x=licz(m[1]);x.po=m[2];o.push(x);if(!m[2])break;}
 // „5 do 10 tysięcy”: tysiące dotyczą obu liczb
 var z=o[o.length-1];if(z&&z.m>1)o.forEach(function(y){if(y!==z&&y.m===1&&y.v<z.v/z.m*1.0001)y.v*=z.m;});return o;}
// --- zaokrąglanie i zapis
function okr(v,c){var a=Math.abs(v),r;if(a<10){r=Math.round(a);if(!r||Math.abs(a-r)/a>.025)r=a<1?+a.toPrecision(1):Math.round(a*10)/10;}
 else if(a<100)r=Math.round(a);else r=+a.toPrecision(a<200&&c>1?3:Math.min(3,Math.max(2,c)));return v<0?-r:r;}
// formy: [mianownik, mnoga, dopełniacz mnogiej, po ułamku]
var F={mm:['milimetr','milimetry','milimetrów','milimetra'],cm:['centymetr','centymetry','centymetrów','centymetra'],m:['metr','metry','metrów','metra'],km:['kilometr','kilometry','kilometrów','kilometra'],g:['gram','gramy','gramów','grama'],kg:['kilogram','kilogramy','kilogramów','kilograma'],t:['tona','tony','ton','tony'],ml:['mililitr','mililitry','mililitrów','mililitra'],l:['litr','litry','litrów','litra'],ha:['hektar','hektary','hektarów','hektara'],bar:['bar','bary','barów','bara'],nm:['niutonometr','niutonometry','niutonometrów','niutonometra'],C:['stopień','stopnie','stopni','stopnia']};
var MI={t:['tonach','tonami'],C:['stopniach','stopniami']};
function forma(u,n,k){var f=F[u],a=Math.abs(n);if(a%1)return f[3];if(k==='l'||k==='n')return MI[u]?MI[u][k==='l'?0:1]:f[0]+(k==='l'?'ach':'ami');if(a===1)return k==='d'?f[3]:f[0];if(k==='d')return f[2];var j=a%10,s=a%100;return j>1&&j<5&&(s<12||s>14)?f[1]:f[2];}
function zapis(n){return(n<0?'minus ':'')+String(Math.abs(n)).replace('.',',');}
// kilka liczb naraz („5 do 10”) dostaje jedną jednostkę na końcu
function pisz(w,u,k,dop,c){var a=w.map(function(x){return x.r!==undefined?x.r:okr(x.v,c||x.c);}),o='',i,z=a[a.length-1],mn='';
 if(Math.abs(z)>=1e6){var q=Math.abs(z)>=1e9?1e9:1e6;a=a.map(function(x){return +(x/q).toPrecision(3);});z=a[a.length-1];var p=q===1e9?'miliard':'milion';mn=' '+(z%1?p+'a':z===1?p:k!=='d'&&z%10>1&&z%10<5&&(z%100<12||z%100>14)?p+'y':p+'ów');}
 for(i=0;i<a.length;i++){if(i&&a[i]===a[i-1]&&/do|lub|albo|czy|-|–|—|,/.test(w[i-1].po))continue;if(i)o+=/[-–—]/.test(w[i-1].po)?' do ':w[i-1].po;o+=zapis(a[i]);}
 return o+mn+' '+(mn?F[u][2]:forma(u,z,k))+(dop||'');}
// --- jednostki
var FORMY={stopa:'stóp|stopy|stopę|stopa|stopach|ft',cal:'cale|cali|cala|calach|calami|cal',mila:'mil|mile|mili|milę|mila|milach|milami',jard:'jard(?:y|ów|a|ach|ami)?',funt:'funt(?:y|ów|a|ach|ami)?|lbs?',uncja:'uncj(?:a|e|i|ę|ach|ami)|oz',galon:'galon(?:y|ów|a|ach|ami)?',kwarta:'kwart(?:a|y|ę|ach|ami)?',pinta:'pint(?:a|y|ę|ach|ami)?|półkwart(?:a|y|ek|ki)?',akr:'akr(?:y|ów|a|ach|ami)?'};
var KTORA={};Object.keys(FORMY).forEach(function(k){KTORA[k]=new RegExp('^(?:'+FORMY[k]+')$','u');});
var JED=Object.keys(FORMY).map(function(k){return FORMY[k];}).join('|'),DOBRE={stopa:.3048,cal:.0254,mila:1609.344,jard:.9144,funt:.45359,uncja:.02835,galon:3.78541,kwarta:.94635,pinta:.47318,akr:.40469};
function ktora(s){for(var k in KTORA)if(KTORA[k].test(s))return k;return'';}
var KW=' ?(?:kwadratow\\p{L}*|kw\\.)',SZ=' sześcienn\\p{L}*';
var WZROST=new RegExp(P0+'(\\d|'+WL+') (?:stóp|stopy|ft)(?: i|,)? (\\d{1,2}(?:[.,]\\d)?(?: i pół)?|'+WL+')(?: (cale|cali|cala|cal)(?!\\p{L})|(?=[.,!?…]|$| wzrostu))','giu');
var FUNC=new RegExp(P0+'('+N+') (?:funt(?:y|ów)?)(?: i|,)? ('+N+') uncj(?:e|i|ę)(?!\\p{L})','giu');
var CENA=new RegExp('(?:\\$ ?('+CY+')|'+P0+'('+N+') ?(dolar\\p{L}*|USD|\\$|cent(?:ów|y|a)?))((?: więcej| mniej)?) (?:za|na) (galon|funt|milę|stopę kwadratową|jard|uncję|akr|cal|stopę)(?!\\p{L})','giu');
var CENJ={galon:[3.78541,'litr'],funt:[.45359,'kilogram'],milę:[1.60934,'kilometr'],'stopę kwadratową':[.092903,'metr kwadratowy'],jard:[.9144,'metr'],uncję:[.02835,'kilogram'],akr:[.40469,'hektar'],cal:[2.54,'centymetr'],stopę:[.3048,'metr']};
var SPALA=new RegExp(P0+ILE+' ?(?:mil(?:e|i|ę)? (?:na|z|przejechanych na) galon(?:ie|u|a|em)?|MPG|mpg)(?!\\p{L})','gu');
var CISN=new RegExp(P0+ILE+' ?(?:funt\\p{L}* na cal\\p{L}* kwadratow\\p{L}*|PSI|psi)(?!\\p{L})','gu');
var MOMENT=new RegExp(P0+ILE+' ?(?:stopo-?funt\\p{L}*|funto-?st[oó]p\\p{L}*|funt(?:y|ów)[- ]st[oó]p\\p{L}*|stóp[- ]funtów|funt(?:y|ów)(?= momentu))(?!\\p{L})','gu');
var MPH=new RegExp(P0+ILE+' ?(?:MPH|mph|mil/h|mil/godz\\.?)(?!\\p{L})','gu');
var PRZYM=new RegExp(P0+'(?:(\\d+(?:[.,]\\d+)?)(?:[- ]?(?:do|–|-)[- ]?(\\d+))?[- ]?|((?:jedno|dwu|trzy|cztero|pięcio|sześcio|siedmio|ośmio|dziewięcio|dziesięcio|dwunasto|piętnasto|dwudziesto|trzydziesto|pięćdziesięcio|stu)))(cal|stop|mil|funt|galon|uncj|jard|akr)(ow(?:y|a|e|ą|ego|ej|emu|ym|ych|ymi|i))(?!\\p{L})(?! kwadrat)','gu');
var PRZ={jedno:1,dwu:2,trzy:3,cztero:4,pięcio:5,sześcio:6,siedmio:7,ośmio:8,dziewięcio:9,dziesięcio:10,dwunasto:12,piętnasto:15,dwudziesto:20,trzydziesto:30,pięćdziesięcio:50,stu:100};
var GLOWNY=new RegExp(P0+ILE+' ?('+JED+')(?!\\p{L})('+KW+'|'+SZ+'| morsk\\p{L}*)?','gu');
var STOPNIE=new RegExp('(?<![\\p{L}\\d.,:\\/$€£#])(minus |-)?'+ILE+' ?(?:(°|stop(?:ni|nie|ień|nia|niach|niami)(?!\\p{L}))( ?(?:w skali )?(?:Fahrenheit\\p{L}*|fahrenheit\\p{L}*|F(?!\\p{L})))?|(F)(?!\\p{L}))','gu');
var PRZEP=new RegExp(P0+'('+N+') filiżan(k[aięo]|ek|kach|kami)(?= (?:\\p{L}+ )?(?:mąki|cukru|mleka|wody|masła|oleju|oliwy|śmietan\\p{L}*|sera|ryżu|maślanki|bulionu|kakao|orzech\\p{L}*|płatk\\p{L}*|soku|syropu|miodu|czekolady|makaronu|warzyw|cebuli|jogurtu)(?!\\p{L}))','gu');
var KASA=/koszt|płac|zapłac|cen[aęyi]|zarabi|zarobi|zarobk|wyda[łćjnm]|kupi|sprzeda|pożycz|pensj|budżet|szterling|£|bank|pienięd|oszczędz|rocznie|miesięcznie|podat|stać na|wart[aeyo]?(?!\p{L})|za bilet|dolar|euro|dług|kwot|grzywn|inwest|majątek/iu,WAGA=/waż[yąęćo]|wag[aięą]|wadze|mas[aęyi]|ciężk|schud|przyty|zrzuci|przybra|podni|dźwig|ciąg|kilogram|udźwig|mięs|unieś|wycisk|hantl|sztang|ładun|nacisk|sił/iu;
var EKRAN=/telewizor|ekran|monitor|laptop|wyświetlacz|tablet|przekątn|felg|obręcz|opon|ipad|iphone|macbook|smartfon|(?:^|[^\p{L}])k[oó]ł(?:a|o)?(?!\p{L})/iu,TEMP=/temperatur|piekarnik|piec(?!\p{L})|pieca|piecu|piecz|rozgrz|nagrz|podgrz|gorąc|zimn|upa[łl]|mróz|mroz|ciepł|chłodn|na zewnątrz|pogod|usmaż|smaż|grill|gotuj|termometr|klimatyz|termostat|gorączk/iu;
var DLUG='(?:wysokoś|szerokoś|długoś|głębokoś|gruboś|odległoś|powierzchni|średnic|pojemnoś|prędkoś|szybkoś|wadz|wag|mas|sił|temperatur|promieni|wymiar|zasięg)\\p{L}* (?:około |ponad |prawie |mniej więcej )?$';
var DOP=new RegExp('(?:(?:^|[^\\p{L}])(?:od|do|z|ze|bez|około|koło|dla|u|powyżej|poniżej|blisko|wśród|oprócz|spośród|ciągu|niecałych|jakichś|tych|ostatnich|pierwszych|kolejnych) |'+DLUG+')$','iu');
// te same miary podane obok po naszemu („5 mil, czyli 8 kilometrów”): wtedy nic nie zmieniamy
var NASZE=new RegExp(P0+'('+N+') ?(milimetr\\p{L}*|mm|centymetr\\p{L}*|cm|metr(?!o)\\p{L}*|m|kilometr\\p{L}*|km|gram\\p{L}*|g|kilogram\\p{L}*|kilo|kg|ton\\p{L}*|litr\\p{L}*|l|mililitr\\p{L}*|ml|stopni\\p{L}* Celsjusza|°C|hektar\\p{L}*)(?!\\p{L})','gu');
var NB=[[/^(mm|mili?metr)/,'d',.001],[/^mililitr|^ml/,'v',.001],[/^c/,'d',.01],[/^kilom|^km/,'d',1000],[/^kil|^kg/,'w',1],[/^m/,'d',1],[/^g/,'w',.001],[/^t/,'w',1000],[/^l/,'v',1],[/^s|^°/,'t',1],[/^h/,'h',1]];
function nasze(t){var o=[],m;NASZE.lastIndex=0;while((m=NASZE.exec(t))){for(var i=0;i<NB.length;i++)if(NB[i][0].test(m[2])){o.push({r:NB[i][1],v:licz(m[1]).v*NB[i][2],i:m.index});break;}}return o;}
// szybkie sito: większość zdań nie ma żadnej miary
var MOZE=/st[oó]p|cal|mil|jard|funt|lbs?|uncj|oz(?!\p{L})|galon|kwart|pint|akr|fahrenheit|°|\dF|\d F|ft|mp[hg]|psi|filiżan|\d['’′]/iu;
var SKR=new RegExp('(\\d) ?(tys|mln|mld)\\.?(?= (?:'+JED+')(?!\\p{L}))','gu');
function przelicz(t,f){f=f||{};if(!MOZE.test(t))return t;t=t.replace(SKR,function(x,a,b){return a+{tys:' tysięcy',mln:' milionów',mld:' miliardów'}[b];});var juz=nasze(t);
 function jest(r,v,i){return juz.some(function(x){return x.r===r&&Math.abs(x.i-i)<90&&x.v/v>.8&&x.v/v<1.25;});}
 function kaz(i,w,j,s){s=s||t;return/ach$/.test(j)?'l':/ami$/.test(j)?'n':w.some(function(x){return x.d;})||DOP.test(s.slice(0,i))?'d':'m';}
 function mn(w,k){return w.map(function(x){return{v:x.v*k,c:x.c,po:x.po,d:x.d};});}
 function dlugosc(w,k,i,j,s,dop){var a=mn(w,DOBRE[k]),z=a[a.length-1].v,u=k==='mila'?(z<950&&!f.predkosc?'m':'km'):k==='cal'?(z<.0254?'mm':z<3?'cm':'m'):z<.95?'cm':'m';return pisz(mn(a,{mm:1000,cm:100,m:1,km:.001}[u]),u,kaz(i,w,j,s),dop);}
 // ceny: 4 dolary za galon -> 1,06 dolara za litr
 t=t.replace(CENA,function(all,a,b,wal,wiec,j){var x=licz(a||b);if(!(x.v>0))return all;var c=CENJ[j.toLowerCase()],v=x.v/c[0]*(/^cent/i.test(wal||'')?.01:1);if(juz.length&&/kilogram|litr|kilometr/.test(t))return all;
  if(v<1){v=Math.round(v*100);return v?v+' '+(v===1?'cent':v%10>1&&v%10<5&&(v<12||v>14)?'centy':'centów')+wiec+' za '+c[1]:all;}
  var r=v<20?Math.round(v*100)/100:okr(v,Math.max(2,x.c)),s=r%1?String(r.toFixed(v<20&&Math.round(r*100)%10?2:1)).replace('.',','):r;if(r>=1e6)return pisz([{r:r,po:''}],'m','m').replace(/ metr\S*$/,'')+' dolarów'+wiec+' za '+c[1];
  return s+' '+(r%1?'dolara':r===1?'dolar':r%10>1&&r%10<5&&(r%100<12||r%100>14)?'dolary':'dolarów')+wiec+' za '+c[1];});
 t=t.replace(SPALA,function(all,a){var w=ile(a);if(!w.length||w.some(function(x){return!(x.v>0);}))return all;return pisz(w.map(function(x){return{v:235.215/x.v,c:2,po:x.po};}),'l','m',' na 100 kilometrów');});
 t=t.replace(CISN,function(all,a,i){var w=ile(a);return pisz(mn(w,.0689476),'bar',kaz(i,w,''));});
 t=t.replace(MOMENT,function(all,a,i){var w=ile(a);return pisz(mn(w,1.35582),'nm',kaz(i,w,''));});
 t=t.replace(MPH,function(all,a){return a+' mil na godzinę';});
 // wzrost: 6 stóp 2 cale, 6'2"
 t=t.replace(/(?<![\p{L}\d.,'])([1-9]\d?)['’′] ?(\d{1,2})(?: ?(?:"|”|″|''|’’))?(?![\d\p{L}'])/gu,function(all,a,b){return +b<12?Math.round((a*12+ +b)*2.54)+' centymetrów':all;});
 t=t.replace(WZROST,function(all,a,b,c,i,s){a=licz(a).v;b=licz(b).v;if(!(b<12)||(!c&&(a<4||a>7||b<1)))return all;var v=(a*12+b)*2.54;if(jest('d',v/100,i))return all;return v<300?pisz([{r:Math.round(v),po:''}],'cm',kaz(i,[],'',s)):pisz([{v:v/100,c:2,po:''}],'m',kaz(i,[],'',s));});
 t=t.replace(FUNC,function(all,a,b,i,s){var v=licz(a).v*.45359+licz(b).v*.02835;return jest('w',v,i)?all:pisz([{v:v,c:2,po:''}],v<1?'g':'kg',kaz(i,[],'',s)).replace(/^0,(\d) gram\S*/,'$100 gramów');});
 // 12-calowy, sześciocalowy
 t=t.replace(PRZYM,function(all,a,b,sl,k,kon,i,s){if(k==='cal'&&EKRAN.test(s.slice(Math.max(0,i-30),i+all.length+30)))return all;var c=(a||'').replace(/\D/g,'').replace(/0+$/,'').length||1;function je(n){var v=n*{cal:2.54,stop:.3048,mil:1.609344,funt:.45359,galon:3.78541,uncj:28.35,jard:.9144,akr:.40469}[k],u={cal:'centymetr',stop:'metr',mil:'kilometr',funt:'kilogram',galon:'litr',uncj:'gram',jard:'metr',akr:'hektar'}[k];
   if(u==='metr'&&v<3){v*=100;u='centymetr';}if(k==='cal'&&v<2.5){v*=10;u='milimetr';}if(u==='kilogram'&&v<1){v*=1000;u='gram';}if(u==='litr'&&v<1){v*=1000;u='mililitr';}return[Math.max(1,Math.round(v>=10?okr(v,Math.max(2,c)):v)),u];}
  var x=je(a?+a.replace(',','.'):PRZ[sl]),y=b?je(+b):null;if(y&&y[1]!==x[1])return all;return x[0]+(y?'-'+y[0]:'')+'-'+(y||x)[1]+kon;});
 // temperatura
 t=t.replace(STOPNIE,function(all,mi,a,st,fah,ef,i,s){var j=st||'',pewne=fah||ef,w=ile(a),z=w[w.length-1],ok=s.slice(Math.max(0,i-90),i+all.length+60);if(!w.length||w.some(function(x){return isNaN(x.v);}))return all;
  if(/^ ?(?:C(?!\p{L})|Celsj|Kelwin|Kelvin|szeroko|długo|geogr|na (?:wsch|zach|półn|poł))/i.test(s.slice(i+all.length)))return all;
  if(!pewne){if(!f.usa||f.celsjusz||!TEMP.test(ok)||/kąt|obró[ctć]|obrac/i.test(ok)||!(z.v>=50||f.fahrenheit))return all;}
  if(ef&&!/\d/.test(a))return all;
  var roz=!mi&&/(?:^|[^\p{L}])o $/iu.test(s.slice(0,i));var o=w.map(function(x){var c=roz?x.v/1.8:((mi?-1:1)*x.v-32)/1.8;return{r:Math.abs(c)>=100?Math.round(c/5)*5:roz&&Math.abs(c)<10?okr(c,1):Math.round(c)||0,po:x.po,d:x.d};});
  if(jest('t',o[o.length-1].r||1,i))return all;return pisz(o,'C',kaz(i,w,j,s),' Celsjusza');});
 t=t.replace(PRZEP,function(all,n,k){return n+' szklan'+k;});
 // cała reszta
 return t.replace(GLOWNY,function(all,a,j,dod,i,s){var k=ktora(j),w=ile(a),po=s.slice(i+all.length),przed=s.slice(0,i),v,u;dod=dod||'';if(!k||!w.length||w.some(function(x){return!(x.v>0);}))return all;v=w[w.length-1].v;
  if(/^(?:lbs?|oz|ft)$/.test(j)&&!/\d/.test(a))return all;
  if(dod&&!/morsk/.test(dod)){var kw=!/sześ/.test(dod);if(k==='akr'||k==='funt'||k==='uncja'||k==='galon')return all;var m2=DOBRE[k];
   if(kw){v=v*m2*m2;u=k==='mila'?'km':k==='cal'?'cm':'m';return pisz(mn(w,m2*m2*{km:1e-6,cm:1e4,m:1}[u]),u,kaz(i,w,j,s),'#').replace(/(\S+)#$/,function(x,y){return y+' kwadratow'+(/ach$/.test(y)?'ych':/ami$/.test(y)?'ymi':/y$/.test(y)?'e':/a$/.test(y)?'ego':/ów$/.test(y)?'ych':'y');});}
   v=v*m2*m2*m2*1000;return pisz(mn(w,m2*m2*m2*(v<1?1e6:v<5000?1000:1)),v<1?'ml':v<5000?'l':'m',kaz(i,w,j,s),v<5000?'':'#').replace(/(\S+)#$/,function(x,y){return y+' sześcienn'+(/y$/.test(y)?'e':/a$/.test(y)?'ego':/ów$/.test(y)?'ych':'y');});}
  if(k==='mila'){if(/^(?: (?:dolar|ludzi|osób|widz|wyświetl|subskr|złot|euro|lat)|\. ?\p{Ll})/u.test(po))return all;if(/morsk/.test(dod))w=mn(w,1.15078);if(jest('d',v*1609.344,i))return all;f.predkosc=/^ na (?:godz|sek)/.test(po);return dlugosc(w,k,i,j,s);}
  if(k==='stopa'){if(/^ (?:procent|bezrob|inflac|zwrotu|życi|wzrostu gosp|podatk)/.test(po)||/(?:obie|moje|twoje|jego|jej|swoje|nasze|ich|lewe|prawe|obiema|bose) (?:\S+ )?$/i.test(przed)||/^jed/i.test(a)&&!/^ (?:wysok|dług|szerok|głęb|wody|śnieg|grub|od |nad |pod )/.test(po)||/ach$/.test(j)&&v<3)return all;}
  if(k==='cal'&&EKRAN.test(s.slice(Math.max(0,i-30),i+all.length+30)))return all;
  if(k==='stopa'||k==='cal'||k==='jard')return jest('d',v*DOBRE[k],i)?all:dlugosc(w,k,i,j,s);
  if(k==='funt'||k==='uncja'){if(k==='funt'){if(/^ szterling/.test(po)||!/^lb/.test(j)&&(KASA.test(s)&&!WAGA.test(s)||f.waluta&&!WAGA.test(s)))return all;}
   var kg=DOBRE[k];if(k==='uncja'&&/^ (?:płyn|wody|mleka|soku|piwa|coli|kawy|napoju|oleju|wina|whisky)/.test(po)){if(jest('v',v*.02957,i))return all;return pisz(mn(w,29.5735),'ml',kaz(i,w,j,s));}if(/^ (?:złot|srebr|platyn)/.test(po)&&k==='uncja')kg=.0311;
   if(jest('w',v*kg,i))return all;v*=kg;u=v<.95?'g':v<10000?'kg':'t';return pisz(mn(w,kg*{g:1000,kg:1,t:.001}[u]),u,kaz(i,w,j,s));}
  if(k==='akr')return jest('h',v*.40469,i)?all:pisz(mn(w,.40469),'ha',kaz(i,w,j,s));
  if(jest('v',v*DOBRE[k],i))return all;v*=DOBRE[k];return pisz(mn(w,DOBRE[k]*(v<.9?1000:1)),v<.9?'ml':'l',kaz(i,w,j,s));});}
// cechy całego filmu: czy to film amerykański i czy funty są w nim pieniędzmi
function cechy(zd){var t=zd.join('\n'),kasa=0,waga=0;zd.forEach(function(x){if(/funt(?:y|ów|a)?(?!\p{L})/u.test(x)){if(WAGA.test(x))waga++;else if(KASA.test(x))kasa++;}});
 var fa=/fahrenheit|\d ?°? ?F(?!\p{L})/iu.test(t);return{fahrenheit:fa,celsjusz:/celsj|°C/i.test(t),usa:fa||/(?:^|[^\p{L}])(?:stóp|cali|cale|mil|mile|galon\p{L}*|uncj\p{L}*|akr(?:y|ów)|mph)(?!\p{L})/iu.test(t)||waga>0,waluta:kasa>waga};}
function wszystkie(zd){var f=cechy(zd);return zd.map(function(x){try{return przelicz(x,f);}catch(e){return x;}});}
// pierwsze użycie każdego wzorca jest wolne, więc robimy to po kawałku, zanim zacznie się film
var WZORCE=[SKR,WZROST,FUNC,CENA,SPALA,CISN,MOMENT,MPH,PRZYM,GLOWNY,STOPNIE,PRZEP,DOP,NASZE];
function rozgrzej(i){if(i>=WZORCE.length)return;'ą 6 stóp i 2 cale'.replace(WZORCE[i],'');return i+1;}
if(typeof window!=='undefined'&&root.setTimeout)(function k(i){setTimeout(function(){i=rozgrzej(i);if(i)k(i);},400);})(0);
root.LektorMiary={rozgrzej:rozgrzej,przelicz:przelicz,wszystkie:wszystkie,cechy:cechy,licz:licz};
if(typeof module!=='undefined')module.exports=root.LektorMiary;
})(typeof window!=='undefined'?window:this);
