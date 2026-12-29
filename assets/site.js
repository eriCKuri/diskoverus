/* Diskover Us — shared site chrome: theme toggle + site-wide search.
   Loaded on every page. No dependencies. */
/* the quiet movement on every page: one file, see assets/motion.js */
(function(){ var me = document.currentScript, m = document.createElement('script'); m.src = me.src.replace('site.js', 'motion.js'); document.head.appendChild(m); })();
(function(){
  var PRE = /\/(places|journal)\//.test(location.pathname) ? '../' : '';

  /* ─────────── theme ─────────── */
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  function currentTheme(){
    try{ return localStorage.getItem('du_theme') || 'dark'; }catch(e){ return 'dark'; }
  }
  function applyTheme(t){
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    try{ localStorage.setItem('du_theme', t); }catch(e){}
    document.querySelectorAll('.theme-btn').forEach(function(b){
      b.innerHTML = t === 'light' ? MOON : SUN;
      b.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      b.title = t === 'light' ? 'Dark mode' : 'Light mode';
    });
  }

  /* Going back to a page the browser kept in memory, or having the site open in two tabs: use the last choice there too */
  function syncTheme(){ var t = currentTheme() === 'light' ? 'light' : 'dark'; if(document.documentElement.getAttribute('data-theme') !== t) applyTheme(t); }
  window.addEventListener('pageshow', function(e){ if(e.persisted) syncTheme(); });
  window.addEventListener('storage', function(e){ if(e.key === 'du_theme') syncTheme(); });

  /* ─────────── search: one small file, ranked ───────────
     content/search.json is made by build_light.py. Everything is ranked in the visitor's own browser,
     so nothing they type is sent anywhere. The chat (index.html) uses the same functions through window.DU. */
  function slugify(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
  function esc(s){ return (s||'').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function plain(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  function cid(name){ return (name||'').toLowerCase().replace(/[^a-z ]/g,'').trim(); }   // same id the map page uses
  /* "hiking", "hikes" and "hike" become one word */
  function stem(w){
    if(w.length < 4) return w;
    w = w.replace(/ies$/,'y').replace(/(ss|sh|ch|x)es$/,'$1').replace(/([^su])s$/,'$1');
    if(w.length > 5 && /ing$/.test(w)){ w = w.slice(0,-3); if(/([^ls])\1$/.test(w)) w = w.slice(0,-1); }
    return w.length > 3 ? w.replace(/e$/,'') : w;
  }
  var STOP = {}; ('a an the to in on at of for from with and or but by is are be it its this that these those there here i im id ill we us our my me you your they he she '+
    'want wants wanna would like love need hope wish plan planning going go goes get gets do does doing did see sees seeing visit visits visiting try trying have has having take taking make sure add adds adding put include please can could should let lets '+
    'trip trips itinerary travel holiday vacation things thing stuff something somewhere some any few lot also then plus after before first next last day days time best good great nice top really very just maybe one two three show find search looking look where what which how when '+
    'place places country countries experience activity activities enjoy spend day '+
    'hey hi hello yo bro sis dude guys man pls please thanks thank maybe actually kind sort type cheap budget affordable safe solo female male traveler travelers traveller person people friend friends wife husband girlfriend boyfriend partner mother father mom dad parents '+
    'way more most other else already never ever seen been went know think heard hear weekend today tomorrow tonight month year summer everything anything all both each into about around near by not no without only instead idea ideas recommend suggest suggestion option options help prefer rather interested big little lots many much around over during while who whom will am was were has had us able every same because if so as than too week weeks children child kids kid small young').split(' ').forEach(function(w){ STOP[w]=1; });
  var SYN = {};
  ['hike trek trail','beach coast seaside sand','snorkel dive scuba reef','safari wildlife animal game','eat food cuisine dish taste','wine vineyard winery','party nightlife club bar nightclub','museum gallery exhibition',
   'temple shrine pagoda monastery','boat cruise sail ferry','kayak canoe mokoro paddle raft','ski snowboard snow','waterfall fall','aurora northern','desert dune sahara','volcano volcanic crater lava','ruin ancient archaeological',
   'castle fort fortress palace','market bazaar souk shop','spa hammam onsen massage','spring onsen thermal','bike cycl bicycl','church cathedral','gorilla primate','chimp chimpanze primate','climb summit mountain','surf wave','photo photograph scenic view',
   'whal dolphin','elephant','lion leopard cheetah','tea plantation','coffe','balloon','relax slow spa beach chill unwind','romantic honeymoon','history historic heritage','island archipelago','lake lagoon','forest jungle rainforest','camp tent glamp','music concert festival','craft weav pottery','sea ocean beach','bird flamingo','monkey primate','building architecture','mountain summit peak hike','snow ski','old medieval ancient','rhino','turtl','giraff','fish'].forEach(function(g){
    var ws = g.split(' ').map(stem); ws.forEach(function(w){ SYN[w] = (SYN[w]||[]).concat(ws.filter(function(x){ return x!==w; })); }); });
  /* Moods are not in any title, so they stand for things that are. They only count when nothing concrete was said. */
  var MOOD = {romantic:'sunset island balloon beach', honeymoon:'sunset island balloon beach', anniversary:'sunset island balloon beach', warm:'beach island snorkel', sunny:'beach island snorkel', cold:'northern snow ski ice', winter:'snow ski northern', quiet:'lake forest island hike', peaceful:'lake forest island hike', nature:'forest lake waterfall wildlife hike', adventure:'raft bungee climb zip trek', fun:'festival carnival balloon night', birthday:'balloon cruise festival', family:'giraff turtl elephant beach', scenery:'viewpoint mountain lake'};
  /* Travel words in French, Spanish, Portuguese, Swahili and Kinyarwanda, turned into English before searching */
  var WORLD = {}; ('voir see|veux want|voudrais want|aimerais want|visiter visit|gorille gorilla|gorilles gorillas|plage beach|plages beaches|montagne mountain|montagnes mountains|randonnee hiking|manger eat|nourriture food|cuisine food|marche market|marches markets|animaux animals|lac lake|foret forest|musee museum|musees museums|ile island|iles islands|neige snow|plongee diving|cafe coffee|vin wine|baleines whales|elephants elephants|chutes waterfall|desert desert|bateau boat|'+
    'quiero want|quisiera want|ver see|visitar visit|gorilas gorillas|playa beach|playas beaches|montanas mountains|senderismo hiking|comida food|mercado market|mercados markets|animales animals|lago lake|selva jungle|museo museum|museos museums|isla island|islas islands|nieve snow|buceo diving|ballenas whales|cascada waterfall|cascadas waterfalls|bosque forest|vino wine|barco boat|'+
    'quero want|praia beach|praias beaches|montanha mountain|montanhas mountains|trilha hiking|animais animals|floresta forest|ilha island|ilhas islands|neve snow|mergulho diving|baleias whales|cachoeira waterfall|vinho wine|'+
    'nataka want|kuona see|kutembelea visit|sokwe gorillas|pwani beach|ufukwe beach|mlima mountain|milima mountains|chakula food|soko market|wanyama animals|ziwa lake|msitu forest|kisiwa island|kahawa coffee|chai tea|simba lions|tembo elephants|twiga giraffes|'+
    'nshaka want|ndashaka want|turashaka want|kureba see|gusura visit|kujya go|ingagi gorillas|inyamaswa animals|ikiyaga lake|imisozi mountains|umusozi mountain|ibirunga volcanoes|ishyamba forest|isoko market|ikawa coffee|icyayi tea|kurya eat|ibiryo food|inyanja beach|koga swimming|intare lions|inzovu elephants|ubwato boat|inguge chimpanzees|inkende monkeys').split('|').forEach(function(p){ p = p.split(' '); WORLD[p[0]] = p[1]; });
  var LINK = {et:'and', y:'and', e:'and', na:'and', kandi:'and', puis:'then', luego:'then', en:'in', au:'in', aux:'in', mu:'in', em:'in', je:'i', yo:'i', eu:'i', les:'', le:'', la:'', las:'', los:'', el:'', des:'', du:'', un:'', una:'', une:'', os:'', de:'', a:'', i:''};
  /* Makes a messy sentence simple: other languages, chat spelling, week counts, and "no beaches" */
  function tidy(raw){
    var t = ' '+(raw||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'").replace(/\s+/g,' ')+' ', hits = 0;
    t.split(/[^a-z']+/).forEach(function(w){ if(WORLD[w] && WORLD[w] !== w && !/^(elephants|desert|cafe|cuisine|chai|marche)$/.test(w)) hits++; });
    if(hits) t = t.replace(/[a-z']+/g, function(w){ return WORLD[w] || (w in LINK ? LINK[w] : w); });
    t = t.replace(/\b(?:nd|n)\b/g,'and').replace(/\bu\b/g,'you').replace(/\bur\b/g,'your').replace(/\b(?:pls|plz)\b/g,'please').replace(/\bwann?a\b/g,'want to').replace(/\bgonna\b/g,'going to').replace(/\bdont\b/g,"don't").replace(/\bbig animals\b/g,'safari').replace(/\bafter (?:that )?(?=(?:i |we )?(?:go|want|relax|visit|see)\b)/g,'then ')
      .replace(/\bsafaris?\b.{0,3}\band\b (?:after|later) /g,'safari then ').replace(/\b(?:a|one) week\b/g,'7 days').replace(/\b(?:two|2) weeks\b/g,'14 days').replace(/\b(?:three|3) weeks\b/g,'21 days').replace(/\b(?:a |this |the |long )*weekend\b/g,'2 days')
      .replace(/\b(two|three|four|five|six|seven|ten) days\b/g, function(m, n){ return {two:2, three:3, four:4, five:5, six:6, seven:7, ten:10}[n]+' days'; });
    var not = [];
    t = t.replace(/\b(?:(?:do not|don't|dont|not|no|without|hate|except|avoid|skip|nothing with)\b(?: (?:want|like|love|into|any|to|see|go|the|too|many|more|interested in|a fan of|really))*) ([a-z ]+?)(?= ?(?:[,.;!?]|\bbut\b|\bjust\b|\bonly\b|\bi\b|\bwe\b|$))/g, function(m, what){
      if(/^(?:idea|sure|problem|matter|worries|limit|budget|rush|know|need|thanks|plan)\b/.test(what)) return m;
      plain(what).split(' ').forEach(function(w){ if(!STOP[w]) not.push(stem(w)); }); return ' '; });
    return {text:t.replace(/\s+/g,' ').trim(), not:not};
  }
  var ALIAS = {'usa':'United States of America','america':'United States of America','united states':'United States of America','the states':'United States of America','new york':'United States of America','hawaii':'United States of America','california':'United States of America','las vegas':'United States of America',
    'uk':'United Kingdom','britain':'United Kingdom','england':'United Kingdom','scotland':'United Kingdom','wales':'United Kingdom','london':'United Kingdom','edinburgh':'United Kingdom','uae':'United Arab Emirates','emirates':'United Arab Emirates','dubai':'United Arab Emirates','abu dhabi':'United Arab Emirates',
    'drc':'Democratic Republic of the Congo','cote d ivoire':'Ivory Coast','vatican':'Holy See (Vatican City)','turkiye':'Turkey','holland':'Netherlands','amsterdam':'Netherlands','czech republic':'Czechia','prague':'Czechia','burma':'Myanmar','swaziland':'Eswatini','cape verde':'Cabo Verde','bosnia':'Bosnia and Herzegovina','trinidad':'Trinidad and Tobago','east timor':'Timor-Leste',
    'kigali':'Rwanda','musanze':'Rwanda','lake kivu':'Rwanda','nyungwe':'Rwanda','akagera':'Rwanda','nairobi':'Kenya','maasai mara':'Kenya','masai mara':'Kenya','mombasa':'Kenya','zanzibar':'Tanzania','serengeti':'Tanzania','kilimanjaro':'Tanzania','ngorongoro':'Tanzania','cape town':'South Africa','kruger':'South Africa','johannesburg':'South Africa','cairo':'Egypt','luxor':'Egypt','marrakech':'Morocco','marrakesh':'Morocco','sahara':'Morocco','bwindi':'Uganda','kampala':'Uganda','victoria falls':'Zimbabwe','okavango':'Botswana','addis ababa':'Ethiopia','lagos':'Nigeria',
    'bali':'Indonesia','tokyo':'Japan','kyoto':'Japan','osaka':'Japan','bangkok':'Thailand','phuket':'Thailand','chiang mai':'Thailand','hanoi':'Vietnam','ha long bay':'Vietnam','seoul':'South Korea','beijing':'China','shanghai':'China','great wall':'China','delhi':'India','mumbai':'India','taj mahal':'India','goa':'India','kathmandu':'Nepal','everest':'Nepal','angkor wat':'Cambodia','petra':'Jordan',
    'paris':'France','eiffel tower':'France','nice':'','rome':'Italy','venice':'Italy','florence':'Italy','tuscany':'Italy','amalfi':'Italy','barcelona':'Spain','madrid':'Spain','seville':'Spain','lisbon':'Portugal','porto':'Portugal','athens':'Greece','santorini':'Greece','crete':'Greece','istanbul':'Turkey','cappadocia':'Turkey','berlin':'Germany','munich':'Germany','vienna':'Austria','budapest':'Hungary','dublin':'Ireland','reykjavik':'Iceland','copenhagen':'Denmark','stockholm':'Sweden','oslo':'Norway',
    'nyc':'United States of America','san francisco':'United States of America','los angeles':'United States of America','miami':'United States of America','swiss alps':'Switzerland','morroco':'Morocco','maroc':'Morocco','marocco':'Morocco','giza':'Egypt','al ula':'Saudi Arabia','alula':'Saudi Arabia','mecca':'Saudi Arabia','makkah':'Saudi Arabia','riyadh':'Saudi Arabia','columbia':'Colombia','equador':'Ecuador','phi phi':'Thailand','krabi':'Thailand','siem reap':'Cambodia','gisenyi':'Rwanda','rubavu':'Rwanda','huye':'Rwanda','diani':'Kenya','machu picchu':'Peru','cusco':'Peru','lima':'Peru','patagonia':'Argentina','buenos aires':'Argentina','galapagos':'Ecuador','rio de janeiro':'Brazil','cancun':'Mexico','mexico city':'Mexico','tulum':'Mexico','havana':'Cuba','sydney':'Australia','melbourne':'Australia','queenstown':'New Zealand','toronto':'Canada','vancouver':'Canada','banff':'Canada'};
  /* Cities: "I want to go to Dubai" gets choices. A sight like Machu Picchu is added straight away. */
  var CITY = {}; ('new york|nyc|hawaii|california|las vegas|san francisco|los angeles|miami|london|edinburgh|dubai|abu dhabi|amsterdam|prague|kigali|musanze|gisenyi|rubavu|huye|nairobi|mombasa|diani|zanzibar|cape town|johannesburg|cairo|luxor|marrakech|marrakesh|kampala|addis ababa|lagos|bali|tokyo|kyoto|osaka|bangkok|phuket|chiang mai|krabi|siem reap|hanoi|seoul|beijing|shanghai|delhi|mumbai|goa|kathmandu|paris|rome|venice|florence|tuscany|amalfi|barcelona|madrid|seville|lisbon|porto|athens|santorini|crete|istanbul|cappadocia|berlin|munich|vienna|budapest|dublin|reykjavik|copenhagen|stockholm|oslo|cusco|lima|patagonia|buenos aires|galapagos|rio de janeiro|cancun|mexico city|tulum|havana|sydney|melbourne|queenstown|toronto|vancouver|banff|riyadh').split('|').forEach(function(x){ CITY[x] = 1; });
  /* Places people ask for that have no guide yet: say so instead of showing something else */
  var GAPS = {'taiwan':'Taiwan','taipei':'Taiwan','kosovo':'Kosovo','greenland':'Greenland','puerto rico':'Puerto Rico','antarctica':'Antarctica','bermuda':'Bermuda','aruba':'Aruba','curacao':'Curaçao','guadeloupe':'Guadeloupe','martinique':'Martinique','reunion island':'Réunion','la reunion':'Réunion','tahiti':'French Polynesia','bora bora':'French Polynesia','french polynesia':'French Polynesia','new caledonia':'New Caledonia','faroe islands':'Faroe Islands','cayman islands':'Cayman Islands','cook islands':'Cook Islands','guam':'Guam','gibraltar':'Gibraltar','western sahara':'Western Sahara','somaliland':'Somaliland','falkland islands':'Falkland Islands','turks and caicos':'Turks and Caicos','virgin islands':'Virgin Islands'};
  function noGuide(q){ var t = ' '+plain(q)+' '; for(var k in GAPS) if(t.indexOf(' '+k+' ') > -1 && !(DB && DB.byName[GAPS[k]])) return GAPS[k]; return ''; }
  var REGIONS = [[/\beast africa\b/,/^East Africa/],[/\bwest africa\b/,/^West Africa/],[/\bnorth africa\b/,/^North Africa/],[/\bsouthern africa\b/,/^Southern Africa/],[/\bafrica\b/,/Africa$/],[/\bsouth ?east asia\b/,/^Southeast Asia/],[/\bmiddle east\b/,/^Middle East/],[/\bcentral asia\b/,/^Central Asia/],[/\basia\b/,/Asia$/],
    [/\b(scandinavia|nordic)\b/,/^(Scandinavia|Northern Europe)/],[/\beurope\b/,/Europe$|^Scandinavia$|^Baltic/],[/\bcaribbean\b/,/^Caribbean/],[/\bsouth america\b/,/^South America/],[/\bcentral america\b/,/^Central America/],[/\b(latin america)\b/,/^(South|Central) America/],[/\b(oceania|pacific)\b/,/^(Oceania|Pacific)/]];
  var DB = null, loading = null;
  function loadSearch(){
    return loading || (loading = fetch(PRE+'content/search.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
      var df = {}, vocab = {};
      DB = {c:d.c.map(function(c, i){ return {i:i, name:c[0], slug:c[1], region:c[2], capital:c[3], skip:c[4]===2, warn:!!c[4], low:c[5], high:c[6], stars:c[7], img:c[8]||'', p:plain(c[0])}; }), j:d.j, p:d.p, f:d.f||[], q:d.q||[], byName:{}, names:[], df:df, vocab:vocab};
      DB.c.forEach(function(c){ DB.byName[c.name] = c; DB.names.push([c.p, c]); var cap = plain(c.capital); if(cap && cap.length > 3 && !STOP[cap]){ DB.names.push([cap, c, 1]); CITY[cap] = 1; } });
      Object.keys(ALIAS).forEach(function(a){ var c = DB.byName[ALIAS[a]]; if(c) DB.names.push([a, c, 1]); });
      DB.names.sort(function(a, b){ return b[0].length - a[0].length; });
      DB.a = d.a.map(function(a, i){
        var o = {i:i, c:DB.c[a[0]], t:a[1], d:a[2], th:d.th[a[3]]||'', dur:a[4], cat:a[5], price:a[6]||'', img:a[7]||''};
        o.at = (d.at = d.at || {})[a[0]] = ((d.at[a[0]]) || 0) + 1; o.pt = plain(o.t); o.pd = plain(o.d);
        o.T = {}; o.D = {}; o.H = {};
        o.pt.split(' ').forEach(function(w){ o.T[stem(w)] = 1; }); o.pd.split(' ').forEach(function(w){ o.D[stem(w)] = 1; }); plain(o.th).split(' ').forEach(function(w){ o.H[stem(w)] = 1; });
        var all = {}; [o.T, o.D, o.H].forEach(function(x){ for(var w in x) all[w] = 1; }); for(var w in all) df[w] = (df[w]||0) + 1;
        return o;
      });
      return DB;
    }).catch(function(e){ loading = null; throw e; }));
  }
  /* Short photo address from search.json back to a full one (see short() in build_light.py) */
  function pic(k, w){
    if(!k) return '';
    if(k.indexOf('photo-') === 0) return 'https://images.unsplash.com/'+k+'?auto=format&fit=crop&w='+(w > 120 ? 640 : 200)+'&q=55';
    if(/^https?:|^\/|^(?:\.\.\/)?assets\//.test(k)) return k;
    var x = k.split('|'); return 'https://upload.wikimedia.org/wikipedia/commons/thumb/'+x[0]+'/'+(w > 330 ? 500 : w > 120 ? 330 : 120)+'px-'+(x[1] || x[0].split('/').pop());
  }
  function near(a, b, max){                       // spelling distance, stops early
    if(Math.abs(a.length-b.length) > max) return 9;
    var p = [], i, j; for(j = 0; j <= b.length; j++) p[j] = j;
    for(i = 1; i <= a.length; i++){ var q = [i], low = i;
      for(j = 1; j <= b.length; j++){ q[j] = Math.min(p[j]+1, q[j-1]+1, p[j-1]+(a[i-1]===b[j-1]?0:1)); if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) q[j] = Math.min(q[j], (near.pp||p)[j-2]+1); if(q[j] < low) low = q[j]; }
      if(low > max) return 9; near.pp = p; p = q; }
    return p[b.length];
  }
  function closest(w, list, first){ var max = w.length > 7 ? 2 : 1, best = null, bd = 9;
    list.forEach(function(x){ if(first && x[0] !== w[0]) return; near.pp = null; var d = near(w, x, max); if(d < bd || (d === bd && best && (DB.df[x]||0) > (DB.df[best]||0))){ bd = d; best = x; } }); return bd <= max ? best : null; }
  /* Splits a text into: countries named, words that matter, and what was corrected */
  function understand(q, typing, clean){
    var td = clean ? {text:q, not:[]} : tidy(q), text = ' '+plain(td.text)+' ', found = [], spots = [], fixed = '';
    DB.names.forEach(function(n){ var k = ' '+n[0]+' ', at = text.indexOf(k); if(at < 0) return;
      if(found.indexOf(n[1]) < 0) found.push(n[1]); if(n[2]) spots.push(n[0]);
      text = text.split(k).join(' '); });
    var region = null; REGIONS.some(function(r){ if(r[0].test(text)){ region = r[1]; text = text.replace(r[0], ' '); return true; } });
    var raw = text.split(' ').filter(function(w){ return w && !STOP[w] && !/^\d+$/.test(w); }), words = [];
    var moods = [], unknown = [];
    raw.forEach(function(w, n){
      if(MOOD[w]){ moods.push(w); return; }
      var s = stem(w), last = typing && n === raw.length-1;
      if(DB.df[s] || (SYN[s] && SYN[s].length)){ words.push(s); return; }
      if(last && w.length > 1){ var k; for(k in DB.df) if(k.indexOf(w) === 0){ words.push(w); return; } if(DB.c.some(function(c){ return c.p.indexOf(w) === 0; })){ words.push(w); return; } }
      if(w.length > 3){
        var one = DB.names.filter(function(x){ return x[0].indexOf(' ') < 0; }).map(function(x){ return x[0]; }), cn = w.length > 4 && closest(w, one, true);
        if(cn){ var c = DB.names.filter(function(x){ return x[0] === cn; })[0]; if(found.indexOf(c[1]) < 0) found.push(c[1]); if(c[2]) spots.push(cn); fixed = c[1].name; return; }
        var v = closest(s, DB.common || (DB.common = Object.keys(DB.df).filter(function(k){ return DB.df[k] > 2; })), true); if(v){ words.push(v); fixed = fixed || v; return; }
      }
      unknown.push(w);
    });
    /* words the guides have never heard of don't block the ones they know */
    if(!words.length){ if(moods.length){ var m = moods[0]; SYN[m] = MOOD[m].split(' ').map(stem); words.push(m); } else if(!found.length && !region) words = unknown.map(stem); }
    return {countries:found, spots:spots, region:region, words:words, fixed:fixed, unknown:unknown, moods:moods, not:td.not};
  }
  function idf(w){ return Math.log(1 + DB.a.length/(1 + (DB.df[w]||0))); }
  function scoreActs(u, typing, only){
    var words = u.words.filter(function(w, i){ return u.words.indexOf(w) === i; }), pool = DB.a, out = [];
    var inC = only || u.countries; if(inC.length) pool = pool.filter(function(a){ return inC.indexOf(a.c) > -1; });
    else if(u.region) pool = pool.filter(function(a){ return u.region.test(a.c.region); });
    var total = words.reduce(function(s, w){ return s + Math.min(idf(w), 7); }, 0), phrase = words.join(' ');
    var no = {}; (u.not||[]).forEach(function(w){ no[w] = 1; (SYN[w]||[]).forEach(function(y){ no[y] = 1; }); }); var anyNo = (u.not||[]).length;
    pool.forEach(function(a, n){
      if(anyNo){ for(var z in a.T) if(no[z]) return; }
      var s = 0, hit = 0, strong = 0;
      words.forEach(function(w, x){
        var v = Math.min(idf(w), 7), g = 0;
        if(a.T[w]) g = 10; else if(a.D[w]) g = 3.4; else if(a.H[w]) g = 1.6;
        if(w === 'mountain' && a.T.gorilla) g = 2;            // mountain gorillas are not a mountain trip
        if(!g && typing && !MOOD[w] && x === words.length-1 && w.length > 2){ for(var k in a.T) if(k.indexOf(w) === 0){ g = 8; break; } }
        if(w === 'pyramid' && a.c.name === 'Egypt' && (a.T.pyramid || a.T.giza)) g = 16;
        if(w === 'safari' && a.pt.indexOf('game drive') > -1) g = 13;
        if(g < 4 && SYN[w]) SYN[w].some(function(y){ if(a.T[y]){ g = Math.max(g, 5); return true; } if(a.D[y]) g = Math.max(g, 1.8); });
        if(g){ s += g*v; hit += v; if(g > 3) strong++; }
      });
      if(words.length && hit < total*.6) return;
      u.spots.forEach(function(p){ if((' '+a.pt+' ').indexOf(' '+p+' ') > -1) s += 30; else if((' '+a.pd+' ').indexOf(' '+p+' ') > -1) s += 18; });
      if(words.length > 1){ var st = a.pt.split(' ').map(stem).join(' '); if(st.indexOf(phrase) > -1) s += 25; }
      if(words.length){ if(a.price) s += 4; s += Math.min(a.c.stars, 40)/4 - a.pt.length/60; }
      s -= a.at*(words.length ? .2 : .5);                       // each guide lists its best things first
      if(a.c.skip && u.countries.indexOf(a.c) < 0) s *= .25;
      out.push({a:a, s:s, cover:total ? hit/total : 1, strong:strong});
    });
    return out.sort(function(x, y){ return y.s - x.s; });
  }
  /* Practical questions (content/answers.json): which SIM card, how do I pay, is it safe... */
  var ASKS = {known:/\b(?:(?:known|famous|best known|popular) for|special about|(?:what|whats) (?:is )?in)\b/, safe:/\b(?:(?:can|should|could) (?:i|we|people|tourists) (?:still )?(?:go|travel|visit)|(?:ok|okay|open) (?:to|for) (?:go|visit|travel|tourists|visitors)|people go|war|fighting|m23|safe|safety|danger|dangerous|crime|risky|warning)\b/, visa:/\b(?:visas?|passport|entry requirements?|eta|esta|etias|evisa)\b/, phone:/\b(?:e ?sim|sims?|sim cards?|internet|wifi|wi fi|mobile data|phone|network|networks|signal|mtn|airtel|safaricom|vodacom)\b/,
    money:/\b(?:money|cash|cards?|atms?|currency|exchange|tip|tips|tipping|pay|momo|m pesa|mpesa)\b/, health:/\b(?:vaccines?|vaccinations?|malaria|tap water|drink the water|health|hospital|doctor|yellow fever|ebola|medicine)\b/,
    arrive:/\b(?:airport|arrive|arriving|direct flights?|flights?)\b/, around:/\b(?:get around|getting around|transport|transportation|taxis?|cabs?|uber|bolt|yego|grab|gojek|careem|didi|indrive|tuk ?tuks?|matatus?|motos?|buses|bus|trains?|metro|rent a car|car rental|drive|driving|jr pass)\b/,
    stay:/\b(?:where to stay|where should i stay|hotels?|hostels?|accommodation|neighbou?rhoods?)\b/, cost:/\b(?:cost|costs|price|prices|expensive|cheap|how much|budget)\b/, book:/\b(?:book|booking|permits?|tickets?|entry fees?|park fees?|reserve)\b/,
    manners:/\b(?:laws?|rules?|illegal|banned|customs|etiquette|plastic|drones?|vapes?|dress)\b/};
  function askTopics(q){ var t = (' '+plain(q)+' ').replace(/ sim cards? /g, ' sim '); return Object.keys(ASKS).filter(function(k){ return ASKS[k].test(t); }); }
  function answersFor(q, names){
    if(!DB || !names.length) return [];
    var t = (' '+plain(q)+' ').replace(/ sim cards? /g, ' sim '); return DB.q.filter(function(x){ return names.indexOf(DB.c[x[0]].name) > -1 && ASKS[x[1]] && ASKS[x[1]].test(t); }).slice(0, 3).map(function(x){ var c = DB.c[x[0]]; return {country:c.name, id:x[1], q:x[2], short:x[3], url:PRE+'places/'+c.slug+'.html#answer-'+x[1]}; });
  }
  /* Everything for the search panel, best kind of answer first */
  function search(q){
    var u = understand(q, true), acts = scoreActs(u, true), p = plain(q), last = p.split(' ').pop();
    var places = u.countries.slice(), starts = p.length > 1 && !u.countries.length ? DB.c.filter(function(c){ return c.p.indexOf(p) === 0 || (c.p.indexOf(' '+p) > -1 && p.length > 3) || (last.length > 2 && c.p.indexOf(last) === 0); }) : [];
    starts.forEach(function(c){ if(places.indexOf(c) < 0) places.push(c); });
    var named = places.length > 0, forIt = [];
    if(!named && (u.words.length || u.region)){                 // "surf" also answers: which countries are good for it
      acts.some(function(x){ if(!x.a.c.skip && forIt.indexOf(x.a.c) < 0) forIt.push(x.a.c); return forIt.length > 3; });
    }
    /* mix countries, so one of them doesn't fill the whole list */
    var seen = {}, top = [], rest = []; acts.forEach(function(x){ var k = x.a.c.i; seen[k] = (seen[k]||0) + 1; (named || seen[k] < 3 ? top : rest).push(x.a); });
    var has = function(s){ s = plain(s).split(' ').map(stem); return u.words.length ? u.words.every(function(w){ return s.some(function(x){ return x === w || (w.length > 2 && x.indexOf(w) === 0); }); }) : places.length > 0; };
    var inPlace = function(s){ return !u.countries.length || u.countries.some(function(c){ return (s||'').indexOf(c.name) > -1; }); };
    return {u:u, named:named, places:named ? places.slice(0, 6) : forIt, acts:top.concat(rest),
      journal:DB.j.filter(function(j){ return has(j[0]+' '+j[1]+' '+j[3]) && inPlace(j[3]+j[0]); }).slice(0, 4),
      photos:DB.p.filter(function(g){ return p && (plain(g[0]+' '+g[1]+' '+g[2]).indexOf(p) > -1); }).slice(0, 2)};
  }
  /* "I want to see gorillas, visit a tea plantation in Rwanda and surf in Cape Town" → one activity for each wish.
     A wish without a country looks at the countries named around it first. */
  function wishes(text){
    var said = text, td = tidy(text); text = td.text;
    var parts = text.split(/\s*(?:[,;\n!?]|\.(?!\d)|\band then\b|\bthen\b|\balso\b|\bplus\b|\bas well as\b|\bafter that\b|\band\b|&)\s*/i).filter(function(x){ return x && plain(x); });
    var list = parts.map(function(x){ var u = understand(x, false, true); u.not = td.not; var d = /\bday\s*(\d{1,2})\b/i.exec(x); var at = said.toLowerCase().indexOf(x.trim()); return {text:at > -1 ? said.substr(at, x.trim().length) : x.trim(), u:u, day:d ? Math.min(30, +d[1]) : 0}; });
    var fits = function(h){ return h && h.cover >= .6 && h.strong > 0; };
    for(var i = 0; i < list.length-1; i++){                     // "black and white rhinos" is one wish, not two
      var a = list[i], b = list[i+1]; if(!a.u.words.length || !b.u.words.length || a.u.unknown.length || b.u.unknown.length) continue;
      if(a.u.words.length === 1 && /^(black|white|red|green|blue|big|small|old|new|local|wild|hot|cold)$/.test(a.u.words[0])){ list.splice(i, 2, {text:a.text+' and '+b.text, u:b.u, day:a.day||b.day}); continue; }
      var both = understand(a.text+' '+b.text, false, true), h = scoreActs(both, false)[0];
      if(h && h.cover > .97 && h.strong >= both.words.length && !fits(scoreActs(a.u, false)[0])){ list.splice(i, 2, {text:a.text+' and '+b.text, u:both, day:a.day||b.day}); }
    }
    var out = [], used = {}, all = []; list.forEach(function(w){ w.u.countries.forEach(function(c){ if(all.indexOf(c) < 0) all.push(c); }); });
    list.forEach(function(w, i){
      if(!w.u.words.length && !w.u.spots.length){ return; }
      if(!w.u.words.length){                                   // only a place was named: take what is really there
        var there = scoreActs(w.u, false, w.u.countries).filter(function(x){ return !used[x.a.i] && x.s > 10; });
        if(there[1] && w.u.spots.every(function(p){ return CITY[p]; })){ out.push({text:w.text, day:w.day, a:null, more:[], pick:there.slice(0, 3).map(function(x){ return x.a; })}); return; }
        if(there[0]){ used[there[0].a.i] = 1; out.push({text:w.text, day:w.day, a:there[0].a, more:there.slice(1, 5).map(function(x){ return x.a; })}); } else out.push({text:w.text, day:w.day, a:null, more:[], where:w.u.countries[0] || null});
        return;
      }
      var near = [], k; if(w.u.countries.length) near = [w.u.countries];
      else { for(k = i-1; k >= 0; k--) if(list[k].u.countries.length){ near.push(list[k].u.countries); break; } for(k = i+1; k < list.length; k++) if(list[k].u.countries.length){ near.push(list[k].u.countries); break; } if(all.length) near.push(all); }
      var hits = null, best = -1;
      near.forEach(function(cs){ var h = scoreActs(w.u, false, cs).filter(function(x){ return !used[x.a.i]; }); if(fits(h[0]) && h[0].s > best){ hits = h; best = h[0].s; } });
      if(!hits && !w.u.countries.length){ var h = scoreActs(w.u, false).filter(function(x){ return !used[x.a.i]; }); if(fits(h[0])) hits = h; }
      /* Sure enough to add? A named place, or something so special that only a few guides have it.
         "A beach" or "surfing" somewhere in the world is a choice, not an answer. */
      var alt = / or /.test(' '+w.text+' ') ? w.text.split(/ or /).map(function(x){ var v = understand(x, false, true); v.not = td.not; return scoreActs(v, false, w.u.countries.length ? w.u.countries : (near[0]||null)).concat(near.length ? scoreActs(v, false) : []).slice(0, 2); }) : null;
      if(alt && alt.every(function(x){ return x.length; })) hits = alt.reduce(function(m, x){ return m.concat(x); }, []);
      var rare = w.u.words.slice().sort(function(x, y){ return idf(y) - idf(x); })[0];
      var sure = hits && !alt && !w.u.moods.length && !w.u.unknown.length && (best > -1 || (hits[0].a.T[rare] && !/^(party|night|museum|market|food|festival|history|histor|templ|beach|surf|hik|mountain)$/.test(rare) && DB.a.filter(function(x){ return x.T[rare]; }).length < 13));
      if(!hits && !w.u.unknown.length || (!hits && w.u.words.some(function(q){ return DB.df[q] || SYN[q]; }))){ var soft = scoreActs(w.u, false).filter(function(x){ return x.cover >= .6; }); if(soft.length) hits = soft; }
      if(hits && !sure){ var one = {}; out.push({text:w.text, day:w.day, a:null, more:[], pick:hits.filter(function(x){ var k = x.a.c.i; if(one[k] && !w.u.countries.length) return false; return one[k] = 1; }).slice(0, 3).map(function(x){ return x.a; })}); return; }
      if(hits){ used[hits[0].a.i] = 1; out.push({text:w.text, day:w.day, a:hits[0].a, more:hits.slice(1, 5).filter(function(x){ return x.cover >= .6; }).map(function(x){ return x.a; })}); }
      else out.push({text:w.text, day:w.day, a:null, more:[], where:w.u.countries[0] || null});
    });
    return {list:out, countries:all};
  }

  /* ─────────── the trip: one list for the map, the country pages, search and chat ─────────── */
  var KEY = 'diskoverus_itinerary_v1', OPS = 'du_itin_ops', WEIGHT = {morning:.25, evening:.25, half:.5, full:1, multi:1};
  function tripGet(){ try{ var t = JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(t) ? t : []; }catch(e){ return []; } }
  function tkey(x){ return x.countryId+'|'+x.title; }
  /* Signed-in visitors have a saved copy online. Changes made on a page that can't reach it wait here. */
  function tripSet(list, ops){
    try{ localStorage.setItem(KEY, JSON.stringify(list)); }catch(e){}
    if(window.__duTripSet) window.__duTripSet(list);
    if(window.__syncItinerary || window.__placeItinReady){ if(window.__placeItinSync) window.__placeItinSync(list); }
    else { try{ if(localStorage.getItem('du_itin_owner')) localStorage.setItem(OPS, JSON.stringify((JSON.parse(localStorage.getItem(OPS)||'[]')).concat(ops).slice(-200))); }catch(e){} }
    document.dispatchEvent(new CustomEvent('du:trip'));
  }
  /* Used when the saved copy arrives: puts the waiting changes on top of it */
  function applyWaiting(list){
    var ops = []; try{ ops = JSON.parse(localStorage.getItem(OPS)||'[]'); localStorage.removeItem(OPS); }catch(e){}
    ops.forEach(function(o){ var i = list.findIndex(function(x){ return tkey(x) === (o.del || tkey(o.add)); }); if(o.del){ if(i > -1) list.splice(i, 1); } else if(i < 0) list.push(o.add); });
    return {list:list, changed:ops.length > 0};
  }
  function inTrip(a){ var k = cid(a.c.name)+'|'+a.t; return tripGet().some(function(x){ return tkey(x) === k; }); }
  function toItem(a, day){ return {countryId:cid(a.c.name), countryName:a.c.name, title:a.t, dur:a.dur, cat:a.cat, desc:a.d, day:day, time:'', timeEnd:'', place:'', img:''}; }
  /* Fills the last day while it has room; another country starts a new day */
  function tripAdd(acts){
    var list = tripGet(), ops = [], n = 0, order = [];
    acts.forEach(function(x){ var a = x.a || x; if(order.indexOf(a.c.i) < 0) order.push(a.c.i); });
    acts.slice().map(function(x, i){ return {a:x.a || x, day:x.day||0, i:i}; }).sort(function(x, y){ return order.indexOf(x.a.c.i) - order.indexOf(y.a.c.i) || ((x.a.dur === 'evening') - (y.a.dur === 'evening')) || x.i - y.i; }).forEach(function(x){
      var id = cid(x.a.c.name); if(list.some(function(y){ return tkey(y) === id+'|'+x.a.t; })) return;
      var day = x.day; if(!day){
        day = list.reduce(function(m, y){ return Math.max(m, y.day||1); }, 0) || 1;
        var on = list.filter(function(y){ return (y.day||1) === day; }), used = on.reduce(function(s, y){ return s + (WEIGHT[y.dur]||.5); }, 0);
        if(on.length && (used + (WEIGHT[x.a.dur]||.5) > 1.01 || on[0].countryId !== id)) day++;
      }
      var it = toItem(x.a, day); list.push(it); ops.push({add:it}); n++;
    });
    if(n) tripSet(list, ops); return n;
  }
  function tripDel(keys){ var list = tripGet(), left = list.filter(function(x){ return keys.indexOf(tkey(x)) < 0; }); if(left.length < list.length) tripSet(left, keys.map(function(k){ return {del:k}; })); return list.length - left.length; }

  /* ─────────── voice: the phone's own speech recognition, free ─────────── */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>', talking = null;
  function voice(btn, onText, onDone){
    if(!SR){ btn.hidden = true; return; }
    btn.innerHTML = MIC; btn.setAttribute('aria-label', 'Speak'); btn.title = 'Speak';
    btn.addEventListener('click', function(){
      if(talking){ talking.stop(); return; }
      var r = new SR(), said = ''; talking = r;
      r.lang = /^en/i.test(navigator.language||'') ? navigator.language : 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      btn.classList.add('on'); btn.setAttribute('aria-label', 'Stop listening'); toast('Listening. Speak in English.');
      r.onresult = function(e){ said = ''; for(var i = 0; i < e.results.length; i++) said += e.results[i][0].transcript; onText(said.trim()); };
      r.onerror = function(e){ if(e.error === 'aborted') return; toast(e.error === 'no-speech' ? "I didn't hear anything. Try again." : 'Voice is off in this browser. Allow the microphone, or use the mic on your keyboard.', 5000); };
      r.onend = function(){ talking = null; if(/^Listening/.test(toastEl.textContent)) toastEl.classList.remove('show'); btn.classList.remove('on'); btn.setAttribute('aria-label', 'Speak'); if(said.trim()) onDone(said.trim()); };
      try{ r.start(); }catch(e){ talking = null; btn.classList.remove('on'); }
    });
  }
  var toastEl, toastT;
  function toast(msg, ms, action){
    if(!toastEl){ toastEl = document.createElement('div'); toastEl.className = 'du-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; if(action){ var b = document.createElement('button'); b.type = 'button'; b.textContent = action[0]; b.addEventListener('click', function(){ toastEl.classList.remove('show'); action[1](); }); toastEl.appendChild(b); }
    toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.classList.remove('show'); }, ms||2600);
  }
  function openTrip(){ if(toastEl) toastEl.classList.remove('show'); close(); if(window.__openTrip) window.__openTrip(); else location.href = PRE+'index.html#trip'; }
  function openAsk(text){ close(); if(window.__openAsk) window.__openAsk(text||''); else location.href = PRE+'index.html#ask'+(text ? '='+encodeURIComponent(text) : ''); }

  /* ─────────── search panel ─────────── */
  var scrim, panel, input, results, tripBar, sel = -1, shown = 8, back = null, rows = [];
  var TRY = ['Gorillas and coffee in Rwanda','Surf in Cape Town, then wine','Somewhere quiet, no crowds'];
  var IDEAS = ['Gorillas','Beaches','Safari','Street food','Surf','Temples','Hot springs','Rwanda'];
  function buildUI(){
    scrim = document.createElement('div'); scrim.className = 'ss-scrim';
    panel = document.createElement('div'); panel.className = 'ss-panel'; panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-label','Search');
    panel.innerHTML = '<div class="ss-top"><input class="ss-input" id="ssInput" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Where to, or what to do?" aria-label="Search places and things to do"><button type="button" class="du-mic" id="ssMic"></button><button type="button" class="ss-cancel">Close</button></div>'+
      '<div class="ss-results" id="ssResults" aria-live="polite"></div><div class="ss-trip" hidden><span></span><button type="button">Open My Trip</button></div>';
    document.body.appendChild(scrim); document.body.appendChild(panel);
    input = panel.querySelector('#ssInput'); results = panel.querySelector('#ssResults'); tripBar = panel.querySelector('.ss-trip');
    scrim.addEventListener('click', close); panel.querySelector('.ss-cancel').addEventListener('click', close);
    tripBar.querySelector('button').addEventListener('click', openTrip);
    voice(panel.querySelector('#ssMic'), function(t){ input.value = t; shown = 8; run(t); }, function(t){ input.value = t; run(t); });
    input.addEventListener('input', function(){ shown = 8; run(input.value); });
    panel.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ e.stopPropagation(); close(); }
      else if(e.key === 'Tab'){ var f = [].filter.call(panel.querySelectorAll('input,button,a[href]'), function(x){ return x.offsetParent; }); if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey && document.activeElement === f[f.length-1]){ e.preventDefault(); f[0].focus(); } }
      else if(e.target === input && (e.key === 'ArrowDown' || e.key === 'ArrowUp')){ e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
      else if(e.target === input && e.key === 'Enter'){ e.preventDefault(); var a = results.querySelectorAll('.ss-item')[sel]; if(a) a.click(); else { input.blur(); if(input.value.trim()) remember(input.value.trim()); } }
    });
    results.addEventListener('scroll', function(){ if(document.activeElement === input && matchMedia('(pointer:coarse)').matches) input.blur(); }, {passive:true});   // the keyboard leaves when you scroll
    results.addEventListener('click', function(e){
      var b = e.target.closest('button,a'); if(!b) return;
      if(b.dataset.add){ var a = DB.a[+b.dataset.add]; if(inTrip(a)){ tripDel([cid(a.c.name)+'|'+a.t]); } else { tripAdd([a]); remember(input.value.trim()); } paint(); return; }
      if(b.dataset.q){ input.value = b.dataset.q; shown = 8; run(b.dataset.q); return; }
      if(b.dataset.more){ shown += 12; run(input.value); return; }
      if(b.dataset.all){ var n = tripAdd(rows.filter(function(w){ return w.a; })); toast(n ? n+' added to My Trip' : 'Already in My Trip'); paint(); return; }
      if(b.dataset.ask !== undefined){ openAsk(b.dataset.ask); return; }
      if(b.dataset.tool){ close(); if(window.__openTool) window.__openTool(b.dataset.tool); else location.href = PRE+'index.html#tool='+b.dataset.tool; return; }
      if(b.href){ remember(input.value.trim()); if(b.href.split('#')[0] === location.href.split('#')[0]) close(); }
    });
  }
  /* Kuri's own films: by country, by words in the title, or by asking for a film or video */
  function filmsFor(q, cs){
    var p = plain(q), ask = /\b(films?|videos?|vlogs?|youtube|cinematic|watch)\b/.test(p), ws = p.split(' ').filter(function(w){ return w.length > 3 && !STOP[w]; });
    return DB.f.filter(function(f){ var t = ' '+plain(f[0])+' '; return ask ? (!cs.length || cs.some(function(c){ return c.name === f[1]; })) : (cs.some(function(c){ return c.name === f[1]; }) && plain(f[1]) === p) || ws.some(function(w){ return plain(f[1]).indexOf(w) < 0 && t.indexOf(' '+w+' ') > -1; }); }).slice(0, 3);
  }
  function remember(q){ if(q.length < 3) return; try{ var r = JSON.parse(localStorage.getItem('du_recent')||'[]').filter(function(x){ return x.toLowerCase() !== q.toLowerCase(); }); r.unshift(q.slice(0, 60)); localStorage.setItem('du_recent', JSON.stringify(r.slice(0, 4))); }catch(e){} }
  function move(d){
    var els = results.querySelectorAll('.ss-item'); if(!els.length) return;
    sel = (sel+d+els.length)%els.length; els.forEach(function(e, i){ e.classList.toggle('sel', i === sel); }); els[sel].scrollIntoView({block:'nearest'});
  }
  function open(q){
    if(!panel) buildUI();
    back = document.activeElement; if(typeof q === 'string') input.value = q;
    scrim.classList.add('show'); panel.classList.add('show'); document.documentElement.classList.add('du-finding');
    input.focus();                                   // straight away, or an iPhone won't open its keyboard
    run(input.value);
    loadSearch().then(function(){ run(input.value); }, function(){ results.innerHTML = '<div class="ss-empty">Search could not load. Check your connection and try again.</div>'; });
  }
  function close(){ if(!panel || !panel.classList.contains('show')) return; if(talking) talking.abort(); scrim.classList.remove('show'); panel.classList.remove('show'); document.documentElement.classList.remove('du-finding'); input.blur(); if(back && back.focus && back.offsetParent) back.focus({preventScroll:true}); }
  function icon(p){ return '<span class="ss-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg></span>'; }
  var PIN = '<path d="M12 21s-7-7.2-7-12a7 7 0 0 1 14 0c0 4.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.4"/>', PAGE = '<path d="M6 3h9l4 4v14H6ZM9 11h7M9 15h7"/>', CAM = '<path d="M4 8h3l1.5-2h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.4"/>', TALK = '<path d="M4 5h16v11H9l-5 4Z"/>';
  function shot(k){ return k ? '<img class="ss-shot" src="'+esc(pic(k, 100))+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : ''; }
  function item(u, ic, t, s, k){ return '<a class="ss-item" href="'+esc(u)+'">'+(k ? shot(k) : icon(ic))+'<span class="ss-txt"><b>'+esc(t)+'</b><span>'+esc(s||'')+'</span></span></a>'; }
  function cUrl(c){ return c.slug ? PRE+'places/'+c.slug+'.html' : PRE+'index.html'; }
  function actRow(a){ return '<div class="ss-act"><a class="ss-item" href="'+cUrl(a.c)+'#do-'+slugify(a.t)+'">'+shot(a.img)+'<span class="ss-txt"><b>'+esc(a.t)+'</b><span>'+esc(a.c.name)+(a.c.skip ? ' · <i class="du-warn-tag">Safety warning</i>' : '')+(a.price ? ' · '+a.price : '')+'</span></span></a><button type="button" class="ss-add" data-add="'+a.i+'"></button></div>'; }
  function paint(){
    results.querySelectorAll('.ss-add').forEach(function(b){ var a = DB.a[+b.dataset.add], on = inTrip(a); b.classList.toggle('on', on); b.textContent = on ? 'Added' : 'Add'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ')+a.t+(on ? ' from' : ' to')+' My Trip'); });
    var n = tripGet().length; tripBar.hidden = !n; tripBar.querySelector('span').textContent = n+(n === 1 ? ' stop' : ' stops')+' in My Trip';
  }
  function chips(list){ return '<div class="ss-chips">'+list.map(function(x){ return '<button type="button" data-q="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+'</div>'; }
  function run(q){
    q = (q||'').trim(); sel = -1; rows = [];
    if(!DB){ results.innerHTML = '<div class="ss-empty">'+(q ? 'Loading…' : 'Try gorillas, beaches or a country.')+'</div>'; tripBar.hidden = true; return; }
    var html = '';
    if(!q){
      var rec = []; try{ rec = JSON.parse(localStorage.getItem('du_recent')||'[]'); }catch(e){}
      html = (rec.length ? '<div class="ss-group">Recent</div>'+chips(rec) : '')+'<div class="ss-group">Ideas</div>'+chips(IDEAS)+'<div class="ss-group">Or say it your way</div>'+chips(TRY)+
        '<div class="ss-group">Not sure yet?</div><div class="ss-tools"><button type="button" data-tool="match">Find my match</button><button type="button" data-tool="compare">Compare two countries</button><button type="button" data-tool="budget">Budget calculator</button><button type="button" data-ask="">Ask Diskover</button></div>';
      results.innerHTML = html; results.scrollTop = 0; paint(); return;
    }
    var w = /,|\band\b|&|\bthen\b/i.test(q) && q.length > 14 ? wishes(q) : null;
    if(w && w.list.filter(function(x){ return x.a; }).length > 1){                 // several wishes at once
      rows = w.list; var ok = rows.filter(function(x){ return x.a; });
      html = '<div class="ss-group">Your list</div>'+ok.map(function(x){ return actRow(x.a); }).join('')+'<div class="ss-cta"><button type="button" data-all="1">Add all '+ok.length+' to My Trip</button></div>';
      var no = rows.filter(function(x){ return !x.a; }); if(no.length) html += '<p class="ss-note">No match for '+no.map(function(x){ return '“'+esc(x.text)+'”'; }).join(', ')+'.</p>';
      results.innerHTML = html; paint(); return;
    }
    var gap = noGuide(q); if(gap){ results.innerHTML = '<p class="ss-note">I don’t have a guide for '+esc(gap)+' yet. You can still add your own stops there in My Trip.</p><div class="ss-group">Ideas</div>'+chips(IDEAS); results.scrollTop = 0; paint(); return; }
    var r = search(q);
    var pl = r.places.length ? '<div class="ss-group">'+(r.named ? 'Places' : 'Good countries for this')+'</div>'+r.places.map(function(c){ return item(cUrl(c), PIN, c.name, c.region+(c.skip ? ' · Safety warning, read it first' : c.warn ? ' · Safety note for some areas' : c.low ? ' · $'+c.low+'–$'+c.high+' a day' : ''), c.img); }).join('') : '';
    var ac = r.acts.length ? '<div class="ss-group">Things to do'+(r.u.countries.length === 1 ? ' in '+esc(r.u.countries[0].name) : '')+'</div>'+r.acts.slice(0, shown).map(actRow).join('')+(r.acts.length > shown ? '<div class="ss-cta quiet"><button type="button" data-more="1">Show more</button></div>' : '') : '';
    if(r.u.fixed && !new RegExp('\\b'+r.u.fixed, 'i').test(q)) html += '<p class="ss-note">Showing results for “'+esc(r.u.fixed)+'”.</p>';
    var an = answersFor(q, r.u.countries.map(function(c){ return c.name; })); if(an.length) html += '<div class="ss-group">Answers</div>'+an.map(function(x){ return item(x.url, TALK, x.q, x.short); }).join('');
    html += r.named ? pl+ac : ac+pl;
    if(r.journal.length) html += '<div class="ss-group">Journal</div>'+r.journal.map(function(j){ return item(PRE+'journal/'+j[2]+'.html', PAGE, j[0], j[1]); }).join('');
    var films = filmsFor(q, r.u.countries); if(films.length) html += '<div class="ss-group">Films by Kuri</div>'+films.map(function(f){ var c = DB.byName[f[1]]; return item((c ? cUrl(c) : PRE+'gallery.html')+'#film-'+f[2], CAM, f[0], f[1], 'https://i.ytimg.com/vi/'+f[2]+'/mqdefault.jpg'); }).join('');
    if(r.photos.length) html += '<div class="ss-group">Photos</div>'+r.photos.map(function(g){ return item(PRE+'gallery.html', CAM, g[0], g[1], g[3] ? PRE+'assets/thumbs/'+g[3]+'-400.webp' : ''); }).join('');
    if(!html) html = '<p class="ss-note">I didn’t find “'+esc(q)+'”. What is it closest to?</p>'+chips(['Beaches','Safari','Hiking','Street food','Temples','Snow']);
    html += '<div class="ss-group">Have a question?</div><button type="button" class="ss-item ss-askrow" data-ask="'+esc(q)+'">'+icon(TALK)+'<span class="ss-txt"><b>Ask Diskover</b><span>“'+esc(q)+'”</span></span></button>';
    results.innerHTML = html; if(shown === 8) results.scrollTop = 0; paint();
  }

  /* ─────────── phone menu at the bottom, on every page ─────────── */
  function buildBar(){
    if(document.querySelector('.du-bar') || /\/links(\.html)?$/.test(location.pathname)) return;
    var home = /\/(index\.html)?$/.test(location.pathname) && !PRE, nav = document.createElement('nav'); nav.className = 'du-bar'; nav.setAttribute('aria-label', 'Main');
    var I = function(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; };
    nav.innerHTML = '<a href="'+PRE+'index.html"'+(home ? ' aria-current="page"' : /\/places\//.test(location.pathname) ? ' aria-current="true"' : '')+'>'+I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>')+'<span>Explore</span></a>'+
      '<button type="button" data-b="find">'+I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.7-4.7"/>')+'<span>Search</span></button>'+
      '<button type="button" data-b="ask">'+I(TALK)+'<span>Ask</span></button>'+
      '<button type="button" data-b="trip">'+I('<path d="M4 7h16v13H4ZM9 7V4h6v3M4 12h16"/>')+'<i hidden></i><span>My Trip</span></button><b class="du-lens" aria-hidden="true"></b><em class="du-count" aria-hidden="true" hidden></em>';
    document.body.appendChild(nav); document.body.classList.add('has-bar');
    nav.addEventListener('click', function(e){ if(nav.classList.contains('mini')){ e.preventDefault(); fold(false); return; } var b = e.target.closest('[data-b]'), a = e.target.closest('a'), on = document.documentElement.classList.contains('du-trip'); if(on && window.__closeTrip){ window.__closeTrip(); if(b && b.dataset.b === 'trip') return; } if(b) ({find:function(){ open(); }, ask:function(){ openAsk(); }, trip:openTrip})[b.dataset.b](); else if(a && home){ e.preventDefault(); if(window.__goHome) window.__goHome(); window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); } });
    var count = function(){ var n = tripGet().length, i = nav.querySelector('i'); var c = nav.querySelector('.du-count'); i.hidden = c.hidden = !n; i.textContent = c.textContent = n > 99 ? '99+' : n; nav.querySelector('[data-b=trip]').setAttribute('aria-label', 'My Trip, '+n+(n === 1 ? ' stop' : ' stops')); };
    count(); document.addEventListener('du:trip', count); window.addEventListener('storage', count);
    // the glass highlight slides to the open section; the bar shrinks while reading down and grows back on the way up
    var tabs = nav.querySelectorAll('a,button'), page = tabs[0].getAttribute('aria-current'), last = window.scrollY, tick = false;
    // like X: one round button while scrolling down, the whole menu on the way up or after a tap
    var fold = function(on){ if(on === nav.classList.contains('mini')) return; nav.classList.toggle('mini', on); document.documentElement.classList.toggle('du-mini', on);
      if(on){ tabs[0].setAttribute('aria-label', 'Show menu'); tabs[0].setAttribute('aria-expanded', 'false'); } else { tabs[0].removeAttribute('aria-label'); tabs[0].removeAttribute('aria-expanded'); last = window.scrollY; } };
    var mark = function(){ var trip = document.documentElement.classList.contains('du-trip');
      if(trip || !page) tabs[0].removeAttribute('aria-current'); else tabs[0].setAttribute('aria-current', page);
      if(trip) tabs[3].setAttribute('aria-current', 'true'); else tabs[3].removeAttribute('aria-current');
      nav.classList.toggle('none', !trip && !page); nav.style.setProperty('--tab', trip ? 3 : 0); tabs.forEach(function(t, k){ t.classList.toggle('keep', k === (trip ? 3 : 0)); }); if(trip) fold(false); };
    mark(); document.addEventListener('du:view', mark);
    window.addEventListener('scroll', function(){ if(tick) return; tick = true; requestAnimationFrame(function(){ tick = false;
      var y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));     // the bounce at the ends is not scrolling
      if(y < 60 || y < last - 8) fold(false); else if(y > last + 8) fold(true); if(Math.abs(y - last) > 8 || y < 60) last = y; }); }, {passive:true});
  }
  /* Coming from search: show the activity itself, not the top of a long page */
  function jumpToActivity(){
    var fm = /^#film-([\w-]{11})$/.exec(location.hash), fb = fm && document.querySelector('.pc-film[data-yt="'+fm[1]+'"]'); if(fb){ setTimeout(function(){ fb.scrollIntoView({block:'center', inline:'center'}); }, 200); return; }
    var am = /^#answer-([a-z]+)$/.exec(location.hash), ad = am && document.getElementById('answer-'+am[1]); if(ad){ ad.open = true; setTimeout(function(){ ad.scrollIntoView({block:'start'}); }, 120); return; }
    var m = /^#do-(.+)$/.exec(location.hash); if(!m) return;
    [].some.call(document.querySelectorAll('[data-title]'), function(el){ if(slugify(el.dataset.title) !== m[1]) return false;
      var g = el.closest('.pc-group'); if(g) g.classList.remove('closed');
      setTimeout(function(){ el.scrollIntoView({block:'center'}); el.classList.add('du-found'); }, 150); return true; });
  }
  function setup(){
    buildBar(); jumpToActivity(); window.addEventListener('hashchange', jumpToActivity);
    document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('.pa-jump a'); if(a && a.hash === location.hash) jumpToActivity(); });
    document.querySelectorAll('[data-find]').forEach(function(b){ b.addEventListener('click', function(){ open(b.dataset.find || undefined); }); });
    document.querySelectorAll('[data-askfor]').forEach(function(b){ b.addEventListener('click', function(){ openAsk(b.dataset.askfor); }); });
  }
  window.DU = {pic:pic, alias:ALIAS, answers:answersFor, topics:askTopics, topicsOf:function(n){ return DB ? DB.q.filter(function(x){ return DB.c[x[0]].name === n; }).map(function(x){ return {id:x[1], q:x[2]}; }) : []; }, films:function(q, names){ return DB ? filmsFor(q, (names||[]).map(function(n){ return DB.byName[n]; }).filter(Boolean)) : []; }, noGuide:noGuide, load:loadSearch, search:search, wishes:wishes, understand:function(q){ return understand(q); }, tidy:tidy, best:function(q, max){ var u = understand(q), one = {}, h = scoreActs(u, false).filter(function(x){ return x.cover >= .6 && (!max || (x.a.c.low+x.a.c.high)/2 <= max) && (!x.a.c.skip || u.countries.length); }); return {u:u, acts:h.filter(function(x){ var k = x.a.c.i; if(u.countries.length) return true; if(one[k]) return false; return one[k] = 1; }).map(function(x){ return x.a; })}; }, find:open, trip:{get:tripGet, set:tripSet, add:tripAdd, del:tripDel, has:inTrip, key:tkey, waiting:applyWaiting}, voice:voice, toast:toast, db:function(){ return DB; }};
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();

  /* ─────────── one menu button on phones, instead of a second row of links ─────────── */
  function buildMenu(nav){
    var btn = document.createElement('button'), box = null; btn.type = 'button'; btn.className = 'menu-btn'; btn.setAttribute('aria-label', 'Menu'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>';
    var shut = function(back){ if(!box || !box.classList.contains('show')) return; box.classList.remove('show'); btn.setAttribute('aria-expanded', 'false'); if(back) btn.focus({preventScroll:true}); };
    var show = function(){
      if(!box){
        box = document.createElement('nav'); box.className = 'du-menu lg'; box.setAttribute('aria-label', 'More pages');
        nav.querySelectorAll('a').forEach(function(a){
          if(a.closest('.user-chip, .avatar-menu') || a.matches('.nav-avatar, [data-authnav]')) return;
          var c = document.createElement('a'); c.href = a.getAttribute('href'); c.textContent = a.textContent.trim(); if(a.getAttribute('aria-current')) c.setAttribute('aria-current', a.getAttribute('aria-current'));
          c.addEventListener('click', function(e){ shut(); if(a.getAttribute('href')[0] === '#'){ e.preventDefault(); e.stopPropagation(); a.click(); } }); box.appendChild(c); });
        var h = document.createElement('p'); h.className = 'du-menu-head'; h.textContent = 'Trip tools'; box.appendChild(h);
        [['match','Find my trip match'],['compare','Compare countries'],['budget','Budget calculator']].forEach(function(x){
          var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1];
          b.addEventListener('click', function(){ shut(); if(window.__openTool) window.__openTool(x[0]); else location.href = PRE+'index.html#tool='+x[0]; }); box.appendChild(b); });
        var t = document.createElement('button'); t.type = 'button'; t.className = 'du-menu-theme';
        t.addEventListener('click', function(){ applyTheme(currentTheme() === 'light' ? 'dark' : 'light'); shut(true); }); box.appendChild(t);
        document.body.appendChild(box);
      }
      box.querySelector('.du-menu-theme').textContent = currentTheme() === 'light' ? 'Dark mode' : 'Light mode';
      box.style.top = Math.round(btn.getBoundingClientRect().bottom + 10)+'px'; box.offsetWidth; box.classList.add('show'); btn.setAttribute('aria-expanded', 'true');
    };
    btn.addEventListener('click', function(e){ e.stopPropagation(); if(box && box.classList.contains('show')) shut(); else show(); });
    document.addEventListener('click', function(e){ if(box && !box.contains(e.target)) shut(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') shut(true); });
    window.addEventListener('scroll', function(){ shut(); }, {passive:true}); window.addEventListener('resize', function(){ shut(); });
    nav.appendChild(btn);
  }

  /* ─────────── inject buttons ─────────── */
  function inject(){
    applyTheme(currentTheme());
    document.querySelectorAll('.nav-right').forEach(function(nav){
      if(nav.querySelector('.theme-btn')) return;
      var sb=document.createElement('button');
      sb.className='search-btn'; sb.type='button'; sb.title='Search'; sb.setAttribute('aria-label','Search');
      sb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
      sb.addEventListener('click', function(){ open(); });
      var tb=document.createElement('button');
      tb.className='theme-btn'; tb.type='button';
      tb.addEventListener('click', function(){ applyTheme(currentTheme()==='light'?'dark':'light'); });
      nav.insertBefore(tb, nav.firstChild);
      nav.insertBefore(sb, nav.firstChild);
      buildMenu(nav);
    });
    applyTheme(currentTheme());
  }

  /* ─────────── collapse the "Explore destinations" footer link wall ───────────
     Every place page footer lists 190+ country links in one block. Left alone
     that reads as a wall of text, so this truncates it to a first screenful
     and adds a "Show all" toggle — pure display, the links themselves and
     their SEO value are unchanged, still all in the page's HTML. */
  function collapseFooterDests(){
    document.querySelectorAll('[data-to-top]').forEach(function(a){
      a.addEventListener('click', function(e){
        e.preventDefault();
        window.scrollTo({top:0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      });
    });
    document.querySelectorAll('.foot-dests .cols').forEach(function(cols){
      if(cols.dataset.collapseWired) return;
      cols.dataset.collapseWired = '1';
      var links = cols.querySelectorAll('a');
      var VISIBLE = 24;
      if(links.length <= VISIBLE) return;
      cols.classList.add('foot-collapsed');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'foot-dests-toggle';
      btn.textContent = 'Show all ' + links.length + ' destinations →';
      btn.addEventListener('click', function(){
        var collapsed = cols.classList.toggle('foot-collapsed');
        btn.textContent = collapsed ? 'Show all ' + links.length + ' destinations →' : 'Show fewer';
      });
      cols.insertAdjacentElement('afterend', btn);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', collapseFooterDests);
  else collapseFooterDests();

  document.addEventListener('keydown', function(e){
    var tag=(document.activeElement&&document.activeElement.tagName)||'';
    if(tag==='INPUT'||tag==='TEXTAREA') return;
    if(e.key==='/' ){ e.preventDefault(); open(); }
  });

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
