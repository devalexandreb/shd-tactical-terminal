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

   Encapsulamento:
     - o arquivo inteiro roda numa IIFE em modo estrito: configurações,
       dados carregados, estado e funções não vazam para o escopo global;
     - Conta e Busca/Comparar/Compartilhar são módulos internos, cada um
       com estado privado e uma interface pequena para o restante do app;
     - as telas restantes vivem dentro de iniciarApp(), também sem expor
       funções ou variáveis para outros scripts da página.
   ===================================================================== */
(function () {
"use strict";
const YOUTUBE_API_KEY = "AIzaSyA6vpwAQEw7ziVKjk42-wFdfDfNDGCe0P4";
const YOUTUBE_CHANNEL_HANDLE = "@Deathstroke_PS";
const YOUTUBE_MAX_VIDEOS = 6;

/* Conta do agente (login/cadastro) no mesmo projeto Supabase do admin.
   A chave abaixo é a publishable (pública, feita para o navegador) — quem
   protege os dados são as regras do Supabase (Auth + RLS), não o sigilo
   dela. As builds salvas de cada pessoa ficam no perfil dela
   (user_metadata.builds_salvas), então não precisa de tabela nova. */
const SUPABASE_URL = "https://ywczolvxkicxuhzqptpv.supabase.co";
const SUPABASE_KEY = "sb_publishable_H1JGFPYzS7elxmC8vQ-Vhw_iCbblrk4";

/* Formulário de contato (Ajuda / FAQ): mesmo formulário Formspree do
   portfólio — a mensagem cai no e-mail do Alexandre sem o endereço
   aparecer no site. O assunto vai com o prefixo do terminal para ele
   saber de onde veio. */
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xnpvrpnb";

/* ================= CARREGADOR DE DADOS =================
   Busca cada seção em assets/dados/<seção>.json e monta o objeto
   DADOS no mesmo formato de antes. Só então a lógica roda. */
var DADOS = null;
const ARQUIVOS_DADOS = Object.freeze(["builds","prototipos","guias","dlcs","exoticos","arsenal","hub","semanal","videos","cruzamento","novidades","ajuda","textos"]);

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
    Object.freeze(DADOS);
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
  var skip={prioList:1,buildGrid:1,buildCount:1,buildPager:1,buildEmpty:1,dlcList:1,protoFloat:1,loadoutFloat:1,raidList:1,exoGrid:1,arsenalCats:1,exoChips:1,arsenalCount:1,arsenalMore:1,exoEmpty:1,threats:1,tickerTrack:1,modalContent:1,alertTicker:1,clock:1,ping:1,weeklyContent:1,newsContent:1,helpContent:1,hubNews:1,targetAlert:1,heroKicker:1,latestVideos:1,latestVideosStatus:1,anoNovoBack:1,acessoLiberado:1,contaContent:1,accountBtn:1,searchBack:1,compareTray:1,criadorContent:1,lootBellBtn:1,lootToast:1};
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
  hideLootToast();
  translateStatic();renderHub();renderBuilds();if(typeof Criador!=="undefined"&&Criador)Criador.renderizar();Conta.renderizar();Conta.sincronizarBotao();BuscaCompararCompartilhar.sincronizarTextosBusca();BuscaCompararCompartilhar.renderizarBandejaComparacao();renderRaids();renderExotics();renderWeekly();renderNews();renderHelp();calc();atualizarAnoNovo();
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
/* ================= MINHA CONTA =================
   Login e cadastro de usuário (Supabase Auth, e-mail + senha) e as
   builds salvas de cada agente. Salvar uma build grava o id dela no
   perfil do usuário logado (user_metadata.builds_salvas), no servidor:
   a lista acompanha a conta em qualquer aparelho, diferente dos
   "meus alvos", que ficam só neste navegador. Sem login, o botão
   ☆ Salvar leva para esta tela. */
var ICONS={
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
userPlus:'<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 3.6-6.5 8-6.5 2 0 3.8.5 5.2 1.5"/><path d="M18 5v6M15 8h6"/>',
mail:'<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/>',
lock:'<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
key:'<circle cx="8" cy="16" r="4.5"/><path d="M11.2 12.8L20 4M16.5 7.5l3 3M14 10l2.5 2.5"/>',
bookmark:'<path d="M6 3h12v18l-6-4.5L6 21z"/>',
logout:'<path d="M9 4H5v16h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
copy:'<rect x="9" y="9" width="11" height="11"/><path d="M5 15H4V4h11v1"/>',
image:'<rect x="3" y="5" width="18" height="14"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
crosshair:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
bell:'<path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
check:'<path d="M4 12.5l5 5L20 6.5"/>',
gamepad:'<path d="M7 8h10a5 5 0 0 1 5 5c0 2.8-2.2 5-4.6 5-1.5 0-2.4-.7-3.4-1.7H10c-1 1-1.9 1.7-3.4 1.7C4.2 18 2 15.8 2 13a5 5 0 0 1 5-5z"/><path d="M7 11v4M5 13h4"/><circle cx="15.8" cy="11.8" r="1" fill="currentColor" stroke="none"/><circle cx="18.2" cy="14.2" r="1" fill="currentColor" stroke="none"/>'
};
function ic(nome){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[nome]||"")+'</svg>'}

/* Módulo encapsulado da conta. Usuário, builds salvas, mensagens e o
   cliente Supabase só existem aqui dentro; o restante do terminal usa
   apenas a interface retornada no fim do módulo. */
const Conta = (function () {
var CONTA_TXT={
pt:{
  kicker:"// Acesso do agente",title:"Minha conta",
  subOut:"Crie sua conta gratuita ou entre para salvar as builds que você usa. Elas ficam guardadas no seu perfil e aparecem aqui e no filtro ★ Minhas salvas, em qualquer aparelho.",
  loginTitle:"Entrar",loginSub:"Já tem conta? Entre com seu e-mail e senha.",
  email:"E-mail",password:"Senha",loginBtn:"Entrar no terminal",forgot:"Esqueci minha senha",
  registerTitle:"Criar conta",registerSub:"Novo por aqui? Registre-se em menos de um minuto.",
  agentName:"Nome de agente (opcional)",agentNamePh:"Ex.: DEATHSTROKE",
  platform:"Plataforma que você joga",platformPh:"Selecione sua plataforma",platformSaved:"Plataforma atualizada no seu perfil.",
  registerBtn:"Criar minha conta",
  registerNote:"Depois de criar, confira seu e-mail e clique no link de confirmação. Aí é só voltar aqui e entrar.",
  howTitle:"Como funciona",
  step1:"Crie a conta e confirme pelo e-mail.",
  step2:"Na tela de builds, toque em ☆ Salvar nas builds que você usa.",
  step3:"Elas ficam na sua conta: abra Minha conta ou o filtro ★ Minhas salvas para achar rápido.",
  hello:"Agente conectado",savedTitle:"Minhas builds salvas",
  savedSub:"Toque em Configuração para abrir a build completa, ou remova as que não usa mais.",
  savedEmpty:"Nenhuma build salva ainda. Abra as Meta Builds e toque em ☆ Salvar nas que você usa.",
  seeBuilds:"Ver meta builds →",logout:"Sair da conta",remove:"Remover",
  enterBtn:"Entrar",needLogin:"Entre ou crie sua conta para salvar builds no seu perfil.",
  saveBtn:"Salvar na minha conta",savedBtn:"Salva na minha conta",savedTag:"Salva",
  emptySaved:"NENHUMA BUILD SALVA AINDA. TOQUE EM ☆ SALVAR NUMA BUILD PARA ELA APARECER AQUI.",
  emptySavedLogin:"ENTRE NA SUA CONTA PARA VER SUAS BUILDS SALVAS. SEM CONTA? TOQUE EM ENTRAR, NO TOPO, E CRIE A SUA.",
  unavailable:"O login está indisponível agora (a biblioteca de acesso não carregou). Confira a conexão e recarregue a página.",
  wait:"Aguarde…",welcome:"Liberando acesso. Bem-vindo ao terminal, agente. Suas builds salvas estão logo abaixo.",
  accessKicker:"// Rede SHD — identidade confirmada",accessGranted:"Liberando acesso",
  accessSub:"Bem-vindo ao terminal, agente",accessClose:"Toque para fechar",
  confirmEmail:"Conta criada! Confira seu e-mail e clique no link de confirmação. Depois volte aqui e entre com seu e-mail e senha.",
  already:"Esse e-mail já pode ter uma conta. Tente entrar — ou use \"Esqueci minha senha\" se não lembrar dela.",
  resetSent:"Se esse e-mail tiver conta, enviamos um link para redefinir a senha. Confira sua caixa de entrada.",
  resetNeedEmail:"Preencha seu e-mail no campo acima e toque em \"Esqueci minha senha\" de novo.",
  loggedOutMsg:"Você saiu da conta. Suas builds continuam salvas no seu perfil.",
  saveError:"Não foi possível salvar agora. Confira a conexão e tente de novo.",
  errInvalid:"E-mail ou senha incorretos. Confira e tente de novo.",
  errNotConfirmed:"Sua conta ainda não foi confirmada. Clique no link que enviamos para seu e-mail e depois entre.",
  errRegistered:"Já existe uma conta com esse e-mail. Tente entrar.",
  errPassword:"A senha precisa ter pelo menos 6 caracteres.",
  errRate:"Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.",
  errSignupOff:"O cadastro está fechado no momento. Tente mais tarde.",
  errGeneric:"Algo deu errado. Tente de novo em instantes."
},
en:{
  kicker:"// Agent access",title:"My account",
  subOut:"Create your free account or sign in to save the builds you run. They stay on your profile and show up here and under the ★ My saved filter, on any device.",
  loginTitle:"Sign in",loginSub:"Already have an account? Sign in with your email and password.",
  email:"Email",password:"Password",loginBtn:"Enter the terminal",forgot:"Forgot my password",
  registerTitle:"Create account",registerSub:"New here? Register in under a minute.",
  agentName:"Agent name (optional)",agentNamePh:"E.g.: DEATHSTROKE",
  platform:"Platform you play on",platformPh:"Select your platform",platformSaved:"Platform updated on your profile.",
  registerBtn:"Create my account",
  registerNote:"After registering, check your email and click the confirmation link. Then come back here and sign in.",
  howTitle:"How it works",
  step1:"Create the account and confirm it by email.",
  step2:"On the builds screen, tap ☆ Save on the builds you run.",
  step3:"They stay on your account: open My account or the ★ My saved filter to find them fast.",
  hello:"Agent connected",savedTitle:"My saved builds",
  savedSub:"Tap Loadout to open the full build, or remove the ones you no longer run.",
  savedEmpty:"No saved builds yet. Open Meta Builds and tap ☆ Save on the ones you run.",
  seeBuilds:"View meta builds →",logout:"Sign out",remove:"Remove",
  enterBtn:"Sign in",needLogin:"Sign in or create your account to save builds to your profile.",
  saveBtn:"Save to my account",savedBtn:"Saved to my account",savedTag:"Saved",
  emptySaved:"NO SAVED BUILDS YET. TAP ☆ SAVE ON A BUILD AND IT WILL SHOW UP HERE.",
  emptySavedLogin:"SIGN IN TO SEE YOUR SAVED BUILDS. NO ACCOUNT? TAP SIGN IN, AT THE TOP, AND CREATE ONE.",
  unavailable:"Sign-in is unavailable right now (the access library did not load). Check your connection and reload the page.",
  wait:"Please wait…",welcome:"Granting access. Welcome to the terminal, agent. Your saved builds are right below.",
  accessKicker:"// SHD network — identity confirmed",accessGranted:"Granting access",
  accessSub:"Welcome to the terminal, agent",accessClose:"Tap to close",
  confirmEmail:"Account created! Check your email and click the confirmation link. Then come back here and sign in with your email and password.",
  already:"That email may already have an account. Try signing in — or use \"Forgot my password\" if you do not remember it.",
  resetSent:"If that email has an account, we sent a link to reset the password. Check your inbox.",
  resetNeedEmail:"Fill in your email above and tap \"Forgot my password\" again.",
  loggedOutMsg:"You signed out. Your builds stay saved on your profile.",
  saveError:"Could not save right now. Check your connection and try again.",
  errInvalid:"Incorrect email or password. Check them and try again.",
  errNotConfirmed:"Your account is not confirmed yet. Click the link we emailed you, then sign in.",
  errRegistered:"An account with that email already exists. Try signing in.",
  errPassword:"The password needs at least 6 characters.",
  errRate:"Too many attempts in a short time. Wait a few minutes and try again.",
  errSignupOff:"Registration is closed right now. Try again later.",
  errGeneric:"Something went wrong. Try again in a moment."
}};
function ct(k){return CONTA_TXT[lang][k]||CONTA_TXT.pt[k]||k}
var sbConta=null;
try{
  if(window.supabase&&window.supabase.createClient)
    sbConta=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
}catch(e){sbConta=null}
var contaUser=null,contaSalvas=[],contaMsg=null,contaBusy=false,contaEmailTemp="",appPronto=false,acessoTimer=null;
function contaMeta(){return (contaUser&&contaUser.user_metadata)||{}}
function contaNome(){
  var nome=contaMeta().nome;
  if(nome)return String(nome);
  if(contaUser&&contaUser.email)return contaUser.email.split("@")[0];
  return "";
}
var PLATAFORMAS=[
  {id:"playstation",pt:"PlayStation (PS4 / PS5)",en:"PlayStation (PS4 / PS5)"},
  {id:"xbox",pt:"Xbox (One / Series X|S)",en:"Xbox (One / Series X|S)"},
  {id:"pc",pt:"PC",en:"PC"},
  {id:"multi",pt:"Mais de uma plataforma",en:"More than one platform"}];
function plataformaLabel(id){
  var p=PLATAFORMAS.filter(function(x){return x.id===id})[0];
  return p?p[lang]:"";
}
function plataformaOptions(atual){
  return '<option value="">'+ct("platformPh")+'</option>'+
    PLATAFORMAS.map(function(p){
      return '<option value="'+p.id+'"'+(p.id===atual?" selected":"")+'>'+p[lang]+'</option>';
    }).join("");
}
function isSalva(id){return contaSalvas.indexOf(id)>-1}
function contaErro(err){
  var m=String((err&&err.message)||err||"").toLowerCase();
  if(m.indexOf("invalid login")>-1)return ct("errInvalid");
  if(m.indexOf("not confirmed")>-1)return ct("errNotConfirmed");
  if(m.indexOf("already registered")>-1||m.indexOf("already exists")>-1)return ct("errRegistered");
  if(m.indexOf("password")>-1&&m.indexOf("6")>-1)return ct("errPassword");
  if(m.indexOf("rate limit")>-1||m.indexOf("too many")>-1)return ct("errRate");
  if(m.indexOf("signups not allowed")>-1||m.indexOf("signup is disabled")>-1)return ct("errSignupOff");
  return ct("errGeneric");
}
function setContaMsg(tipo,texto){contaMsg={tipo:tipo,texto:texto}}
/* Carimbo "ACESSO LIBERADO" ao logar: aparece só no login/cadastro
   recém-feito (não ao reabrir a página já logado), fica ~3s na tela
   (tempo de ler com calma) e fecha no toque ou no Esc, sem travar
   o restante da tela. */
function esconderAcessoLiberado(){
  var box=$("#acessoLiberado");
  if(acessoTimer){clearTimeout(acessoTimer);acessoTimer=null}
  if(box){box.hidden=true;box.classList.remove("show","saindo")}
}
function mostrarAcessoLiberado(){
  var box=$("#acessoLiberado");
  if(!box)return;
  var nome=contaNome();
  $("#acessoKicker").textContent=ct("accessKicker");
  $("#acessoTitulo").textContent=ct("accessGranted");
  $("#acessoSub").textContent=ct("accessSub")+(nome?", "+nome:"")+".";
  box.querySelector(".acesso-card").title=ct("accessClose");
  if(acessoTimer)clearTimeout(acessoTimer);
  box.classList.remove("show","saindo");
  box.hidden=false;
  void box.offsetWidth;
  box.classList.add("show");
  acessoTimer=setTimeout(function(){
    box.classList.add("saindo");
    acessoTimer=setTimeout(esconderAcessoLiberado,300);
  },3000);
}
function syncContaBtn(){
  var btn=$("#accountBtn");
  if(btn){
    btn.innerHTML=ic("user")+"<span>"+esc(contaUser?contaNome():ct("enterBtn"))+"</span>";
    btn.classList.toggle("on",!!contaUser);
    btn.title=contaUser?(contaUser.email||""):ct("title");
  }
  var badge=$("#contaBadge");
  if(badge){
    badge.hidden=!(contaUser&&contaSalvas.length);
    badge.textContent=contaSalvas.length;
  }
  /* "Minha conta" no menu só aparece logado; sem login, a entrada é
     o botão Entrar no topo, que abre a mesma tela (login/cadastro). */
  var navBtn=$("#contaNavBtn");
  if(navBtn)navBtn.hidden=!contaUser;
}
function syncContaUI(){
  syncContaBtn();
  if(!appPronto)return;
  renderConta();
  renderInstant(renderBuilds);
  if(typeof Criador!=="undefined"&&Criador)Criador.renderizar();
}
function aplicarUsuario(user){
  contaUser=user||null;
  var salvas=contaMeta().builds_salvas;
  contaSalvas=Array.isArray(salvas)?salvas.filter(function(id){return typeof id==="string"}):[];
  syncContaUI();
}
function renderConta(){
  var box=$("#contaContent");
  if(!box)return;
  var msgHTML=contaMsg?'<div class="conta-msg '+contaMsg.tipo+'" role="status">'+esc(contaMsg.texto)+'</div>':"";
  var head='<div class="sec-head"><div><div class="kicker">'+ct("kicker")+'</div>'+
    '<h2>'+ct("title")+'</h2>'+(contaUser?"":'<p>'+ct("subOut")+'</p>')+'</div></div>'+msgHTML;
  if(!sbConta){
    box.innerHTML=head+'<div class="empty">'+ct("unavailable")+'</div>';
    return;
  }
  if(!contaUser){
    box.innerHTML=head+
    '<div class="conta-grid">'+
      '<form class="panel conta-panel" id="loginForm" novalidate>'+
        '<h3>'+ct("loginTitle")+'</h3><p class="sub">'+ct("loginSub")+'</p>'+
        '<div class="conta-field"><label for="loginEmail">'+ic("mail")+ct("email")+'</label>'+
        '<input id="loginEmail" type="email" autocomplete="email" required value="'+esc(contaEmailTemp)+'" placeholder="voce@email.com"></div>'+
        '<div class="conta-field"><label for="loginSenha">'+ic("lock")+ct("password")+'</label>'+
        '<input id="loginSenha" type="password" autocomplete="current-password" required placeholder="••••••••"></div>'+
        '<button class="btn conta-submit" type="submit"'+(contaBusy?" disabled":"")+'>'+ic("key")+(contaBusy?ct("wait"):ct("loginBtn"))+'</button>'+
        '<button class="conta-link" type="button" id="forgotBtn">'+ic("key")+ct("forgot")+'</button>'+
      '</form>'+
      '<form class="panel conta-panel conta-register" id="registerForm" novalidate>'+
        '<span class="tag gold">★ '+ct("registerTitle")+'</span>'+
        '<h3 style="margin-top:12px">'+ct("registerTitle")+'</h3><p class="sub">'+ct("registerSub")+'</p>'+
        '<div class="conta-field"><label for="regNome">'+ic("user")+ct("agentName")+'</label>'+
        '<input id="regNome" type="text" autocomplete="nickname" maxlength="40" placeholder="'+esc(ct("agentNamePh"))+'"></div>'+
        '<div class="conta-field"><label for="regPlataforma">'+ic("gamepad")+ct("platform")+'</label>'+
        '<select id="regPlataforma" autocomplete="off">'+plataformaOptions("")+'</select></div>'+
        '<div class="conta-field"><label for="regEmail">'+ic("mail")+ct("email")+'</label>'+
        '<input id="regEmail" type="email" autocomplete="email" required placeholder="voce@email.com"></div>'+
        '<div class="conta-field"><label for="regSenha">'+ic("lock")+ct("password")+'</label>'+
        '<input id="regSenha" type="password" autocomplete="new-password" required minlength="6" placeholder="••••••••"></div>'+
        '<button class="btn conta-submit" type="submit"'+(contaBusy?" disabled":"")+'>'+ic("userPlus")+(contaBusy?ct("wait"):ct("registerBtn"))+'</button>'+
        '<p class="conta-note">'+ct("registerNote")+'</p>'+
      '</form>'+
    '</div>'+
    '<div class="panel conta-how"><h3>'+ct("howTitle")+'</h3>'+
      '<ol class="prio">'+
      '<li><span class="n">01</span><div><span>'+ct("step1")+'</span></div></li>'+
      '<li><span class="n">02</span><div><span>'+ct("step2")+'</span></div></li>'+
      '<li><span class="n">03</span><div><span>'+ct("step3")+'</span></div></li>'+
      '</ol></div>';
    $("#loginForm").addEventListener("submit",function(e){e.preventDefault();contaEntrar()});
    $("#registerForm").addEventListener("submit",function(e){e.preventDefault();contaRegistrar()});
    $("#forgotBtn").addEventListener("click",contaRecuperar);
    return;
  }
  var salvas=contaSalvas.map(function(id){
    return curBuilds().filter(function(b){return b.id===id})[0];
  }).filter(Boolean);
  box.innerHTML=head+
  '<div class="panel conta-profile">'+
    '<div class="conta-avatar" aria-hidden="true">'+esc((contaNome()||"?").charAt(0).toUpperCase())+'</div>'+
    '<div class="conta-who"><div class="kicker">'+ct("hello")+'</div>'+
    '<h3>'+esc(contaNome())+'</h3><p>'+esc(contaUser.email||"")+'</p>'+
    (contaMeta().plataforma?'<p style="margin-top:8px"><span class="tag gold">'+ic("gamepad")+" "+esc(plataformaLabel(contaMeta().plataforma))+'</span></p>':"")+
    '<div class="conta-field conta-platform-field"><label for="contaPlataforma">'+ic("gamepad")+ct("platform")+'</label>'+
    '<select id="contaPlataforma">'+plataformaOptions(contaMeta().plataforma||"")+'</select></div></div>'+
    '<div class="conta-profile-actions">'+
      '<button class="btn ghost" type="button" id="contaSeeBuilds">'+ic("layers")+ct("seeBuilds")+'</button>'+
      '<button class="btn ghost conta-logout" type="button" id="contaLogout">'+ic("logout")+ct("logout")+'</button>'+
    '</div>'+
  '</div>'+
  '<div class="sec-head" style="margin-top:30px"><div>'+
    '<h2 style="font-size:clamp(24px,3.4vw,34px)">★ '+ct("savedTitle")+' <span class="conta-count">'+salvas.length+'</span></h2>'+
    '<p>'+ct("savedSub")+'</p></div></div>'+
  (salvas.length
    ? '<div class="build-grid">'+salvas.map(function(b){
        return '<article class="panel build conta-saved">'+
          '<div class="build-top"><div class="tags"><span class="tag gold">★ '+ct("savedTag")+'</span>'+
          '<span class="tag cat-'+b.cat+'">'+b.catLabel+'</span><span class="tag">'+b.mode+'</span></div>'+
          '<h3>'+esc(b.name)+'</h3></div>'+
          '<div class="build-stats"><span class="s-dano">'+ui("statDamage")+' <b>'+b.ratings.dano+'</b></span>'+
          '<span>'+ui("statSurvival")+' <b>'+b.ratings.sobrevivencia+'</b></span>'+
          '<span>'+ui("statUtility")+' <b>'+b.ratings.utilidade+'</b></span></div>'+
          '<div class="build-foot">'+
            '<button class="btn loadout" type="button" data-conta-build="'+b.id+'">'+ic("layers")+ui("viewLoadoutShort")+'</button>'+
            '<button class="btn ghost conta-remove" type="button" data-conta-remove="'+b.id+'">'+ic("trash")+ct("remove")+'</button>'+
          '</div></article>';
      }).join("")+'</div>'
    : '<div class="empty">'+ct("savedEmpty")+'</div>');
  $("#contaSeeBuilds").addEventListener("click",function(){gotoScreen("builds")});
  $("#contaLogout").addEventListener("click",contaSair);
  $("#contaPlataforma").addEventListener("change",function(){
    var valor=this.value;
    var dados={plataforma:valor,builds_salvas:contaSalvas};
    if(contaMeta().nome)dados.nome=contaMeta().nome;
    if(Array.isArray(contaMeta().criador_builds))dados.criador_builds=contaMeta().criador_builds;
    sbConta.auth.updateUser({data:dados}).then(function(res){
      if(res.error)throw res.error;
      if(res.data&&res.data.user)contaUser=res.data.user;
      setContaMsg("ok",ct("platformSaved"));
      renderConta();
    }).catch(function(){
      setContaMsg("erro",ct("saveError"));
      renderConta();
    });
  });
  box.querySelectorAll("[data-conta-build]").forEach(function(btn){
    btn.addEventListener("click",function(){openBuild(btn.dataset.contaBuild)});
  });
  box.querySelectorAll("[data-conta-remove]").forEach(function(btn){
    btn.addEventListener("click",function(){toggleSalvarBuild(btn.dataset.contaRemove)});
  });
}
function contaEntrar(){
  if(!sbConta||contaBusy)return;
  var email=$("#loginEmail").value.trim(),senha=$("#loginSenha").value;
  contaEmailTemp=email;
  if(!email||!senha){setContaMsg("erro",ct("errInvalid"));renderConta();return}
  contaBusy=true;contaMsg=null;renderConta();
  sbConta.auth.signInWithPassword({email:email,password:senha}).then(function(res){
    contaBusy=false;
    if(res.error){setContaMsg("erro",contaErro(res.error));renderConta();return}
    setContaMsg("ok",ct("welcome"));
    aplicarUsuario(res.data.user);
    mostrarAcessoLiberado();
  }).catch(function(err){
    contaBusy=false;setContaMsg("erro",contaErro(err));renderConta();
  });
}
function contaRegistrar(){
  if(!sbConta||contaBusy)return;
  var nome=$("#regNome").value.trim(),email=$("#regEmail").value.trim(),senha=$("#regSenha").value,plataforma=$("#regPlataforma").value;
  contaEmailTemp=email;
  if(!email||senha.length<6){setContaMsg("erro",ct("errPassword"));renderConta();return}
  contaBusy=true;contaMsg=null;renderConta();
  sbConta.auth.signUp({email:email,password:senha,options:{data:{nome:nome,plataforma:plataforma,builds_salvas:[]}}})
  .then(function(res){
    contaBusy=false;
    if(res.error){setContaMsg("erro",contaErro(res.error));renderConta();return}
    if(res.data.session&&res.data.user){
      setContaMsg("ok",ct("welcome"));aplicarUsuario(res.data.user);mostrarAcessoLiberado();return;
    }
    var identidades=res.data.user&&res.data.user.identities;
    setContaMsg("ok",(identidades&&identidades.length===0)?ct("already"):ct("confirmEmail"));
    renderConta();
    var loginEmail=$("#loginEmail");
    if(loginEmail)loginEmail.focus({preventScroll:true});
  }).catch(function(err){
    contaBusy=false;setContaMsg("erro",contaErro(err));renderConta();
  });
}
function contaRecuperar(){
  if(!sbConta||contaBusy)return;
  var email=$("#loginEmail").value.trim();
  contaEmailTemp=email;
  if(!email){setContaMsg("erro",ct("resetNeedEmail"));renderConta();return}
  contaBusy=true;renderConta();
  sbConta.auth.resetPasswordForEmail(email).then(function(res){
    contaBusy=false;
    setContaMsg(res.error?"erro":"ok",res.error?contaErro(res.error):ct("resetSent"));
    renderConta();
  }).catch(function(err){
    contaBusy=false;setContaMsg("erro",contaErro(err));renderConta();
  });
}
function contaSair(){
  if(!sbConta)return;
  sbConta.auth.signOut().then(function(){
    setContaMsg("ok",ct("loggedOutMsg"));
    aplicarUsuario(null);
  });
}
function toggleSalvarBuild(id){
  if(!contaUser||!sbConta){
    setContaMsg("info",ct("needLogin"));
    gotoScreen("conta");
    renderConta();
    var email=$("#loginEmail");
    if(email)email.focus({preventScroll:true});
    return;
  }
  var anterior=contaSalvas.slice();
  contaSalvas=isSalva(id)
    ? contaSalvas.filter(function(x){return x!==id})
    : contaSalvas.concat([id]);
  syncContaUI();
  var dados={builds_salvas:contaSalvas};
  if(contaMeta().nome)dados.nome=contaMeta().nome;
  if(contaMeta().plataforma)dados.plataforma=contaMeta().plataforma;
  if(Array.isArray(contaMeta().criador_builds))dados.criador_builds=contaMeta().criador_builds;
  sbConta.auth.updateUser({data:dados}).then(function(res){
    if(res.error)throw res.error;
    if(res.data&&res.data.user)contaUser=res.data.user;
    syncContaBtn();
  }).catch(function(){
    contaSalvas=anterior;
    setContaMsg("erro",ct("saveError"));
    syncContaUI();
  });
  var btn=document.querySelector('[data-save="'+id+'"]');
  if(btn&&document.querySelector("#screen-builds.active"))btn.focus({preventScroll:true});
}
$("#accountBtn").addEventListener("click",function(){gotoScreen("conta")});
var acessoBox=$("#acessoLiberado");
if(acessoBox)acessoBox.addEventListener("click",esconderAcessoLiberado);
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&acessoBox&&!acessoBox.hidden)esconderAcessoLiberado();
});
if(sbConta){
  sbConta.auth.onAuthStateChange(function(evento,session){
    if(evento==="SIGNED_OUT"){aplicarUsuario(null);return}
    if(session&&session.user)aplicarUsuario(session.user);
  });
  /* Busca o perfil atualizado no servidor: builds salvas em outro
     aparelho aparecem aqui sem precisar sair e entrar de novo. */
  sbConta.auth.getUser().then(function(res){
    if(res.data&&res.data.user)aplicarUsuario(res.data.user);
  }).catch(function(){});
}

/* Builds montadas no Criador de Build: ficam no mesmo perfil
   (user_metadata.criador_builds), ao lado das meta builds salvas. */
function criadorBuildsSalvas(){
  var lista=contaMeta().criador_builds;
  return Array.isArray(lista)?lista.filter(function(b){return b&&typeof b==="object"&&b.estado}):[];
}
function salvarCriadorBuilds(lista){
  if(!contaUser||!sbConta)return Promise.reject(new Error("sem-login"));
  var dados={builds_salvas:contaSalvas,criador_builds:lista};
  if(contaMeta().nome)dados.nome=contaMeta().nome;
  if(contaMeta().plataforma)dados.plataforma=contaMeta().plataforma;
  return sbConta.auth.updateUser({data:dados}).then(function(res){
    if(res.error)throw res.error;
    if(res.data&&res.data.user)contaUser=res.data.user;
    return lista;
  });
}

return Object.freeze({
  texto: ct,
  renderizar: renderConta,
  sincronizarBotao: syncContaBtn,
  estaLogado: function () { return !!contaUser; },
  estaSalva: isSalva,
  alternarSalva: toggleSalvarBuild,
  criadorBuilds: criadorBuildsSalvas,
  salvarCriadorBuilds: salvarCriadorBuilds,
  iniciar: function () {
    appPronto = true;
    renderConta();
    syncContaBtn();
  }
});
})();

/* ================= BUSCA GLOBAL, COMPARAR E COMPARTILHAR =================
   Busca única (botão no topo, no hub ou Ctrl+K) que acha build, item do
   arsenal, raide e DLC de uma vez. Comparar coloca duas builds lado a
   lado no modal. Compartilhar copia o link direto da build no site
   publicado (?build=<id>); ao abrir um link desses, o terminal cai
   direto na build.
   Também é um módulo encapsulado: resultados da busca, builds em
   comparação e textos internos não ficam acessíveis ao restante do app,
   que só chama a interface retornada no fim desta seção. */
const BuscaCompararCompartilhar = (function () {
ICONS.search='<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>';
ICONS.share='<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>';
ICONS.compare='<path d="M8 7h12M16 3l4 4-4 4M16 17H4M8 13l-4 4 4 4"/>';
ICONS.box='<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>';
ICONS.shield='<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z"/>';
ICONS.flag='<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>';
Object.freeze(ICONS);
const SITE_URL="https://shd-tactical-terminal.vercel.app/";
var F_TXT={
pt:{search:"Buscar",searchTitle:"// Busca global",
  searchPh:"Buscar build, arma, exótico, raid…",
  searchFoot:"↑↓ navegar · Enter abrir · Esc fechar",
  searchStart:"Digite para buscar em builds, arsenal, raides e DLCs. Sugestões:",
  searchEmpty:"Nada encontrado para essa busca, agente. Confira o nome e tente de novo.",
  gBuilds:"Builds",gArsenal:"Arsenal",gRaids:"Raides e conteúdo final",gDlcs:"DLCs e expansões",
  compare:"Comparar",comparing:"Na comparação",compareNow:"Comparar agora",
  compareTray:"Comparar builds",clear:"Limpar",
  pickSecond:"Escolha mais uma build para comparar.",
  compareTitle:"Comparar builds",role:"Papel",mode:"Modo",
  share:"Compartilhar",linkCopied:"Link copiado!",
  shareText:"Build de The Division 2 no SHD Tactical Terminal:",
  shareModalTitle:"Link da build",shareModalSub:"Copie o link abaixo para compartilhar esta build:"},
en:{search:"Search",searchTitle:"// Global search",
  searchPh:"Search build, weapon, exotic, raid…",
  searchFoot:"↑↓ navigate · Enter open · Esc close",
  searchStart:"Type to search builds, arsenal, raids and DLCs. Suggestions:",
  searchEmpty:"Nothing found for that search, agent. Check the name and try again.",
  gBuilds:"Builds",gArsenal:"Arsenal",gRaids:"Raids & endgame",gDlcs:"DLCs & expansions",
  compare:"Compare",comparing:"In comparison",compareNow:"Compare now",
  compareTray:"Compare builds",clear:"Clear",
  pickSecond:"Pick one more build to compare.",
  compareTitle:"Compare builds",role:"Role",mode:"Mode",
  share:"Share",linkCopied:"Link copied!",
  shareText:"The Division 2 build on SHD Tactical Terminal:",
  shareModalTitle:"Build link",shareModalSub:"Copy the link below to share this build:"}};
function ft(k){return F_TXT[lang][k]||F_TXT.pt[k]||k}

/* ---------- compartilhar build por link ---------- */
function buildShareUrl(id){
  return SITE_URL+"?build="+encodeURIComponent(id)+(lang==="en"?"&lang=en":"");
}
function mostrarLinkBuild(b,url){
  $("#modalContent").innerHTML=
    '<span class="tag orange">'+ic("share")+" "+ft("shareModalTitle")+'</span>'+
    '<h3 id="modalTitle">'+esc(b.name)+'</h3>'+
    '<p>'+ft("shareModalSub")+'</p>'+
    '<div class="conta-field"><input id="shareLinkInput" type="text" readonly value="'+esc(url)+'"></div>';
  $("#modalBack").classList.add("show");
  var input=$("#shareLinkInput");
  input.focus();input.select();
}
function copiarLinkBuild(b,url,btn,originalHTML){
  function ok(){
    if(!btn)return;
    btn.innerHTML=ic("check")+ft("linkCopied");btn.classList.add("copy-ok");
    setTimeout(function(){btn.innerHTML=originalHTML;btn.classList.remove("copy-ok")},2200);
  }
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=url;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    var copiou=false;
    try{copiou=document.execCommand("copy")}catch(e){}
    document.body.removeChild(ta);
    if(copiou)ok();else mostrarLinkBuild(b,url);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(url).then(ok).catch(fallback);
  }else fallback();
}
function shareBuild(id,btn){
  var b=curBuilds().filter(function(x){return x.id===id})[0];
  if(!b)return;
  var url=buildShareUrl(id);
  var originalHTML=btn?btn.innerHTML:"";
  if(navigator.share){
    navigator.share({title:b.name+" — SHD Tactical Terminal",
      text:ft("shareText")+" "+b.name,url:url})
      .catch(function(err){
        if(err&&err.name==="AbortError")return;
        copiarLinkBuild(b,url,btn,originalHTML);
      });
    return;
  }
  copiarLinkBuild(b,url,btn,originalHTML);
}
function abrirBuildDoLink(){
  try{
    var params=new URLSearchParams(window.location.search);
    var id=params.get("build");
    if(!id&&window.location.hash.indexOf("build=")>-1)
      id=new URLSearchParams(window.location.hash.replace(/^#/,"")).get("build");
    if(params.get("lang")==="en"&&lang!=="en")setLang("en");
    if(id&&curBuilds().some(function(b){return b.id===id}))
      setTimeout(function(){openBuild(id)},350);
  }catch(e){}
}

/* ---------- comparar builds (duas, lado a lado) ---------- */
var compareIds=[];
function isComparing(id){return compareIds.indexOf(id)>-1}
function buildById(id){return curBuilds().filter(function(b){return b.id===id})[0]}
function renderCompareTray(){
  var tray=$("#compareTray");
  if(!tray)return;
  tray.hidden=!compareIds.length;
  $("#compareTrayLabel").innerHTML=ic("compare")+" "+ft("compareTray");
  $("#compareChips").innerHTML=compareIds.map(function(id){
    var b=buildById(id);
    return '<span class="compare-chip">'+esc(b?b.name:id)+
      '<button type="button" data-compare-remove="'+id+'" aria-label="✕">✕</button></span>';
  }).join("")+(compareIds.length===1
    ? '<span class="compare-hint">'+ft("pickSecond")+'</span>' : "");
  $("#compareClear").textContent=ft("clear");
  var now=$("#compareNow");
  now.innerHTML=ic("compare")+ft("compareNow")+" ("+compareIds.length+"/2)";
  now.disabled=compareIds.length<2;
  tray.querySelectorAll("[data-compare-remove]").forEach(function(btn){
    btn.addEventListener("click",function(){toggleCompare(btn.dataset.compareRemove)});
  });
}
function toggleCompare(id){
  if(isComparing(id))compareIds=compareIds.filter(function(x){return x!==id});
  else{
    compareIds.push(id);
    if(compareIds.length>2)compareIds.shift(); /* terceira escolha troca a mais antiga */
  }
  renderInstant(renderBuilds);
  renderCompareTray();
  var btn=document.querySelector('[data-compare="'+id+'"]');
  if(btn&&document.querySelector("#screen-builds.active"))btn.focus({preventScroll:true});
}
function compareRatingRow(label,a,b){
  function cell(v,other){
    var win=v>other;
    return '<td class="'+(win?"cmp-win":"")+'"><b>'+v+(win?" ▲":"")+'</b>'+
      '<span class="bar'+(win?"":" cy")+'"><i style="width:'+v+'%"></i></span></td>';
  }
  return '<tr><th>'+label+'</th>'+cell(a,b)+cell(b,a)+'</tr>';
}
function openCompare(){
  if(compareIds.length<2)return;
  var A=buildById(compareIds[0]),B=buildById(compareIds[1]);
  if(!A||!B)return;
  function head(b){
    return '<th class="cmp-head"><span class="tag cat-'+b.cat+'">'+b.catLabel+'</span>'+
      '<h4>'+esc(b.name)+'</h4>'+
      '<button class="mini-btn" type="button" data-share="'+b.id+'">'+ic("share")+ft("share")+'</button></th>';
  }
  var gearRows=A.gear.map(function(g,i){
    return '<tr><th>'+esc(g[0])+'</th><td>'+esc(g[1])+'</td><td>'+
      esc(B.gear[i]?B.gear[i][1]:"—")+'</td></tr>';
  }).join("");
  function listRow(label,a,b){
    return '<tr><th>'+label+'</th><td>'+a.map(function(x){return "• "+esc(x)}).join("<br>")+
      '</td><td>'+b.map(function(x){return "• "+esc(x)}).join("<br>")+'</td></tr>';
  }
  $("#modalContent").innerHTML=
    '<span class="tag orange">'+ic("compare")+" "+ft("compareTitle")+'</span>'+
    '<h3 id="modalTitle">'+ft("compareTitle")+'</h3>'+
    '<div class="cmp-scroll"><table class="cmp-table"><thead><tr><th></th>'+
      head(A)+head(B)+'</tr></thead><tbody>'+
      '<tr><th>'+ft("role")+'</th><td>'+esc(A.catLabel)+'</td><td>'+esc(B.catLabel)+'</td></tr>'+
      '<tr><th>'+ft("mode")+'</th><td>'+esc(A.mode)+'</td><td>'+esc(B.mode)+'</td></tr>'+
      '<tr><th>'+ui("difficulty")+'</th><td>'+esc(A.diff)+'</td><td>'+esc(B.diff)+'</td></tr>'+
      compareRatingRow(ui("damage"),A.ratings.dano,B.ratings.dano)+
      compareRatingRow(ui("survival"),A.ratings.sobrevivencia,B.ratings.sobrevivencia)+
      compareRatingRow(ui("utility"),A.ratings.utilidade,B.ratings.utilidade)+
      gearRows+
      listRow(ui("weapons"),A.weapons,B.weapons)+
      listRow(ui("skills"),A.skills,B.skills)+
    '</tbody></table></div>';
  document.querySelector(".modal").classList.add("compare-modal");
  $("#modalBack").classList.add("show");
  $("#modalContent").querySelectorAll("[data-share]").forEach(function(btn){
    btn.addEventListener("click",function(){shareBuild(btn.dataset.share,btn)});
  });
  $("#modalClose").focus();
}
$("#compareClear").addEventListener("click",function(){
  compareIds=[];renderInstant(renderBuilds);renderCompareTray();
});
$("#compareNow").addEventListener("click",openCompare);

/* ---------- busca global ---------- */
var searchResults=[],searchActive=0,searchOpener=null;
function searchIndex(){
  var out=[];
  curBuilds().forEach(function(b){
    out.push({group:"gBuilds",icon:"layers",title:b.name,
      sub:b.catLabel+" · "+b.mode,
      hay:norm(b.name+" "+b.catLabel+" "+b.mode+" "+b.desc+" "+
        b.gear.map(function(g){return g[1]}).join(" ")+" "+b.weapons.join(" ")),
      open:function(){openBuild(b.id)}});
  });
  ARSENAL_CATS.forEach(function(cat){
    arsenalItems(cat.id).forEach(function(x){
      out.push({group:"gArsenal",icon:"box",title:x.name,
        sub:ui(cat.labelKey)+(x.kind?" · "+x.kind:"")+(x.talent?" · "+x.talent:""),
        hay:norm([x.name,x.alt,x.kind,x.talent,x.brand,x.focus,x.src].join(" ")),
        open:function(){
          arsenalCat=cat.id;arsenalSub="all";exoQuery="";arsenalShown=ARSENAL_PAGE;
          $("#exoSearch").value="";
          renderExotics();gotoScreen("arsenal");openArsenalItem(x);
        }});
    });
  });
  curRaids().forEach(function(r,i){
    out.push({group:"gRaids",icon:"shield",title:r.name,
      sub:r.type+" · "+r.where,
      hay:norm(r.name+" "+r.type+" "+r.where+" "+
        r.bosses.map(function(b){return b[0]}).join(" ")+" "+r.loot.join(" ")),
      open:function(){
        gotoScreen("raids");
        var cards=document.querySelectorAll(".raid");
        cards.forEach(function(c,j){
          c.classList.toggle("open",j===i);
          var h=c.querySelector("[data-raid]");
          if(h)h.setAttribute("aria-expanded",j===i);
        });
        if(cards[i])setTimeout(function(){
          cards[i].scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"start"});
        },80);
      }});
  });
  (DADOS["dlcs"][lang]||[]).forEach(function(d){
    out.push({group:"gDlcs",icon:"flag",title:d.name,sub:d.type+" · "+d.where,
      hay:norm(d.name+" "+d.type+" "+d.where),
      open:function(){
        gotoScreen("raids");
        setTimeout(function(){
          var el=$("#dlcList");
          if(el)el.scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"start"});
        },80);
      }});
  });
  return out;
}
function renderSearchResults(){
  var q=norm($("#globalSearchInput").value);
  var box=$("#globalSearchResults");
  var idx=searchIndex();
  var groups=["gBuilds","gArsenal","gRaids","gDlcs"];
  var limits={gBuilds:6,gArsenal:8,gRaids:4,gDlcs:2};
  if(!q){
    searchResults=idx.filter(function(r){return r.group==="gBuilds"}).slice(0,4);
    box.innerHTML='<div class="search-start">'+ft("searchStart")+'</div>';
  }else{
    var tokens=q.split(" ");
    var scored=idx.map(function(r){
      var title=norm(r.title);
      if(!tokens.every(function(t){return r.hay.indexOf(t)>-1}))return null;
      var score=0;
      tokens.forEach(function(t){
        if(title.indexOf(t)===0)score+=4;
        else if(title.indexOf(t)>-1)score+=2;
        else score+=1;
      });
      return {r:r,score:score};
    }).filter(Boolean).sort(function(a,b){return b.score-a.score});
    searchResults=[];
    groups.forEach(function(g){
      scored.filter(function(s){return s.r.group===g})
        .slice(0,limits[g])
        .forEach(function(s){searchResults.push(s.r)});
    });
    box.innerHTML=searchResults.length?"":'<div class="search-start">'+ft("searchEmpty")+'</div>';
  }
  searchActive=0;
  var lastGroup=null;
  searchResults.forEach(function(r,i){
    if(r.group!==lastGroup){
      lastGroup=r.group;
      box.innerHTML+='<div class="search-group">'+ft(r.group)+'</div>';
    }
    box.innerHTML+='<button type="button" class="search-result'+(i===0?" active":"")+
      '" data-search-idx="'+i+'">'+ic(r.icon)+
      '<span class="sr-main"><b>'+esc(r.title)+'</b><span>'+esc(r.sub)+'</span></span>'+
      '<span class="sr-go">→</span></button>';
  });
  box.querySelectorAll("[data-search-idx]").forEach(function(btn){
    btn.addEventListener("click",function(){openSearchResult(+btn.dataset.searchIdx)});
    btn.addEventListener("mousemove",function(){setSearchActive(+btn.dataset.searchIdx)});
  });
}
function setSearchActive(i){
  if(!searchResults.length)return;
  searchActive=(i+searchResults.length)%searchResults.length;
  document.querySelectorAll("[data-search-idx]").forEach(function(btn){
    var on=+btn.dataset.searchIdx===searchActive;
    btn.classList.toggle("active",on);
    if(on)btn.scrollIntoView({block:"nearest"});
  });
}
function openSearchResult(i){
  var r=searchResults[i];
  if(!r)return;
  closeGlobalSearch();
  r.open();
}
function syncSearchTexts(){
  $("#searchTitle").textContent=ft("searchTitle");
  $("#globalSearchInput").placeholder=ft("searchPh");
  $("#globalSearchInput").setAttribute("aria-label",ft("searchTitle"));
  $("#searchFoot").textContent=ft("searchFoot");
  var btn=$("#globalSearchBtn");
  btn.setAttribute("aria-label",ft("searchTitle")+" (Ctrl+K)");
  var span=btn.querySelector("span");
  if(span)span.textContent=ft("search");
}
function openGlobalSearch(opener){
  searchOpener=opener||null;
  syncSearchTexts();
  $("#searchBack").hidden=false;
  renderSearchResults();
  var input=$("#globalSearchInput");
  input.focus();input.select();
}
function closeGlobalSearch(){
  $("#searchBack").hidden=true;
  if(searchOpener&&searchOpener.focus)searchOpener.focus({preventScroll:true});
}
$("#globalSearchBtn").addEventListener("click",function(){openGlobalSearch(this)});
$("#heroSearchBtn").addEventListener("click",function(){openGlobalSearch(this)});
$("#searchClose").addEventListener("click",closeGlobalSearch);
$("#searchBack").addEventListener("click",function(e){if(e.target===this)closeGlobalSearch()});
$("#globalSearchInput").addEventListener("input",renderSearchResults);
$("#globalSearchInput").addEventListener("keydown",function(e){
  if(e.key==="ArrowDown"){e.preventDefault();setSearchActive(searchActive+1)}
  else if(e.key==="ArrowUp"){e.preventDefault();setSearchActive(searchActive-1)}
  else if(e.key==="Enter"){e.preventDefault();openSearchResult(searchActive)}
  else if(e.key==="Escape"){e.preventDefault();closeGlobalSearch()}
});
document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){
    e.preventDefault();
    if($("#searchBack").hidden)openGlobalSearch(document.activeElement);
    else closeGlobalSearch();
  }
});

return Object.freeze({
  texto: ft,
  compartilhar: shareBuild,
  abrirBuildDoLink: abrirBuildDoLink,
  estaComparando: isComparing,
  alternarComparacao: toggleCompare,
  renderizarBandejaComparacao: renderCompareTray,
  sincronizarTextosBusca: syncSearchTexts
});
})();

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
  /* FAQ e formulário de contato ficam fora da animação de entrada:
     são a tela de ajuda — nunca podem nascer invisíveis esperando o
     IntersectionObserver. */
  var els=document.querySelectorAll("main .hero,main .hstat,main .ticker,main .panel:not(.faq-item),main .reset-box,main .benefit,main .highlight,main .boss");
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
  if(name==="conta")Conta.renderizar();
  if(name==="criador"&&typeof Criador!=="undefined"&&Criador)Criador.renderizar();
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
  /* Saque selecionado de hoje (mapa por região): distritos e os itens
     de missões/fortalezas/Zonas Cegas das 4 regiões. É o que faz o
     alerta acender quando o alvo entra no loot do dia, não só no
     vendedor da semana. "Saque à sua escolha" fica fora: não é item. */
  var mapaPt=pt.mapa,mapaEn=en.mapa;
  if(mapaPt&&mapaPt.regioes){
    var hojePt=DADOS["textos"]["interface"]["pt"]["targetedToday"];
    var hojeEn=DADOS["textos"]["interface"]["en"]["targetedToday"];
    mapaPt.regioes.forEach(function(region){
      var regionEn=(mapaEn&&mapaEn.regioes||[]).filter(function(r){return r.id===region.id})[0]||region;
      (region.distritos||[]).forEach(function(d,i){
        if(d[2]==="escolha")return;
        var e=(regionEn.distritos||[])[i]||d;
        out.push({kind:"targeted",namePt:d[1],nameEn:e[1],
          wherePt:hojePt+" · "+region.nome+" — "+d[0],
          whereEn:hojeEn+" · "+regionEn.nome+" — "+e[0]});
      });
      (region.grupos||[]).forEach(function(g,gi){
        var gEn=(regionEn.grupos||[])[gi]||g;
        (g.itens||[]).forEach(function(it,i){
          if(it[2]==="escolha")return;
          var e=(gEn.itens||[])[i]||it;
          out.push({kind:"targeted",namePt:it[1],nameEn:e[1],
            wherePt:hojePt+" · "+region.nome+" · "+g.titulo+" — "+it[0],
            whereEn:hojeEn+" · "+regionEn.nome+" · "+gEn.titulo+" — "+e[0]});
        });
      });
    });
  }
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
    /* O painel "farmável esta semana" é Escalada + vendedores; o
       saque selecionado do dia entra nos alertas, não aqui, senão
       toda build acende todo dia e o selo perde o sentido. */
    if(src.kind==="targeted")return;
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

/* ---- Alertas de loot / meus alvos (salvos neste navegador) ----
   O visitante marca item, conjunto, marca ou build inteira. A cada
   abertura o terminal cruza os alvos com vendedores da semana,
   Escalada, reservas e o saque selecionado de hoje (weeklySources):
   o sino no topo acende com a contagem, o hub avisa, e o que entrou
   desde a última visita ganha selo NOVO + aviso flutuante. Sem
   servidor não há push com o site fechado: a conferência é na
   abertura, e a interface diz isso. */
var TARGET_KEY="shd-terminal-targets-v1";
var SEEN_KEY="shd-terminal-targets-seen-v1";
function loadStringList(key){
  try{
    var raw=window.localStorage.getItem(key);
    var arr=raw?JSON.parse(raw):[];
    return Array.isArray(arr)?arr.filter(function(x){return typeof x==="string"&&x.trim()}):[];
  }catch(e){return []}
}
var targets=loadStringList(TARGET_KEY);
var seenHits=loadStringList(SEEN_KEY);
function saveTargets(){
  try{window.localStorage.setItem(TARGET_KEY,JSON.stringify(targets))}catch(e){}
}
function saveSeen(){
  try{window.localStorage.setItem(SEEN_KEY,JSON.stringify(seenHits))}catch(e){}
}
function isTarget(name){
  return targets.some(function(t){return phraseMatch(t,name)});
}
function toggleTarget(name){
  if(isTarget(name)){
    targets=targets.filter(function(t){return !phraseMatch(t,name)});
    pruneSeen(name);
  }else{
    targets.push(name);
  }
  saveTargets();
}
function removeTarget(name){
  targets=targets.filter(function(t){return t!==name});
  pruneSeen(name);
  saveTargets();
}
function pruneSeen(name){
  var prefix=norm(name)+"|";
  seenHits=seenHits.filter(function(sig){return sig.indexOf(prefix)!==0});
  saveSeen();
}
/* Alvo que é nome de build: o alerta vale pelas peças e armas dela,
   não pelo nome — "me avisa quando peça da minha build aparecer". */
function buildPiecesForTarget(name){
  var id=null;
  /* Nome exato da build (o botão do card e a sugestão do campo
     gravam assim): nome parecido de conjunto, tipo "Vulcão
     (Hotshot)", é alvo do conjunto, não da build inteira. */
  ["pt","en"].forEach(function(l){
    (DADOS["builds"][l]||[]).forEach(function(b){
      if(!id&&norm(b.name)===norm(name))id=b.id;
    });
  });
  if(!id)return null;
  var pieces=[];
  ["pt","en"].forEach(function(l){
    (DADOS["builds"][l]||[]).forEach(function(b){
      if(b.id!==id)return;
      b.gear.forEach(function(g){pieces.push(g[1])});
      b.weapons.forEach(function(w){pieces.push(w)});
    });
  });
  return {id:id,pieces:pieces};
}
var ALERT_KIND_RANK={vendor:0,mission:1,targeted:2,cache:3};
function targetHits(){
  var sources=weeklySources();
  return targets.map(function(name){
    var seenSig={},hits=[];
    function push(src){
      var sig=norm(src.namePt)+"|"+norm(src.wherePt);
      if(!seenSig[sig]){seenSig[sig]=1;hits.push(src)}
    }
    sources.forEach(function(src){if(matchSource(src,name))push(src)});
    var bp=buildPiecesForTarget(name);
    if(bp){
      sources.forEach(function(src){
        if(src.kind==="cache")return;
        if(bp.pieces.some(function(p){return matchSource(src,p)})){push(src);return}
        var alias=(DADOS["cruzamento"]||[]).some(function(r){
          return r.builds.indexOf(bp.id)>-1&&
            (phraseMatch(r.item,src.namePt)||phraseMatch(r.item,src.nameEn));
        });
        if(alias)push(src);
      });
    }
    hits.sort(function(a,b){
      var ra=ALERT_KIND_RANK[a.kind],rb=ALERT_KIND_RANK[b.kind];
      return (ra===undefined?9:ra)-(rb===undefined?9:rb);
    });
    return {name:name,hits:hits,isBuild:!!bp};
  });
}
function hitSignature(name,src){
  return norm(name)+"|"+norm(src.namePt)+"|"+norm(src.wherePt);
}
function isNewHit(name,src){
  return seenHits.indexOf(hitSignature(name,src))<0;
}
function newHitsList(){
  return targetHits().map(function(t){
    return {name:t.name,hits:t.hits.filter(function(src){return isNewHit(t.name,src)})};
  }).filter(function(t){return t.hits.length});
}
function markTargetSeen(t){
  t.hits.forEach(function(src){
    var sig=hitSignature(t.name,src);
    if(seenHits.indexOf(sig)<0)seenHits.push(sig);
  });
  saveSeen();
}
function markAllSeen(){
  seenHits=[];
  targetHits().forEach(function(t){
    t.hits.forEach(function(src){seenHits.push(hitSignature(t.name,src))});
  });
  saveSeen();
}
function alertKindLabel(src){
  if(src.kind==="vendor")return ui("alertKindVendor");
  if(src.kind==="mission")return ui("alertKindMission");
  if(src.kind==="targeted")return ui("alertKindTargeted");
  return ui("alertKindCache");
}
function alertKindClass(src){
  if(src.kind==="vendor")return "gold";
  if(src.kind==="mission")return "orange";
  if(src.kind==="cache")return "green";
  return "";
}
function alertHitLine(src){
  return '<span class="alert-hit-line"><span class="tag '+alertKindClass(src)+'">'+
    esc(alertKindLabel(src))+'</span><span><b>'+esc(srcName(src))+'</b> · '+
    esc(srcWhere(src))+'</span></span>';
}
function alertHitsHTML(t,cap){
  var shown=t.hits.slice(0,cap),rest=t.hits.length-shown.length;
  return shown.map(alertHitLine).join("")+
    (rest>0?'<span class="alert-more-places">'+
      esc(rest===1?ui("alertMorePlaceOne"):ui("alertMorePlacesMany").replace("{n}",rest))+
      '</span>':"");
}
function targetSuggestionNames(){
  var suggestions={};
  curBuilds().forEach(function(b){
    suggestions[b.name]=1;
    b.gear.forEach(function(g){suggestions[g[1].split("—")[0].trim()]=1});
  });
  curExotics().forEach(function(x){suggestions[x.name]=1});
  ["nomeadas","equipNomeados","conjuntos","marcas"].forEach(function(cat){
    arsenalItems(cat).forEach(function(x){suggestions[x.name]=1});
  });
  weeklySources().forEach(function(src){suggestions[srcName(src)]=1});
  return Object.keys(suggestions).sort();
}
/* Exemplos reais de hoje/semana para testar o alerta na hora:
   um item de vendedor, um da Escalada e um do saque selecionado. */
function alertExamples(){
  var s=DADOS["semanal"][lang],out=[];
  function add(n){if(n&&!isTarget(n)&&out.indexOf(n)<0)out.push(n)}
  if(s.destaques&&s.destaques[0])add(s.destaques[0][0]);
  if(s.missoes&&s.missoes.length){
    add((s.missoes.filter(function(m){return m[2]==="prioridade"})[0]||s.missoes[0])[1]);
  }
  var washington=s.mapa&&s.mapa.regioes&&s.mapa.regioes[0];
  if(washington&&washington.distritos&&washington.distritos.length){
    add((washington.distritos.filter(function(d){return d[2]==="prioridade"})[0]||
      washington.distritos[0])[1]);
  }
  return out.slice(0,3);
}
function alertExamplesHTML(){
  var ex=alertExamples();
  if(!ex.length)return "";
  return '<div class="alert-examples"><span>'+esc(ui("alertTryExample"))+'</span>'+
    ex.map(function(n){
      return '<button type="button" class="mini-btn example-chip" data-alert-example="'+
        esc(n)+'">＋ '+esc(n)+'</button>';
    }).join("")+'</div>';
}
function addTarget(name){
  name=String(name||"").trim();
  if(!name)return null;
  if(!isTarget(name)){targets.push(name);saveTargets()}
  return targetHits().filter(function(t){return t.name===name})[0]||null;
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
  var hasNew=newHitsList().length>0;
  box.hidden=false;
  box.innerHTML="<b>◎ "+found.length+" "+(found.length===1?ui("targetAlertOne"):ui("targetAlertMany"))+"</b>"+
    (hasNew?'<span class="tag red">'+esc(ui("alertNew"))+'</span>':"")+
    "<span>"+found.map(function(t){return esc(t.name)}).join(" · ")+"</span>"+
    '<button class="btn" id="targetAlertGo">'+ui("seeTargets")+"</button>";
  $("#targetAlertGo").addEventListener("click",openLootAlerts);
}
function updateWeeklyBadge(){
  var found=targetHits().filter(function(t){return t.hits.length});
  var n=found.length;
  var badge=$("#weeklyBadge");
  if(badge){badge.hidden=n===0;badge.textContent=n}
  var bell=$("#lootBellBtn"),bellBadge=$("#lootBellBadge"),bellLabel=$("#lootBellLabel");
  if(!bell)return;
  if(bellLabel)bellLabel.textContent=ui("lootAlertsShort");
  if(bellBadge){bellBadge.hidden=n===0;bellBadge.textContent=n}
  bell.classList.toggle("has-hits",n>0);
  bell.classList.toggle("has-new",newHitsList().length>0);
  var label=ui("lootAlerts")+(n?": "+n+" "+(n===1?ui("targetAlertOne"):ui("targetAlertMany")):"");
  bell.setAttribute("aria-label",label);
  bell.title=label;
}
/* Aviso flutuante: entrou alvo novo desde a última visita, ou o
   alvo que a pessoa acabou de marcar já está disponível. */
var lootToastTimer=null;
function hideLootToast(){
  var box=$("#lootToast");
  if(box){box.hidden=true;box.innerHTML=""}
  if(lootToastTimer){clearTimeout(lootToastTimer);lootToastTimer=null}
}
function showLootToast(list,isNew){
  var box=$("#lootToast");
  if(!box||!list.length)return;
  var first=list[0],src=first.hits[0],rest=list.length-1;
  box.innerHTML=
    '<span class="loot-toast-icon">'+ic("bell")+'</span>'+
    '<div class="loot-toast-main">'+
      '<div class="kicker">'+esc(isNew?ui("alertToastNewTitle"):ui("alertToastTitle"))+'</div>'+
      '<b>'+esc(first.name)+'</b>'+
      '<span>'+esc(alertKindLabel(src))+' · '+esc(srcName(src))+' — '+esc(srcWhere(src))+'</span>'+
      (rest>0?'<span class="loot-toast-more">'+
        esc(rest===1?ui("alertToastMoreOne"):ui("alertToastMoreMany").replace("{n}",rest))+
        '</span>':"")+
      '<div class="loot-toast-actions"><button class="btn" id="lootToastOpen" type="button">'+
        esc(ui("lootAlerts"))+' →</button></div>'+
    '</div>'+
    '<button class="loot-toast-close" id="lootToastClose" type="button" aria-label="'+
      esc(ui("closeShort"))+'">✕</button>';
  box.hidden=false;
  box.classList.remove("in");void box.offsetWidth;box.classList.add("in");
  $("#lootToastOpen").addEventListener("click",function(){
    hideLootToast();openLootAlerts();
  });
  $("#lootToastClose").addEventListener("click",hideLootToast);
  if(lootToastTimer)clearTimeout(lootToastTimer);
  lootToastTimer=setTimeout(hideLootToast,9000);
}
function checkNewLootAlerts(){
  var list=newHitsList();
  if(list.length)showLootToast(list,true);
  updateWeeklyBadge();
}
/* Central de alertas (sino no topo): o que está disponível agora,
   o que ainda aguarda, e adicionar alvo sem sair da janela. */
function openLootAlerts(){
  var hits=targetHits();
  var avail=hits.filter(function(t){return t.hits.length});
  var waiting=hits.filter(function(t){return !t.hits.length});
  function itemHTML(t,available){
    var hasNew=available&&t.hits.some(function(src){return isNewHit(t.name,src)});
    return '<li class="alert-item'+(available?" hit":"")+'">'+
      '<div class="alert-item-main"><span class="t-name">◎ '+esc(t.name)+
        (hasNew?' <span class="tag red">'+esc(ui("alertNew"))+'</span>':"")+'</span>'+
        (available?'<span class="t-hits">'+alertHitsHTML(t,3)+'</span>'
                  :'<span class="t-status">'+esc(ui("targetNotFound"))+'</span>')+
      '</div>'+
      '<button class="mini-btn" data-alert-remove="'+esc(t.name)+'">'+ui("targetRemove")+'</button>'+
    '</li>';
  }
  $("#modalContent").innerHTML=
    '<div id="alertCenter">'+
    '<span class="tag gold">◎ '+esc(ui("lootAlerts"))+'</span>'+
    '<h3 id="modalTitle">'+esc(ui("lootAlerts"))+'</h3>'+
    '<p>'+esc(ui("lootAlertsSub"))+'</p>'+
    (targets.length?
      '<h4 class="alert-sec-title">'+esc(ui("alertAvailableNow"))+' ('+avail.length+')</h4>'+
      (avail.length?'<ul class="alert-list">'+avail.map(function(t){return itemHTML(t,true)}).join("")+'</ul>'
                   :'<p class="alert-none">'+esc(ui("alertNoneAvailable"))+'</p>')+
      (waiting.length?
        '<h4 class="alert-sec-title">'+esc(ui("alertWaiting"))+' ('+waiting.length+')</h4>'+
        '<ul class="alert-list">'+waiting.map(function(t){return itemHTML(t,false)}).join("")+'</ul>'
        :"")
    :
      '<ol class="alert-how"><li>'+esc(ui("alertHow1"))+'</li><li>'+esc(ui("alertHow2"))+
        '</li><li>'+esc(ui("alertHow3"))+'</li></ol>'+alertExamplesHTML())+
    '<form class="target-form" id="alertForm">'+
      '<input id="alertInput" list="alertSuggestions" autocomplete="off" placeholder="'+
        esc(ui("targetPlaceholder"))+'" aria-label="'+esc(ui("targetAddBtn"))+'">'+
      '<datalist id="alertSuggestions">'+
        targetSuggestionNames().map(function(n){return '<option value="'+esc(n)+'">'}).join("")+
      '</datalist>'+
      '<button class="btn" type="submit">＋ '+ui("targetAddBtn")+'</button>'+
    '</form>'+
    '<div class="modal-actions" style="margin-top:14px">'+
      '<button class="btn ghost" id="alertGoWeekly" type="button">'+esc(ui("alertOpenWeekly"))+'</button>'+
    '</div>'+
    '<p class="alert-note">'+esc(ui("alertCheckNote"))+' · '+esc(ui("savedBrowser"))+'</p>'+
    '</div>';
  $("#modalBack").classList.add("show");
  $("#alertForm").addEventListener("submit",function(e){
    e.preventDefault();
    var name=$("#alertInput").value.trim();
    if(!name)return;
    addTarget(name);
    refreshTargetUI();
    openLootAlerts();
  });
  document.querySelectorAll("[data-alert-remove]").forEach(function(btn){
    btn.addEventListener("click",function(){
      removeTarget(btn.dataset.alertRemove);
      refreshTargetUI();
      openLootAlerts();
    });
  });
  $("#alertGoWeekly").addEventListener("click",function(){
    closeModal();
    gotoScreen("weekly");
    var panel=$("#targetPanel");
    /* Espera a rolagem pro topo da troca de tela terminar, senão ela
       cancela a rolagem até o painel de alertas. */
    if(panel)setTimeout(function(){
      panel.scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"start"});
    },520);
  });
  $("#modalClose").focus();
  /* Viu a central: o selo NOVO sai, o contador do sino fica. */
  markAllSeen();
  updateWeeklyBadge();
  renderTargetAlert();
}
var lootBellBtn=$("#lootBellBtn");
if(lootBellBtn)lootBellBtn.addEventListener("click",openLootAlerts);
function refreshTargetUI(){
  var y=window.scrollY;
  renderInstant(function(){
    renderBuilds();renderExotics();renderWeekly();renderTargetAlert();updateWeeklyBadge();
  });
  window.scrollTo(0,y);
}
document.addEventListener("click",function(e){
  var example=e.target.closest?e.target.closest("[data-alert-example]"):null;
  if(example){
    var added=addTarget(example.dataset.alertExample);
    if(added&&added.hits.length)markTargetSeen(added);
    refreshTargetUI();
    if($("#alertCenter")&&$("#modalBack").classList.contains("show")){
      openLootAlerts();
    }else if(added&&added.hits.length){
      showLootToast([added],false);
      updateWeeklyBadge();renderTargetAlert();
    }
    return;
  }
  var btn=e.target.closest?e.target.closest("[data-target-toggle]"):null;
  if(!btn)return;
  var name=btn.dataset.targetToggle,wasOn=isTarget(name);
  toggleTarget(name);
  var modalBtn=$("#modalTargetBtn");
  if(modalBtn&&modalBtn.dataset.targetToggle===name){
    var on=isTarget(name);
    modalBtn.textContent=(on?"◎ ":"＋ ")+(on?ui("targetOn"):ui("targetAdd"));
    modalBtn.classList.toggle("target-on",on);
  }
  var t=!wasOn?targetHits().filter(function(x){return x.name===name})[0]:null;
  if(t&&t.hits.length)markTargetSeen(t);
  refreshTargetUI();
  if(t&&t.hits.length){
    showLootToast([t],false);
    updateWeeklyBadge();renderTargetAlert();
  }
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

/* ================= NOTÍCIAS DO DIVISION =================
   Manchetes oficiais de The Division 2 (fonte: Ubisoft), guardadas em
   assets/dados/novidades.json, no bloco "division" de cada idioma.
   As 3 mais recentes aparecem na tela principal (hub) e a lista
   inteira fica em Atualizações e Novidades, acima das novidades do
   próprio terminal. Para atualizar, edite o JSON — título, resumo,
   data e link da matéria, nos dois idiomas. */
function renderHubNews(){
  var box=$("#hubNews");
  if(!box)return;
  var n=DADOS["novidades"][lang];
  var d=n&&n.division;
  if(!d||!d.itens||!d.itens.length){box.innerHTML="";return}
  box.innerHTML='<section class="panel hub-news">'+
    '<div class="hub-news-head"><div><div class="kicker">'+esc(d.kicker)+'</div>'+
    '<h3 style="margin-top:8px">'+esc(d.titulo)+'</h3></div>'+
    '<button class="btn ghost" id="hubNewsGo" type="button">'+esc(d.hubBotao)+'</button></div>'+
    '<div class="hub-news-grid">'+d.itens.slice(0,3).map(function(it){
      return '<a class="hub-news-item" href="'+esc(it.link)+'" target="_blank" rel="noopener">'+
        '<span class="hub-news-date">'+esc(it.data)+'</span>'+
        '<strong>'+esc(it.titulo)+'</strong>'+
        '<span class="hub-news-texto">'+esc(it.texto)+'</span>'+
        '<span class="hub-news-ler">'+esc(d.ler)+'</span></a>';
    }).join("")+'</div></section>';
  var go=$("#hubNewsGo");
  if(go)go.addEventListener("click",function(){gotoScreen("news")});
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
renderHubNews();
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
  if(cat==="saved")return Conta.estaSalva(b.id);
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
  $("#buildEmpty").textContent=(buildCat==="saved"&&!q)
    ?(Conta.estaLogado()?Conta.texto("emptySaved"):Conta.texto("emptySavedLogin"))
    :(buildCat==="pvp"&&!q)?ui("buildsEmptyPvp"):ui("buildsEmpty");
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
    var protoOpen=protoOpenId===b.id,loadoutOpen=loadoutOpenId===b.id,salva=Conta.estaSalva(b.id);
    return '<article class="panel build'+(b.highlight?" raid-only":"")+'" id="build-'+b.id+'">'+
      '<div class="build-top"><div class="tags">'+
      (b.highlight?'<span class="tag raid-only">'+esc(b.highlight)+'</span>':"")+
      '<span class="tag cat-'+b.cat+'">'+b.catLabel+'</span>'+
      ((b.modes||[]).indexOf("pvp")>-1&&b.cat!=="pvp"?'<span class="tag cat-pvp">PVP</span>':"")+
      ((b.modes||[]).indexOf("raid")>-1&&b.cat!=="raid"&&!b.highlight?'<span class="tag cat-raid">RAIDS</span>':"")+
      ((b.modes||[]).indexOf("incursion")>-1&&b.cat!=="incursion"?'<span class="tag cat-incursion">'+(lang==="en"?"INCURSIONS":"INCURSÕES")+'</span>':"")+
      '<span class="tag">'+b.mode+'</span><span class="tag" title="'+ui("difficulty")+'">'+b.diff+'</span>'+
      (farm.direct.length?'<span class="tag green">◎ '+ui("farmable")+'</span>':"")+
      (hasTarget?'<span class="tag gold">◎ '+ui("yourTarget")+'</span>':"")+
      (salva?'<span class="tag gold">★ '+Conta.texto("savedTag")+'</span>':"")+'</div>'+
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
        '<button class="btn save-build'+(salva?" on":"")+'" data-save="'+b.id+'" aria-pressed="'+salva+'">'+ic("bookmark")+(salva?Conta.texto("savedBtn"):Conta.texto("saveBtn"))+'</button>'+
        '<div class="build-utils compare-share-row">'+
          '<button class="mini-btn compare'+(BuscaCompararCompartilhar.estaComparando(b.id)?" on":"")+'" data-compare="'+b.id+'" aria-pressed="'+BuscaCompararCompartilhar.estaComparando(b.id)+'">'+ic("compare")+(BuscaCompararCompartilhar.estaComparando(b.id)?BuscaCompararCompartilhar.texto("comparing"):BuscaCompararCompartilhar.texto("compare"))+'</button>'+
          '<button class="mini-btn share" data-share="'+b.id+'">'+ic("share")+BuscaCompararCompartilhar.texto("share")+'</button>'+
        '</div>'+
        '<div class="build-utils">'+
          '<button class="mini-btn target'+(hasTarget?" on":"")+'" data-target-toggle="'+esc(b.name)+'">'+ic("crosshair")+(hasTarget?ui("targetOn"):ui("targetAdd"))+'</button>'+
          '<button class="mini-btn" data-copy="'+b.id+'" title="'+ui("copySummary")+'">'+ic("copy")+ui("copyShort")+'</button>'+
          '<button class="mini-btn" data-card="'+b.id+'" title="'+ui("downloadCard")+'">'+ic("image")+'PNG</button>'+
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
  document.querySelectorAll("[data-save]").forEach(function(btn){
    btn.addEventListener("click",function(){Conta.alternarSalva(btn.dataset.save)});
  });
  document.querySelectorAll("[data-compare]").forEach(function(btn){
    btn.addEventListener("click",function(){BuscaCompararCompartilhar.alternarComparacao(btn.dataset.compare)});
  });
  document.querySelectorAll("[data-share]").forEach(function(btn){
    btn.addEventListener("click",function(){BuscaCompararCompartilhar.compartilhar(btn.dataset.share,btn)});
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
      function done(){btn.innerHTML=ic("check")+ui("copied");btn.classList.add("copy-ok");
        setTimeout(function(){btn.innerHTML=ic("copy")+ui("copyShort");btn.classList.remove("copy-ok")},2000);}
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
function closeModal(){$("#modalBack").classList.remove("show");document.querySelector(".modal").classList.remove("compare-modal")}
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
/* Mapa de saque selecionado por região (Washington, Nova York,
   Brooklyn e Central Park): combobox + imagem do mapa do jogo com o
   saque marcado sobre cada distrito e, abaixo, a legenda numerada e
   as missões/fortalezas/Zonas Cegas da região escolhida.
   Dados em DADOS["semanal"][lang].mapa — gira todo dia, então é só
   trocar os loots e a data no JSON. As imagens ficam em
   assets/mapas/ e a posição de cada distrito nelas (em % da imagem)
   fica em MAPA_REAL, pelo nome do distrito. */
var MAPA_REAL={
  "washington":{img:"assets/mapas/washington.jpg",w:1400,h:880,
    fonte:"Polygon",fonteUrl:"https://www.polygon.com/division-2-guide/2019/3/18/18271297/map-interactive-shd-tech-echo-comms-artifacts",
    interativo:"https://shd.gg/d2/map",
    pinos:{"west-end":[8,25],"downtown-west":[23.5,30],"downtown-east":[55,30],
      "judiciary-square":[76,41],"foggy-bottom":[11,47],"white-house":[41,43],
      "federal-triangle":[61,51],"east-mall":[72,70],"west-potomac-park":[20,71],
      "constitution-hall":[27,48],"southwest":[73,86]}},
  "nova-york":{img:"assets/mapas/nova-york.jpg",w:1660,h:1320,
    fonte:"KingBoost",fonteUrl:"https://kingboost.net/blog/division-2/division-2-polar-light-event-guide/",
    interativo:"https://shd.gg/d2/map/new-york",
    pinos:{"civic-center":[63,22],"two-bridges":[74,45],"battery-park":[15,64],
      "financial-district":[43,74]}},
  "brooklyn":{img:"assets/mapas/brooklyn.jpg",w:1290,h:615,
    fonte:"GamingBolt",fonteUrl:"https://gamingbolt.com/tom-clancys-the-division-2-battle-for-brooklyn-everything-you-need-to-know",
    interativo:"https://shd.gg/d2/map/brooklyn",
    pinos:{"dumbo":[66,26],"brooklyn-heights":[30,54]}},
  "central-park":{img:"assets/mapas/central-park.jpg",w:1200,h:1000,
    fonte:"Ragequit.GR",fonteUrl:"https://ragequit.gr/reviews/item/tom-clancys-the-division-2-echoes-of-central-park-review/",
    interativo:"https://shd.gg/d2/map/upper-west-side",
    pinos:{"dakota-district":[33,20],"lincoln-square":[23,74],"central-park":[76,50]}}
};
var lootRegion="washington";
function regionMapHTML(s){
  var m=s.mapa;
  if(!m||!m.regioes||!m.regioes.length)return "";
  var region=m.regioes.filter(function(r){return r.id===lootRegion})[0]||m.regioes[0];
  lootRegion=region.id;
  var real=MAPA_REAL[region.id]||MAPA_REAL.washington;
  function zoneSlug(name){return norm(name).replace(/ /g,"-")}
  /* Marcar alerta direto do mapa: botão compacto ◎/＋ na legenda e
     nas linhas de missões/fortalezas/Zonas Cegas. */
  function mapTargetBtn(name){
    var on=isTarget(name);
    var label=(on?ui("targetOn"):ui("targetAdd"))+" — "+name;
    return '<button type="button" class="mini-btn map-target-btn'+(on?" on":"")+
      '" data-target-toggle="'+esc(name)+'" aria-pressed="'+on+'" title="'+esc(label)+
      '" aria-label="'+esc(label)+'">'+(on?"◎":"＋")+'</button>';
  }
  var pins=region.distritos.map(function(d,i){
    var pos=real.pinos[zoneSlug(d[0])]||[50,50];
    var prio=d[2]==="prioridade",choice=d[2]==="escolha",hit=isTarget(d[1]);
    return '<div class="map-pin'+(prio?" priority":"")+(choice?" choice":"")+(hit?" target-hit":"")+
      '" style="left:'+pos[0]+'%;top:'+pos[1]+'%" title="'+esc(d[0]+" — "+d[1])+'">'+
      '<span class="pin-num" aria-hidden="true">'+(i+1)+'</span>'+
      '<span class="pin-label"><span class="z-name">'+esc(d[0])+'</span>'+
      '<span class="z-loot">'+(prio?"★ ":"")+esc(d[1])+'</span></span></div>';
  }).join("");
  var legend=region.distritos.map(function(d,i){
    var prio=d[2]==="prioridade",choice=d[2]==="escolha",hit=isTarget(d[1]);
    return '<div class="map-legend-row'+(prio?" priority":"")+(choice?" choice":"")+(hit?" target-hit":"")+'">'+
      '<span class="pin-num" aria-hidden="true">'+(i+1)+'</span>'+
      '<span class="lg-district">'+esc(d[0])+'</span>'+
      '<span class="arrow" aria-hidden="true">▸</span>'+
      '<span class="lg-loot">'+(prio?"★ ":"")+esc(d[1])+'</span>'+
      (prio?'<span class="tag orange">'+esc(s.prioridade)+'</span>':"")+
      (choice?"":mapTargetBtn(d[1]))+
      '</div>';
  }).join("");
  var groups=(region.grupos||[]).map(function(g){
    return '<div class="map-group'+(g.itens.length>8?" wide":"")+'"><h4>'+esc(g.titulo)+'</h4>'+
      '<div class="map-rows">'+g.itens.map(function(it){
        var prio=it[2]==="prioridade",hit=isTarget(it[1]);
        return '<div class="loot-row map-row'+(hit?" target-hit":"")+'"><div class="mission"><b>'+esc(it[0])+'</b></div>'+
          '<span class="arrow">▸</span><span class="tag gold">'+(prio?"★ ":"")+esc(it[1])+'</span>'+
          (prio?'<span class="tag orange">'+esc(s.prioridade)+'</span>':"")+
          mapTargetBtn(it[1])+
          '</div>';
      }).join("")+'</div></div>';
  }).join("");
  return '<div class="panel loot-map-panel" id="lootMapPanel">'+
    '<div class="kicker">'+esc(m.kicker)+'</div>'+
    '<h3 style="margin-top:8px">'+esc(m.titulo)+'</h3>'+
    '<p class="sub">'+esc(m.sub)+'</p>'+
    '<div class="region-picker">'+
      '<label for="regionSelect">'+esc(m.regiaoLabel)+'</label>'+
      '<select id="regionSelect" aria-label="'+esc(m.regiaoLabel)+'">'+
        m.regioes.map(function(r){
          return '<option value="'+esc(r.id)+'"'+(r.id===region.id?" selected":"")+'>'+esc(r.nome)+'</option>';
        }).join("")+
      '</select>'+
      '<span class="tag orange">'+esc(m.dataLabel)+' '+esc(m.data)+'</span>'+
    '</div>'+
    '<figure class="loot-map-real" data-region="'+esc(region.id)+'">'+
      '<img src="'+real.img+'" width="'+real.w+'" height="'+real.h+'" loading="lazy" alt="'+esc(m.titulo+" — "+region.nome)+'">'+
      pins+
      '<a class="map-zoom" href="'+real.img+'" target="_blank" rel="noopener">⤢ '+esc(m.ampliar||"Ampliar mapa")+'</a>'+
    '</figure>'+
    '<div class="map-credit"><span>'+esc(m.fonte||"Imagem do mapa:")+' <a href="'+real.fonteUrl+'" target="_blank" rel="noopener">'+esc(real.fonte)+' ↗</a></span>'+
      '<a href="'+real.interativo+'" target="_blank" rel="noopener">'+esc(m.interativo||"Mapa interativo (SHD Intel)")+' ↗</a></div>'+
    '<p class="map-note">'+esc(m.prioridadeNota)+'</p>'+
    '<h4 class="map-legend-title">'+esc(m.legendaTitulo||"Saque por distrito")+'</h4>'+
    '<div class="map-legend">'+legend+'</div>'+
    (groups?'<div class="map-groups">'+groups+'</div>':"")+
    (region.nota?'<p class="map-note">'+esc(region.nota)+'</p>':"")+
  '</div>';
}
/* Trocar a região troca só o painel do mapa, sem redesenhar a tela
   inteira (nada de pular a rolagem nem reanimar os outros painéis). */
function wireRegionSelect(){
  var regionSelect=$("#regionSelect");
  if(!regionSelect)return;
  regionSelect.addEventListener("change",function(){
    lootRegion=regionSelect.value;
    var panel=$("#lootMapPanel");
    if(panel)panel.outerHTML=regionMapHTML(DADOS["semanal"][lang]);
    wireRegionSelect();
    var fresh=$("#regionSelect");
    if(fresh){try{fresh.focus({preventScroll:true})}catch(e){fresh.focus()}}
  });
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
  /* Alertas de loot / meus alvos */
  var hits=targetHits();
  var targetsHTML=
    '<div class="panel target-panel" id="targetPanel"><div class="kicker">// '+ui("lootAlerts")+'</div>'+
      '<h3 style="margin-top:8px">'+ui("lootAlerts")+'</h3>'+
      '<p class="sub">'+ui("lootAlertsSub")+'</p>'+
      '<form class="target-form" id="targetForm">'+
        '<input id="targetInput" list="targetSuggestions" autocomplete="off" placeholder="'+esc(ui("targetPlaceholder"))+'" aria-label="'+ui("myTargets")+'">'+
        '<datalist id="targetSuggestions">'+
          targetSuggestionNames().map(function(n){return '<option value="'+esc(n)+'">'}).join("")+
        '</datalist>'+
        '<button class="btn" type="submit">＋ '+ui("targetAddBtn")+'</button>'+
      '</form>'+
      (hits.length?
        '<ul class="target-list">'+hits.map(function(t){
          var hasNew=t.hits.some(function(src){return isNewHit(t.name,src)});
          return '<li class="target-item'+(t.hits.length?" hit":"")+'">'+
            '<span class="t-name">◎ '+esc(t.name)+
              (hasNew?' <span class="tag red">'+esc(ui("alertNew"))+'</span>':"")+'</span>'+
            '<span class="t-status">'+(t.hits.length?
              '<b>'+ui("targetFound")+'</b><span class="t-hits">'+alertHitsHTML(t,3)+'</span>':
              ui("targetNotFound"))+'</span>'+
            '<button class="mini-btn" data-target-remove="'+esc(t.name)+'">'+ui("targetRemove")+'</button>'+
          '</li>';
        }).join("")+'</ul>'+
        '<div class="target-tools"><button class="mini-btn" id="clearTargets">'+ui("clearTargets")+'</button>'+
        '<span class="saved-note">'+ui("alertCheckNote")+' · '+ui("savedBrowser")+'</span></div>'
      :'<p class="sub" style="margin:12px 0 0">'+ui("targetEmpty")+'</p>'+alertExamplesHTML()+
        '<div class="target-tools"><span class="saved-note">'+ui("alertCheckNote")+' · '+ui("savedBrowser")+'</span></div>')+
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
    regionMapHTML(s)+targetsHTML+beneficialHTML+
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
  wireRegionSelect();
  $("#targetForm").addEventListener("submit",function(e){
    e.preventDefault();
    var name=input.value.trim();
    if(!name)return;
    var added=addTarget(name);
    if(added&&added.hits.length)markTargetSeen(added);
    input.value="";
    refreshTargetUI();
    var fresh=$("#targetInput");
    if(fresh)fresh.focus();
    if(added&&added.hits.length){
      showLootToast([added],false);
      updateWeeklyBadge();renderTargetAlert();
    }
  });
  document.querySelectorAll("[data-target-remove]").forEach(function(btn){
    btn.addEventListener("click",function(){
      removeTarget(btn.dataset.targetRemove);
      refreshTargetUI();
    });
  });
  var clearBtn=$("#clearTargets");
  if(clearBtn)clearBtn.addEventListener("click",function(){
    targets=[];seenHits=[];saveTargets();saveSeen();refreshTargetUI();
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
  /* Notícias oficiais do Division primeiro; os filtros abaixo valem
     só para as novidades do terminal, logo depois delas. */
  var d=n.division;
  var divisionHTML="";
  if(d&&d.itens&&d.itens.length){
    divisionHTML='<section class="division-news">'+
      '<div class="division-news-head"><div><div class="kicker">'+esc(d.kicker)+'</div>'+
      '<h3 class="division-news-title">'+esc(d.titulo)+'</h3>'+
      '<p class="division-news-desc">'+esc(d.descricao)+'</p></div>'+
      '<a class="btn ghost" href="'+esc(d.verTodasUrl)+'" target="_blank" rel="noopener">'+esc(d.verTodas)+'</a></div>'+
      '<div class="news-list">'+d.itens.map(function(it){
        return '<article class="panel news-item">'+
          '<div class="n-date">'+esc(it.data)+'</div>'+
          '<div><span class="tag orange">The Division 2</span>'+
          '<h3>'+esc(it.titulo)+'</h3><p>'+esc(it.texto)+'</p>'+
          '<a class="btn ghost news-link" href="'+esc(it.link)+'" target="_blank" rel="noopener">'+esc(d.ler)+'</a>'+
          '</div></article>';
      }).join("")+'</div>'+
      '<p class="division-news-fonte">'+esc(d.fonte)+'</p></section>'+
      '<div class="kicker" style="margin-bottom:14px">'+esc(n.terminalKicker||"")+'</div>';
  }
  $("#newsContent").innerHTML=
    '<div class="sec-head"><div>'+
      '<div class="kicker">'+esc(n.kicker)+'</div>'+
      '<h2>'+esc(n.titulo)+'</h2><p>'+esc(n.descricao)+'</p>'+
    '</div></div>'+
    divisionHTML+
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

/* ================= AJUDA / FAQ =================
   Perguntas frequentes agrupadas, com busca e acordeão (uma resposta
   aberta por vez; buscando, as respostas que casam já abrem). O
   formulário simples de contato mora dentro do card de Suporte, e o
   botão "Entrar em contato ↓" fica lá em cima, no topo da Ajuda,
   abrindo esse card e rolando até o formulário. O texto vive em
   assets/dados/ajuda.json, nos dois idiomas. */
var faqQuery="";
var faqOpen="0-0";
/* Rascunho e aviso do formulário de contato sobrevivem às
   re-renderizações da tela (busca da FAQ, troca de idioma). */
var contatoDraft={nome:"",email:"",assunto:"",mensagem:""};
var contatoStatus=null;
var contatoEnviando=false;
function contatoHTML(c){
  if(!c)return "";
  /* Sem título próprio: o formulário mora direto dentro do card de
     Suporte, logo abaixo da resposta — nada de painel separado. */
  return '<div class="contato-wrap" id="contatoPanel">'+
    (contatoStatus?'<div class="contato-msg '+contatoStatus.tipo+'" role="status" aria-live="polite">'+esc(contatoStatus.texto)+'</div>':"")+
    '<form id="contatoForm" novalidate>'+
      '<div class="contato-grid">'+
        '<div class="conta-field"><label for="contatoNome">'+esc(c.nome)+'</label>'+
          '<input id="contatoNome" name="nome" type="text" autocomplete="name" maxlength="80" required placeholder="'+esc(c.nomePh)+'" value="'+esc(contatoDraft.nome)+'"></div>'+
        '<div class="conta-field"><label for="contatoEmail">'+esc(c.email)+'</label>'+
          '<input id="contatoEmail" name="email" type="email" autocomplete="email" maxlength="120" required placeholder="'+esc(c.emailPh)+'" value="'+esc(contatoDraft.email)+'"></div>'+
      '</div>'+
      '<div class="conta-field"><label for="contatoAssunto">'+esc(c.assunto)+'</label>'+
        '<input id="contatoAssunto" name="assunto" type="text" maxlength="120" placeholder="'+esc(c.assuntoPh)+'" value="'+esc(contatoDraft.assunto)+'"></div>'+
      '<div class="conta-field"><label for="contatoMensagem">'+esc(c.mensagem)+'</label>'+
        '<textarea id="contatoMensagem" name="mensagem" rows="5" maxlength="2000" required placeholder="'+esc(c.mensagemPh)+'">'+esc(contatoDraft.mensagem)+'</textarea></div>'+
      '<input class="contato-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">'+
      '<button class="btn conta-submit" id="contatoEnviar" type="submit"'+(contatoEnviando?" disabled":"")+'>'+
        ic("mail")+(contatoEnviando?esc(c.enviando):esc(c.enviar))+'</button>'+
    '</form>'+
  '</div>';
}
function bindContato(c){
  var form=$("#contatoForm");
  if(!form||!c)return;
  ["nome","email","assunto","mensagem"].forEach(function(campo){
    var el=form.elements[campo];
    if(el)el.addEventListener("input",function(){contatoDraft[campo]=el.value});
  });
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    if(contatoEnviando)return;
    if(!form.checkValidity()){form.reportValidity();return}
    if(form.elements._gotcha.value)return;
    contatoEnviando=true;
    contatoStatus=null;
    renderHelp();
    var assunto=contatoDraft.assunto.trim();
    fetch(FORMSPREE_ENDPOINT,{
      method:"POST",
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({
        nome:contatoDraft.nome.trim(),
        email:contatoDraft.email.trim(),
        _replyto:contatoDraft.email.trim(),
        assunto:assunto,
        mensagem:contatoDraft.mensagem.trim(),
        origem:"SHD Tactical Terminal — Ajuda / FAQ",
        _subject:"[SHD Tactical Terminal] "+(assunto||(lang==="en"?"Message from the site":"Mensagem do site"))
      })
    }).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);
      contatoDraft={nome:"",email:"",assunto:"",mensagem:""};
      contatoStatus={tipo:"ok",texto:c.sucesso};
    }).catch(function(){
      contatoStatus={tipo:"erro",texto:c.erro};
    }).then(function(){
      contatoEnviando=false;
      renderHelp();
      var painel=$("#contatoPanel");
      if(painel)painel.scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"center"});
    });
  });
}
function faqNorm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function renderHelp(){
  var h=DADOS["ajuda"][lang];
  var q=faqNorm(faqQuery.trim());
  var total=0;
  /* Chave do item de Suporte (o que carrega o formulário), para o
     botão do topo abrir o card certo mesmo com busca ativa. */
  var contatoKey="";
  h.grupos.forEach(function(g,gi){
    g.itens.forEach(function(it,ii){if(it.contato)contatoKey=gi+"-"+ii});
  });
  var gruposHTML=h.grupos.map(function(g,gi){
    var itens=g.itens.map(function(it,ii){
      if(q&&faqNorm(it.pergunta+" "+it.resposta+" "+g.titulo).indexOf(q)<0)return "";
      total++;
      var key=gi+"-"+ii;
      var open=q?true:faqOpen===key;
      var acao="";
      if(it.goto)acao='<button class="btn ghost faq-goto" type="button" data-help-goto="'+esc(it.goto)+'">'+esc(it.gotoLabel||"")+'</button>';
      else if(it.contato)acao=contatoHTML(h.contato);
      else if(it.link)acao='<a class="btn ghost faq-goto" href="'+esc(it.link)+'" target="_blank" rel="noopener">'+esc(it.linkLabel||"")+'</a>';
      return '<div class="panel faq-item'+(open?" open":"")+'">'+
        '<button class="faq-q" type="button" data-faq="'+key+'" aria-expanded="'+open+'">'+
          '<span class="faq-n">'+String(ii+1).padStart(2,"0")+'</span>'+
          '<span class="faq-q-text">'+esc(it.pergunta)+'</span>'+
          '<span class="faq-chevron" aria-hidden="true">▾</span>'+
        '</button>'+
        '<div class="faq-a"'+(open?"":" hidden")+'>'+
          '<p>'+esc(it.resposta)+'</p>'+acao+
        '</div>'+
      '</div>';
    }).join("");
    if(!itens)return "";
    return '<div class="faq-group"><h3>'+esc(g.titulo)+'</h3><div class="faq-list">'+itens+'</div></div>';
  }).join("");
  $("#helpContent").innerHTML=
    '<div class="sec-head"><div>'+
      '<div class="kicker">'+esc(h.kicker)+'</div>'+
      '<h2>'+esc(h.titulo)+'</h2><p>'+esc(h.descricao)+'</p>'+
    '</div>'+
    (h.contato&&contatoKey?'<button class="btn faq-contato-topo" id="faqContatoTopo" type="button">'+
      ic("mail")+esc(h.contato.titulo)+' ↓</button>':"")+
    '</div>'+
    '<div class="toolbar"><div class="searchbox faq-searchbox">'+
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>'+
      '<input id="faqSearch" type="search" placeholder="'+esc(h.buscaPlaceholder)+'" aria-label="'+esc(h.buscaLabel)+'" value="'+esc(faqQuery)+'">'+
      '<button class="search-clear" id="faqSearchClear" aria-label="'+esc(lang==="en"?"Clear search":"Limpar busca")+'"'+(faqQuery?"":" hidden")+'>✕</button>'+
    '</div></div>'+
    (total?gruposHTML:'<div class="empty">'+esc(h.vazio)+'</div>');
  var input=$("#faqSearch");
  input.addEventListener("input",function(){
    faqQuery=input.value;
    var pos=input.selectionStart;
    renderHelp();
    var novo=$("#faqSearch");
    novo.focus({preventScroll:true});
    try{novo.setSelectionRange(pos,pos)}catch(e){}
  });
  var clear=$("#faqSearchClear");
  if(clear)clear.addEventListener("click",function(){faqQuery="";renderHelp();$("#faqSearch").focus({preventScroll:true})});
  /* Botão do topo: limpa a busca (senão o card pode estar filtrado),
     abre o item de Suporte e rola até o formulário dentro dele. */
  var topo=$("#faqContatoTopo");
  if(topo)topo.addEventListener("click",function(){
    faqQuery="";
    faqOpen=contatoKey;
    renderHelp();
    var painel=$("#contatoPanel");
    if(painel)painel.scrollIntoView({behavior:reducedMotion?"auto":"smooth",block:"start"});
    var nome=$("#contatoNome");
    if(nome)nome.focus({preventScroll:true});
  });
  document.querySelectorAll("[data-faq]").forEach(function(btn){
    btn.addEventListener("click",function(){
      faqOpen=faqOpen===btn.dataset.faq?"":btn.dataset.faq;
      renderHelp();
    });
  });
  document.querySelectorAll("[data-help-goto]").forEach(function(btn){
    btn.addEventListener("click",function(){gotoScreen(btn.dataset.helpGoto)});
  });
  bindContato(h.contato);
  armReveals();
}
renderHelp();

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

/* ================= CRIADOR DE BUILD =================
   Monta a build peça por peça a partir do Arsenal real do terminal
   (exóticos, nomeados, conjuntos, marcas e armas base dos JSON),
   com núcleo/atributos/mod por peça, leitura automática (perfil,
   bônus de conjunto, regra 1 exótico de arma + 1 de equipamento,
   sugestões), montagem automática por perfil, link compartilhável,
   PNG, rascunho neste navegador e salvamento na conta do agente
   (user_metadata.criador_builds, via módulo Conta).
   Os itens são guardados por fonte+índice nos JSON PT/EN (listas
   paralelas), então trocar o idioma traduz a build inteira. */
var Criador = (function () {
var SITE_CRIADOR = "https://shd-tactical-terminal.vercel.app/";
var RASCUNHO_KEY = "shd-criador-rascunho";

var SLOTS = [
  { id: "w1", grupo: "armas" }, { id: "w2", grupo: "armas" }, { id: "pistol", grupo: "armas" },
  { id: "mask", grupo: "equip", kindPt: "Máscara", kindEn: "Mask" },
  { id: "chest", grupo: "equip", kindPt: "Colete", kindEn: "Chest" },
  { id: "backpack", grupo: "equip", kindPt: "Mochila", kindEn: "Backpack" },
  { id: "gloves", grupo: "equip", kindPt: "Luvas", kindEn: "Gloves" },
  { id: "holster", grupo: "equip", kindPt: "Coldre", kindEn: "Holster" },
  { id: "kneepads", grupo: "equip", kindPt: "Joelheiras", kindEn: "Kneepads" }
];
var ATTRS = [
  ["Chance de crítico", "Critical Hit Chance"], ["Dano crítico", "Critical Hit Damage"],
  ["Dano de tiro na cabeça", "Headshot Damage"], ["Dano de arma", "Weapon Damage"],
  ["Dano a alvo fora de cobertura", "Damage to Targets Out of Cover"],
  ["Dano a armadura", "Damage to Armor"], ["Dano à vida", "Health Damage"],
  ["Regeneração de armadura", "Armor Regeneration"], ["Proteção contra perigos", "Hazard Protection"],
  ["Vida", "Health"], ["Dano de habilidade", "Skill Damage"],
  ["Aceleração de habilidade", "Skill Haste"], ["Reparo de habilidades", "Repair Skills"],
  ["Efeitos de status", "Status Effects"], ["Resistência a explosões", "Explosive Resistance"],
  ["Manuseio de arma", "Weapon Handling"]
];
var MODS = [
  ["Mod de chance de crítico", "Critical Hit Chance mod"], ["Mod de dano crítico", "Critical Hit Damage mod"],
  ["Mod de dano de tiro na cabeça", "Headshot Damage mod"], ["Mod de proteção contra perigos", "Hazard Protection mod"],
  ["Mod de regeneração de armadura", "Armor Regeneration mod"], ["Mod de aceleração de habilidade", "Skill Haste mod"],
  ["Mod de dano de habilidade", "Skill Damage mod"], ["Mod de efeitos de status", "Status Effects mod"],
  ["Mod de resistência a explosões", "Explosive Resistance mod"]
];
var SPECS = [
  ["Sobrevivência (Survivalist)", "Survivalist"], ["Demolidor (Demolitionist)", "Demolitionist"],
  ["Franco-atirador (Sharpshooter)", "Sharpshooter"], ["Artilheiro (Gunner)", "Gunner"],
  ["Técnico (Technician)", "Technician"], ["Firewall", "Firewall"]
];
var SKILLS = [
  ["Colmeia Reanimadora (Revive Hive)", "Revive Hive"], ["Isca (Decoy)", "Decoy"],
  ["Torreta Agressor (Assault Turret)", "Assault Turret"], ["Torreta Incineradora (Incinerator Turret)", "Incinerator Turret"],
  ["Colmeia Restauradora (Restorer Hive)", "Restorer Hive"], ["Colmeia Estimulante (Booster Hive)", "Booster Hive"],
  ["Escudo Balístico (Ballistic Shield)", "Ballistic Shield"], ["Escudo Defletor (Deflector Shield)", "Deflector Shield"],
  ["Drone Atirador (Striker Drone)", "Striker Drone"], ["Drone Defensor (Defender Drone)", "Defender Drone"],
  ["Drone Reparador (Fixer Drone)", "Fixer Drone"], ["Lançador de Químicos — Oxidante (Oxidizer)", "Chem Launcher — Oxidizer"],
  ["Lançador de Químicos — Incendiário (Firestarter)", "Chem Launcher — Firestarter"],
  ["Lançador de Químicos — Reforçador (Reinforcer)", "Chem Launcher — Reinforcer"],
  ["Mina Rastreadora (Seeker Mine)", "Seeker Mine"], ["Armadilha (Trap)", "Trap"],
  ["Pulso (Pulse)", "Pulse"], ["Lança-granadas (Grenade Launcher)", "Grenade Launcher"]
];

var T = {
  pt: {
    kicker: "// Monte a sua configuração", titulo: "Criador de Build",
    sub: "Escolha as 3 armas e as 6 peças direto do Arsenal do terminal, defina núcleo, atributos e mods — o terminal lê a build ao vivo, avisa o que falta e salva na sua conta.",
    nome: "Nome da build", nomePh: "Ex.: Minha Striker de raid",
    spec: "Especialização", modelo: "Começar de uma meta build", modeloVazio: "Build do zero…",
    carregarModelo: "Carregar modelo", montaPraMim: "Monta pra mim:",
    armas: "// Armas", equip: "// Equipamentos", habilidades: "// Habilidades e notas",
    slot: { w1: "Arma principal", w2: "Arma secundária", pistol: "Pistola", mask: "Máscara", chest: "Colete", backpack: "Mochila", gloves: "Luvas", holster: "Coldre", kneepads: "Joelheiras" },
    escolher: "Escolher", trocar: "Trocar", limparSlot: "Limpar",
    vazioArma: "Nenhuma arma escolhida", vazioPeca: "Nenhuma peça escolhida",
    nucleo: "Núcleo", vermelho: "Dano", azul: "Armadura", amarelo: "Habilidade",
    attr1: "Atributo 1", attr2: "Atributo 2", mod: "Mod", talento: "Talento",
    talentoPh: "Ex.: Comedido (Measured)", nenhum: "— nenhum —",
    skill1: "Habilidade 1", skill2: "Habilidade 2", notas: "Notas de como jogar",
    notasPh: "Ex.: acumular antes do chefe, trocar a isca por colmeia em raid…",
    resumo: "Leitura do agente", perfil: "Perfil", completa: "Peças escolhidas",
    conjuntos: "Conjuntos", marcas: "Marcas", nenhumConjunto: "nenhum ainda",
    pecas: "peças", bonus4: "bônus de 4 ativo", bonus3: "bônus de 3 ativo", bonus2: "bônus de 2 ativo",
    semBonus: "sem bônus ainda",
    dano: "Dano", sobrevivencia: "Sobrevivência", utilidade: "Utilidade",
    exArma: "Exótico de arma", exEquip: "Exótico de equipamento",
    avisoExArma: "Regra do jogo: só 1 arma exótica equipada por vez. Tire uma das duas.",
    avisoExEquip: "Regra do jogo: só 1 equipamento exótico equipado por vez. Tire um dos dois.",
    avisoConjunto6: "Conjunto com 5–6 peças: colete e mochila quase sempre rendem mais com talento de marca. Vale testar 4 peças + 2 marcas.",
    avisoNucleo: "Tem peça sem núcleo definido — a leitura fica incompleta.",
    sugestoes: "Sugestões do terminal",
    sugCompleta4: function (n, f) { return "Faltam " + f + (f === 1 ? " peça" : " peças") + " de " + n + " para fechar o bônus de 4 — é onde o conjunto paga de verdade."; },
    sugCritico: "Muitos atributos de chance de crítico: lembre do teto de 60%. O que passar disso vira dano crítico.",
    sugColmeia: "Sem Colmeia Reanimadora: em raid e lendário ela é praticamente obrigatória.",
    sugDano: "Build de dano sem arma exótica: um exótico de arma costuma ser o maior salto de DPS.",
    sugTanque: "Muitos núcleos azuis e nenhuma peça de conjunto: um conjunto de tanque fecha a build melhor que marcas soltas.",
    sugOk: "Build fechada e coerente, agente. Salva na conta e vai testar em campo.",
    perfilDps: "DPS", perfilTanque: "Tanque", perfilHab: "Habilidade", perfilHibrido: "Híbrido", perfilMontando: "Em montagem",
    salvarConta: "Salvar na minha conta", entrarSalvar: "Entrar para salvar na conta",
    copiarResumo: "Copiar resumo", copiarLink: "Copiar link da build", baixarPng: "Baixar imagem PNG",
    limparTudo: "Limpar tudo", confirmarLimpar: "Toque de novo para limpar",
    salvoOk: "Build salva na sua conta, agente.", salvoErro: "Não deu para salvar agora. Confira a conexão e tente de novo.",
    copiado: "Copiado!", linkCopiado: "Link copiado — quem abrir cai direto nesta build.",
    rascunho: "Rascunho salvo neste navegador automaticamente.",
    minhas: "Minhas builds criadas", minhasSub: "Salvas na sua conta, em qualquer aparelho.",
    abrir: "Abrir no criador", excluir: "Excluir", semSalvas: "Nenhuma build criada salva ainda. Monte a primeira acima e salve na conta.",
    limiteSalvas: "Limite de 20 builds salvas. Exclua uma para salvar outra.",
    semNome: "Build sem nome", criadaEm: "salva em",
    pickerTitulo: "Escolher para", pickerPh: "Buscar por nome, talento, marca…",
    pickerVazio: "Nada encontrado para essa busca.",
    livrePh: "Ou escreva o nome da peça…", usarLivre: "Usar texto livre",
    grupos: { exo: "Exóticos", nomeada: "Armas nomeadas", equipNomeado: "Equipamentos nomeados", conjunto: "Conjuntos verdes", marca: "Marcas", base: "Armas base" },
    tags: { exo: "Exótico", nomeada: "Nomeada", equipNomeado: "Nomeado", conjunto: "Conjunto", marca: "Marca", base: "Base", livre: "Texto livre" },
    autoDps: "DPS", autoTanque: "Tanque", autoHab: "Habilidade",
    autoNome: { dps: "DPS montada pelo terminal", tanque: "Tanque montado pelo terminal", habilidade: "Habilidade montada pelo terminal" },
    autoMsg: "Monte uma base pra você, agente. Troca o que não curtir.",
    modeloMsg: "Modelo carregado como texto livre — troque as peças pelo Arsenal quando quiser.",
    linkMsg: "Build carregada do link compartilhado."
  },
  en: {
    kicker: "// Build your loadout", titulo: "Build Creator",
    sub: "Pick your 3 weapons and 6 gear pieces straight from the terminal's Arsenal, set cores, attributes and mods — the terminal reads the build live, flags what's missing and saves it to your account.",
    nome: "Build name", nomePh: "E.g.: My raid Striker",
    spec: "Specialization", modelo: "Start from a meta build", modeloVazio: "Build from scratch…",
    carregarModelo: "Load template", montaPraMim: "Build it for me:",
    armas: "// Weapons", equip: "// Gear", habilidades: "// Skills and notes",
    slot: { w1: "Primary weapon", w2: "Secondary weapon", pistol: "Pistol", mask: "Mask", chest: "Chest", backpack: "Backpack", gloves: "Gloves", holster: "Holster", kneepads: "Kneepads" },
    escolher: "Choose", trocar: "Change", limparSlot: "Clear",
    vazioArma: "No weapon chosen", vazioPeca: "No piece chosen",
    nucleo: "Core", vermelho: "Damage", azul: "Armor", amarelo: "Skill",
    attr1: "Attribute 1", attr2: "Attribute 2", mod: "Mod", talento: "Talent",
    talentoPh: "E.g.: Measured", nenhum: "— none —",
    skill1: "Skill 1", skill2: "Skill 2", notas: "How-to-play notes",
    notasPh: "E.g.: stack before the boss, swap decoy for hive on raids…",
    resumo: "Agent readout", perfil: "Profile", completa: "Pieces chosen",
    conjuntos: "Gear sets", marcas: "Brands", nenhumConjunto: "none yet",
    pecas: "pieces", bonus4: "4-piece bonus active", bonus3: "3-piece bonus active", bonus2: "2-piece bonus active",
    semBonus: "no bonus yet",
    dano: "Damage", sobrevivencia: "Survival", utilidade: "Utility",
    exArma: "Exotic weapon", exEquip: "Exotic gear",
    avisoExArma: "Game rule: only 1 exotic weapon equipped at a time. Remove one of them.",
    avisoExEquip: "Game rule: only 1 exotic gear piece equipped at a time. Remove one of them.",
    avisoConjunto6: "Set with 5–6 pieces: chest and backpack usually pay more with a brand talent. Try 4 pieces + 2 brands.",
    avisoNucleo: "A piece has no core set — the readout is incomplete.",
    sugestoes: "Terminal suggestions",
    sugCompleta4: function (n, f) { return f + (f === 1 ? " more piece" : " more pieces") + " of " + n + " closes the 4-piece bonus — that's where the set really pays."; },
    sugCritico: "Lots of critical hit chance attributes: remember the 60% cap. Anything above it becomes critical damage instead.",
    sugColmeia: "No Revive Hive: on raids and legendary it's practically mandatory.",
    sugDano: "Damage build with no exotic weapon: an exotic weapon is usually the biggest DPS jump.",
    sugTanque: "Many blue cores and no set piece: a tank set closes the build better than loose brands.",
    sugOk: "Build is closed and coherent, agent. Save it to your account and test it in the field.",
    perfilDps: "DPS", perfilTanque: "Tank", perfilHab: "Skill", perfilHibrido: "Hybrid", perfilMontando: "In progress",
    salvarConta: "Save to my account", entrarSalvar: "Sign in to save to account",
    copiarResumo: "Copy summary", copiarLink: "Copy build link", baixarPng: "Download PNG image",
    limparTudo: "Clear all", confirmarLimpar: "Tap again to clear",
    salvoOk: "Build saved to your account, agent.", salvoErro: "Could not save right now. Check your connection and try again.",
    copiado: "Copied!", linkCopiado: "Link copied — whoever opens it lands right on this build.",
    rascunho: "Draft saved automatically in this browser.",
    minhas: "My created builds", minhasSub: "Saved to your account, on any device.",
    abrir: "Open in creator", excluir: "Delete", semSalvas: "No created builds saved yet. Build the first one above and save it to your account.",
    limiteSalvas: "Limit of 20 saved builds. Delete one to save another.",
    semNome: "Unnamed build", criadaEm: "saved on",
    pickerTitulo: "Choose for", pickerPh: "Search by name, talent, brand…",
    pickerVazio: "Nothing found for that search.",
    livrePh: "Or type the piece name…", usarLivre: "Use free text",
    grupos: { exo: "Exotics", nomeada: "Named weapons", equipNomeado: "Named gear", conjunto: "Gear sets", marca: "Brands", base: "Base weapons" },
    tags: { exo: "Exotic", nomeada: "Named", equipNomeado: "Named", conjunto: "Set", marca: "Brand", base: "Base", livre: "Free text" },
    autoDps: "DPS", autoTanque: "Tank", autoHab: "Skill",
    autoNome: { dps: "DPS built by the terminal", tanque: "Tank built by the terminal", habilidade: "Skill build by the terminal" },
    autoMsg: "Built you a starting point, agent. Swap whatever you don't like.",
    modeloMsg: "Template loaded as free text — swap pieces from the Arsenal whenever you want.",
    linkMsg: "Build loaded from the shared link."
  }
};
function ct2(k) { return T[lang][k] || T.pt[k] || k; }
function par(lista, idx) { return idx == null || idx === "" || !lista[idx] ? "" : lista[idx][lang === "en" ? 1 : 0]; }

function slotVazio() { return { item: null, nucleo: "", attr1: "", attr2: "", mod: "", talento: "" }; }
function estadoVazio() {
  var s = { nome: "", spec: "", skill1: "", skill2: "", notas: "", slots: {} };
  SLOTS.forEach(function (sl) { s.slots[sl.id] = slotVazio(); });
  return s;
}
var estado = estadoVazio();
var msg = "", limparArmado = false, salvando = false;

function normalizarEstado(e) {
  var base = estadoVazio();
  if (!e || typeof e !== "object") return base;
  ["nome", "spec", "skill1", "skill2", "notas"].forEach(function (k) {
    if (typeof e[k] === "string" || typeof e[k] === "number") base[k] = e[k];
  });
  SLOTS.forEach(function (sl) {
    var s = e.slots && e.slots[sl.id];
    if (!s || typeof s !== "object") return;
    var alvo = base.slots[sl.id];
    if (s.item && typeof s.item === "object") {
      if (typeof s.item.custom === "string" && s.item.custom) alvo.item = { custom: s.item.custom.slice(0, 120) };
      else if (typeof s.item.src === "string" && typeof s.item.idx === "number") alvo.item = { src: s.item.src, idx: s.item.idx };
    }
    ["nucleo", "attr1", "attr2", "mod", "talento"].forEach(function (k) {
      if (typeof s[k] === "string" || typeof s[k] === "number") alvo[k] = s[k];
    });
  });
  return base;
}
function salvarRascunho() {
  try { window.localStorage.setItem(RASCUNHO_KEY, JSON.stringify(estado)); } catch (e) {}
}
function carregarRascunho() {
  try {
    var raw = window.localStorage.getItem(RASCUNHO_KEY);
    if (raw) estado = normalizarEstado(JSON.parse(raw));
  } catch (e) {}
}

var SRC_CHAVE = { nomeada: "nomeadas", equipNomeado: "equipNomeados", conjunto: "conjuntos", marca: "marcas", base: "base" };
/* Resolve o item guardado (fonte+índice) no idioma atual. */
function itemDoSlot(slotId) {
  var item = estado.slots[slotId].item;
  if (!item) return null;
  if (item.custom) return { name: item.custom, src: "livre" };
  var dados = null;
  if (item.src === "exo") dados = DADOS["exoticos"][lang][item.idx];
  else if (SRC_CHAVE[item.src]) dados = DADOS["arsenal"][lang][SRC_CHAVE[item.src]][item.idx];
  if (!dados) return { name: item.custom || "?", src: item.src };
  return { name: dados.name, alt: dados.alt, kind: dados.kind, talent: dados.talent,
           brand: dados.brand, focus: dados.focus, src: item.src, idx: item.idx };
}
function opcoesDoSlot(slotId) {
  var sl = SLOTS.filter(function (s) { return s.id === slotId; })[0];
  var grupos = [];
  function grupo(src, itens) { if (itens.length) grupos.push({ src: src, itens: itens }); }
  function mapear(lista, src, filtro) {
    var out = [];
    lista.forEach(function (x, i) { if (!filtro || filtro(x)) out.push({ src: src, idx: i, dados: x }); });
    return out;
  }
  var exo = DADOS["exoticos"][lang], ars = DADOS["arsenal"][lang];
  if (sl.grupo === "armas") {
    var pistola = slotId === "pistol";
    var ehPistola = function (x) { return x.kind === (lang === "en" ? "Pistol" : "Pistola"); };
    var filtroArma = function (x) { return pistola ? ehPistola(x) : !ehPistola(x); };
    grupo("exo", mapear(exo, "exo", function (x) {
      return x.type === (lang === "en" ? "Weapon" : "Arma") && filtroArma(x);
    }));
    grupo("nomeada", mapear(ars.nomeadas, "nomeada", filtroArma));
    grupo("base", mapear(ars.base, "base", filtroArma));
  } else {
    var kind = lang === "en" ? sl.kindEn : sl.kindPt;
    grupo("exo", mapear(exo, "exo", function (x) {
      return x.type === (lang === "en" ? "Gear" : "Equipamento") && x.kind === kind;
    }));
    grupo("equipNomeado", mapear(ars.equipNomeados, "equipNomeado", function (x) { return x.kind === kind; }));
    grupo("conjunto", mapear(ars.conjuntos, "conjunto"));
    grupo("marca", mapear(ars.marcas, "marca"));
  }
  return grupos;
}

/* ---------- leitura automática ---------- */
function leitura() {
  var cores = { vermelho: 0, azul: 0, amarelo: 0 }, semNucleo = 0, escolhidas = 0;
  var conjuntos = {}, marcas = {}, exArma = 0, exEquip = 0, critChanceAttrs = 0;
  SLOTS.forEach(function (sl) {
    var s = estado.slots[sl.id], item = itemDoSlot(sl.id);
    if (!item) return;
    escolhidas++;
    if (item.src === "exo") { if (sl.grupo === "armas") exArma++; else exEquip++; }
    if (item.src === "conjunto") conjuntos[item.name] = (conjuntos[item.name] || 0) + 1;
    if (item.src === "marca") marcas[item.name] = (marcas[item.name] || 0) + 1;
    if (sl.grupo === "equip") {
      if (cores[s.nucleo] != null) cores[s.nucleo]++; else semNucleo++;
      [s.attr1, s.attr2].forEach(function (a) { if (String(a) === "0") critChanceAttrs++; });
    }
  });
  var perfil = ct2("perfilMontando");
  if (cores.vermelho >= 4) perfil = ct2("perfilDps");
  else if (cores.azul >= 4) perfil = ct2("perfilTanque");
  else if (cores.amarelo >= 4) perfil = ct2("perfilHab");
  else if (escolhidas >= 6 && cores.vermelho + cores.azul + cores.amarelo >= 4) perfil = ct2("perfilHibrido");
  var maxConjunto = Math.max.apply(null, [0].concat(Object.keys(conjuntos).map(function (k) { return conjuntos[k]; })));
  var dano = Math.min(100, cores.vermelho * 13 + exArma * 10 + (maxConjunto >= 4 ? 14 : maxConjunto * 3) + escolhidas);
  var sobrev = Math.min(100, 18 + cores.azul * 13 + exEquip * 6 + (maxConjunto >= 4 ? 8 : 0));
  var util = Math.min(100, 14 + cores.amarelo * 13 + (estado.skill1 !== "" ? 9 : 0) + (estado.skill2 !== "" ? 9 : 0) + Object.keys(marcas).length * 4);
  var avisos = [], sugestoes = [];
  if (exArma > 1) avisos.push(ct2("avisoExArma"));
  if (exEquip > 1) avisos.push(ct2("avisoExEquip"));
  if (maxConjunto >= 5) avisos.push(ct2("avisoConjunto6"));
  if (semNucleo > 0 && escolhidas >= 4) avisos.push(ct2("avisoNucleo"));
  Object.keys(conjuntos).forEach(function (nome) {
    var n = conjuntos[nome];
    if (n === 2 || n === 3) sugestoes.push(T[lang].sugCompleta4(nome, 4 - n));
  });
  if (critChanceAttrs >= 5) sugestoes.push(ct2("sugCritico"));
  var temColmeia = String(estado.skill1) === "0" || String(estado.skill2) === "0";
  if (escolhidas >= 7 && !temColmeia) sugestoes.push(ct2("sugColmeia"));
  if (cores.vermelho >= 4 && exArma === 0) sugestoes.push(ct2("sugDano"));
  if (cores.azul >= 4 && maxConjunto === 0) sugestoes.push(ct2("sugTanque"));
  if (!avisos.length && !sugestoes.length && escolhidas === 9) sugestoes.push(ct2("sugOk"));
  return { cores: cores, escolhidas: escolhidas, conjuntos: conjuntos, marcas: marcas,
           exArma: exArma, exEquip: exEquip, perfil: perfil,
           dano: dano, sobrev: sobrev, util: util, avisos: avisos, sugestoes: sugestoes };
}

/* ---------- montagem automática por perfil ---------- */
function acharItem(src, nomePt) {
  var lista = src === "exo" ? DADOS["exoticos"].pt : DADOS["arsenal"].pt[SRC_CHAVE[src]];
  for (var i = 0; i < lista.length; i++) if (lista[i].name === nomePt) return { src: src, idx: i };
  return null;
}
function montarAutomatica(perfil) {
  var e = estadoVazio();
  function por(slot, item, nucleo, attr1, attr2) {
    if (!item) return;
    e.slots[slot].item = item;
    if (nucleo) e.slots[slot].nucleo = nucleo;
    if (attr1 != null) e.slots[slot].attr1 = attr1;
    if (attr2 != null) e.slots[slot].attr2 = attr2;
  }
  if (perfil === "dps") {
    por("w1", acharItem("exo", "Motor de Santo Elmo"));
    por("w2", acharItem("nomeada", "Portador da Escuridão"));
    por("pistol", acharItem("nomeada", "TDI 'Kard' Custom"));
    ["mask", "holster", "backpack", "kneepads"].forEach(function (s) {
      por(s, acharItem("conjunto", "Equipamento de Atacante"), "vermelho", 0, 1);
    });
    por("chest", acharItem("equipNomeado", "O Sacrifício"), "vermelho", 0, 1);
    por("gloves", acharItem("marca", "Grupo Sombra S.A."), "vermelho", 0, 1);
    e.spec = 3; e.skill1 = 0; e.skill2 = 1;
  } else if (perfil === "tanque") {
    por("w1", acharItem("base", "M4 Policial"));
    por("w2", acharItem("base", "MP7"));
    por("pistol", acharItem("base", "M1911"));
    ["mask", "chest", "backpack", "kneepads"].forEach(function (s) {
      por(s, acharItem("conjunto", "Bastião da Fundição"), "azul", 7, 8);
    });
    por("gloves", acharItem("marca", "Gila Guard"), "azul", 7, 8);
    por("holster", acharItem("marca", "Gila Guard"), "azul", 7, 9);
    e.spec = 5; e.skill1 = 6; e.skill2 = 0;
  } else {
    por("w1", acharItem("base", "M4 Policial"));
    por("w2", acharItem("nomeada", "Portador da Escuridão"));
    por("pistol", acharItem("nomeada", "TDI 'Kard' Custom"));
    ["mask", "chest", "backpack", "kneepads"].forEach(function (s) {
      por(s, acharItem("conjunto", "Protocolo Eclipse"), "amarelo", 12, 10);
    });
    por("gloves", acharItem("marca", "Empress International"), "amarelo", 11, 10);
    por("holster", acharItem("marca", "Empress International"), "amarelo", 11, 13);
    e.spec = 4; e.skill1 = 11; e.skill2 = 3;
  }
  e.nome = T[lang].autoNome[perfil];
  estado = e;
  msg = ct2("autoMsg");
  salvarRascunho(); render();
}

/* ---------- modelo a partir de uma meta build ---------- */
function carregarModelo(buildId) {
  var b = curBuilds().filter(function (x) { return x.id === buildId; })[0];
  if (!b) return;
  var e = estadoVazio();
  e.nome = b.name;
  var ordemGear = { "Máscara": "mask", "Mask": "mask", "Colete": "chest", "Chest": "chest",
    "Coldre": "holster", "Holster": "holster", "Mochila": "backpack", "Backpack": "backpack",
    "Luvas": "gloves", "Gloves": "gloves", "Joelheiras": "kneepads", "Kneepads": "kneepads" };
  (b.gear || []).forEach(function (g) {
    var slot = ordemGear[g[0]];
    if (slot) e.slots[slot].item = { custom: g[1] };
  });
  var armas = (b.weapons || []).filter(function (w) {
    return !/^(Sugestão|Alternative)/i.test(w);
  });
  ["w1", "w2", "pistol"].forEach(function (slot, i) {
    if (armas[i]) e.slots[slot].item = { custom: armas[i].replace(/^(Pistola|Pistol):\s*/i, "") };
  });
  e.notas = [(b.attrs || []).join(" • "), (b.skills || []).join(" • ")].filter(Boolean).join("\n");
  estado = e;
  msg = ct2("modeloMsg");
  salvarRascunho(); render();
}

/* ---------- resumo em texto / link / PNG ---------- */
function linhaSlot(sl) {
  var s = estado.slots[sl.id], item = itemDoSlot(sl.id);
  var rotulo = T[lang].slot[sl.id];
  if (!item) return rotulo + ": —";
  var partes = [item.name];
  if (sl.grupo === "equip") {
    if (s.nucleo) partes.push(ct2("nucleo") + " " + ct2(s.nucleo));
    [par(ATTRS, s.attr1), par(ATTRS, s.attr2), par(MODS, s.mod)].forEach(function (x) { if (x) partes.push(x); });
  } else {
    var talento = item.talent || s.talento;
    if (talento) partes.push(ct2("talento") + ": " + talento);
  }
  return rotulo + ": " + partes.join(" • ");
}
function resumoTexto() {
  var l = leitura();
  var linhas = ["SHD TACTICAL TERMINAL — " + ct2("titulo"),
    (estado.nome || ct2("semNome")) + " (" + l.perfil + ")"];
  if (estado.spec !== "") linhas.push(ct2("spec") + ": " + par(SPECS, estado.spec));
  SLOTS.forEach(function (sl) { linhas.push(linhaSlot(sl)); });
  if (estado.skill1 !== "" || estado.skill2 !== "")
    linhas.push(ct2("habilidades").replace("// ", "") + ": " +
      [par(SKILLS, estado.skill1), par(SKILLS, estado.skill2)].filter(Boolean).join(" + "));
  if (estado.notas) linhas.push(estado.notas);
  linhas.push(SITE_CRIADOR + "#criador=" + codificarEstado());
  return linhas.join("\n");
}
function codificarEstado() {
  var json = JSON.stringify(estado);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodificarEstado(codigo) {
  var b64 = codigo.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  return normalizarEstado(JSON.parse(decodeURIComponent(escape(atob(b64)))));
}
function copiarTexto(texto, okMsg) {
  function ok() { msg = okMsg; render(); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(ok).catch(function () { fallback(); });
  } else fallback();
  function fallback() {
    var ta = document.createElement("textarea");
    ta.value = texto; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); ok(); } catch (e) {}
    ta.remove();
  }
}
function baixarPng() {
  var l = leitura();
  var canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#070a0f"; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#ff5500"; ctx.fillRect(0, 0, 1080, 10);
  ctx.fillStyle = "#00f0ff"; ctx.fillRect(0, 1340, 1080, 10);
  ctx.fillStyle = "#8fa5bd"; ctx.font = "28px 'Share Tech Mono', monospace";
  ctx.fillText("// SHD TACTICAL TERMINAL", 64, 84);
  ctx.fillStyle = "#fff"; ctx.font = "700 58px 'Chakra Petch', sans-serif";
  var titulo = estado.nome || ct2("semNome");
  while (ctx.measureText(titulo).width > 950 && titulo.length > 4) titulo = titulo.slice(0, -2);
  ctx.fillText(titulo, 64, 156);
  ctx.fillStyle = "#ff8a3d"; ctx.font = "600 34px 'Chakra Petch', sans-serif";
  ctx.fillText(l.perfil + (estado.spec !== "" ? " • " + par(SPECS, estado.spec) : ""), 64, 208);
  var y = 286;
  SLOTS.forEach(function (sl) {
    var item = itemDoSlot(sl.id);
    ctx.fillStyle = "#5d728c"; ctx.font = "24px 'Share Tech Mono', monospace";
    ctx.fillText(T[lang].slot[sl.id].toUpperCase(), 64, y);
    ctx.fillStyle = item && item.src === "exo" ? "#ffc233" : "#fff";
    ctx.font = "600 36px 'Rajdhani', sans-serif";
    var nome = item ? item.name : "—";
    while (ctx.measureText(nome).width > 950 && nome.length > 4) nome = nome.slice(0, -2);
    ctx.fillText(nome, 64, y + 42);
    y += 104;
  });
  ctx.fillStyle = "#8fa5bd"; ctx.font = "26px 'Share Tech Mono', monospace";
  ctx.fillText("shd-tactical-terminal.vercel.app", 64, 1296);
  var a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "build-shd.png";
  document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- render ---------- */
function selectHTML(id, lista, atual, rotulo) {
  var opts = '<option value="">' + esc(ct2("nenhum")) + "</option>" + lista.map(function (par2, i) {
    return '<option value="' + i + '"' + (String(atual) === String(i) ? " selected" : "") + ">" +
      esc(par2[lang === "en" ? 1 : 0]) + "</option>";
  }).join("");
  return '<div class="criador-campo"><label for="' + id + '">' + esc(rotulo) + '</label>' +
    '<select id="' + id + '">' + opts + "</select></div>";
}
function slotHTML(sl) {
  var s = estado.slots[sl.id], item = itemDoSlot(sl.id);
  var classe = "criador-slot" + (!item ? " vazio" : item.src === "exo" ? " exotico" : item.src === "conjunto" ? " conjunto" : "");
  var html = '<article class="' + classe + '"><div class="criador-slot-head">' +
    '<span class="criador-slot-label">' + esc(T[lang].slot[sl.id]) + "</span>" +
    (item ? '<span class="tag ' + (item.src === "exo" ? "gold" : item.src === "conjunto" ? "green" : "") + '">' +
      esc(T[lang].tags[item.src] || "") + "</span>" : "") + "</div>";
  if (!item) {
    html += '<div class="criador-slot-sub">' + esc(sl.grupo === "armas" ? ct2("vazioArma") : ct2("vazioPeca")) + "</div>" +
      '<button class="btn ghost criador-escolher" type="button" data-criador-escolher="' + sl.id + '">' +
      ic("search") + esc(ct2("escolher")) + "</button></article>";
    return html;
  }
  var sub = [item.kind, item.brand, item.focus, item.talent ? ct2("talento") + ": " + item.talent : ""]
    .filter(Boolean).join(" • ");
  html += '<div class="criador-slot-nome">' + esc(item.name) + "</div>" +
    (sub ? '<div class="criador-slot-sub">' + esc(sub) + "</div>" : "");
  if (sl.grupo === "equip") {
    html += '<div class="criador-campo"><label>' + esc(ct2("nucleo")) + '</label><div class="nucleos">' +
      ["vermelho", "azul", "amarelo"].map(function (cor) {
        return '<button type="button" class="nucleo ' + cor + (s.nucleo === cor ? " on" : "") +
          '" data-criador-nucleo="' + sl.id + ":" + cor + '" aria-pressed="' + (s.nucleo === cor) + '"><i></i>' +
          esc(ct2(cor)) + "</button>";
      }).join("") + "</div></div>" +
      selectHTML("criador-attr1-" + sl.id, ATTRS, s.attr1, ct2("attr1")) +
      selectHTML("criador-attr2-" + sl.id, ATTRS, s.attr2, ct2("attr2")) +
      selectHTML("criador-mod-" + sl.id, MODS, s.mod, ct2("mod"));
  } else if (!item.talent) {
    html += '<div class="criador-campo"><label for="criador-talento-' + sl.id + '">' + esc(ct2("talento")) + "</label>" +
      '<input type="text" id="criador-talento-' + sl.id + '" maxlength="80" placeholder="' + esc(ct2("talentoPh")) +
      '" value="' + esc(s.talento) + '"></div>';
  }
  html += '<div class="criador-acoes">' +
    '<button class="btn ghost" type="button" data-criador-escolher="' + sl.id + '">' + esc(ct2("trocar")) + "</button>" +
    '<button class="btn ghost" type="button" data-criador-limpar="' + sl.id + '">' + esc(ct2("limparSlot")) + "</button>" +
    "</div></article>";
  return html;
}
function resumoHTML() {
  var l = leitura();
  function listaContagem(obj, comBonus) {
    var chaves = Object.keys(obj);
    if (!chaves.length) return esc(ct2("nenhumConjunto"));
    return chaves.map(function (nome) {
      var n = obj[nome], extra = "";
      if (comBonus) extra = " — " + (n >= 4 ? ct2("bonus4") : n === 3 ? ct2("bonus3") : n === 2 ? ct2("bonus2") : ct2("semBonus"));
      return esc(nome) + " ×" + n + extra;
    }).join("<br>");
  }
  function barra(rotulo, valor, cy) {
    return '<div class="rating" style="margin-bottom:10px"><div class="l"><span>' + esc(rotulo) +
      "</span><b>" + valor + '</b></div><div class="bar' + (cy ? " cy" : "") +
      '"><i style="width:' + valor + '%"></i></div></div>';
  }
  var logado = Conta.estaLogado();
  return '<aside class="panel criador-resumo"><div class="kicker">// ' + esc(ct2("resumo")) + "</div>" +
    '<h3 style="margin-top:8px">' + esc(estado.nome || ct2("semNome")) + "</h3>" +
    '<div class="resumo-cores">' +
      '<div class="resumo-cor vermelho"><b>' + l.cores.vermelho + "</b><span>" + esc(ct2("vermelho")) + "</span></div>" +
      '<div class="resumo-cor azul"><b>' + l.cores.azul + "</b><span>" + esc(ct2("azul")) + "</span></div>" +
      '<div class="resumo-cor amarelo"><b>' + l.cores.amarelo + "</b><span>" + esc(ct2("amarelo")) + "</span></div>" +
    "</div>" +
    barra(ct2("dano"), l.dano, false) + barra(ct2("sobrevivencia"), l.sobrev, true) + barra(ct2("utilidade"), l.util, true) +
    '<div class="resumo-linha"><span>' + esc(ct2("perfil")) + "</span><b>" + esc(l.perfil) + "</b></div>" +
    '<div class="resumo-linha"><span>' + esc(ct2("completa")) + "</span><b>" + l.escolhidas + "/9</b></div>" +
    '<div class="resumo-linha"><span>' + esc(ct2("exArma")) + "</span><b>" + l.exArma + "/1</b></div>" +
    '<div class="resumo-linha"><span>' + esc(ct2("exEquip")) + "</span><b>" + l.exEquip + "/1</b></div>" +
    '<div class="resumo-linha"><span>' + esc(ct2("conjuntos")) + "</span><b>" + listaContagem(l.conjuntos, true) + "</b></div>" +
    '<div class="resumo-linha"><span>' + esc(ct2("marcas")) + "</span><b>" + listaContagem(l.marcas, false) + "</b></div>" +
    l.avisos.map(function (a) { return '<div class="criador-aviso">⚠ ' + esc(a) + "</div>"; }).join("") +
    (l.sugestoes.length ? '<div class="criador-ok"><b>' + esc(ct2("sugestoes")) + "</b><br>" +
      l.sugestoes.map(esc).join("<br>") + "</div>" : "") +
    '<div class="criador-botoes">' +
      '<button class="btn" type="button" id="criadorSalvar"' + (salvando ? " disabled" : "") + ">" +
        ic("bookmark") + esc(logado ? ct2("salvarConta") : ct2("entrarSalvar")) + "</button>" +
      '<button class="btn ghost" type="button" id="criadorCopiar">' + ic("copy") + esc(ct2("copiarResumo")) + "</button>" +
      '<button class="btn ghost" type="button" id="criadorLink">' + ic("share") + esc(ct2("copiarLink")) + "</button>" +
      '<button class="btn ghost" type="button" id="criadorPng">' + ic("image") + esc(ct2("baixarPng")) + "</button>" +
      '<button class="btn ghost" type="button" id="criadorLimpar">' + ic("trash") +
        esc(limparArmado ? ct2("confirmarLimpar") : ct2("limparTudo")) + "</button>" +
    "</div>" +
    '<div class="criador-msg" role="status" aria-live="polite">' + esc(msg) + "</div>" +
    '<p class="sub" style="margin:6px 0 0;text-align:center;font-size:14px">' + esc(ct2("rascunho")) + "</p>" +
    "</aside>";
}
function salvasHTML() {
  if (!Conta.estaLogado()) return "";
  var lista = Conta.criadorBuilds();
  var cards = lista.map(function (b, i) {
    var data = b.criadoEm ? new Date(b.criadoEm).toLocaleDateString(lang === "en" ? "en-US" : "pt-BR") : "";
    return '<article class="panel criador-salva"><h4>' + esc(b.nome || ct2("semNome")) + "</h4>" +
      "<p>" + esc(ct2("criadaEm")) + " " + esc(data) + "</p>" +
      '<div class="criador-acoes">' +
      '<button class="btn ghost" type="button" data-criador-abrir="' + i + '">' + esc(ct2("abrir")) + "</button>" +
      '<button class="btn ghost" type="button" data-criador-excluir="' + i + '">' + ic("trash") + esc(ct2("excluir")) + "</button>" +
      "</div></article>";
  }).join("");
  return '<div class="sec-head" style="margin-top:34px"><div><h2 style="font-size:clamp(24px,3.4vw,34px)">★ ' +
    esc(ct2("minhas")) + ' <span class="conta-count">' + lista.length + "</span></h2><p>" + esc(ct2("minhasSub")) +
    "</p></div></div>" + (lista.length ? '<div class="criador-salvas">' + cards + "</div>"
      : '<div class="empty">' + esc(ct2("semSalvas")) + "</div>");
}
function render() {
  var box = $("#criadorContent");
  if (!box) return;
  var modelos = curBuilds().map(function (b) {
    return '<option value="' + esc(b.id) + '">' + esc(b.name) + "</option>";
  }).join("");
  box.innerHTML =
    '<div class="sec-head"><div><div class="kicker">' + esc(ct2("kicker")) + "</div>" +
    "<h2>" + esc(ct2("titulo")) + "</h2><p>" + esc(ct2("sub")) + "</p></div></div>" +
    '<div class="criador-top">' +
      '<div class="criador-campo"><label for="criadorNome">' + esc(ct2("nome")) + "</label>" +
      '<input type="text" id="criadorNome" maxlength="60" placeholder="' + esc(ct2("nomePh")) +
      '" value="' + esc(estado.nome) + '"></div>' +
      '<div class="criador-campo"><label for="criadorSpec">' + esc(ct2("spec")) + "</label>" +
      '<select id="criadorSpec"><option value="">' + esc(ct2("nenhum")) + "</option>" +
      SPECS.map(function (s, i) {
        return '<option value="' + i + '"' + (String(estado.spec) === String(i) ? " selected" : "") + ">" +
          esc(s[lang === "en" ? 1 : 0]) + "</option>";
      }).join("") + "</select></div>" +
      '<div class="criador-campo"><label for="criadorModelo">' + esc(ct2("modelo")) + "</label>" +
      '<div class="criador-modelo"><select id="criadorModelo">' +
      '<option value="">' + esc(ct2("modeloVazio")) + "</option>" + modelos + "</select>" +
      '<button class="btn ghost" type="button" id="criadorModeloBtn" style="flex:none">' + esc(ct2("carregarModelo")) + "</button></div></div>" +
    "</div>" +
    '<div class="chips" style="margin-bottom:18px"><span class="criador-slot-label" style="align-self:center">' +
      esc(ct2("montaPraMim")) + "</span>" +
      '<button class="chip" type="button" data-criador-auto="dps">' + esc(ct2("autoDps")) + "</button>" +
      '<button class="chip" type="button" data-criador-auto="tanque">' + esc(ct2("autoTanque")) + "</button>" +
      '<button class="chip" type="button" data-criador-auto="habilidade">' + esc(ct2("autoHab")) + "</button></div>" +
    '<div class="criador-layout"><div>' +
      '<div class="criador-grupo">' + esc(ct2("armas")) + '</div><div class="criador-slots">' +
      SLOTS.filter(function (s) { return s.grupo === "armas"; }).map(slotHTML).join("") + "</div>" +
      '<div class="criador-grupo">' + esc(ct2("equip")) + '</div><div class="criador-slots">' +
      SLOTS.filter(function (s) { return s.grupo === "equip"; }).map(slotHTML).join("") + "</div>" +
      '<div class="criador-grupo">' + esc(ct2("habilidades")) + "</div>" +
      '<div class="criador-slots criador-skills">' +
        selectHTML("criadorSkill1", SKILLS, estado.skill1, ct2("skill1")) +
        selectHTML("criadorSkill2", SKILLS, estado.skill2, ct2("skill2")) +
      "</div>" +
      '<div class="criador-campo criador-notas" style="margin-top:12px"><label for="criadorNotas">' + esc(ct2("notas")) + "</label>" +
      '<textarea id="criadorNotas" rows="3" maxlength="600" placeholder="' + esc(ct2("notasPh")) + '">' +
      esc(estado.notas) + "</textarea></div>" +
    "</div>" + resumoHTML() + "</div>" + salvasHTML();
  ligarEventos();
}
function atualizar(mutacao) {
  mutacao();
  limparArmado = false;
  salvarRascunho();
  render();
}
function ligarEventos() {
  var box = $("#criadorContent");
  $("#criadorNome").addEventListener("input", function () {
    estado.nome = this.value; salvarRascunho();
    var h = box.querySelector(".criador-resumo h3");
    if (h) h.textContent = estado.nome || ct2("semNome");
  });
  $("#criadorSpec").addEventListener("change", function () {
    var v = this.value; atualizar(function () { estado.spec = v; });
  });
  $("#criadorModeloBtn").addEventListener("click", function () {
    var id = $("#criadorModelo").value;
    if (id) carregarModelo(id);
  });
  box.querySelectorAll("[data-criador-auto]").forEach(function (btn) {
    btn.addEventListener("click", function () { montarAutomatica(btn.dataset.criadorAuto); });
  });
  box.querySelectorAll("[data-criador-escolher]").forEach(function (btn) {
    btn.addEventListener("click", function () { abrirPicker(btn.dataset.criadorEscolher); });
  });
  box.querySelectorAll("[data-criador-limpar]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.dataset.criadorLimpar;
      atualizar(function () { estado.slots[id] = slotVazio(); });
    });
  });
  box.querySelectorAll("[data-criador-nucleo]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var partes = btn.dataset.criadorNucleo.split(":");
      atualizar(function () {
        estado.slots[partes[0]].nucleo = estado.slots[partes[0]].nucleo === partes[1] ? "" : partes[1];
      });
    });
  });
  SLOTS.forEach(function (sl) {
    [["attr1", "criador-attr1-"], ["attr2", "criador-attr2-"], ["mod", "criador-mod-"]].forEach(function (par2) {
      var el = document.getElementById(par2[1] + sl.id);
      if (el) el.addEventListener("change", function () {
        var v = this.value;
        atualizar(function () { estado.slots[sl.id][par2[0]] = v; });
      });
    });
    var talento = document.getElementById("criador-talento-" + sl.id);
    if (talento) talento.addEventListener("input", function () {
      estado.slots[sl.id].talento = this.value; salvarRascunho();
    });
  });
  [["criadorSkill1", "skill1"], ["criadorSkill2", "skill2"]].forEach(function (par2) {
    document.getElementById(par2[0]).addEventListener("change", function () {
      var v = this.value;
      atualizar(function () { estado[par2[1]] = v; });
    });
  });
  $("#criadorNotas").addEventListener("input", function () {
    estado.notas = this.value; salvarRascunho();
  });
  $("#criadorSalvar").addEventListener("click", salvarNaConta);
  $("#criadorCopiar").addEventListener("click", function () { copiarTexto(resumoTexto(), ct2("copiado")); });
  $("#criadorLink").addEventListener("click", function () {
    copiarTexto(SITE_CRIADOR + "#criador=" + codificarEstado(), ct2("linkCopiado"));
  });
  $("#criadorPng").addEventListener("click", baixarPng);
  $("#criadorLimpar").addEventListener("click", function () {
    if (!limparArmado) { limparArmado = true; render(); return; }
    estado = estadoVazio(); msg = ""; limparArmado = false;
    salvarRascunho(); render();
  });
  box.querySelectorAll("[data-criador-abrir]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var b = Conta.criadorBuilds()[+btn.dataset.criadorAbrir];
      if (!b) return;
      estado = normalizarEstado(b.estado); msg = "";
      salvarRascunho(); render();
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  });
  box.querySelectorAll("[data-criador-excluir]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lista = Conta.criadorBuilds().slice();
      lista.splice(+btn.dataset.criadorExcluir, 1);
      Conta.salvarCriadorBuilds(lista).then(function () { render(); })
        .catch(function () { msg = ct2("salvoErro"); render(); });
    });
  });
}
function salvarNaConta() {
  if (!Conta.estaLogado()) { gotoScreen("conta"); return; }
  var lista = Conta.criadorBuilds().slice();
  if (lista.length >= 20) { msg = ct2("limiteSalvas"); render(); return; }
  lista.unshift({ nome: estado.nome || ct2("semNome"), criadoEm: new Date().toISOString(),
                  estado: JSON.parse(JSON.stringify(estado)) });
  salvando = true; render();
  Conta.salvarCriadorBuilds(lista).then(function () {
    salvando = false; msg = ct2("salvoOk"); render();
  }).catch(function () {
    salvando = false; msg = ct2("salvoErro"); render();
  });
}

/* ---------- seletor de peça (modal) ---------- */
function abrirPicker(slotId) {
  var grupos = opcoesDoSlot(slotId);
  $("#modalContent").innerHTML =
    '<span class="tag orange">' + esc(ct2("pickerTitulo")) + " " + esc(T[lang].slot[slotId]) + "</span>" +
    '<h3 id="modalTitle">' + esc(T[lang].slot[slotId]) + "</h3>" +
    '<input class="picker-busca" id="pickerBusca" type="search" placeholder="' + esc(ct2("pickerPh")) +
    '" aria-label="' + esc(ct2("pickerPh")) + '">' +
    '<div id="pickerResultados"></div>' +
    '<div class="picker-livre"><input type="text" id="pickerLivre" maxlength="120" placeholder="' +
    esc(ct2("livrePh")) + '"><button class="btn ghost" type="button" id="pickerLivreBtn">' +
    esc(ct2("usarLivre")) + "</button></div>";
  $("#modalBack").classList.add("show");
  function desenhar() {
    var q = norm($("#pickerBusca").value || "");
    var html = "", total = 0;
    grupos.forEach(function (g) {
      var itens = g.itens.filter(function (op) {
        if (!q) return true;
        var alvo = norm([op.dados.name, op.dados.alt, op.dados.kind, op.dados.talent,
                         op.dados.brand, op.dados.focus].filter(Boolean).join(" "));
        return alvo.indexOf(q) > -1;
      });
      if (!itens.length) return;
      total += itens.length;
      html += '<div class="picker-grupo">' + esc(T[lang].grupos[g.src]) + " (" + itens.length + ")</div>" +
        '<div class="picker-lista">' + itens.map(function (op) {
          var sub = [op.dados.kind, op.dados.brand, op.dados.focus,
                     op.dados.talent ? ct2("talento") + ": " + op.dados.talent : "",
                     op.dados.alt && op.dados.alt !== op.dados.name ? op.dados.alt : ""]
            .filter(Boolean).join(" • ");
          return '<button type="button" class="picker-item" data-picker-src="' + op.src +
            '" data-picker-idx="' + op.idx + '"><span class="pi-nome"><b>' + esc(op.dados.name) +
            "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + '</span>' +
            '<span class="tag ' + (op.src === "exo" ? "gold" : op.src === "conjunto" ? "green" : "") + '">' +
            esc(T[lang].tags[op.src]) + "</span></button>";
        }).join("") + "</div>";
    });
    $("#pickerResultados").innerHTML = total ? html : '<div class="empty">' + esc(ct2("pickerVazio")) + "</div>";
    $("#pickerResultados").querySelectorAll("[data-picker-src]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.dataset.pickerSrc, idx = +btn.dataset.pickerIdx;
        closeModal();
        atualizar(function () {
          estado.slots[slotId].item = { src: src, idx: idx };
          estado.slots[slotId].talento = "";
        });
      });
    });
  }
  $("#pickerBusca").addEventListener("input", desenhar);
  $("#pickerLivreBtn").addEventListener("click", function () {
    var texto = $("#pickerLivre").value.trim();
    if (!texto) return;
    closeModal();
    atualizar(function () { estado.slots[slotId].item = { custom: texto }; });
  });
  desenhar();
  $("#pickerBusca").focus();
}

/* ---------- entrada: rascunho ou link compartilhado ---------- */
function iniciar() {
  carregarRascunho();
  var hash = window.location.hash || "";
  if (hash.indexOf("#criador=") === 0) {
    try {
      estado = decodificarEstado(hash.slice("#criador=".length));
      msg = ct2("linkMsg");
      salvarRascunho();
      render();
      gotoScreen("criador");
      return;
    } catch (e) { /* link inválido: segue com o rascunho */ }
  }
  render();
}
return Object.freeze({ renderizar: render, iniciar: iniciar });
})();


Conta.iniciar();
Criador.iniciar();
BuscaCompararCompartilhar.sincronizarTextosBusca();
BuscaCompararCompartilhar.renderizarBandejaComparacao();
BuscaCompararCompartilhar.abrirBuildDoLink();
calc();
armReveals();
typeHeroKicker();
mostrarAnoNovo();
checkNewLootAlerts();
}
})();
