/* =====================================================================
   SHD TACTICAL TERMINAL — lógica do site (camada de código)
   ---------------------------------------------------------------------
   O conteúdo NÃO fica aqui: builds, guias, exóticos, loot da semana,
   vídeos, novidades e textos PT/EN vivem em assets/dados/*.json,
   um arquivo por seção, editável direto no GitHub pelo navegador.

   Estrutura do site em camadas:
     index.html            estrutura das telas
     assets/css/estilo.css visual
     assets/js/app.js      este arquivo (lógica + carregador)
     assets/dados/*.json   conteúdo editável
     assets/*.jpg          fotos das builds

   Ao publicar, preserve a chave real do YouTube no lugar do
   placeholder abaixo — nunca sobrescreva com o placeholder.
   ===================================================================== */
const YOUTUBE_API_KEY = "AIzaSyA6vpwAQEw7ziVKjk42-wFdfDfNDGCe0P4";
const YOUTUBE_CHANNEL_HANDLE = "@Deathstroke_PS";
const YOUTUBE_MAX_VIDEOS = 6;

/* ================= CARREGADOR DE DADOS =================
   Busca cada seção em assets/dados/<seção>.json e monta o objeto
   DADOS no mesmo formato de antes. Só então a lógica roda. */
var DADOS = null;
var ARQUIVOS_DADOS = ["builds","prototipos","guias","dlcs","exoticos","arsenal","hub","semanal","videos","cruzamento","novidades","textos"];

function carregarDados() {
  return Promise.all(ARQUIVOS_DADOS.map(function (nome) {
    return fetch("assets/dados/" + nome + ".json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error(nome + ".json: HTTP " + r.status);
        return r.json();
      })
      .then(function (json) { return [nome, json]; });
  })).then(function (pares) {
    DADOS = {};
    pares.forEach(function (p) { DADOS[p[0]] = p[1]; });
  });
}

carregarDados().then(function () {
  var aviso = document.getElementById("carregando");
  if (aviso) aviso.remove();
  iniciarApp();
}).catch(function (err) {
  var aviso = document.getElementById("carregando");
  if (aviso) {
    aviso.className = "carregando erro";
    aviso.innerHTML = "NÃO FOI POSSÍVEL CARREGAR OS DADOS DO TERMINAL.<br>" +
      "Confira a conexão e recarregue a página. Se você abriu o arquivo direto do disco, " +
      "sirva a pasta por um servidor local (ex.: <b>npx serve</b>) — o navegador bloqueia a leitura dos JSON via file://.<br>" +
      "COULD NOT LOAD TERMINAL DATA. Check your connection and reload the page.";
  }
  if (window.console) console.error(err);
});

/* =====================================================================
   LÓGICA DE RENDERIZAÇÃO — monta as telas a partir do DADOS.
   Roda só depois que os JSON chegam (ver carregador acima).
   Para alimentar o site, edite assets/dados/*.json, não este arquivo.
   ===================================================================== */
function iniciarApp() {
var lang="pt";
function ui(k){return DADOS["textos"]["interface"][lang][k]}
function curBuilds(){return DADOS["builds"][lang]}
function curRaids(){return DADOS["guias"][lang]}
function curExotics(){return DADOS["exoticos"][lang]}
function curAlerts(){return DADOS["hub"]["alertas"][lang]}

function translateStatic(){
  var skip={prioList:1,buildGrid:1,buildCount:1,buildPager:1,buildEmpty:1,dlcList:1,protoFloat:1,loadoutFloat:1,raidList:1,exoGrid:1,arsenalCats:1,exoChips:1,arsenalCount:1,arsenalMore:1,exoEmpty:1,threats:1,tickerTrack:1,modalContent:1,alertTicker:1,clock:1,ping:1,weeklyContent:1,newsContent:1,targetAlert:1,heroKicker:1,latestVideos:1,latestVideosStatus:1,anoNovoBack:1};
  function skipped(n){var el=n.parentElement;while(el){if(el.id&&skip[el.id])return true;if(el.tagName==="SCRIPT"||el.tagName==="STYLE")return true;el=el.parentElement}return false}
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){
    if(skipped(n))return;
    if(n.__pt===undefined)n.__pt=n.nodeValue;
    if(lang==="pt"){n.nodeValue=n.__pt;return}
    var key=n.__pt.trim();
    if(DADOS["textos"]["traducoes_en"][key])n.nodeValue=n.__pt.replace(key,DADOS["textos"]["traducoes_en"][key]);
  });
  document.querySelectorAll("[placeholder]").forEach(function(el){
    if(el.__ptPh===undefined)el.__ptPh=el.getAttribute("placeholder");
    el.setAttribute("placeholder",lang==="en"?(DADOS["textos"]["traducoes_en"][el.__ptPh]||el.__ptPh):el.__ptPh);
  });
  $("#heroTitle").innerHTML=lang==="en"
    ?'Tactical<br><span class="o">Terminal</span> <span class="c">SHD</span>'
    :'Terminal<br><span class="o">Tático</span> <span class="c">SHD</span>';
  document.querySelector(".sidebar").setAttribute("aria-label",lang==="en"?"Terminal navigation":"Navegação do terminal");
  $("#buildSearch").setAttribute("aria-label",lang==="en"?"Search builds":"Buscar builds");
  $("#buildSearchClear").setAttribute("aria-label",lang==="en"?"Clear search":"Limpar busca");
  $("#exoSearch").setAttribute("aria-label",ui("arsenalSearchLabel"));
  $("#modalClose").setAttribute("aria-label",lang==="en"?"Close":"Fechar");
}
function setLang(l){
  if(l===lang)return;
  lang=l;
  /* Mantém o subfiltro do Arsenal ao trocar de idioma (tipo/kind traduzidos). */
  var subMap=l==="en"
    ?{"Arma":"Weapon","Equipamento":"Gear","Rifle de assalto":"Assault rifle","Submetralhadora":"SMG","Metralhadora leve":"LMG","Rifle de precisão":"Marksman rifle","Escopeta":"Shotgun","Pistola":"Pistol","Máscara":"Mask","Mochila":"Backpack","Colete":"Chest","Luvas":"Gloves","Coldre":"Holster","Joelheiras":"Kneepads"}
    :{"Weapon":"Arma","Gear":"Equipamento","Assault rifle":"Rifle de assalto","SMG":"Submetralhadora","LMG":"Metralhadora leve","Marksman rifle":"Rifle de precisão","Shotgun":"Escopeta","Pistol":"Pistola","Mask":"Máscara","Backpack":"Mochila","Chest":"Colete","Gloves":"Luvas","Holster":"Coldre","Kneepads":"Joelheiras"};
  if(typeof arsenalSub!=="undefined"&&subMap[arsenalSub])arsenalSub=subMap[arsenalSub];
  document.documentElement.lang=l==="en"?"en":"pt-BR";
  $("#langPt").classList.toggle("active",l==="pt");
  $("#langEn").classList.toggle("active",l==="en");
  $("#langPt").setAttribute("aria-pressed",l==="pt");
  $("#langEn").setAttribute("aria-pressed",l==="en");
  translateStatic();renderHub();renderBuilds();renderRaids();renderExotics();renderWeekly();renderNews();calc();atualizarAnoNovo();
  $("#alertTicker").textContent=curAlerts()[alertIdx%curAlerts().length];
  closeModal();
  var mainEl=document.querySelector("main");
  mainEl.classList.remove("lang-swap");void mainEl.offsetWidth;mainEl.classList.add("lang-swap");
  setTimeout(function(){mainEl.classList.remove("lang-swap")},450);
  typeHeroKicker();
}
$("#langPt").addEventListener("click",function(){setLang("pt")});
$("#langEn").addEventListener("click",function(){setLang("en")});

/* ================= HELPERS ================= */
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function fmt(n){return Math.round(n).toLocaleString(lang==="en"?"en-US":"pt-BR")}

/* ================= ANIMAÇÕES =================
   Entrada escalonada dos cards (IntersectionObserver: anima ao abrir
   a tela e ao rolar), digitação de terminal no hub e transições de
   módulo/idioma. Tudo desligado com prefers-reduced-motion. */
var reducedMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var revealInstant=false;
function renderInstant(fn){
  revealInstant=true;
  try{fn()}finally{revealInstant=false}
}
var revealObserver=("IntersectionObserver" in window&&!reducedMotion)?new IntersectionObserver(function(entries){
  var visible=entries.filter(function(e){return e.isIntersecting});
  visible.sort(function(a,b){
    var ra=a.target.getBoundingClientRect(),rb=b.target.getBoundingClientRect();
    return (ra.top-rb.top)||(ra.left-rb.left);
  });
  visible.forEach(function(entry,i){
    var el=entry.target,delay=Math.min(i*60,280);
    el.style.setProperty("--rd",delay+"ms");
    el.classList.add("in");
    revealObserver.unobserve(el);
    setTimeout(function(){el.style.setProperty("--rd","0s")},650+delay);
  });
},{threshold:0.01,rootMargin:"0px 0px -4% 0px"}):null;
function armReveals(){
  var els=document.querySelectorAll("main .hero,main .hstat,main .ticker,main .panel,main .reset-box,main .benefit,main .highlight,main .boss");
  els.forEach(function(el){
    if(el.dataset.revealArmed)return;
    el.dataset.revealArmed="1";
    if(revealInstant||!revealObserver)return;
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
}
var typeTimer=null;
function typeHeroKicker(){
  var el=$("#heroKickerText"),wrap=$("#heroKicker");
  if(!el||!wrap)return;
  var full=lang==="en"
    ?"// Strategic Homeland Division — Authorized access"
    :"// Strategic Homeland Division — Acesso autorizado";
  wrap.setAttribute("aria-label",full);
  if(typeTimer){clearTimeout(typeTimer);clearInterval(typeTimer);typeTimer=null}
  if(reducedMotion){el.textContent=full;return}
  el.textContent="";
  var i=0;
  typeTimer=setTimeout(function(){
    typeTimer=setInterval(function(){
      i++;el.textContent=full.slice(0,i);
      if(i>=full.length){clearInterval(typeTimer);typeTimer=null}
    },18);
  },160);
}

/* ================= NAV ================= */
function gotoScreen(name){
  var current=document.querySelector(".screen.active");
  if(name!=="builds")closeFloats();
  if(current&&current.id==="screen-"+name){
    if(name==="builds")closeFloats();
    window.scrollTo({top:0,behavior:reducedMotion?"auto":"smooth"});return}
  document.querySelectorAll(".screen").forEach(function(el){el.classList.toggle("active",el.id==="screen-"+name)});
  document.querySelectorAll(".navbtn").forEach(function(el){el.classList.toggle("active",el.dataset.screen===name)});
  window.scrollTo({top:0,behavior:reducedMotion?"auto":"smooth"});
  if(name==="hub")typeHeroKicker();
}
document.querySelectorAll(".navbtn").forEach(function(b){b.addEventListener("click",function(){gotoScreen(b.dataset.screen)})});
document.querySelectorAll("[data-goto]").forEach(function(b){b.addEventListener("click",function(){gotoScreen(b.dataset.goto)})});

/* ================= STATUS BAR ================= */
function tickClock(){
  var d=new Date();
  $("#clock").textContent=d.toLocaleTimeString(lang==="en"?"en-US":"pt-BR");
}
tickClock();setInterval(tickClock,1000);
setInterval(function(){$("#ping").textContent=(18+Math.floor(Math.random()*16))+"ms"},2800);
var alertIdx=0;
setInterval(function(){alertIdx=(alertIdx+1)%curAlerts().length;$("#alertTicker").textContent=curAlerts()[alertIdx]},5000);


/* ================= CRUZAMENTO BUILD × LOOT + MEUS ALVOS =================
   Compara peças/armas de cada build com o loot da semana em
   DADOS["semanal"] (Escalada, vendedores e caches) e com as
   equivalências de DADOS["cruzamento"]. Os alvos do visitante ficam
   salvos no navegador dele (localStorage), sem conta e sem servidor. */
function norm(str){
  return String(str).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}
var STOP_TOKENS={de:1,da:1,do:1,das:1,dos:1,e:1,the:1,of:1,a:1,o:1};
function tokens(str){
  return norm(str).split(" ").filter(function(t){return t.length>2&&!STOP_TOKENS[t]});
}
function phraseMatch(a,b){
  var na=norm(a),nb=norm(b);
  if(!na||!nb)return false;
  if(na===nb)return true;
  if((" "+na+" ").indexOf(" "+nb+" ")>-1||(" "+nb+" ").indexOf(" "+na+" ")>-1)return true;
  var ta=tokens(a),tb=tokens(b);
  if(!ta.length||!tb.length)return false;
  function subset(x,y){return x.every(function(t){return y.indexOf(t)>-1})}
  return subset(ta,tb)||subset(tb,ta);
}
function weeklySources(){
  var pt=DADOS["semanal"]["pt"],en=DADOS["semanal"]["en"],out=[];
  pt.missoes.forEach(function(m,i){
    var e=en.missoes[i]||m;
    out.push({kind:"mission",namePt:m[1],nameEn:e[1],
      wherePt:m[0]+" — "+DADOS["textos"]["interface"]["pt"]["missionToday"],
      whereEn:e[0]+" — "+DADOS["textos"]["interface"]["en"]["missionToday"]});
  });
  pt.destaques.forEach(function(d,i){
    var e=en.destaques[i]||d;
    function where(note,l){
      var base=DADOS["textos"]["interface"][l]["vendorThisWeek"];
      var generic=(note==="Item nomeado da semana"||note==="Named item this week");
      return generic?base:base+" · "+note;
    }
    out.push({kind:"vendor",namePt:d[0],nameEn:e[0],wherePt:where(d[1],"pt"),whereEn:where(e[1],"en")});
  });
  [["cachesReq","req"],["cachesSem","sem"]].forEach(function(pair){
    pt[pair[0]].forEach(function(c,i){
      var e=en[pair[0]][i]||c;
      out.push({kind:"cache",group:pair[1],namePt:c[1],nameEn:e[1],wherePt:c[0],whereEn:e[0]});
    });
  });
  return out;
}
function srcName(src){return lang==="en"?src.nameEn:src.namePt}
function srcWhere(src){return lang==="en"?src.whereEn:src.wherePt}
function matchSource(src,text){return phraseMatch(src.namePt,text)||phraseMatch(src.nameEn,text)}
function cacheLabelForBuild(src,b){
  var name=norm(src.namePt+" "+src.nameEn);
  var slotRules=[
    [["mascaras","masks"],["mascara","mask"]],
    [["coldres","holsters"],["coldre","holster"]],
    [["luvas","gloves"],["luvas","gloves"]],
    [["mochilas","backpacks"],["mochila","backpack"]],
    [["peitos","chests","coletes"],["peito","chest","colete"]],
    [["joelheiras","kneepads"],["joelheiras","kneepads"]]
  ];
  for(var i=0;i<slotRules.length;i++){
    var keys=slotRules[i][0],slots=slotRules[i][1];
    if(keys.some(function(k){return name.indexOf(k)>-1})){
      var gear=b.gear.filter(function(g){return slots.indexOf(norm(g[0]))>-1})[0];
      return gear?gear[0]:null;
    }
  }
  var weaponRules=[
    [["rifles de precisao","marksman rifles"],["precisao","marksman","white death","morte branca","nemesis"]],
    [["rifles de assalto","assault rifles"],["fuzil de assalto","rifle de assalto","assault rifle","famas","police m4","m4 policial","capacitor","st elmo","santelmo"]],
    [["escopetas","shotguns"],["escopeta","shotgun","scorpio","escorpiao","sweet dreams","bons sonhos"]],
    [["submetralhadoras","smgs"],["smg","submetralhadora","backfire","tiro pela culatra","lady death","lady morte","senhora morte","ouroboros","dark winter","inverno sombrio"]],
    [["pistolas","pistols"],["pistola","sidearm"]],
    [["rifles"],["rifle","ravenous","voraz"]]
  ];
  var weapons=b.weapons.join(" | ");
  for(var j=0;j<weaponRules.length;j++){
    var wkeys=weaponRules[j][0],words=weaponRules[j][1];
    if(wkeys.some(function(k){return name.indexOf(k)>-1})){
      return words.some(function(w){return norm(weapons).indexOf(norm(w))>-1})?srcName(src):null;
    }
  }
  return null;
}
function buildFarm(b){
  var direct=[],cache=[];
  weeklySources().forEach(function(src){
    if(src.kind==="cache"){
      var label=cacheLabelForBuild(src,b);
      if(label)cache.push({src:src,label:label});
      return;
    }
    var pieces=[];
    b.gear.forEach(function(g){if(matchSource(src,g[1]))pieces.push(g[0]+": "+g[1])});
    b.weapons.forEach(function(w){
      if(matchSource(src,w))pieces.push(ui("weapons")+": "+w.split("—")[0].trim());
    });
    var alias=(DADOS["cruzamento"]||[]).filter(function(r){
      return r.builds.indexOf(b.id)>-1&&(phraseMatch(r.item,src.namePt)||phraseMatch(r.item,src.nameEn));
    })[0];
    if(pieces.length||alias)direct.push({src:src,pieces:pieces,note:alias?alias.nota[lang]:""});
  });
  return {direct:direct,cache:cache};
}
function pieceSummary(pieces){
  if(!pieces.length)return "";
  if(pieces.length===1)return pieces[0];
  return pieces.map(function(x){return x.split(":")[0]}).join(" · ");
}

/* ---- Meus alvos (salvos neste navegador) ---- */
var TARGET_KEY="shd-terminal-targets-v1";
var targets=(function(){
  try{
    var raw=window.localStorage.getItem(TARGET_KEY);
    var arr=raw?JSON.parse(raw):[];
    return Array.isArray(arr)?arr.filter(function(x){return typeof x==="string"&&x.trim()}):[];
  }catch(e){return []}
})();
function saveTargets(){
  try{window.localStorage.setItem(TARGET_KEY,JSON.stringify(targets))}catch(e){}
}
function isTarget(name){
  return targets.some(function(t){return phraseMatch(t,name)});
}
function toggleTarget(name){
  if(isTarget(name)){
    targets=targets.filter(function(t){return !phraseMatch(t,name)});
  }else{
    targets.push(name);
  }
  saveTargets();
}
function targetHits(){
  var sources=weeklySources();
  return targets.map(function(name){
    return {name:name,hits:sources.filter(function(src){return matchSource(src,name)})};
  });
}
function buildHasTarget(b){
  return targets.some(function(t){
    if(phraseMatch(t,b.name))return true;
    return b.gear.some(function(g){return phraseMatch(t,g[1])})||
           b.weapons.some(function(w){return phraseMatch(t,w)});
  });
}
function renderTargetAlert(){
  var box=$("#targetAlert");if(!box)return;
  var found=targetHits().filter(function(t){return t.hits.length});
  if(!found.length){box.hidden=true;box.innerHTML="";return}
  box.hidden=false;
  box.innerHTML="<b>◎ "+found.length+" "+(found.length===1?ui("targetAlertOne"):ui("targetAlertMany"))+"</b>"+
    "<span>"+found.map(function(t){return esc(t.name)}).join(" · ")+"</span>"+
    '<button class="btn" id="targetAlertGo">'+ui("seeTargets")+"</button>";
  $("#targetAlertGo").addEventListener("click",function(){gotoScreen("weekly")});
}
function updateWeeklyBadge(){
  var badge=$("#weeklyBadge");if(!badge)return;
  var n=targetHits().filter(function(t){return t.hits.length}).length;
  badge.hidden=n===0;badge.textContent=n;
}
function refreshTargetUI(){
  var y=window.scrollY;
  renderInstant(function(){
    renderBuilds();renderExotics();renderWeekly();renderTargetAlert();updateWeeklyBadge();
  });
  window.scrollTo(0,y);
}
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("[data-target-toggle]"):null;
  if(!btn)return;
  toggleTarget(btn.dataset.targetToggle);
  var modalBtn=$("#modalTargetBtn");
  if(modalBtn&&modalBtn.dataset.targetToggle===btn.dataset.targetToggle){
    var on=isTarget(btn.dataset.targetToggle);
    modalBtn.textContent=(on?"◎ ":"＋ ")+(on?ui("targetOn"):ui("targetAdd"));
    modalBtn.classList.toggle("target-on",on);
  }
  refreshTargetUI();
});
function openBuild(id){
  buildCat="all";buildQuery="";
  /* Cai direto na página da build, senão o card não existe na grade. */
  var idx=curBuilds().map(function(b){return b.id}).indexOf(id);
  buildPage=idx>-1?Math.floor(idx/BUILDS_PER_PAGE)+1:1;
  $("#buildSearch").value="";
  document.querySelectorAll("#buildChips .chip").forEach(function(c){
    c.classList.toggle("active",c.dataset.cat==="all");
  });
  renderBuilds();
  gotoScreen("builds");
  var card=$("#build-"+id);
  if(card){
    setTimeout(function(){
      card.scrollIntoView({behavior:"auto",block:"center"});
      openLoadout(id);
    },80);
  }
}

/* ================= HUB ================= */
function renderHub(){
$("#prioList").innerHTML=DADOS["hub"]["prioridades"][lang].map(function(p,i){
  return '<li><span class="n">'+("0"+(i+1)).slice(-2)+'</span><div><b>'+esc(p.titulo)+'</b><span>'+esc(p.descricao)+'</span></div></li>';
}).join("");
$("#threats").innerHTML=DADOS["hub"]["ameacas"][lang].map(function(t){
  return '<div class="threat"><div class="name"><b>'+t[0]+'</b><span>'+t[1]+'</span></div>'+
    '<div class="bar"><i style="width:'+t[2]+'%"></i></div>'+
    '<span class="tag '+(t[2]>=85?"red":t[2]>=65?"orange":"")+'">'+t[2]+'%</span></div>';
}).join("");
var tickerHTML=DADOS["hub"]["ticker"][lang].map(function(t){return "<span><b>"+t[0]+"</b> — "+t[1]+"</span>"}).join("");
$("#tickerTrack").innerHTML=tickerHTML+tickerHTML;
renderTargetAlert();updateWeeklyBadge();
armReveals();
}
renderHub();

/* ================= BUILDS =================
   Paginação só nesta lista: 6 builds por página. Busca e filtro de
   papel voltam para a página 1; trocar de página rola de volta ao
   topo da grade. As outras seções seguem sem paginação. */
var buildCat="all",buildQuery="",buildPage=1;
var BUILDS_PER_PAGE=6;
function ratingHTML(label,val,cy){
  return '<div class="rating"><div class="l"><span>'+label+'</span><b>'+val+'</b></div>'+
    '<div class="bar'+(cy?" cy":"")+'"><i style="width:'+val+'%"></i></div></div>';
}
function protoSVG(b,d){
  var shapes=[
    '<rect x="-11" y="-13" width="22" height="26" rx="7"/><path d="M-6 -3h4M2 -3h4M-5 6h10"/>',
    '<path d="M-13 -12h26l-3 24h-20z"/><path d="M-13 -2h26"/>',
    '<rect x="-8" y="-14" width="16" height="28"/><path d="M-8 -4h16M0 -14v28"/>',
    '<rect x="-12" y="-14" width="24" height="28" rx="4"/><path d="M-12 -5h24M-5 3h10v6h-10z"/>',
    '<path d="M-10 13v-16a4 4 0 0 1 8 0v-4a4 4 0 0 1 8 0v9a10 10 0 0 1-10 11z"/>',
    '<circle cx="-8" cy="0" r="8"/><circle cx="9" cy="0" r="8"/>'
  ];
  var cells=b.gear.map(function(g,i){
    var exo=d.exoticSlots.indexOf(i)>-1;
    var col=exo?"#ff8a3d":"#c26bff";
    var cx=32+i*60;
    return '<g transform="translate('+cx+',40)">'+
      '<polygon points="0,-27 24,-14 24,14 0,27 -24,14 -24,-14" fill="'+(exo?"rgba(255,85,0,.13)":"rgba(194,107,255,.16)")+'" stroke="'+col+'" stroke-width="1.6"/>'+
      '<g fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shapes[i]+'</g>'+
      '<text y="42" text-anchor="middle" textLength="54" lengthAdjust="spacingAndGlyphs" font-family="Share Tech Mono,monospace" font-size="9" fill="'+(exo?"#ffb27a":"#d9b3ff")+'">'+esc(g[0].toUpperCase())+'</text></g>';
  }).join("");
  return '<svg viewBox="0 0 364 92" role="img" aria-label="'+esc(b.name)+' — prototype">'+
    '<defs><linearGradient id="protoBg-'+b.id+'" x1="0" y1="0" x2="1" y2="1">'+
    '<stop offset="0" stop-color="rgba(194,107,255,.22)"/><stop offset=".55" stop-color="rgba(12,19,29,.2)"/><stop offset="1" stop-color="rgba(0,240,255,.1)"/></linearGradient></defs>'+
    '<rect x="1" y="1" width="362" height="90" fill="url(#protoBg-'+b.id+')" stroke="rgba(194,107,255,.45)"/>'+
    '<path d="M0 76h364M0 18h364" stroke="rgba(0,240,255,.09)"/>'+cells+'</svg>';
}
/* Janelas flutuantes da build: "Ver configuração completa" e "◆ Protótipo"
   abrem centralizadas na tela (desktop e celular), sem expandir o card. Mutuamente exclusivas: abrir uma fecha a outra. */
var protoOpenId=null,protoRenderedKey="";
function hasProto(id){return !!(DADOS["prototipos"]["builds"][lang]&&DADOS["prototipos"]["builds"][lang][id])}
var loadoutOpenId=null,loadoutRenderedKey="";
function protoPanelHTML(b){
  var P=DADOS["prototipos"],c=P["comum"][lang],d=P["builds"][lang][b.id];
  if(!d)return "";
  if(d.noteOnly)return buildNoteHTML(b,"proto-raid-note");
  return '<p class="proto-intro">'+esc(c.intro)+'</p>'+
      '<div class="proto-col is-proto"><h5>'+c.protoCol+'</h5>'+
        '<figure class="proto-visual">'+protoSVG(b,d)+'</figure>'+
        '<div class="proto-legend"><span><i class="lg-proto"></i>'+c.legendProto+'</span>'+
        (d.exoticSlots.length?'<span><i class="lg-exo"></i>'+c.legendExotic+'</span>':"")+'</div>'+
        '<p class="proto-focus">'+esc(d.focus)+'</p>'+
        '<div class="proto-sub">'+c.attrsHead+'</div>'+
        d.attrs.map(function(a){
          return '<div class="proto-attr"><span class="a-name">'+esc(a[0])+'</span>'+
            '<span class="a-old">'+esc(a[1])+'</span>'+
            '<span class="a-new"><b>→</b> '+esc(a[2])+'</span></div>'}).join("")+
        '<div class="proto-sub">'+c.augHead+'</div>'+
        d.augments.map(function(a){
          return '<div class="augment"><b>'+esc(a[0])+'</b><p>'+esc(P["augments"][lang][a[0]]||"")+'</p>'+
            '<p class="why">'+esc(a[1])+'</p></div>'}).join("")+
        '<div class="proto-sub">'+c.staysHead+'</div><p class="proto-note">'+esc(d.stays)+'</p>'+
        '<div class="proto-sub">'+c.howHead+'</div><p class="proto-note">'+esc(c.how)+'</p>'+
        '<div class="proto-warn">⚠ '+esc(c.warn)+'</div>'+
      '</div>';
}
function farmBoxHTML(b){
  var farm=buildFarm(b);
  if(!farm.direct.length&&!farm.cache.length)return "";
  return '<div class="farm-box"><h4>◎ '+(farm.direct.length?ui("farmWhere"):ui("cacheOpportunity"))+'</h4>'+
    farm.direct.map(function(d){
      var extra=[pieceSummary(d.pieces),d.note].filter(Boolean).join(" — ");
      return '<div class="farm-line"><b>'+esc(srcName(d.src))+'</b>'+
        '<span class="where">— '+esc(srcWhere(d.src))+'</span>'+
        (extra?'<span class="piece">('+esc(extra)+')</span>':"")+'</div>';
    }).join("")+
    (farm.direct.length&&farm.cache.length?'<div class="farm-sub">'+ui("cacheOpportunity")+'</div>':"")+
    farm.cache.map(function(c){
      return '<div class="farm-line cache"><b>'+esc(ui("cacheWeek"))+': '+esc(srcName(c.src))+'</b>'+
        '<span class="where">— '+esc(srcWhere(c.src))+'</span>'+
        '<span class="piece">('+esc(c.label)+')</span></div>';
    }).join("")+
    (farm.cache.length?'<p class="farm-note">'+ui("cacheNote")+'</p>':"")+
  '</div>';
}
function buildNoteHTML(b,extraClass){
  if(!b.note)return "";
  return '<div class="build-note'+(extraClass?" "+extraClass:"")+'"><b>◆ '+esc(b.noteLabel||"")+'</b> — '+esc(b.note)+'</div>';
}
function loadoutPanelHTML(b){
  return '<p class="loadout-desc">'+esc(b.desc)+'</p>'+
    (b.image?'<figure class="build-photo"><img src="'+esc(b.image)+'" alt="'+esc(b.imageAlt||b.name)+'" loading="lazy">'+
      (b.imageCaption?'<figcaption>▣ '+esc(b.imageCaption)+'</figcaption>':"")+'</figure>':"")+
    '<div class="ratings">'+ratingHTML(ui("damage"),b.ratings.dano)+ratingHTML(ui("survival"),b.ratings.sobrevivencia,1)+ratingHTML(ui("utility"),b.ratings.utilidade,1)+'</div>'+
    farmBoxHTML(b)+
    '<div class="loadout-detail">'+
    '<h4>'+ui("gear")+'</h4><ul class="gearlist">'+b.gear.map(function(g){
      return '<li><span class="slot">'+g[0]+'</span><div><b>'+esc(g[1])+'</b><span>'+esc(g[2])+'</span></div></li>'}).join("")+'</ul>'+
    '<h4>'+ui("weapons")+'</h4><ul class="plain">'+b.weapons.map(function(w){return "<li>"+esc(w)+"</li>"}).join("")+'</ul>'+
    '<h4>'+ui("attrs")+'</h4><ul class="plain">'+b.attrs.map(function(w){return "<li>"+esc(w)+"</li>"}).join("")+'</ul>'+
    '<h4>'+ui("skills")+'</h4><ul class="plain">'+b.skills.map(function(w){return "<li>"+esc(w)+"</li>"}).join("")+'</ul>'+
    '<h4>'+ui("howTo")+'</h4><ul class="plain">'+b.tips.map(function(w){return "<li>"+esc(w)+"</li>"}).join("")+'</ul>'+
    '</div>';
}
function syncLoadoutButtons(){
  document.querySelectorAll("[data-toggle]").forEach(function(btn){
    var on=btn.dataset.toggle===loadoutOpenId;
    btn.setAttribute("aria-expanded",on);
    btn.textContent=on?ui("closeShort"):ui("viewLoadoutShort");
  });
  var toProto=$("#loadoutToProtoBtn");
  if(toProto){
    var showProto=!!loadoutOpenId&&hasProto(loadoutOpenId);
    toProto.textContent=DADOS["prototipos"]["comum"][lang]["button"]+" →";
    toProto.hidden=!showProto;
    if(toProto.parentElement)toProto.parentElement.hidden=!showProto;
  }
}
function fillLoadoutFloat(b){
  $("#loadoutFloatKicker").textContent=ui("loadoutKicker");
  $("#loadoutFloatTitle").innerHTML=ui("loadoutTitle");
  $("#loadoutFloatBuild").textContent=b.name;
  $("#loadoutFloatClose").setAttribute("aria-label",ui("closeLoadout"));
  $("#loadoutFloatBody").innerHTML=loadoutPanelHTML(b);
  loadoutRenderedKey=b.id+"|"+lang;
  syncLoadoutButtons();
}
function syncProtoButtons(){
  document.querySelectorAll("[data-proto]").forEach(function(btn){
    var on=btn.dataset.proto===protoOpenId;
    btn.setAttribute("aria-expanded",on);
    btn.textContent=on?"◆ "+ui("closeShort"):DADOS["prototipos"]["comum"][lang]["button"];
  });
  var toLoadout=$("#protoToLoadoutBtn");
  if(toLoadout)toLoadout.textContent=ui("viewLoadout")+" →";
}
function fillProtoFloat(b){
  var c=DADOS["prototipos"]["comum"][lang];
  var d=DADOS["prototipos"]["builds"][lang][b.id];
  $("#protoFloatKicker").textContent=c.kicker;
  $("#protoFloatTitle").innerHTML=(d&&d.noteOnly)?c.noteTitle:c.title;
  $("#protoFloatBuild").textContent=b.name;
  $("#protoFloatClose").setAttribute("aria-label",c.closeWindow);
  $("#protoFloatBody").innerHTML=protoPanelHTML(b);
  protoRenderedKey=b.id+"|"+lang;
  syncProtoButtons();
}
function closeFloats(){closeProto();closeLoadout()}
function openLoadout(id){
  var b=curBuilds().filter(function(x){return x.id===id})[0];
  if(!b)return;
  closeProto();
  loadoutOpenId=id;
  var panel=$("#loadoutFloat");
  fillLoadoutFloat(b);
  panel.hidden=false;
  panel.classList.remove("show");void panel.offsetWidth;panel.classList.add("show");
  syncLoadoutButtons();
  $("#loadoutFloatBody").scrollTop=0;
  panel.focus({preventScroll:true});
}
function closeLoadout(restoreFocus){
  if(!loadoutOpenId)return;
  var id=loadoutOpenId;
  loadoutOpenId=null;loadoutRenderedKey="";
  var panel=$("#loadoutFloat");
  panel.hidden=true;panel.classList.remove("show");
  syncLoadoutButtons();
  if(restoreFocus){
    var btn=document.querySelector('[data-toggle="'+id+'"]');
    if(btn)btn.focus({preventScroll:true});
  }
}
function syncLoadoutFloatAfterRender(){
  if(!loadoutOpenId){syncLoadoutButtons();return}
  var b=curBuilds().filter(function(x){return x.id===loadoutOpenId})[0];
  if(!b||!$("#build-"+loadoutOpenId)){closeLoadout();return}
  if(loadoutRenderedKey!==b.id+"|"+lang){
    var body=$("#loadoutFloatBody"),st=body?body.scrollTop:0;
    fillLoadoutFloat(b);
    if(body)body.scrollTop=st;
  }else syncLoadoutButtons();
}
function openProto(id){
  var b=curBuilds().filter(function(x){return x.id===id})[0];
  if(!b||!hasProto(id))return;
  closeLoadout();
  protoOpenId=id;
  var panel=$("#protoFloat");
  fillProtoFloat(b);
  panel.hidden=false;
  panel.classList.remove("show");void panel.offsetWidth;panel.classList.add("show");
  syncProtoButtons();
  $("#protoFloatBody").scrollTop=0;
  panel.focus({preventScroll:true});
}
function closeProto(restoreFocus){
  if(!protoOpenId)return;
  var id=protoOpenId;
  protoOpenId=null;protoRenderedKey="";
  var panel=$("#protoFloat");
  panel.hidden=true;panel.classList.remove("show");
  syncProtoButtons();
  if(restoreFocus){
    var btn=document.querySelector('[data-proto="'+id+'"]');
    if(btn)btn.focus({preventScroll:true});
  }
}
function syncProtoFloatAfterRender(){
  if(!protoOpenId){syncProtoButtons();return}
  var b=curBuilds().filter(function(x){return x.id===protoOpenId})[0];
  if(!b||!hasProto(protoOpenId)||!$("#build-"+protoOpenId)){closeProto();return}
  if(protoRenderedKey!==b.id+"|"+lang){
    var body=$("#protoFloatBody"),st=body?body.scrollTop:0;
    fillProtoFloat(b);
    if(body)body.scrollTop=st;
  }else syncProtoButtons();
}
$("#protoFloatClose").addEventListener("click",function(){closeProto(true)});
$("#loadoutFloatClose").addEventListener("click",function(){closeLoadout(true)});
$("#protoToLoadoutBtn").addEventListener("click",function(){
  if(protoOpenId)openLoadout(protoOpenId);
});
$("#loadoutToProtoBtn").addEventListener("click",function(){
  if(loadoutOpenId)openProto(loadoutOpenId);
});
document.addEventListener("keydown",function(e){
  if(e.key!=="Escape"||$("#modalBack").classList.contains("show"))return;
  if(loadoutOpenId)closeLoadout(true);
  else if(protoOpenId)closeProto(true);
});
function renderBuildPager(totalPages){
  var pager=$("#buildPager");
  pager.setAttribute("aria-label",ui("pagesLabel"));
  if(totalPages<=1){pager.hidden=true;pager.innerHTML="";return}
  pager.hidden=false;
  /* Números com reticências quando há página demais: 1 … 4 5 6 … 12 */
  var nums=[];
  for(var p=1;p<=totalPages;p++){
    if(p===1||p===totalPages||Math.abs(p-buildPage)<=1)nums.push(p);
    else if(nums[nums.length-1]!=="…")nums.push("…");
  }
  pager.innerHTML=
    '<button class="pager-btn" data-page="prev"'+(buildPage<=1?" disabled":"")+'>'+ui("pagePrev")+'</button>'+
    nums.map(function(p){
      if(p==="…")return '<span class="pager-ellipsis" aria-hidden="true">…</span>';
      var on=p===buildPage;
      return '<button class="pager-btn'+(on?" active":"")+'" data-page="'+p+'"'+
        (on?' aria-current="page"':"")+' aria-label="'+ui("goToPage")+" "+p+'">'+p+'</button>';
    }).join("")+
    '<button class="pager-btn" data-page="next"'+(buildPage>=totalPages?" disabled":"")+'>'+ui("pageNext")+'</button>'+
    '<span class="pager-info" aria-live="polite">'+ui("pageLabel")+" <b>"+buildPage+"</b> "+ui("pageOf")+" "+totalPages+'</span>';
  pager.querySelectorAll("[data-page]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var v=btn.dataset.page;
      goToBuildPage(v==="prev"?buildPage-1:v==="next"?buildPage+1:parseInt(v,10));
    });
  });
}
function goToBuildPage(p){
  if(p===buildPage)return;
  buildPage=p;
  renderInstant(renderBuilds);
  var grid=$("#buildGrid");
  if(grid){
    var top=grid.getBoundingClientRect().top+window.scrollY-(window.innerWidth<=900?215:130);
    window.scrollTo({top:Math.max(0,top),behavior:reducedMotion?"auto":"smooth"});
  }
}
function buildInCat(b,cat){
  return cat==="all"||b.cat===cat||(b.modes||[]).indexOf(cat)>-1;
}
function renderBuilds(){
  var all=curBuilds();
  var q=norm(buildQuery);
  var list=all.filter(function(b){
    if(!buildInCat(b,buildCat))return false;
    if(!q)return true;
    var hay=norm(b.name+" "+b.catLabel+" "+b.mode+" "+(b.modes||[]).join(" ")+" "+(b.highlight||"")+" "+b.desc+" "+(b.note||"")+" "+
      b.gear.map(function(g){return g[1]}).join(" ")+" "+
      b.weapons.join(" ")+" "+b.skills.join(" "));
    return q.split(" ").every(function(w){return hay.indexOf(w)>-1});
  });
  var totalPages=Math.max(1,Math.ceil(list.length/BUILDS_PER_PAGE));
  if(buildPage>totalPages)buildPage=totalPages;
  if(buildPage<1)buildPage=1;
  var pageStart=(buildPage-1)*BUILDS_PER_PAGE;
  var pageList=list.slice(pageStart,pageStart+BUILDS_PER_PAGE);
  $("#buildEmpty").hidden=list.length>0;
  $("#buildEmpty").textContent=(buildCat==="pvp"&&!q)?ui("buildsEmptyPvp"):ui("buildsEmpty");
  $("#buildCount").innerHTML=list.length
    ?"<b>"+(pageStart+1)+"–"+(pageStart+pageList.length)+"</b> "+ui("buildsShowing")+" "+list.length+" "+ui("buildsWord")
    :"<b>0</b> "+ui("buildsShowing")+" "+all.length+" "+ui("buildsWord");
  document.querySelectorAll("#buildChips [data-count]").forEach(function(el){
    var cat=el.dataset.count;
    el.textContent=all.filter(function(b){return buildInCat(b,cat)}).length;
  });
  $("#buildSearchClear").hidden=!buildQuery;
  renderBuildPager(totalPages);
  $("#buildGrid").innerHTML=pageList.map(function(b){
    var farm=buildFarm(b),hasTarget=buildHasTarget(b);
    var protoOpen=protoOpenId===b.id,loadoutOpen=loadoutOpenId===b.id;
    return '<article class="panel build'+(b.highlight?" raid-only":"")+'" id="build-'+b.id+'">'+
      '<div class="build-top"><div class="tags">'+
      (b.highlight?'<span class="tag raid-only">'+esc(b.highlight)+'</span>':"")+
      '<span class="tag cat-'+b.cat+'">'+b.catLabel+'</span>'+
      ((b.modes||[]).indexOf("pvp")>-1&&b.cat!=="pvp"?'<span class="tag cat-pvp">PVP</span>':"")+
      ((b.modes||[]).indexOf("raid")>-1&&b.cat!=="raid"&&!b.highlight?'<span class="tag cat-raid">RAIDS</span>':"")+
      ((b.modes||[]).indexOf("incursion")>-1&&b.cat!=="incursion"?'<span class="tag cat-incursion">'+(lang==="en"?"INCURSIONS":"INCURSÕES")+'</span>':"")+
      '<span class="tag">'+b.mode+'</span><span class="tag" title="'+ui("difficulty")+'">'+b.diff+'</span>'+
      (farm.direct.length?'<span class="tag green">◎ '+ui("farmable")+'</span>':"")+
      (hasTarget?'<span class="tag gold">◎ '+ui("yourTarget")+'</span>':"")+'</div>'+
      '<h3>'+esc(b.name)+'</h3></div>'+
      '<div class="build-stats">'+
        '<span class="s-dano">'+ui("statDamage")+' <b>'+b.ratings.dano+'</b></span>'+
        '<span>'+ui("statSurvival")+' <b>'+b.ratings.sobrevivencia+'</b></span>'+
        '<span>'+ui("statUtility")+' <b>'+b.ratings.utilidade+'</b></span>'+
      '</div>'+
      '<div class="build-foot">'+
        '<button class="btn loadout" data-toggle="'+b.id+'" aria-expanded="'+loadoutOpen+'" aria-controls="loadoutFloat" aria-label="'+ui("viewLoadout")+' — '+esc(b.name)+'">'+(loadoutOpen?ui("closeShort"):ui("viewLoadoutShort"))+'</button>'+
        (hasProto(b.id)?'<button class="btn proto" data-proto="'+b.id+'" aria-expanded="'+protoOpen+'" aria-controls="protoFloat">'+
          (protoOpen?"◆ "+ui("closeShort"):DADOS["prototipos"]["comum"][lang]["button"])+'</button>':"")+
        '<div class="build-utils">'+
          '<button class="mini-btn target'+(hasTarget?" on":"")+'" data-target-toggle="'+esc(b.name)+'">'+(hasTarget?"◎ "+ui("targetOn"):"＋ "+ui("targetAdd"))+'</button>'+
          '<button class="mini-btn" data-copy="'+b.id+'" title="'+ui("copySummary")+'">'+ui("copyShort")+'</button>'+
          '<button class="mini-btn" data-card="'+b.id+'" title="'+ui("downloadCard")+'">▣ PNG</button>'+
        '</div>'+
      '</div></article>';
  }).join("");
  document.querySelectorAll("[data-toggle]").forEach(function(btn){
    btn.addEventListener("click",function(){
      if(loadoutOpenId===btn.dataset.toggle)closeLoadout(true);
      else openLoadout(btn.dataset.toggle);
    });
  });
  document.querySelectorAll("[data-proto]").forEach(function(btn){
    btn.addEventListener("click",function(){
      if(protoOpenId===btn.dataset.proto)closeProto(true);
      else openProto(btn.dataset.proto);
    });
  });
  document.querySelectorAll("[data-card]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var b=curBuilds().filter(function(x){return x.id===btn.dataset.card})[0];
      if(b)openCard(b);
    });
  });
  document.querySelectorAll("[data-copy]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var b=curBuilds().filter(function(x){return x.id===btn.dataset.copy})[0];
      var farm=buildFarm(b);
      var txt="Build: "+b.name+" ("+b.catLabel+" — "+b.mode+")\n"+
        (b.note?(b.noteLabel||"")+": "+b.note+"\n":"")+
        b.gear.map(function(g){return g[0]+": "+g[1]}).join("\n")+
        "\n"+ui("weapons")+": "+b.weapons.join(" | ")+
        "\n"+ui("skills")+": "+b.skills.join(" + ")+
        (farm.direct.length?"\n◎ "+ui("farmable")+": "+farm.direct.map(function(d){
          return srcName(d.src)+" — "+srcWhere(d.src)}).join(" | "):"")+
        "\n— SHD Tactical Terminal";
      function done(){btn.textContent="✓ "+ui("copied");btn.classList.add("copy-ok");
        setTimeout(function(){btn.textContent=ui("copyShort");btn.classList.remove("copy-ok")},2000);}
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(txt).then(done).catch(function(){fallback()});
      }else fallback();
      function fallback(){
        var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);
        ta.select();try{document.execCommand("copy")}catch(e){}document.body.removeChild(ta);done();
      }
    });
  });
  syncProtoFloatAfterRender();
  syncLoadoutFloatAfterRender();
  armReveals();
}
renderBuilds();
$("#buildChips").addEventListener("click",function(e){
  var chip=e.target.closest(".chip");if(!chip)return;
  document.querySelectorAll("#buildChips .chip").forEach(function(c){c.classList.remove("active")});
  chip.classList.add("active");buildCat=chip.dataset.cat;buildPage=1;renderBuilds();
});
$("#buildSearch").addEventListener("input",function(e){buildQuery=e.target.value.trim();buildPage=1;renderInstant(renderBuilds)});
$("#buildSearchClear").addEventListener("click",function(){
  buildQuery="";buildPage=1;$("#buildSearch").value="";renderInstant(renderBuilds);$("#buildSearch").focus();
});

/* ================= VÍDEOS DO CANAL (YouTube Data API v3) =================
   Com a chave colada no topo do script (YOUTUBE_API_KEY), busca os
   uploads do canal e mostra em "Vídeos recentes", na aba Vídeos
   do menu — só vídeos de
   The Division 2. Para preencher a seção mesmo quando os uploads
   mais recentes são de outros jogos, varre até 4 páginas de 50
   uploads (200 no total, do mais novo para o mais antigo), filtra
   pelo título e para assim que completa YOUTUBE_MAX_VIDEOS.
   Sem chave, com erro ou sem nenhum vídeo de Division nesse
   intervalo, mantém a reserva: os vídeos fixos de DADOS["videos"],
   os mesmos embutidos nos guias. Os guias nunca mudam — a API
   alimenta só aquela seção.
   Custo de cota: 2 a 5 unidades por visita (channels + 1 a 4
   páginas de playlistItems), bem abaixo do limite gratuito diário. */
/* Termos que marcam um vídeo como de The Division 2 no título
   (comparados sem acento nem maiúsculas, como palavras inteiras):
   "Division" em qualquer forma e os nomes das raids, incursões e
   chefes exclusivos do jogo, em PT e EN — assim um vídeo intitulado
   só "Terra de Cego" ou "Iron Horse" também entra, e Crimson
   Desert, GTA etc. ficam fora. */
var DIVISION_TITLE_TERMS=["division","division2","thedivision","dark hours",
  "terra de cego","iron horse","cavalo de ferro","paradise lost",
  "corta chuva","morozova","ouroboros","blacksmith hunter",
  "cacador ferreiro","shd"];
function isDivisionTitle(title){
  var t=" "+norm(title||"")+" ";
  return DIVISION_TITLE_TERMS.some(function(term){
    return t.indexOf(" "+term+" ")>-1;
  });
}
var latestApiVideos=null;
function videoCardHTML(v){
  var thumb=v.thumb&&/^https:\/\/i\.ytimg\.com\//.test(v.thumb)?v.thumb:"";
  var dateLabel="";
  if(v.publishedAt){
    var d=new Date(v.publishedAt);
    if(!isNaN(d.getTime()))dateLabel=d.toLocaleDateString(lang==="en"?"en-US":"pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"});
  }
  return '<div class="video-card">'+
    '<button class="video-facade'+(thumb?" has-thumb":"")+'" data-video="'+esc(v.id)+'" data-title="'+esc(v.title)+'" aria-label="'+esc(v.title)+'">'+
      (thumb?'<img class="v-thumb" src="'+esc(thumb)+'" alt="" loading="lazy">':"")+
      '<span class="v-brand">DEATHSTROKE // PS5</span>'+
      (dateLabel?'<span class="v-date">'+esc(dateLabel)+'</span>':"")+
      '<span class="v-title">'+esc(v.title)+'</span>'+
      '<span class="v-watch">'+ui("watchHere")+'</span>'+
      '<span class="v-play" aria-hidden="true">▶</span>'+
    '</button>'+
    '<div class="video-player" hidden></div>'+
    '<a class="video-link" href="https://www.youtube.com/watch?v='+esc(v.id)+'" target="_blank" rel="noopener">'+ui("watchYouTube")+'</a>'+
  '</div>';
}
function renderLatestVideos(){
  var box=$("#latestVideos");
  if(!box)return;
  var live=!!(latestApiVideos&&latestApiVideos.length);
  var items=live?latestApiVideos:(DADOS["videos"]||[]).map(function(v){
    return {id:v.youtube,title:(v.titulo&&(v.titulo[lang]||v.titulo.pt))||"",thumb:"",publishedAt:""};
  });
  box.innerHTML=items.map(videoCardHTML).join("");
  var panel=$("#latestVideosPanel");
  if(panel)panel.setAttribute("data-youtube-source",live?"api":"fallback");
  var status=$("#latestVideosStatus");
  if(status)status.textContent=live?ui("videosLive"):ui("videosFallback");
}
function ytFetchJson(url){
  var controller=("AbortController" in window)?new AbortController():null;
  var timer=controller?setTimeout(function(){controller.abort()},8000):null;
  return fetch(url,controller?{signal:controller.signal}:undefined).then(function(res){
    if(timer)clearTimeout(timer);
    if(!res.ok)throw new Error("HTTP "+res.status);
    return res.json();
  }).catch(function(err){
    if(timer)clearTimeout(timer);
    throw err;
  });
}
/* Varre os uploads (50 por página, até 4 páginas) e devolve só os
   vídeos de The Division 2, do mais recente para o mais antigo,
   até completar "max". Se uma página seguinte falhar mas já houver
   vídeo de Division coletado, usa o que já tem em vez de descartar. */
function fetchDivisionVideos(base,uploads,key,max){
  var found=[],seen={};
  function page(pageToken,pagesLeft){
    var url=base+"playlistItems?part=snippet,status&maxResults=50"+
      "&playlistId="+encodeURIComponent(uploads)+
      (pageToken?"&pageToken="+encodeURIComponent(pageToken):"")+
      "&key="+encodeURIComponent(key);
    return ytFetchJson(url).then(function(data){
      ((data&&data.items)||[]).forEach(function(it){
        if(found.length>=max)return;
        var sn=it.snippet||{};
        var id=(sn.resourceId&&sn.resourceId.videoId)||"";
        var title=sn.title||"";
        var privacy=it.status&&it.status.privacyStatus;
        if(!/^[A-Za-z0-9_-]{6,20}$/.test(id)||seen[id]||!title||
           title==="Private video"||title==="Deleted video"||
           (privacy&&privacy!=="public")||!isDivisionTitle(title))return;
        seen[id]=1;
        var thumbs=sn.thumbnails||{};
        found.push({
          id:id,
          title:title,
          publishedAt:sn.publishedAt||"",
          thumb:(thumbs.maxres||thumbs.high||thumbs.medium||thumbs.default||{}).url||""
        });
      });
      if(found.length>=max||!data||!data.nextPageToken||pagesLeft<=1)return found;
      return page(data.nextPageToken,pagesLeft-1).catch(function(err){
        if(found.length)return found;
        throw err;
      });
    });
  }
  return page("",4);
}
function loadLatestVideos(){
  var key=String(YOUTUBE_API_KEY||"").trim();
  if(!key||key.indexOf("COLE_SUA_CHAVE")>-1||!("fetch" in window))return;
  var base="https://www.googleapis.com/youtube/v3/";
  var max=Math.max(1,Math.min(12,YOUTUBE_MAX_VIDEOS||6));
  ytFetchJson(base+"channels?part=contentDetails&forHandle="+
      encodeURIComponent(YOUTUBE_CHANNEL_HANDLE)+"&key="+encodeURIComponent(key))
    .then(function(data){
      var item=data&&data.items&&data.items[0];
      var uploads=item&&item.contentDetails&&item.contentDetails.relatedPlaylists&&
        item.contentDetails.relatedPlaylists.uploads;
      if(!uploads)throw new Error("canal não encontrado");
      return fetchDivisionVideos(base,uploads,key,max);
    })
    .then(function(items){
      if(!items.length)throw new Error("sem vídeos de Division nos uploads recentes");
      latestApiVideos=items;
      renderLatestVideos();
    })
    .catch(function(err){
      /* Falha graciosa: seção e guias seguem com os vídeos embutidos.
         Nunca registrar a URL da requisição — ela contém a chave. */
      if(window.console&&console.warn)console.warn("[SHD] YouTube API indisponível ("+(err&&err.message?err.message:"erro")+"). Mantendo os vídeos embutidos.");
    });
}
/* Player sob demanda, por delegação: vale para os guias e para a
   seção "Vídeos recentes",
   inclusive cards que a API trocar depois. */
document.addEventListener("click",function(e){
  var facade=e.target.closest?e.target.closest("[data-video]"):null;
  if(!facade)return;
  var card=facade.closest(".video-card");
  if(!card)return;
  var player=card.querySelector(".video-player");
  player.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+
    encodeURIComponent(facade.dataset.video)+'?autoplay=1&rel=0" title="'+
    esc(facade.dataset.title)+'" loading="lazy" '+
    'sandbox="allow-scripts allow-same-origin allow-popups allow-presentation" '+
    'allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  facade.hidden=true;
  player.hidden=false;
});

/* ================= RAIDS ================= */
function renderRaids(){
var existing=document.querySelectorAll(".raid");
var openIdx={};
existing.forEach(function(c,i){if(c.classList.contains("open"))openIdx[i]=1});
if(!existing.length)openIdx[0]=1;
$("#raidList").innerHTML=curRaids().map(function(r,i){
  var videos=(DADOS["videos"]||[]).filter(function(v){
    return norm(r.name).indexOf(norm(v.guia))>-1;
  });
  var videoHTML="";
  if(videos.length){
    videoHTML='<div class="video-wrap"><h4>▶ '+ui("videoTitle")+'</h4><div class="video-grid">'+
      videos.map(function(v){
        return videoCardHTML({id:v.youtube,title:v.titulo[lang]||v.titulo.pt,thumb:"",publishedAt:""});
      }).join("")+'</div></div>';
  }
  return '<article class="panel raid'+(openIdx[i]?" open":"")+'">'+
    '<button class="raid-head" data-raid="'+i+'" aria-expanded="'+!!openIdx[i]+'">'+
      '<span class="idx">OP-0'+(i+1)+'</span>'+
      '<span><h3>'+esc(r.name)+'</h3><span class="meta">'+r.type+' · '+r.where+'</span></span>'+
      '<span class="tag '+((r.diff.indexOf("Muito")>-1||r.diff.indexOf("Very")>-1)?"red":(r.diff==="Difícil"||r.diff==="Hard")?"orange":"")+'">'+r.diff+'</span>'+
      '<span class="chev">›</span></button>'+
    '<div class="raid-body"><p style="color:#c3d4e8;max-width:820px;margin:18px 0 0">'+esc(r.desc)+'</p>'+
      videoHTML+
      '<div class="bosses">'+r.bosses.map(function(b){
        return '<div class="boss"><span class="role">'+esc(b[1])+'</span><h4>'+esc(b[0])+'</h4><p>'+esc(b[2])+'</p></div>'}).join("")+'</div>'+
      '<div class="lootline"><span class="lbl">'+ui("loot")+'</span>'+
        r.loot.map(function(l){return '<span class="tag gold">'+esc(l)+'</span>'}).join("")+'</div>'+
    '</div></article>';
}).join("");
document.querySelectorAll("[data-raid]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var card=btn.closest(".raid");
    var open=card.classList.toggle("open");
    btn.setAttribute("aria-expanded",open);
    if(!open){
      card.querySelectorAll(".video-card").forEach(function(vc){
        var player=vc.querySelector(".video-player");
        var facade=vc.querySelector(".video-facade");
        player.hidden=true;player.innerHTML="";
        if(facade)facade.hidden=false;
      });
    }
  });
});
renderLatestVideos();
renderDlcs();
armReveals();
}
function renderDlcs(){
  $("#dlcList").innerHTML=(DADOS["dlcs"][lang]||[]).map(function(d){
    return '<article class="panel dlc">'+
      '<div class="tags"><span class="tag orange">'+esc(d.type)+'</span></div>'+
      '<h3>'+esc(d.name)+'</h3><div class="where">'+esc(d.where)+'</div>'+
      '<p>'+esc(d.desc)+'</p>'+
      '<ul class="dlc-items">'+d.items.map(function(it){
        return '<li><b>'+esc(it[0])+'</b>'+esc(it[1])+'</li>'}).join("")+'</ul>'+
      '<div class="lootline"><span class="lbl">'+ui("unlocks")+'</span>'+
        d.loot.map(function(l){return '<span class="tag gold">'+esc(l)+'</span>'}).join("")+'</div>'+
    '</article>';
  }).join("");
}
renderRaids();
loadLatestVideos();

/* ================= ARSENAL COMPLETO =================
   Exóticos em DADOS["exoticos"]; armas/equipamentos nomeados,
   conjuntos verdes, marcas e armas base em DADOS["arsenal"].
   Busca e filtro por categoria + tipo, ficha no modal. */
var ARSENAL_CATS=[
  {id:"exoticos",labelKey:"arsenalExoticos",badgeKey:"exoticUpper",badge:"★ "},
  {id:"nomeadas",labelKey:"arsenalNomeadas",badgeKey:"namedUpper",badge:"◆ "},
  {id:"equipNomeados",labelKey:"arsenalEquipNomeados",badgeKey:"namedGearUpper",badge:"◆ "},
  {id:"conjuntos",labelKey:"arsenalConjuntos",badgeKey:"setUpper",badge:"▦ "},
  {id:"marcas",labelKey:"arsenalMarcas",badgeKey:"brandUpper",badge:"⬢ "},
  {id:"base",labelKey:"arsenalBase",badgeKey:"baseUpper",badge:"▸ "}
];
var ARSENAL_PAGE=30;
var arsenalCat="exoticos",arsenalSub="all",exoQuery="",arsenalShown=ARSENAL_PAGE;
function arsenalItems(cat){
  if(cat==="exoticos")return curExotics();
  return (DADOS["arsenal"]&&DADOS["arsenal"][lang]&&DADOS["arsenal"][lang][cat])||[];
}
function arsenalCatMeta(){
  for(var i=0;i<ARSENAL_CATS.length;i++)if(ARSENAL_CATS[i].id===arsenalCat)return ARSENAL_CATS[i];
  return ARSENAL_CATS[0];
}
function arsenalSubFilters(){
  /* Subfiltro: exóticos por arma/equipamento; demais por tipo (kind). */
  var items=arsenalItems(arsenalCat),seen={},out=[];
  if(arsenalCat==="exoticos"){
    return [{id:"all",label:ui("arsenalAll")},
      {id:lang==="en"?"Weapon":"Arma",label:ui("arsenalWeapons")},
      {id:lang==="en"?"Gear":"Equipamento",label:ui("arsenalGear")}];
  }
  items.forEach(function(x){if(x.kind&&!seen[x.kind]){seen[x.kind]=1;out.push(x.kind)}});
  if(!out.length)return [];
  return [{id:"all",label:ui("arsenalAll")}].concat(out.map(function(k){return{id:k,label:k}}));
}
function arsenalMatches(x){
  if(arsenalSub!=="all"){
    if(arsenalCat==="exoticos"){if(x.type!==arsenalSub)return false}
    else if(x.kind!==arsenalSub)return false;
  }
  if(!exoQuery)return true;
  var hay=[x.name,x.alt,x.kind,x.talent,x.src,x.builds,x.brand,x.focus,(x.attrs||[]).join(" ")].join(" ").toLowerCase();
  return hay.indexOf(exoQuery)>-1;
}
function renderExotics(){
  /* Chips de categoria com contagem */
  $("#arsenalCats").innerHTML=ARSENAL_CATS.map(function(c){
    return '<button class="chip'+(c.id===arsenalCat?" active":"")+'" data-arsenal-cat="'+c.id+'">'+
      esc(ui(c.labelKey))+'<span class="chip-count">'+arsenalItems(c.id).length+'</span></button>';
  }).join("");
  /* Chips de subfiltro */
  var subs=arsenalSubFilters();
  if(subs.length&&!subs.some(function(s){return s.id===arsenalSub}))arsenalSub="all";
  $("#exoChips").innerHTML=subs.map(function(s){
    return '<button class="chip'+(s.id===arsenalSub?" active":"")+'" data-type="'+esc(s.id)+'">'+esc(s.label)+'</button>';
  }).join("");
  $("#exoChips").hidden=!subs.length;
  var all=arsenalItems(arsenalCat);
  var list=all.filter(arsenalMatches);
  var shown=list.slice(0,arsenalShown);
  var meta=arsenalCatMeta();
  $("#arsenalCount").textContent=shown.length+" "+ui("arsenalCount")+" "+list.length+" "+ui("arsenalItems")+
    (list.length!==all.length?" ("+all.length+" "+ui("arsenalCount")+" "+ui(meta.labelKey).toLowerCase()+")":"");
  $("#exoEmpty").hidden=list.length>0;
  $("#exoEmpty").textContent=ui("arsenalEmpty");
  $("#exoGrid").innerHTML=shown.map(function(x){
    var idx=all.indexOf(x);
    var hit=isTarget(x.name)||(x.alt&&isTarget(x.alt));
    var sub=x.talent||x.focus||x.brand||"";
    var body=x.desc||(x.attrs?x.attrs.join(" • "):"");
    return '<button class="panel exo cat-'+arsenalCat+(hit?" target-hit":"")+'" data-exo="'+idx+'">'+
      '<div class="type"><span>'+esc(x.kind||ui(meta.labelKey))+'</span><b>'+meta.badge+esc(ui(meta.badgeKey))+'</b></div>'+
      '<h3>'+esc(x.name)+'</h3>'+
      (x.alt&&x.alt!==x.name?'<div class="alt">'+esc(x.alt)+'</div>':"")+
      (sub?'<div class="talent">'+esc(sub)+'</div>':"")+
      (body?'<p>'+esc(body)+'</p>':"")+
      (x.src?'<div class="src">▸ '+esc(x.src)+'</div>':"")+
      (hit?'<div style="margin-top:10px"><span class="tag gold">◎ '+ui("yourTarget")+'</span></div>':"")+
      '</button>';
  }).join("");
  document.querySelectorAll("[data-exo]").forEach(function(card){
    card.addEventListener("click",function(){openArsenalItem(arsenalItems(arsenalCat)[+card.dataset.exo])});
  });
  var more=$("#arsenalMore");
  var rest=list.length-shown.length;
  more.hidden=rest<=0;
  if(rest>0)more.textContent=ui("arsenalMore")+" ("+ui("arsenalRemaining")+" "+rest+")";
  armReveals();
}
renderExotics();
$("#arsenalCats").addEventListener("click",function(e){
  var chip=e.target.closest(".chip");if(!chip)return;
  arsenalCat=chip.dataset.arsenalCat;arsenalSub="all";arsenalShown=ARSENAL_PAGE;renderExotics();
});
$("#exoChips").addEventListener("click",function(e){
  var chip=e.target.closest(".chip");if(!chip)return;
  arsenalSub=chip.dataset.type;arsenalShown=ARSENAL_PAGE;renderExotics();
});
$("#exoSearch").addEventListener("input",function(e){
  exoQuery=e.target.value.trim().toLowerCase();arsenalShown=ARSENAL_PAGE;renderInstant(renderExotics);
});
$("#arsenalMore").addEventListener("click",function(){
  arsenalShown+=ARSENAL_PAGE;renderInstant(renderExotics);
});

function openArsenalItem(x){
  if(!x)return;
  var meta=arsenalCatMeta();
  var on=isTarget(x.name);
  var rows="";
  if(x.alt&&x.alt!==x.name)rows+='<dt>'+ui("altNameLabel")+'</dt><dd>'+esc(x.alt)+'</dd>';
  if(x.kind)rows+='<dt>'+ui("kindLabel")+'</dt><dd>'+esc(x.kind)+'</dd>';
  if(x.attrs&&x.attrs.length)rows+='<dt>'+ui("attrsLabel")+'</dt><dd>'+esc(x.attrs.join(" • "))+'</dd>';
  if(x.brand)rows+='<dt>'+ui("brandLabel")+'</dt><dd>'+esc(x.brand)+'</dd>';
  if(x.focus)rows+='<dt>'+ui("focusLabel")+'</dt><dd>'+esc(x.focus)+'</dd>';
  if(x.src)rows+='<dt>'+ui("where")+'</dt><dd>'+esc(x.src)+'</dd>';
  if(x.use)rows+='<dt>'+ui("howUse")+'</dt><dd>'+esc(x.use)+'</dd>';
  if(x.builds)rows+='<dt>'+ui("idealBuilds")+'</dt><dd>'+esc(x.builds)+'</dd>';
  $("#modalContent").innerHTML=
    '<span class="tag gold">'+meta.badge+esc(ui(meta.badgeKey))+(x.kind?' — '+esc(x.kind):"")+'</span>'+
    '<h3 id="modalTitle">'+esc(x.name)+'</h3>'+
    (x.talent?'<div class="talent">'+ui("talent")+': '+esc(x.talent)+'</div>':"")+
    (x.desc?'<p>'+esc(x.desc)+'</p>':"")+
    (rows?'<dl class="kv">'+rows+'</dl>':"")+
    '<div class="modal-actions">'+
      (arsenalCat==="exoticos"?'<button class="btn" id="modalGoBuilds">'+ui("related")+'</button>':"")+
      '<button class="btn ghost'+(on?" target-on":"")+'" id="modalTargetBtn" data-target-toggle="'+esc(x.name)+'">'+
        (on?"◎ "+ui("targetOn"):"＋ "+ui("targetAdd"))+'</button>'+
    '</div>';
  $("#modalBack").classList.add("show");
  var go=$("#modalGoBuilds");
  if(go)go.addEventListener("click",function(){closeModal();gotoScreen("builds")});
  $("#modalClose").focus();
}
function closeModal(){$("#modalBack").classList.remove("show")}
$("#modalClose").addEventListener("click",closeModal);
$("#modalBack").addEventListener("click",function(e){if(e.target===this)closeModal()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeModal()});

/* ================= WEEKLY LOOT =================
   Dados em DADOS["semanal"] (PT/EN). Contagens regressivas calculadas
   no navegador: reset diário todo dia 08:00 UTC; reset semanal toda
   terça 08:00 UTC. Se "validoAte" já passou, a tela avisa que os dados
   aguardam a atualização manual pós-reset. */
function nextResetUTC(weekly){
  var now=new Date();
  var t=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate(),8,0,0));
  if(t<=now)t.setUTCDate(t.getUTCDate()+1);
  if(weekly){while(t.getUTCDay()!==2)t.setUTCDate(t.getUTCDate()+1);}
  return t;
}
function fmtCountdown(ms){
  if(ms<0)ms=0;
  var s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),
      m=Math.floor(s%3600/60),sec=s%60;
  function p(n){return (n<10?"0":"")+n}
  return (d>0?d+"d ":"")+p(h)+"h "+p(m)+"m "+p(sec)+"s";
}
function tickCountdowns(){
  var w=$("#cdWeekly"),d=$("#cdDaily");
  if(w)w.textContent=fmtCountdown(nextResetUTC(true)-new Date());
  if(d)d.textContent=fmtCountdown(nextResetUTC(false)-new Date());
}
function renderWeekly(){
  var s=DADOS["semanal"][lang];
  var stale=new Date()>new Date(DADOS["semanal"]["validoAte"]);
  var prevInput=document.querySelector("#targetInput");
  var prevValue=prevInput?prevInput.value:"";
  var sources=weeklySources();
  function targetBtn(name,onOverride){
    var on=onOverride!==undefined?onOverride:isTarget(name);
    return '<button class="mini-btn'+(on?" on":"")+'" data-target-toggle="'+esc(name)+'">'+
      (on?"◎ "+ui("targetOn"):"＋ "+ui("targetAdd"))+'</button>';
  }
  function cacheRows(group){
    return sources.filter(function(src){return src.kind==="cache"&&src.group===group})
      .map(function(src){
        var hit=isTarget(src.namePt)||isTarget(src.nameEn);
        return '<div class="cache-row'+(hit?" target-hit":"")+'"><span>'+esc(srcWhere(src))+'</span>'+
          '<b>'+esc(srcName(src))+'</b>'+
          (hit?'<span class="tag gold">◎ '+ui("yourTarget")+'</span>':"")+
          targetBtn(srcName(src),hit)+'</div>';
      }).join("");
  }
  /* Meus alvos */
  var hits=targetHits();
  var suggestions={};
  curBuilds().forEach(function(b){
    suggestions[b.name]=1;
    b.gear.forEach(function(g){suggestions[g[1].split("—")[0].trim()]=1});
  });
  curExotics().forEach(function(x){suggestions[x.name]=1});
  ["nomeadas","equipNomeados","conjuntos","marcas"].forEach(function(cat){arsenalItems(cat).forEach(function(x){suggestions[x.name]=1})});
  sources.forEach(function(src){suggestions[srcName(src)]=1});
  var targetsHTML=
    '<div class="panel target-panel"><div class="kicker">// '+ui("myTargets")+'</div>'+
      '<h3 style="margin-top:8px">'+ui("myTargets")+'</h3>'+
      '<p class="sub">'+ui("myTargetsSub")+'</p>'+
      '<form class="target-form" id="targetForm">'+
        '<input id="targetInput" list="targetSuggestions" autocomplete="off" placeholder="'+esc(ui("targetPlaceholder"))+'" aria-label="'+ui("myTargets")+'">'+
        '<datalist id="targetSuggestions">'+
          Object.keys(suggestions).sort().map(function(n){return '<option value="'+esc(n)+'">'}).join("")+
        '</datalist>'+
        '<button class="btn" type="submit">＋ '+ui("targetAddBtn")+'</button>'+
      '</form>'+
      (hits.length?
        '<ul class="target-list">'+hits.map(function(t){
          return '<li class="target-item'+(t.hits.length?" hit":"")+'">'+
            '<span class="t-name">◎ '+esc(t.name)+'</span>'+
            '<span class="t-status">'+(t.hits.length?
              '<b>'+ui("targetFound")+'</b> — '+t.hits.map(function(src){
                return esc(srcName(src))+" · "+esc(srcWhere(src))}).join(" | "):
              ui("targetNotFound"))+'</span>'+
            '<button class="mini-btn" data-target-remove="'+esc(t.name)+'">'+ui("targetRemove")+'</button>'+
          '</li>';
        }).join("")+'</ul>'+
        '<div class="target-tools"><button class="mini-btn" id="clearTargets">'+ui("clearTargets")+'</button>'+
        '<span class="saved-note">'+ui("savedBrowser")+'</span></div>'
      :'<p class="sub" style="margin:12px 0 0">'+ui("targetEmpty")+'</p>'+
        '<div class="target-tools"><span class="saved-note">'+ui("savedBrowser")+'</span></div>')+
    '</div>';
  /* Builds beneficiadas */
  var beneficial=curBuilds().map(function(b){
      return {build:b,farm:buildFarm(b)};
    }).filter(function(x){return x.farm.direct.length})
    .sort(function(a,b){return b.farm.direct.length-a.farm.direct.length});
  var beneficialHTML=
    '<div class="panel" style="margin-bottom:18px"><h3>'+ui("beneficialTitle")+'</h3>'+
      '<p class="sub">'+ui("beneficialSub")+'</p>'+
      (beneficial.length?
        '<div class="benefit-grid">'+beneficial.map(function(x){
          return '<div class="benefit"><span class="tag green">◎ '+ui("farmable")+'</span>'+
            '<h4>'+esc(x.build.name)+'</h4><ul>'+
            x.farm.direct.map(function(d){
              var extra=[pieceSummary(d.pieces),d.note].filter(Boolean).join(" — ");
              return '<li><b style="color:#fff">'+esc(srcName(d.src))+'</b> — '+esc(srcWhere(d.src))+
                (extra?' <span style="color:var(--muted)">('+esc(extra)+')</span>':"")+'</li>';
            }).join("")+'</ul>'+
            '<button class="btn ghost" data-open-build="'+x.build.id+'">'+ui("viewBuild")+'</button></div>';
        }).join("")+'</div>'
      :'<div class="empty">'+ui("beneficialEmpty")+'</div>')+
    '</div>';
  $("#weeklyContent").innerHTML=
    '<div class="sec-head"><div>'+
      '<div class="kicker">'+esc(s.kicker)+'</div>'+
      '<h2>'+esc(s.titulo)+'</h2><p>'+esc(s.descricao)+'</p>'+
      '<div class="week-meta">'+
        '<span class="tag orange">'+esc(s.semanaLabel)+': '+esc(s.semana)+'</span>'+
        '<span class="tag">'+esc(s.atualizadoLabel)+' '+esc(s.atualizado)+'</span>'+
        (stale?'<span class="tag red">'+esc(s.aguardando)+'</span>':"")+
      '</div>'+
    '</div></div>'+
    '<div class="reset-duo">'+
      '<div class="reset-box weekly"><div class="l">'+esc(s.resetSemanalLabel)+'</div>'+
        '<div class="countdown" id="cdWeekly">--</div>'+
        '<div class="when">'+esc(s.resetSemanalQuando)+'</div></div>'+
      '<div class="reset-box"><div class="l">'+esc(s.resetDiarioLabel)+'</div>'+
        '<div class="countdown" id="cdDaily">--</div>'+
        '<div class="when">'+esc(s.resetDiarioQuando)+'</div></div>'+
    '</div>'+
    targetsHTML+beneficialHTML+
    '<div class="grid2" style="margin-bottom:18px">'+
      '<div class="panel"><h3>'+esc(s.escaladaTitulo)+'</h3>'+
        '<p class="sub">'+esc(s.escaladaSub)+'</p>'+
        s.missoes.map(function(m){
          var hit=isTarget(m[1]);
          return '<div class="loot-row'+(hit?" target-hit":"")+'"><div class="mission"><b>'+esc(m[0])+'</b></div>'+
            '<span class="arrow">▸</span><span class="tag gold">'+esc(m[1])+'</span>'+
            (m[2]==="prioridade"?'<span class="tag orange">'+esc(s.prioridade)+'</span>':"")+
            (hit?'<span class="tag gold">◎ '+ui("yourTarget")+'</span>':"")+
            targetBtn(m[1])+
            '</div>'}).join("")+
      '</div>'+
      '<div>'+
        '<div class="panel" style="margin-bottom:18px"><h3>'+esc(s.cachesReqTitulo)+'</h3>'+
          '<p class="sub">'+esc(s.cachesReqSub)+'</p>'+cacheRows("req")+'</div>'+
        '<div class="panel"><h3>'+esc(s.cachesSemTitulo)+'</h3>'+
          '<p class="sub">'+esc(s.cachesSemSub)+'</p>'+cacheRows("sem")+'</div>'+
      '</div>'+
    '</div>'+
    '<div class="panel"><h3>'+esc(s.destaquesTitulo)+'</h3>'+
      '<p class="sub">'+esc(s.destaquesSub)+'</p>'+
      '<div class="highlight-grid">'+s.destaques.map(function(d){
        var hit=isTarget(d[0]);
        return '<div class="highlight'+(hit?" target-hit":"")+'"><b>'+esc(d[0])+'</b><span>'+esc(d[1])+'</span>'+
          '<div class="hl-foot">'+(hit?'<span class="tag gold">◎ '+ui("yourTarget")+'</span>':"")+
          targetBtn(d[0])+'</div></div>'}).join("")+
      '</div></div>'+
    '<div class="week-note"><b>'+esc(s.avisoLabel)+'</b> — '+esc(s.aviso)+
      '<div class="sources">'+esc(s.fontesLabel)+': '+
      DADOS["semanal"]["fontes"].map(function(f){
        return '<a href="'+f[1]+'" target="_blank" rel="noopener">'+esc(f[0])+' ↗</a>'}).join(" · ")+
      '</div></div>';
  var input=$("#targetInput");
  if(input&&prevValue)input.value=prevValue;
  $("#targetForm").addEventListener("submit",function(e){
    e.preventDefault();
    var name=input.value.trim();
    if(!name)return;
    if(!isTarget(name)){targets.push(name);saveTargets()}
    input.value="";
    refreshTargetUI();
    var fresh=$("#targetInput");
    if(fresh)fresh.focus();
  });
  document.querySelectorAll("[data-target-remove]").forEach(function(btn){
    btn.addEventListener("click",function(){
      targets=targets.filter(function(t){return t!==btn.dataset.targetRemove});
      saveTargets();refreshTargetUI();
    });
  });
  var clearBtn=$("#clearTargets");
  if(clearBtn)clearBtn.addEventListener("click",function(){
    targets=[];saveTargets();refreshTargetUI();
  });
  document.querySelectorAll("[data-open-build]").forEach(function(btn){
    btn.addEventListener("click",function(){openBuild(btn.dataset.openBuild)});
  });
  tickCountdowns();
  armReveals();
}
renderWeekly();
setInterval(tickCountdowns,1000);


/* ================= NOVIDADES ================= */
var newsCat="all";
function renderNews(){
  var n=DADOS["novidades"][lang];
  var cats=[];
  n.itens.forEach(function(it){if(cats.indexOf(it.categoria)<0)cats.push(it.categoria)});
  if(newsCat!=="all"&&cats.indexOf(newsCat)<0)newsCat="all";
  var catClass={"Temporada":"orange","Season":"orange","Patch":"","Evento":"gold","Event":"gold","Site":"green"};
  var list=n.itens.filter(function(it){return newsCat==="all"||it.categoria===newsCat});
  $("#newsContent").innerHTML=
    '<div class="sec-head"><div>'+
      '<div class="kicker">'+esc(n.kicker)+'</div>'+
      '<h2>'+esc(n.titulo)+'</h2><p>'+esc(n.descricao)+'</p>'+
    '</div></div>'+
    '<div class="toolbar"><div class="chips" id="newsChips">'+
      '<button class="chip'+(newsCat==="all"?" active":"")+'" data-news-cat="all">'+esc(n.todas)+'</button>'+
      cats.map(function(c){
        return '<button class="chip'+(newsCat===c?" active":"")+'" data-news-cat="'+esc(c)+'">'+esc(c)+'</button>';
      }).join("")+
    '</div></div>'+
    '<div class="news-list">'+list.map(function(it){
      return '<article class="panel news-item">'+
        '<div class="n-date">'+esc(it.data)+'</div>'+
        '<div><span class="tag '+(catClass[it.categoria]||"")+'">'+esc(it.categoria)+'</span>'+
        '<h3>'+esc(it.titulo)+'</h3><p>'+esc(it.texto)+'</p></div>'+
      '</article>';
    }).join("")+'</div>';
  document.querySelectorAll("[data-news-cat]").forEach(function(chip){
    chip.addEventListener("click",function(){newsCat=chip.dataset.newsCat;renderNews()});
  });
  armReveals();
}
renderNews();

/* ================= CARD DE BUILD (PNG) =================
   Gera uma imagem 1080×1350 da build no canvas do navegador, pronta
   para baixar e mandar no WhatsApp ou Discord. Build com foto real
   (b.image, ex.: Protocolo Eclipse) ganha um card mais alto: a foto
   entra inteira, sem corte, e a seção de habilidades aparece junto. */
function wrapLines(ctx,text,maxWidth,maxLines){
  var words=String(text).split(/\s+/),lines=[],line="";
  words.forEach(function(w){
    var test=line?line+" "+w:w;
    if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=w}
    else line=test;
  });
  if(line)lines.push(line);
  if(maxLines&&lines.length>maxLines){
    lines=lines.slice(0,maxLines);
    lines[maxLines-1]=lines[maxLines-1].replace(/\s+\S*$/,"")+"…";
  }
  return lines;
}
function drawBuildCard(b,img){
  var W=1080;
  var imgW=W-144,imgH=img?Math.round(imgW*img.naturalHeight/img.naturalWidth):0;
  var H=1350+(img?imgH+64+164:0),canvas=document.createElement("canvas");
  canvas.width=W;canvas.height=H;
  var ctx=canvas.getContext("2d");
  var F_HEAD='"Chakra Petch","Segoe UI",sans-serif',
      F_BODY='"Rajdhani","Segoe UI",sans-serif',
      F_MONO='"Share Tech Mono",ui-monospace,monospace';
  var grad=ctx.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,"#101b2a");grad.addColorStop(1,"#070a0f");
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(0,240,255,.07)";ctx.lineWidth=1;
  for(var gx=54;gx<W;gx+=54){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke()}
  for(var gy=54;gy<H;gy+=54){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke()}
  var glow=ctx.createRadialGradient(W-80,0,40,W-80,0,560);
  glow.addColorStop(0,"rgba(255,85,0,.34)");glow.addColorStop(1,"rgba(255,85,0,0)");
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#ff5500";ctx.fillRect(0,0,W,10);
  ctx.strokeStyle="#2e435f";ctx.lineWidth=2;ctx.strokeRect(28,28,W-56,H-56);
  var x=72,y=92;
  /* header */
  ctx.strokeStyle="#ff5500";ctx.lineWidth=5;
  ctx.beginPath();ctx.arc(x+24,y-16,24,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#ff5500";ctx.beginPath();ctx.arc(x+24,y-16,10,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#00f0ff";ctx.lineWidth=4;
  [[x+24,y-58,x+24,y-46],[x+24,y+14,x+24,y+26],[x-18,y-16,x-6,y-16],[x+54,y-16,x+66,y-16]]
    .forEach(function(l){ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(l[2],l[3]);ctx.stroke()});
  ctx.fillStyle="#00f0ff";ctx.font="26px "+F_MONO;ctx.textBaseline="alphabetic";
  ctx.fillText("SHD TACTICAL TERMINAL",x+84,y-6);
  ctx.fillStyle="#ff8a3d";ctx.textAlign="right";
  ctx.fillText("DEATHSTROKE",W-x,y-6);ctx.textAlign="left";
  y+=58;
  /* title */
  ctx.fillStyle="#ffffff";ctx.font="700 76px "+F_HEAD;
  var titleLines=wrapLines(ctx,b.name.toUpperCase(),W-2*x,2);
  titleLines.forEach(function(line){
    y+=76;ctx.fillText(line,x,y);
  });
  y+=44;
  ctx.fillStyle="#ff8a3d";ctx.font="27px "+F_MONO;
  ctx.fillText((b.catLabel+"  ·  "+b.mode+"  ·  "+ui("difficulty")+": "+b.diff).toUpperCase(),x,y);
  var farm=buildFarm(b);
  if(farm.direct.length){
    y+=42;ctx.fillStyle="#3dff8e";ctx.font="27px "+F_MONO;
    var farmText="◎ "+ui("farmable").toUpperCase()+": "+
      farm.direct.map(function(d){return srcName(d.src)}).join(" · ");
    ctx.fillText(wrapLines(ctx,farmText,W-2*x,1)[0],x,y);
  }
  y+=26;
  ctx.fillStyle="#b9cbdf";ctx.font="500 34px "+F_BODY;
  wrapLines(ctx,b.desc,W-2*x,titleLines.length>1?1:2).forEach(function(line){y+=40;ctx.fillText(line,x,y)});
  /* foto real da build, inteira e sem corte */
  if(img){
    y+=28;
    ctx.drawImage(img,x,y,imgW,imgH);
    ctx.strokeStyle="#ff5500";ctx.lineWidth=3;ctx.strokeRect(x,y,imgW,imgH);
    y+=imgH+36;
    ctx.fillStyle="#ff8a3d";ctx.font="25px "+F_MONO;
    ctx.fillText("▣ "+String(b.imageCaption||"").toUpperCase(),x,y);
  }
  /* ratings */
  y+=34;
  [[ui("damage"),b.ratings.dano,"#ff5500"],
   [ui("survival"),b.ratings.sobrevivencia,"#00f0ff"],
   [ui("utility"),b.ratings.utilidade,"#00f0ff"]].forEach(function(r){
    ctx.fillStyle="#8fa5bd";ctx.font="23px "+F_MONO;
    ctx.fillText(r[0].toUpperCase(),x,y+6);
    ctx.fillStyle="#ffffff";ctx.textAlign="right";
    ctx.fillText(String(r[1]),x+300,y+6);ctx.textAlign="left";
    ctx.fillStyle="#0a1119";ctx.fillRect(x+330,y-16,606,18);
    ctx.strokeStyle="#22334a";ctx.lineWidth=1;ctx.strokeRect(x+330,y-16,606,18);
    ctx.fillStyle=r[2];ctx.fillRect(x+331,y-15,604*r[1]/100,16);
    y+=40;
  });
  function heading(text){
    y+=30;ctx.fillStyle="#ff8a3d";ctx.font="25px "+F_MONO;
    ctx.fillText("// "+text.toUpperCase(),x,y);y+=14;
    ctx.strokeStyle="#22334a";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-x,y);ctx.stroke();
  }
  heading(ui("gear"));
  b.gear.forEach(function(g){
    y+=50;
    ctx.fillStyle="#00f0ff";ctx.font="23px "+F_MONO;
    ctx.fillText(g[0].toUpperCase(),x,y);
    ctx.fillStyle="#ffffff";
    var pieceSize=35;
    ctx.font="600 "+pieceSize+"px "+F_BODY;
    while(pieceSize>26&&ctx.measureText(g[1]).width>W-x-300){
      pieceSize-=2;ctx.font="600 "+pieceSize+"px "+F_BODY;
    }
    ctx.fillText(wrapLines(ctx,g[1],W-x-300,1)[0],x+228,y);
  });
  heading(ui("weapons"));
  b.weapons.slice(0,3).forEach(function(w){
    ctx.fillStyle="#dbe7f4";ctx.font="500 32px "+F_BODY;
    wrapLines(ctx,"▸ "+w.split("—")[0].trim(),W-2*x,1).forEach(function(line){y+=40;ctx.fillText(line,x,y)});
  });
  if(img){
    heading(ui("skills"));
    b.skills.slice(0,3).forEach(function(s){
      ctx.fillStyle="#dbe7f4";ctx.font="500 32px "+F_BODY;
      wrapLines(ctx,"▸ "+s,W-2*x,1).forEach(function(line){y+=40;ctx.fillText(line,x,y)});
    });
  }
  heading(ui("attrs"));
  b.attrs.slice(0,2).forEach(function(a){
    ctx.fillStyle="#dbe7f4";ctx.font="500 32px "+F_BODY;
    wrapLines(ctx,"▸ "+a,W-2*x,1).forEach(function(line){y+=40;ctx.fillText(line,x,y)});
  });
  /* footer */
  ctx.strokeStyle="#2e435f";ctx.beginPath();
  ctx.moveTo(x,H-108);ctx.lineTo(W-x,H-108);ctx.stroke();
  ctx.fillStyle="#ffffff";ctx.font="700 32px "+F_HEAD;
  ctx.fillText("DEATHSTROKE",x,H-58);
  ctx.fillStyle="#8fa5bd";ctx.font="24px "+F_MONO;ctx.textAlign="right";
  ctx.fillText("youtube.com/@Deathstroke_PS",W-x,H-58);ctx.textAlign="left";
  return canvas;
}
var currentCard=null;
function openCard(b){
  /* Com foto real, espera ela carregar para desenhar o card com a
     imagem dentro; se falhar, abre o card normal sem foto. */
  if(b.image){
    var img=new Image(),done=false;
    img.onload=function(){if(!done){done=true;showCard(b,img)}};
    img.onerror=function(){if(!done){done=true;showCard(b,null)}};
    img.src=b.image;
    return;
  }
  showCard(b,null);
}
function showCard(b,img){
  var canvas=drawBuildCard(b,img);
  var dataUrl=canvas.toDataURL("image/png");
  var filename=b.id+"-build-shd.png";
  currentCard={blob:null,filename:filename,title:b.name};
  $("#modalContent").innerHTML=
    '<span class="tag orange">▣ '+ui("cardOf")+'</span>'+
    '<h3 id="modalTitle">'+esc(b.name)+'</h3>'+
    '<div class="card-preview" style="margin-top:16px">'+
      '<img src="'+dataUrl+'" alt="'+esc(ui("cardOf")+": "+b.name)+'"></div>'+
    '<div class="card-actions">'+
      '<a class="btn" id="cardDownload" href="'+dataUrl+'" download="'+filename+'">⬇ '+ui("downloadPng")+'</a>'+
      '<button class="btn ghost" id="cardShare" hidden>↗ '+ui("shareCard")+'</button>'+
    '</div>';
  $("#modalBack").classList.add("show");
  $("#modalClose").focus();
  if(canvas.toBlob){
    canvas.toBlob(function(blob){
      if(!blob||!currentCard)return;
      currentCard.blob=blob;
      var file=null;
      try{file=new File([blob],filename,{type:"image/png"})}catch(e){}
      var shareBtn=$("#cardShare");
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&shareBtn){
        shareBtn.hidden=false;
        shareBtn.addEventListener("click",function(){
          navigator.share({files:[file],title:currentCard.title+" — SHD Tactical Terminal"})
            .catch(function(){});
        });
      }
    },"image/png");
  }
}

/* ================= DPS CALC =================
   Burst = dano médio por disparo x tiros/segundo (ignora recarga).
   Sustentado = dano do pente inteiro / (tempo p/ esvaziar + recarga).
   DTTOOC e dano a armadura entram como multiplicadores separados,
   como no jogo; % de acerto reduz o dano médio por disparo. */
var calcIds=["inDmg","inRpm","inMag","inReload","inCc","inCd","inHs","inHsRate","inDttooc","inDta","inAcc"];
function dec(n,d){return n.toFixed(d).replace(".",lang==="en"?".":",")}
function calc(){
  var dmg=+$("#inDmg").value,rpm=+$("#inRpm").value,mag=+$("#inMag").value,reload=+$("#inReload").value,
      cc=+$("#inCc").value/100,cd=+$("#inCd").value/100,hs=+$("#inHs").value/100,hsRate=+$("#inHsRate").value/100,
      dttooc=+$("#inDttooc").value/100,dta=+$("#inDta").value/100,acc=+$("#inAcc").value/100;
  $("#oDmg").textContent=fmt(dmg);
  $("#oRpm").textContent=rpm+" RPM";
  $("#oMag").textContent=mag+(lang==="en"?" rounds":" balas");
  $("#oReload").textContent=dec(reload,1)+"s";
  $("#oCc").textContent=$("#inCc").value+"%";
  $("#oCd").textContent=$("#inCd").value+"%";
  $("#oHs").textContent=$("#inHs").value+"%";
  $("#oHsRate").textContent=$("#inHsRate").value+"%";
  $("#oDttooc").textContent=$("#inDttooc").value+"%";
  $("#oDta").textContent=$("#inDta").value+"%";
  $("#oAcc").textContent=$("#inAcc").value+"%";
  var targetMult=(1+dttooc)*(1+dta);
  var avgHit=dmg*(1+cc*cd)*(1+hsRate*hs)*targetMult;
  var avgFired=avgHit*acc;
  var sps=rpm/60;
  var burst=avgFired*sps;
  var magTime=mag/sps;
  var magDmg=avgFired*mag;
  var sustained=magDmg/(magTime+reload);
  $("#burstOut").textContent=fmt(burst);
  $("#dpsOut").textContent=fmt(sustained);
  $("#avgShot").textContent=fmt(avgHit);
  $("#avgFired").textContent=fmt(avgFired);
  $("#critShot").textContent=fmt(dmg*(1+cd)*targetMult);
  $("#critHead").textContent=fmt(dmg*(1+cd)*(1+hs)*targetMult);
  $("#sps").textContent=dec(sps,1);
  $("#magDmg").textContent=fmt(magDmg);
  $("#magTime").textContent=dec(magTime,1)+"s";
  $("#ttk").textContent=dec(10000000/sustained,1)+"s";
}
calcIds.forEach(function(id){$("#"+id).addEventListener("input",calc)});

/* ================= FELIZ ANO NOVO =================
   Janela tática com fogos em canvas leve (sem biblioteca), só na
   primeira visita e só no período de ano novo (31/12 a 02/01, data
   local do visitante), para não ficar velha depois. A chave do
   localStorage leva o ano, então no ano seguinte aparece de novo
   uma única vez. Fechar (botão, fundo ou Esc) para os fogos na hora. */
var anoNovoRaf=null,anoNovoResize=null;
function atualizarAnoNovo(){
  var en=lang==="en";
  $("#anoNovoKicker").textContent=en?"// Incoming transmission":"// Transmissão recebida";
  $("#anoNovoTitulo").textContent=en?"Happy New Year, agent!":"Feliz Ano Novo, agente!";
  $("#anoNovoFechar").textContent=en?"Close":"Fechar";
}
function pararFogos(){
  if(anoNovoRaf){cancelAnimationFrame(anoNovoRaf);anoNovoRaf=null}
  if(anoNovoResize){window.removeEventListener("resize",anoNovoResize);anoNovoResize=null}
  var c=$("#anoNovoFogos");
  if(c&&c.getContext)c.getContext("2d").clearRect(0,0,c.width,c.height);
}
function fecharAnoNovo(){
  pararFogos();
  $("#anoNovoBack").hidden=true;
}
function iniciarFogos(){
  if(reducedMotion)return;
  var canvas=$("#anoNovoFogos");
  if(!canvas||!canvas.getContext)return;
  var ctx=canvas.getContext("2d");
  var cores=["#ffc233","#ff8a3d","#ff5500","#00f0ff","#ffffff","#c26bff"];
  var foguetes=[],particulas=[],inicio=performance.now(),ultimoLancamento=0;
  function dimensionar(){
    var dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  dimensionar();
  anoNovoResize=dimensionar;
  window.addEventListener("resize",anoNovoResize);
  function lancar(){
    foguetes.push({
      x:canvas.clientWidth*(0.12+Math.random()*0.76),
      y:canvas.clientHeight+6,
      vy:-(canvas.clientHeight*(0.011+Math.random()*0.004)),
      alvoY:canvas.clientHeight*(0.14+Math.random()*0.34),
      cor:cores[Math.floor(Math.random()*cores.length)]
    });
  }
  function explodir(f){
    var n=42+Math.floor(Math.random()*26);
    for(var i=0;i<n;i++){
      var ang=Math.random()*Math.PI*2,vel=1.2+Math.random()*3.6;
      particulas.push({x:f.x,y:f.y,vx:Math.cos(ang)*vel,vy:Math.sin(ang)*vel,
        vida:1,decaimento:0.008+Math.random()*0.01,cor:Math.random()<0.25?"#ffffff":f.cor});
    }
  }
  function quadro(agora){
    var decorrido=agora-inicio;
    ctx.globalCompositeOperation="destination-out";
    ctx.fillStyle="rgba(0,0,0,0.16)";
    ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight);
    ctx.globalCompositeOperation="lighter";
    if(decorrido<5200&&agora-ultimoLancamento>420&&foguetes.length<4){
      lancar();ultimoLancamento=agora;
    }
    foguetes=foguetes.filter(function(f){
      f.y+=f.vy;f.vy+=0.045;
      ctx.fillStyle=f.cor;
      ctx.beginPath();ctx.arc(f.x,f.y,2.2,0,Math.PI*2);ctx.fill();
      if(f.y<=f.alvoY||f.vy>=-1){explodir(f);return false}
      return true;
    });
    particulas=particulas.filter(function(p){
      p.x+=p.vx;p.y+=p.vy;p.vy+=0.035;p.vx*=0.985;p.vida-=p.decaimento;
      if(p.vida<=0)return false;
      ctx.globalAlpha=Math.max(p.vida,0);
      ctx.fillStyle=p.cor;
      ctx.beginPath();ctx.arc(p.x,p.y,1.9,0,Math.PI*2);ctx.fill();
      return true;
    });
    ctx.globalAlpha=1;
    if(decorrido<9500&&(decorrido<5200||foguetes.length||particulas.length)){
      anoNovoRaf=requestAnimationFrame(quadro);
    }else{
      pararFogos();
    }
  }
  lancar();lancar();
  anoNovoRaf=requestAnimationFrame(quadro);
}
function mostrarAnoNovo(){
  var agora=new Date(),mes=agora.getMonth(),dia=agora.getDate();
  var noPeriodo=(mes===11&&dia===31)||(mes===0&&dia<=2);
  if(!noPeriodo)return;
  var ano=mes===11?agora.getFullYear()+1:agora.getFullYear();
  var chave="shd-feliz-ano-novo-"+ano;
  try{
    if(window.localStorage.getItem(chave))return;
    window.localStorage.setItem(chave,"1");
  }catch(e){/* sem localStorage, mostra mesmo assim nesta visita */}
  $("#anoNovoAno").textContent=ano;
  atualizarAnoNovo();
  $("#anoNovoBack").hidden=false;
  $("#anoNovoFechar").focus();
  iniciarFogos();
}
$("#anoNovoFechar").addEventListener("click",fecharAnoNovo);
$("#anoNovoBack").addEventListener("click",function(e){if(e.target===this)fecharAnoNovo()});
document.addEventListener("keydown",function(e){
  if($("#anoNovoBack").hidden)return;
  if(e.key==="Escape")fecharAnoNovo();
  if(e.key==="Tab"){e.preventDefault();$("#anoNovoFechar").focus()}
});

calc();
armReveals();
typeHeroKicker();
mostrarAnoNovo();
}
