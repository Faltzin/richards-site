
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const root=document.documentElement;
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let fxHook=null;



const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
const ICON={
  arrow:svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  ext:svg('<path d="M7 17L17 7M9 7h8v8"/>'),
  copy:svg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>')
};

/* ----- WhatsApp: uma única função monta todos os links -----
   O número e a mensagem padrão ficam no CONFIG (dados.js). */
const WA_IC='<svg class="wa-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41Z"/></svg>';
const numeroWa=()=>String(CONFIG.whatsapp||'').replace(/\D/g,'');
function linkWhatsApp(msg){
  const n=numeroWa();if(!n)return '';
  return 'https://wa.me/'+n+'?text='+encodeURIComponent(msg||CONFIG.mensagemWhatsapp||'');
}
const fmtWa=n=>n.length>=12?'('+n.slice(2,4)+') '+n.slice(4,-4)+'-'+n.slice(-4):n;
/* rótulo acessível: quando o texto visível não é "Chamar no WhatsApp", ele entra no rótulo */
const rotuloWa=t=>!t?'Chamar no WhatsApp':/WhatsApp/.test(t)?t:t+', pelo WhatsApp';
/* prepara um link já existente na página (marcado com data-wa) */
function prepararWa(a,msg){
  const u=linkWhatsApp(msg),txt=a.querySelector('.wa-txt');
  if(u){
    if(!a.querySelector('.wa-ic'))a.insertAdjacentHTML('afterbegin',WA_IC);
    a.href=u;a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label',rotuloWa(txt?txt.textContent.trim():''));
  }else{
    /* sem número: o botão leva ao pedido de orçamento, sem falar em WhatsApp */
    const ic=a.querySelector('.wa-ic');if(ic)ic.remove();
    a.href='#contato';a.removeAttribute('target');a.removeAttribute('aria-label');
    if(txt)txt.textContent='Pedir orçamento';
  }
}
/* monta um link novo (para conteúdo gerado depois, como o case aberto) */
function waHTML(cls,txt,msg){
  const u=linkWhatsApp(msg);
  if(!u)return '<a class="'+cls+'" href="#contato">Pedir orçamento</a>';
  return '<a class="'+cls+'" href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="'+esc(rotuloWa(txt))+'" data-track="cta_whatsapp">'+WA_IC+'<span class="wa-txt">'+esc(txt||'Chamar no WhatsApp')+'</span></a>';
}
/* preço: aceita 'R$ 900' ou só '900'; só números ganham ponto de milhar ('1900' -> 'R$ 1.900') */
const valorBRL=v=>{v=String(v==null?'':v).trim();if(!v)return '';if(/^\d+$/.test(v))return 'R$ '+Number(v).toLocaleString('pt-BR');return /^R\$/i.test(v)?v.replace(/^r\$\s*/i,'R$ '):'R$ '+v};
const prazoConta=()=>typeof PRAZO_CONTA!=='undefined'&&PRAZO_CONTA?String(PRAZO_CONTA).trim():'';
const temValor=k=>String(CONFIG[k]==null?'':CONFIG[k]).trim()!=='';

/* ----- cor do site ----- */
function setHue(h,persist){
  root.style.setProperty('--h',h);
  $$('input[name="cor"],input[name="tw-cor"]').forEach(i=>{i.checked=(+i.value===h)});
  $$('.dk').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.h===h)));
  if(persist&&window.R&&R.salvarStudio)R.salvarStudio();
}
const swRow=$('#swRow');
if(swRow){swRow.innerHTML=PALETAS.map(p=>'<label class="sw" for="cor-'+p.id+'"><input type="radio" name="cor" id="cor-'+p.id+'" value="'+p.h+'"><span class="chip" style="--c:oklch(0.74 0.18 '+p.h+')"></span><span class="nm">'+esc(p.nome)+'</span></label>').join('');
swRow.addEventListener('change',e=>{if(e.target&&e.target.name==='cor')setHue(+e.target.value,true)})}
/* "Cor do site" agora fica no Laboratório */
const dockRow=$('#dockRow');
if(dockRow){
  dockRow.innerHTML=PALETAS.map(p=>'<button class="dk" type="button" data-h="'+p.h+'" style="--c:oklch(0.74 0.18 '+p.h+')" aria-label="Cor '+esc(p.nome)+'" aria-pressed="false"></button>').join('');
  dockRow.addEventListener('click',e=>{const b=e.target.closest('.dk');if(b)setHue(+b.dataset.h,true)});
}
setHue(parseFloat(getComputedStyle(root).getPropertyValue('--h'))||PALETAS[0].h,false);

/* ----- fontes que só aparecem por escolha do visitante (Studio ou configurador do Laboratório) -----
   A página carrega só as fontes que usa; Unbounded e os pesos normais da Fraunces baixam quando escolhidos. */
const FONTES_EXTRA={tech:'Unbounded:wght@600;700',elegante:'Fraunces:wght@600;700;800'};
const fontesPedidas={};
function carregarFonte(k){
  const f=FONTES_EXTRA[k];if(!f||fontesPedidas[k])return;fontesPedidas[k]=1;
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f+'&display=swap';document.head.appendChild(l);
}
const olharFonte=()=>carregarFonte(root.dataset.font);
olharFonte();new MutationObserver(olharFonte).observe(root,{attributes:true,attributeFilter:['data-font']});

/* ----- tema claro e escuro ----- */
const dm=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):{matches:false};
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':dm.matches;
$('#themeBtn').addEventListener('click',()=>{root.dataset.theme=isDark()?'light':'dark'});

/* ----- projetos ----- */
const grid=$('#grid'),filtersEl=$('#filters'),countEl=$('#count');
let filtro='Todos';
/* capas dos projetos com site de demonstração: imagens reais da primeira tela (demos/capas).
   No arquivo único, o script de geração põe as imagens em window.CAPAS. */
function capaSrc(id,cel){const k=id+(cel?'-cel':'');return (window.CAPAS&&window.CAPAS[k])||'demos/capas/'+k+'.webp'}
function capaHTML(p,tipo){
  const ph=p.matiz||0;
  if(p.capa==='marca'&&p.site){
    const m=(typeof MARCAS!=='undefined'&&MARCAS[p.marca])||{};
    if(tipo==='cel')return '<div class="cover cv-shot cv-cel" aria-hidden="true"><img src="'+esc(capaSrc(p.site,1))+'" alt="" width="300" height="650" loading="lazy" decoding="async"></div>';
    return '<div class="cover cv-shot" aria-hidden="true"><div class="hs-win" data-t="'+esc(p.marca)+'"><div class="hs-bar"><i></i><i></i><i></i><span class="hs-url">'+esc(m.url||p.titulo)+'</span></div><img src="'+esc(capaSrc(p.site))+'" alt="" width="960" height="600" loading="lazy" decoding="async"></div></div>';
  }
  if(p.capa==='marca'&&typeof MARCAS!=='undefined'&&MARCAS[p.marca]){
    const m=MARCAS[p.marca];
    return '<div class="cover cv-marca" style="--ph:'+ph+'" aria-hidden="true"><div class="hs-win" data-t="'+esc(p.marca)+'">'+
      '<div class="hs-bar"><i></i><i></i><i></i><span class="hs-url">'+esc(m.url)+'</span></div>'+
      '<div class="hs-site"><div class="hs-nav"><b class="hs-marca">'+esc(m.marca)+'</b><span class="hs-links">'+m.l.map(x=>'<i>'+esc(x)+'</i>').join('')+'</span><span class="hs-btn">'+esc(m.b1)+'</span></div>'+
      '<div class="hs-hero"><div class="hs-txt"><p class="hs-eb">'+esc(m.eb)+'</p><p class="hs-tit">'+esc(m.tit)+'</p><span class="hs-btn">'+esc(m.b2)+'</span></div><div class="hs-img"><i></i></div></div>'+
      '<div class="hs-cards"><i><b></b><span></span></i><i><b></b><span></span></i><i><b></b><span></span></i></div></div></div></div>';
  }
  if(p.capa==='cartas'){
    return '<div class="cover cv-cartas" style="--ph:'+ph+'" aria-hidden="true"><i class="sc s3"></i><i class="sc s2"></i><div class="sc s1"><b></b><span></span><span class="short"></span><em class="ring" style="--p:94"><u>ATS</u></em></div></div>';
  }
  if(p.capa==='navegador'){
    const dots=PALETAS.map(x=>'<i style="--c:oklch(0.76 0.17 '+x.h+')"></i>').join('');
    return '<div class="cover cv-nav" style="--ph:'+ph+'" aria-hidden="true"><div class="mini"><div class="mt"><i></i><i></i><i></i></div><div class="mb"><b></b><span></span><span class="short"></span><div class="dots">'+dots+'</div></div></div></div>';
  }
  return '<div class="cover cv-orbes" style="--ph:'+ph+'" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div>';
}
function cardHTML(p,destaque){
  return '<article class="card" data-spot'+(destaque?' data-feature':'')+'><span class="skel" aria-hidden="true"><b></b><span><i></i><i></i><i></i></span></span>'+capaHTML(p)+
    '<div class="card-body">'+
      '<div class="meta"><span class="status" data-s="'+(p.status==='No ar'?'live':'wip')+'">'+esc(p.status)+'</span><span>'+esc(p.ano)+'</span></div>'+
      '<h3><button class="open" type="button" data-id="'+esc(p.id)+'" aria-haspopup="dialog">'+esc(p.titulo)+'</button></h3>'+
      '<p class="card-text">'+esc(p.curta)+'</p>'+
      '<ul class="tags">'+p.tags.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
      '<span class="card-acoes"><span class="more">Ver case '+ICON.arrow+'</span>'+
      (p.site?'<button class="ver-site" type="button" data-demo="'+esc(p.site)+'" aria-haspopup="dialog">Ver o site funcionando '+ICON.ext+'</button>':'')+'</span>'+
    '</div></article>';
}
function tileHTML(){
  return '<div class="tile"><span class="tile-ico" aria-hidden="true"></span><div class="tile-text"><h3>Seu projeto pode ser o próximo case</h3><p>Conte a ideia e montamos juntos o próximo item desta lista.</p></div>'+waHTML('btn btn-primary','Chamar no WhatsApp')+'</div>';
}
function renderFiltros(){
  const tags=['Todos'].concat(Array.from(new Set(PROJETOS.reduce((a,p)=>a.concat(p.tags),[]))));
  filtersEl.innerHTML=tags.map(t=>'<button class="fchip" type="button" data-tag="'+esc(t)+'" aria-pressed="'+(t===filtro)+'">'+esc(t)+'</button>').join('');
}
function renderGrid(){
  const vis=PROJETOS.filter(p=>filtro==='Todos'||p.tags.indexOf(filtro)>-1);
  grid.innerHTML=vis.map((p,i)=>cardHTML(p,i===0)).join('')+tileHTML();
  const n=vis.length;
  grid.dataset.n=String(n);
  if(fxHook)fxHook();
  countEl.textContent='Mostrando '+n+(n===1?' projeto':' projetos');
}
if(PROJETOS.length<4)$('#trabalhos').classList.add('poucos-projetos');
filtersEl.addEventListener('click',e=>{
  const b=e.target.closest('.fchip');if(!b)return;
  filtro=b.dataset.tag;renderFiltros();renderGrid();
});
const todosBtn=$('#todosBtn'),todosArea=$('#todosArea');
let gradeMontada=false;
function rotuloTodos(aberto){
  const n=PROJETOS.length;
  todosBtn.firstChild.textContent=aberto?'Esconder a lista ':'Ver os '+n+' projetos ';
}
if(todosBtn&&todosArea){
  rotuloTodos(false);
  todosBtn.addEventListener('click',()=>{
    const abrir=todosArea.hidden;
    if(abrir&&!gradeMontada){gradeMontada=true;renderFiltros();renderGrid()}
    todosArea.hidden=!abrir;todosBtn.setAttribute('aria-expanded',String(abrir));rotuloTodos(abrir);
    if(!abrir)todosBtn.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
    track('todos_projetos',{abrir:abrir});
  });
}

/* ----- case do projeto ----- */
const dlg=$('#dlg'),dlgBody=$('#dlgBody');
/* Voltar do celular com uma janela aberta (case ou demo): fecha a janela em vez de sair do site */
let modalHist=false;
function marcarModal(){if(modalHist)return;try{history.pushState({rModal:1},'');modalHist=true}catch(_){}}
function desmarcarModal(){const d=$('#dlgDemo');if(!modalHist||dlg.open||(d&&d.open))return;modalHist=false;
  if(history.state&&history.state.rModal){addEventListener('popstate',()=>{if(!(d&&d.open)&&typeof limparFrame==='function')limparFrame()},{once:true});history.back()}
  else if(typeof limparFrame==='function')limparFrame()}
addEventListener('popstate',()=>{if(!modalHist)return;modalHist=false;const d=$('#dlgDemo');if(d&&d.open)d.close();if(dlg.open)dlg.close()});
dlg.addEventListener('close',()=>setTimeout(desmarcarModal,0));
let atual=null;
const para=t=>t?'<p>'+esc(t)+'</p>':'';
const lista=(a,cls)=>a&&a.length?'<ul class="'+(cls||'ticks')+'">'+a.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'';
const sec=(t,c)=>c?'<section class="cs"><h4 class="d-h">'+t+'</h4>'+c+'</section>':'';
function abrir(id,origem){
  const p=PROJETOS.find(x=>x.id===id);if(!p)return;
  atual=p;track('abrir_case',{projeto:p.id});
  dlgBody.innerHTML=
    '<div class="d-cover">'+capaHTML(p)+'</div>'+
    '<div class="d-body">'+
      '<div class="meta"><span class="status" data-s="'+(p.status==='No ar'?'live':'wip')+'">'+esc(p.status)+'</span><span>'+esc(p.categoria||'')+'</span><span>'+esc(p.ano)+'</span></div>'+
      '<h3 id="dlgTitle">'+esc(p.titulo)+'</h3>'+
      '<p class="cs-lead">'+esc(p.curta)+'</p>'+
      (p.site?'<div class="cs-demo"><button class="btn btn-ink" type="button" data-demo="'+esc(p.site)+'" aria-haspopup="dialog">Ver o site funcionando '+ICON.ext+'</button><p class="cs-nolink">Site de demonstração completo. A marca é fictícia e o site não está publicado.</p></div>':'')+
      '<div class="cs-grid">'+sec('Contexto',para(p.contexto))+sec('Objetivo',para(p.objetivo))+sec('Público',para(p.publico))+sec('Problema',para(p.problema))+'</div>'+
      sec('Estratégia',para(p.estrategia))+sec('Conceito visual',para(p.conceito)+para(p.direcao))+sec('Solução',para(p.solucao))+
      (p.demo==='swipe'?sec('Demonstração navegável','<div class="swd" id="swDemo"></div><p class="cs-nolink">Vagas fictícias, só para demonstração da interface.</p>'):'')+
      (p.demo==='studio'?sec('Demonstração navegável','<p>Você está navegando nele agora. No Laboratório, o Richards Studio muda o visual do site inteiro: cores, letras, cantos, fundo e movimento.</p><button class="btn btn-ghost" type="button" id="dlgStudio">Abrir o Studio no Laboratório</button>'):'')+
      sec('Decisões que tomamos',lista(p.ux,'dot-list'))+
      sec('O que o visitante consegue fazer',lista(p.visitante))+
      sec('Recursos desenvolvidos',lista(p.itens))+
      sec('Desafios',lista(p.desafios,'dot-list'))+
      sec('No celular',para(p.responsivo))+sec('Tecnologias',lista(p.stack,'tags'))+
      sec('Resultado',para(p.resultado))+
      '<div class="d-actions">'+
        (p.url?'<a class="btn btn-ink" href="'+esc(p.url)+'" target="_blank" rel="noopener">Ver projeto no ar '+ICON.ext+'</a>':p.site?'<button class="btn btn-ghost" type="button" data-demo="'+esc(p.site)+'" aria-haspopup="dialog">Ver o site funcionando</button>':'<p class="cs-nolink">'+esc(p.semLink||'Link público ainda não disponível.')+'</p>')+
        waHTML('btn btn-primary','Chamar no WhatsApp')+
      '</div>'+
    '</div>';
  if(dlg.open)dlg.close();
  dlg.style.margin='';
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  marcarModal();
  if(autoAltura()&&origem){const t=Math.max(16,origem.getBoundingClientRect().top-60);dlg.style.margin=t+'px auto auto'}
  dlgBody.scrollTop=0;
  if(p.demo==='swipe'&&window.R&&R.iniciarSwipe)R.iniciarSwipe($('#swDemo'));
}
grid.addEventListener('click',e=>{
  const d=e.target.closest('[data-demo]');if(d){abrirDemo(d.dataset.demo,d);return}
  const b=e.target.closest('.open');if(b)abrir(b.dataset.id,b);
});
$('#dlgClose').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlgBody.addEventListener('click',e=>{
  const d=e.target.closest('[data-demo]');
  if(d){abrirDemo(d.dataset.demo,null);return}
  if(e.target.closest('#dlgStudio')){
    dlg.close();
    if(location.hash!=='#laboratorio')location.hash='laboratorio';
    setTimeout(()=>{if(window.R&&R.abrirStudio)(R.carregarLab?R.carregarLab():Promise.resolve()).then(()=>R.abrirStudio())},80);
    return;
  }
  if(e.target.closest('a[href^="https://wa.me/"]'))track('clique_whatsapp',{origem:'case'});
});

/* ----- sites de demonstração dos projetos conceito -----
   Na pasta, cada site fica em demos/<id>.html. No arquivo único, o script de
   geração embute cada site num bloco <script type="text/plain" id="demo-src-<id>">. */
const dlgDemo=$('#dlgDemo'),demoFrame=$('#demoFrame'),demoPalco=$('#demoPalco'),demoNova=$('#demoNova');
const demoChips=$('#demoChips'),demoTour=$('#demoTour'),demoQuero=$('#demoQuero'),demoIncBtn=$('#demoIncBtn'),demoInc=$('#demoInc'),demoAviso=$('#demoAviso');
let demoUrl='',demoVolta=null,demoProj=null,demoPronto=false,demoFila=null;
/* fotos das demos no arquivo único: blocos "demo-img-<arquivo>" viram endereços blob: na hora de abrir.
   Endereços escritos no HTML (img/foto.webp) são trocados direto; os montados no JavaScript
   (img/${x}.webp e 'img/'+x+'.webp') passam por window.__img, criada no começo do site. */
const demoImgs={};
function urlImg(nome){
  if(demoImgs[nome])return demoImgs[nome];
  const el=document.getElementById('demo-img-'+nome.replace(/\./g,'-'));if(!el)return '';
  try{const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    return demoImgs[nome]=URL.createObjectURL(new Blob([u],{type:'image/'+(/\.jpg$/.test(nome)?'jpeg':nome.split('.').pop())}))}catch(e){return ''}
}
function imgsEmbutidas(html){
  if(!document.querySelector('script[id^="demo-img-"]'))return html;
  let dyn=false;
  html=html.replace(/img\/\$\{([^}]+)\}\.webp/g,(m,e)=>{dyn=true;return '${__img('+e+')}'})
           .replace(/'img\/'\+([^+']+?)\+'\.webp'/g,(m,e)=>{dyn=true;return '__img('+e+')'})
           .replace(/img\/([a-z0-9-]+\.(?:webp|jpg|png))/g,(m,nome)=>urlImg(nome)||m);
  if(dyn){
    const mapa={};
    $$('script[id^="demo-img-"]').forEach(el=>{const nome=el.dataset.nome||'',base=nome.replace(/\.\w+$/,'');if(base&&html.indexOf(base)>-1){const u=urlImg(nome);if(u)mapa[base]=u}});
    html=html.replace(/<head[^>]*>/i,h=>h+'<script>window.__img=function(n){var m='+JSON.stringify(mapa)+';return m[n]||"img/"+n+".webp"}<\/script>');
  }
  return html;
}
function fonteDemo(id){
  const el=document.getElementById('demo-src-'+id);if(!el)return null;
  try{const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return imgsEmbutidas(new TextDecoder('utf-8').decode(u))}catch(e){return null}
}
/* pacote parecido com o site e o que é cobrado à parte (dados.js: pacote, incluso, sobOrcamento) */
const pacoteDe=p=>(typeof PACOTES!=='undefined'&&p.pacote&&PACOTES.find(k=>k.id===p.pacote))||null;
const minus=t=>/^[A-ZÁÉÍÓÚ][a-záéíóúâêôãõç]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
function linhaPacote(p){
  const k=pacoteDe(p);if(!k)return '';
  const v=temValor(k.preco)?valorBRL(CONFIG[k.preco]):'';
  const pz=String(CONFIG['prazo'+k.nome]||'').trim();
  return 'Site como este: pacote <b>'+esc(k.nome)+'</b>, '+(v?'a partir de <b>'+esc(v)+'</b>'+(pz?' e '+esc(pz):''):'valor e prazo na proposta');
}
const msgQuero=p=>{const k=(typeof PACOTES!=='undefined'?PACOTES:[]).find(x=>x.id===p.pacote);return 'Olá, '+(CONFIG.marca||'Richards')+'! Vi o site de demonstração '+p.titulo+' no seu portfólio e quero um site assim para '+(p.negocio||'o meu negócio')+(k&&k.nome?' (pacote '+k.nome+')':'')+'.\n\nNome do meu negócio: \nCidade: '};
function enviarTour(id){
  if(!demoPronto){demoFila=id;return}
  $$('.demo-chip[aria-busy]',demoChips).forEach(x=>x.removeAttribute('aria-busy'));
  try{demoFrame.contentWindow.postMessage({tipo:'tour',id:id},'*')}catch(e){}
}
/* troca o site do iframe sem criar passo no histórico (o Voltar do celular não fica preso dentro da demo) */
function trocarFrame(u){try{demoFrame.contentWindow.location.replace(u)}catch(_){demoFrame.src=u}}
function limparFrame(){if(dlgDemo&&!dlgDemo.open)trocarFrame('about:blank')}
function fecharInc(foco){if(!demoInc||demoInc.hidden)return;demoInc.hidden=true;demoIncBtn.setAttribute('aria-expanded','false');if(foco)demoIncBtn.focus()}
function abrirDemo(id,origem){
  const p=PROJETOS.find(x=>x.site===id);if(!p||!dlgDemo)return;
  demoVolta=origem||document.activeElement;
  track('abrir_demo',{projeto:p.id});
  const src=fonteDemo(id);
  if(demoUrl.indexOf('blob:')===0)URL.revokeObjectURL(demoUrl);
  demoUrl=src?URL.createObjectURL(new Blob([src],{type:'text/html'})):'demos/'+id+'.html';
  demoProj=p;demoPronto=false;demoFila=null;
  $('#demoTit').textContent=p.titulo;
  demoFrame.title='Site de demonstração: '+p.titulo+' (marca fictícia)';
  trocarFrame(new URL(demoUrl,location.href).href);demoNova.href=demoUrl;demoPalco.dataset.carregando='';
  /* "Experimente:" */
  const ex=p.experimente||[];
  demoTour.hidden=!ex.length;
  demoChips.innerHTML=ex.map(x=>'<button class="demo-chip" type="button" data-tour="'+esc(x[0])+'">'+esc(x[1])+'</button>').join('');
  /* pacote, incluso e sob orçamento */
  const k=pacoteDe(p);
  $('#demoPac').innerHTML=linhaPacote(p);
  $('#demoIncT').textContent='O que vem num site como o '+p.titulo;
  $('#demoIncL').innerHTML=(p.incluso||[]).map(t=>'<li>'+esc(t)+'</li>').join('');
  $('#demoSobL').innerHTML=(p.sobOrcamento||[]).map(t=>'<li>'+esc(t)+'</li>').join('');
  $('#demoIncNota').textContent=(k&&k.inclui&&k.inclui.length?'Além disso, vem a base do pacote '+k.nome+': '+k.inclui.map(minus).join('; ')+'. ':'')+'O que está em "Sob orçamento" entra na proposta com valor à parte, antes de começar.';
  demoIncBtn.hidden=!(p.incluso&&p.incluso.length);
  fecharInc();
  /* "Quero um site assim": WhatsApp com o nome do demo e o tipo de negócio */
  const t=demoQuero.querySelector('.wa-txt');if(t)t.textContent='Quero um site assim';
  prepararWa(demoQuero,msgQuero(p));
  if(dlg.open)dlg.close();
  if(typeof dlgDemo.showModal==='function')dlgDemo.showModal();else dlgDemo.setAttribute('open','');
  marcarModal();
  $('#demoFechar').focus();
}
if(dlgDemo){
  $('#demoFechar').addEventListener('click',()=>dlgDemo.close());
  dlgDemo.addEventListener('close',()=>{if(dlgDemo.open)return;/* o evento pode chegar depois de outro site já ter sido aberto */if(!modalHist)limparFrame();demoProj=null;demoPronto=false;delete demoPalco.dataset.carregando;fecharInc();if(demoVolta&&document.contains(demoVolta))demoVolta.focus()});
  dlgDemo.addEventListener('close',()=>setTimeout(desmarcarModal,0));
  dlgDemo.addEventListener('cancel',e=>{if(demoInc&&!demoInc.hidden){e.preventDefault();fecharInc(true)}});
  dlgDemo.addEventListener('click',e=>{if(demoInc&&!demoInc.hidden&&!e.target.closest('#demoInc,#demoIncBtn'))fecharInc()});
  $$('input[name="demoTela"]').forEach(x=>x.addEventListener('change',()=>{demoPalco.dataset.tela=x.value}));
  demoNova.addEventListener('click',()=>track('demo_nova_aba',{}));
  demoFrame.addEventListener('load',()=>{
    let href='';try{href=demoFrame.contentWindow.location.href}catch(_){href=demoFrame.src}
    if(!demoProj||!/^(blob:|http|file:)/.test(href))return;
    demoPronto=true;delete demoPalco.dataset.carregando;
    /* Esc também fecha quando o foco está dentro do site de demonstração (se ele não tiver uma janela própria aberta) */
    try{const w=demoFrame.contentWindow,d=w.document;if(!d.__escRichards){d.__escRichards=1;
      /* links e telas internas da demo trocam o endereço sem criar passo no histórico (o Voltar do celular fecha a demo direto) */
      try{w.history.pushState=function(s,t,u){return w.history.replaceState(null,t,u)}}catch(_){}
      d.addEventListener('click',ev=>{if(ev.defaultPrevented||ev.button)return;const a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a||a.target)return;const h=a.getAttribute('href');if(!h||h==='#')return;ev.preventDefault();w.location.replace(new URL(h,w.location.href).href)});
      d.addEventListener('keydown',ev=>{if(ev.key!=='Escape'||ev.defaultPrevented)return;if(d.querySelector('dialog[open],[aria-modal="true"]:not(dialog):not([hidden])'))return;if(demoInc&&!demoInc.hidden){fecharInc(true);return}dlgDemo.close()})}}catch(_){}
    if(demoFila){const f=demoFila;demoFila=null;setTimeout(()=>enviarTour(f),200)}
  });
  demoChips.addEventListener('click',e=>{
    const b=e.target.closest('[data-tour]');if(!b||!demoProj)return;
    $$('.demo-chip',demoChips).forEach(x=>{x.classList.toggle('ultimo',x===b);if(x===b&&!demoPronto)x.setAttribute('aria-busy','true');else x.removeAttribute('aria-busy')});
    enviarTour(b.dataset.tour);
    demoAviso.textContent='';setTimeout(()=>{demoAviso.textContent='Mostrando no site: '+b.textContent+'.'},60);
    track('demo_experimente',{projeto:demoProj.id,roteiro:b.dataset.tour});
  });
  demoIncBtn.addEventListener('click',()=>{
    const abrir=demoInc.hidden;demoInc.hidden=!abrir;demoIncBtn.setAttribute('aria-expanded',String(abrir));
    if(abrir)track('demo_pacote',{projeto:demoProj&&demoProj.id});
  });
  /* sem número de WhatsApp o botão leva ao pedido de orçamento: fecha o visualizador antes */
  demoQuero.addEventListener('click',()=>{if((demoQuero.getAttribute('href')||'').charAt(0)==='#')dlgDemo.close()});
}
/* ----- utilitários: copiar, analytics desconectado ----- */
async function copiar(txt){try{await navigator.clipboard.writeText(txt);return true}catch(e){return false}}
function selecionar(el){try{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){}}
/* Microsoft Clarity: só é instalado quando CONFIG.clarity tem um ID */
const clarityId=String(CONFIG.clarity||'').trim();
if(/^[a-z0-9]+$/i.test(clarityId)){
  CONFIG.analytics=true;
  (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',clarityId);
  const fp=$('#footPriv');
  if(fp)fp.textContent='Este site usa o Microsoft Clarity para medir as visitas e melhorar as páginas. Suas escolhas de cor e estilo ficam salvas só no seu navegador.';
}
function track(evento,dados){
  /* só envia quando CONFIG.analytics for true (o Clarity liga sozinho) */
  if(!CONFIG.analytics)return;
  if(typeof window.clarity==='function')window.clarity('event',evento);
  if(Array.isArray(window.dataLayer))window.dataLayer.push(Object.assign({event:evento},dados||{}));
}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-track]');if(t)track(t.dataset.track)});
const autoAltura=()=>!root.classList.contains('pin-ok')&&innerHeight>1500&&document.documentElement.scrollHeight-innerHeight<60;

/* ----- para quem é: três situações (dados em PARA_QUEM) ----- */
const ICONES={
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  melhoria:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  anuncio:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  site:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 14h4"/>'
};
(function(){
  const el=$('#quemGrid');if(!el||typeof PARA_QUEM==='undefined')return;
  el.innerHTML=PARA_QUEM.map(q=>
    '<article class="dif quem" data-spot>'+
      '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONES[q.icone]||ICONES.site)+'</svg></span>'+
      '<h3>“'+esc(q.dor)+'”</h3>'+
      '<p class="quem-k">O problema</p><p>'+esc(q.problema)+'</p>'+
      '<p class="quem-k">O que fazemos</p><p>'+esc(q.solucao)+'</p>'+
      (q.msg?waHTML('btn btn-ghost btn-sm quem-cta','Esse é o meu caso','Olá, '+(CONFIG.marca||'Richards')+'! '+q.msg):'')+
    '</article>').join('');
})();

/* ----- capas sob demanda: a imagem só baixa quando chega a 300 px da tela -----
   Nos carrosséis do celular, o deslize carrega as próximas duas antes de aparecerem. */
const carregarImg=img=>{if(img&&img.dataset.src){img.src=img.dataset.src;img.removeAttribute('data-src')}};
const ioCapa='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){carregarImg(en.target);ioCapa.unobserve(en.target)}}),{rootMargin:'300px 0px'}):null;
function observarCapas(raiz){$$('img[data-src]',raiz).forEach(i=>{if(ioCapa)ioCapa.observe(i);else carregarImg(i)})}
function carregarAoDeslizar(el){
  let q=0;
  el.addEventListener('scroll',()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;const lim=el.scrollLeft+el.clientWidth*2;
    $$('img[data-src]',el).forEach(i=>{const it=i.closest('li')||i;if(it.offsetLeft<lim)carregarImg(i)})})},{passive:true});
}

/* ----- "Veja um site pronto para o seu ramo": um cartão por site de demonstração (ramo e destaque vêm do PROJETOS) ----- */
(function(){
  const el=$('#ramosGrid');if(!el)return;
  const ps=PROJETOS.filter(p=>p.site&&p.ramo);
  if(!ps.length){const sec=$('#ramos');if(sec)sec.hidden=true;return}
  el.innerHTML=ps.map(p=>
    '<li data-grupo="'+esc(p.grupo||'')+'"><button class="ramo" type="button" data-demo="'+esc(p.site)+'" aria-haspopup="dialog" data-track="ramo_abrir">'+
      '<span class="ramo-img"><img data-src="'+esc(capaSrc(p.site,1))+'" alt="" width="300" height="650" decoding="async"></span>'+
      '<span class="ramo-txt"><span class="ramo-k">'+esc(p.ramo)+'</span><b class="ramo-t">'+esc(p.titulo)+'</b>'+
      '<span class="ramo-d">'+esc(p.destaque||'')+'</span>'+
      '<span class="ramo-abrir">Abrir e usar o site <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8"/></svg></span></span>'+
    '</button></li>').join('');
  el.addEventListener('click',e=>{const b=e.target.closest('.ramo');if(b)abrirDemo(b.dataset.demo,b)});
  observarCapas(el);carregarAoDeslizar(el);
  /* filtro por tipo de negócio (campo grupo do PROJETOS); some quando há um grupo só */
  const nT=$('#ramosTotal');if(nT)nT.textContent=String(ps.length);
  const fx=$('#ramosFiltro'),grupos=Array.from(new Set(ps.map(p=>p.grupo).filter(Boolean)));
  if(!fx||grupos.length<2||ps.length<9)return;
  fx.innerHTML=['Todos'].concat(grupos).map(g=>{
    const n=g==='Todos'?ps.length:ps.filter(p=>p.grupo===g).length;
    return '<button class="fchip" type="button" data-g="'+esc(g)+'" aria-pressed="'+(g==='Todos')+'">'+esc(g)+' <span class="fchip-n">'+n+'</span></button>';
  }).join('');
  fx.hidden=false;
  fx.addEventListener('click',e=>{
    const b=e.target.closest('.fchip');if(!b)return;const g=b.dataset.g;
    $$('.fchip',fx).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $$('li',el).forEach(li=>{
      const on=g==='Todos'||li.dataset.grupo===g;li.hidden=!on;
      if(on&&!reduce){li.classList.remove('rm-in');void li.offsetWidth;li.classList.add('rm-in')}
    });
    el.scrollLeft=0;
    const v=$('#ramosVivo');if(v)v.textContent=(g==='Todos'?'Mostrando todos os ':'Mostrando ')+el.querySelectorAll('li:not([hidden])').length+' sites'+(g==='Todos'?'.':' de '+g+'.');
    track('ramos_filtro',{grupo:g});
  });
})();

/* ----- pacotes: preço e prazo vêm do CONFIG ----- */
(function(){
  const el=$('#pkGrid');if(!el)return;
  el.innerHTML=PACOTES.map(pk=>{
    const v=valorBRL(CONFIG[pk.preco]),pz=pk.prazo?String(CONFIG[pk.prazo]||'').trim():'';
    let preco;
    if(v)preco='<p class="pk-preco">'+(pk.mensal?esc(v)+' por mês':'A partir de '+esc(v))+'</p>'+(pz?'<p class="pk-prazo">Prazo: '+esc(pz)+(prazoConta()?', '+esc(prazoConta()):'')+'.</p>':pk.mensal?'':'<p class="pk-prazo">Prazo fechado na proposta, antes de começar.</p>');
    else preco='<p class="pk-preco pk-proposta">Valor e prazo fechados na proposta, antes de começar.</p>';
    return '<article class="pk"'+(pk.destaque?' data-feature':'')+'>'+
      (pk.destaque?'<span class="pk-flag">Mais completo</span>':'')+
      '<h3>'+esc(pk.nome)+'</h3><p class="pk-para">'+esc(pk.para)+'</p>'+
      '<ul class="ticks">'+pk.inclui.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+preco+
      waHTML('btn '+(pk.destaque?'btn-primary':'btn-ghost')+' pk-cta',pk.mensal?'Quero a manutenção':'Quero o '+pk.nome,'Olá, '+(CONFIG.marca||'Richards')+'! Vi o site e tenho interesse '+(pk.mensal?'na manutenção mensal':'no pacote '+pk.nome)+'. Pode me explicar como funciona para o meu negócio?')+
    '</article>';
  }).join('');
  const s=$('#prSistemas');if(s)s.textContent=typeof SISTEMAS!=='undefined'?SISTEMAS:'';
  const pg=$('#prPagamento'),pag=String(CONFIG.pagamento||'').trim();
  if(pg&&pag){pg.textContent='Pagamento: '+pag;pg.hidden=false}
  const ex=$('#prExtras'),lx=(typeof EXTRAS!=='undefined'&&Array.isArray(EXTRAS)?EXTRAS:[]).filter(e=>e&&e.nome&&String(e.valor||'').trim());
  if(ex&&lx.length){ex.textContent='Extras: '+lx.map(e=>e.nome+', '+valorBRL(e.valor)).join('; ')+'.';ex.hidden=false}
  const rv=$('#prRevisoes'),nRev=String(CONFIG.revisoes==null?'':CONFIG.revisoes).trim();
  if(rv&&nRev){rv.textContent=nRev+(nRev==='1'?' rodada de revisão incluída.':' rodadas de revisão incluídas.');rv.hidden=false}
  const sp=$('#prSuporte'),nSup=String(CONFIG.diasSuporte==null?'':CONFIG.diasSuporte).trim();
  if(sp&&nSup){sp.textContent=nSup+(nSup==='1'?' dia':' dias')+' de suporte depois da publicação.';sp.hidden=false}
  const dm=$('#prDominio'),dn=typeof DOMINIO_NOTA!=='undefined'?String(DOMINIO_NOTA||'').trim():'';
  if(dm&&dn){dm.textContent=dn;dm.hidden=false}
  const cl=$('#contrataLista');
  if(cl&&typeof CONTRATACAO!=='undefined')cl.innerHTML=CONTRATACAO.map(t=>'<li>'+esc(t)+'</li>').join('');
})();

/* ----- depoimentos: a seção só aparece quando houver depoimentos reais em DEPOIMENTOS ----- */
(function(){
  const sec=$('#depoimentos');if(!sec||typeof DEPOIMENTOS==='undefined'||!DEPOIMENTOS.length)return;
  $('#depGrid').innerHTML=DEPOIMENTOS.map(d=>'<figure class="dep"><blockquote>'+esc(d.texto)+'</blockquote><figcaption><b>'+esc(d.nome)+'</b>'+(d.cargo?'<span>'+esc(d.cargo)+'</span>':'')+'</figcaption></figure>').join('');
  sec.hidden=false;
})();

/* ----- perguntas frequentes -----
   Uma pergunta com "precisa" só aparece quando o dado existe no CONFIG. */
const nomePk={precoEssencial:'Essencial',precoProfissional:'Profissional',precoManutencao:'Manutenção mensal'};
const prazoPk={prazoEssencial:'Essencial',prazoProfissional:'Profissional'};
const plural=(n,um,varios)=>{n=String(n).trim();return n+' '+(n==='1'?um:varios)};
const faqDados={
  precos:()=>{const l=Object.keys(nomePk).filter(temValor).map(k=>nomePk[k]+': '+(k==='precoManutencao'?valorBRL(CONFIG[k])+' por mês':'a partir de '+valorBRL(CONFIG[k])));return l.length?l.join('. ')+'.':''},
  prazoConta:()=>prazoConta(),
  pagamento:()=>String(CONFIG.pagamento||'').trim(),
  prazos:()=>{const l=Object.keys(prazoPk).filter(temValor).map(k=>prazoPk[k]+': '+String(CONFIG[k]).trim());return l.length?l.join('. ')+'.':''},
  revisoes:()=>temValor('revisoes')?plural(CONFIG.revisoes,'rodada de revisão','rodadas de revisão'):'',
  diasSuporte:()=>temValor('diasSuporte')?plural(CONFIG.diasSuporte,'dia','dias'):'',
  notaFiscal:()=>CONFIG.notaFiscal===true||CONFIG.notaFiscal==='sim'?NOTA_FISCAL.sim:CONFIG.notaFiscal===false||CONFIG.notaFiscal==='nao'?NOTA_FISCAL.nao:''
};
const FAQ_VISIVEL=FAQ.filter(f=>!f.precisa||(faqDados[f.precisa]&&faqDados[f.precisa]())).map(f=>({
  p:f.p,
  r:f.r.replace(/\{(\w+)\}/g,(m,k)=>faqDados[k]?faqDados[k]():'').replace(/\s+/g,' ').trim()
}));
$('#faqList').innerHTML=FAQ_VISIVEL.map((f,i)=>'<details class="faq-i"'+(i===0?' open':'')+'><summary>'+esc(f.p)+'</summary><p>'+esc(f.r)+'</p></details>').join('');

/* ----- dados estruturados para o Google (montados a partir do dados.js) ----- */
(function(){
  const ld=$('#ldjson');if(!ld)return;
  const dom=String(CONFIG.dominio||'').trim().replace(/\/+$/,''),cid=String(CONFIG.cidade||'').trim();
  const svc={'@type':'ProfessionalService',name:CONFIG.marca||'Richards',
    description:'Criação de sites sob medida para clínicas, restaurantes, escritórios e autônomos. Proposta com valor e prazo antes de começar.',
    founder:{'@type':'Person',name:String(CONFIG.nomeCompleto||'').trim()||CONFIG.nome},
    areaServed:'BR',inLanguage:'pt-BR'};
  if(dom){svc.url=dom+'/';svc.image=dom+'/assets/og-imagem.jpg?v=2'}
  const uf=String(CONFIG.uf||'').trim();
  if(cid){svc.address={'@type':'PostalAddress',addressLocality:cid,addressCountry:'BR'};if(uf)svc.address.addressRegion=uf}
  const n=numeroWa();if(n)svc.telephone='+'+n;
  if(String(CONFIG.email||'').trim())svc.email=String(CONFIG.email).trim();
  const redes=[];
  if(String(CONFIG.instagram||'').trim())redes.push('https://www.instagram.com/'+String(CONFIG.instagram).trim().replace(/^@/,'')+'/');
  (CONFIG.links||[]).forEach(l=>{if(l&&l.url)redes.push(l.url)});
  if(redes.length)svc.sameAs=redes;
  const faq={'@type':'FAQPage',mainEntity:FAQ_VISIVEL.map(f=>({'@type':'Question',name:f.p,acceptedAnswer:{'@type':'Answer',text:f.r}}))};
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[svc,faq]});
})();

/* ----- calculadora ilustrativa ----- */
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const num=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1});
let calcUsada=false;
function calcular(){
  const vis=+$('#cVis').value,tx=+$('#cTx').value,val=+$('#cVal').value;
  $('#oVis').textContent=num(vis);$('#oTx').textContent=num(tx)+'%';$('#oVal').textContent=brl(val);
  const cen=[['Conservador',.5],['Base',1],['Otimista',1.5]].map(c=>{const ct=vis*tx/100*c[1];return {nome:c[0],ct,valor:ct*val}});
  const max=cen[2].valor||1;
  $('#calcOut').innerHTML='<p class="co-k">Cenários estimados por mês</p>'+cen.map(c=>
    '<div class="co-row"><div class="co-top"><span>'+c.nome+'</span><b>'+brl(c.valor)+'</b></div>'+
    '<div class="co-bar"><i style="width:'+Math.max(2,c.valor/max*100).toFixed(1)+'%"></i></div>'+
    '<p class="co-sub">cerca de '+Math.round(c.ct).toLocaleString('pt-BR')+' contatos por mês</p></div>').join('')+
    '<p class="co-warn">Simulação. Não é previsão nem garantia.</p>';
}
$('#calcForm').addEventListener('input',()=>{calcular();if(!calcUsada){calcUsada=true;track('calculadora_uso')}});
calcular();

/* ----- briefing em etapas ----- */
const PASSOS=['Tipo','Objetivo','Recursos','Prazo','Você'];
const bf={passo:0,tipo:'',objetivo:'',recursos:[],paginas:'',prazo:'',invest:'',nome:'',empresa:'',email:'',whats:'',desc:''};
const bfBody=$('#bfBody'),bfErr=$('#bfErr'),bfBack=$('#bfBack'),bfNext=$('#bfNext'),bfNav=$('#bfNav'),bfProg=$('#bfProg');
let bfIniciado=false;
function opcoes(name,arr,sel,multi){
  return '<div class="opts">'+arr.map((o,i)=>{
    const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o,on=multi?sel.indexOf(v)>-1:sel===v;
    return '<label class="opt"><input type="'+(multi?'checkbox':'radio')+'" name="'+name+'" id="bf-'+name+'-'+i+'" value="'+esc(v)+'"'+(on?' checked':'')+'><span>'+esc(l)+'</span></label>';
  }).join('')+'</div>';
}
const nomeTipo=()=>{const t=BRIEFING.tipos.find(x=>x[0]===bf.tipo);return t?t[1]:''};
let rapido=false;
function campo(id,rot,val,tipo,extra){return '<div class="bf-f"><label for="'+id+'">'+rot+'</label><input id="'+id+'" type="'+(tipo||'text')+'" value="'+esc(val)+'" '+(extra||'')+'></div>'}
function sugestao(){
  const r=bf.recursos,adm=r.indexOf('Área administrativa')>-1||r.indexOf('Integração com outras ferramentas')>-1;
  if(bf.tipo==='sistema'||adm)return 'Sistema sob medida, com orçamento depois de uma conversa';
  if(bf.tipo==='melhoria')return 'Manutenção mensal';
  if(bf.paginas&&bf.paginas!=='1 página'&&bf.paginas!=='Não sei ainda')return 'Profissional';
  return 'Essencial';
}
function mensagem(){
  const L=['Olá, '+(CONFIG.marca||'Richards')+'! Vi o site de vocês e quero um orçamento. Seguem os detalhes:',''];
  if(bf.tipo)L.push('Tipo: '+nomeTipo());
  if(bf.objetivo)L.push('Objetivo: '+bf.objetivo);
  if(bf.recursos.length)L.push('Recursos: '+bf.recursos.join(', '));
  if(bf.paginas)L.push('Páginas: '+bf.paginas);
  if(bf.prazo)L.push('Prazo: '+bf.prazo);
  if(bf.invest&&bf.invest!=='Prefiro não dizer')L.push('Investimento: '+bf.invest);
  if(bf.desc){L.push('','Sobre o projeto:',bf.desc)}
  L.push('','Nome: '+bf.nome);
  if(bf.empresa)L.push('Empresa: '+bf.empresa);
  if(bf.email)L.push('E-mail: '+bf.email);
  if(bf.whats)L.push('WhatsApp: '+bf.whats);
  return L.join('\n').replace(/\n{3,}/g,'\n\n');
}
function renderBf(){
  bfErr.textContent='';
  bfProg.innerHTML=PASSOS.map((n,i)=>'<li class="'+(bf.passo>i?'ok':bf.passo===i?'now':'')+'"'+(bf.passo===i?' aria-current="step"':'')+'><span>'+(i+1)+'</span>'+n+'</li>').join('');
  bfBack.hidden=bf.passo===0;bfNav.hidden=bf.passo===5;
  bfNext.textContent=bf.passo===4?'Gerar mensagem':'Continuar';
  let h='';
  if(bf.passo===0)h='<fieldset class="bf-set"><legend class="bf-q">O que você quer criar?</legend>'+opcoes('tipo',BRIEFING.tipos,bf.tipo)+'</fieldset><button class="bf-rapido" type="button" id="bfRapido">Prefiro só escrever uma mensagem '+ICON.arrow+'</button>';
  if(bf.passo===1)h='<fieldset class="bf-set"><legend class="bf-q">Qual o principal objetivo? <small>'+esc(nomeTipo())+'</small></legend>'+opcoes('objetivo',BRIEFING.objetivos[bf.tipo]||[],bf.objetivo)+'</fieldset>';
  if(bf.passo===2)h='<fieldset class="bf-set"><legend class="bf-q">Quais recursos você imagina?</legend><p class="bf-help">Marque quantos quiser, ou nenhum.</p>'+opcoes('recursos',BRIEFING.recursos,bf.recursos,true)+'</fieldset>'+
    (bf.tipo!=='sistema'?'<fieldset class="bf-set"><legend class="bf-q">Quantas páginas, mais ou menos?</legend>'+opcoes('paginas',BRIEFING.paginas,bf.paginas)+'</fieldset>':'');
  if(bf.passo===3)h='<fieldset class="bf-set"><legend class="bf-q">Para quando você precisa?</legend>'+opcoes('prazo',BRIEFING.prazos,bf.prazo)+'</fieldset>'+
    '<fieldset class="bf-set"><legend class="bf-q">Faixa de investimento <small>opcional</small></legend>'+opcoes('invest',BRIEFING.investimento,bf.invest)+'</fieldset>';
  if(bf.passo===4)h='<p class="bf-q">'+(rapido?'Escreva sua mensagem':'Para sabermos com quem vamos falar')+'</p><div class="bf-fields">'+
    campo('bfNome','Nome *',bf.nome,'text','autocomplete="name" maxlength="80" required')+
    campo('bfEmp','Empresa',bf.empresa,'text','autocomplete="organization" maxlength="80"')+
    campo('bfEmail','E-mail',bf.email,'email','autocomplete="email" maxlength="120"')+
    campo('bfWa','WhatsApp',bf.whats,'tel','autocomplete="tel" maxlength="20" inputmode="tel"')+
    '</div><div class="bf-f"><label for="bfDesc">Conte um pouco sobre o projeto</label><textarea id="bfDesc" rows="4" maxlength="1500" placeholder="Ex.: Tenho uma clínica e quero um site para apresentar os serviços e receber agendamentos.">'+esc(bf.desc)+'</textarea></div>';
  if(bf.passo===5){
    const u=linkWhatsApp(mensagem());
    h='<p class="bf-q">Sua mensagem está pronta</p>'+
      '<p class="bf-sug">Formato sugerido para começar: <b>'+esc(sugestao())+'</b>. É só um ponto de partida; o escopo final é combinado na conversa.</p>'+
      '<pre class="preview" id="bfMsg"></pre>'+
      '<div class="c-actions">'+
        (u?'<a class="btn btn-primary" id="bfWaBtn" target="_blank" rel="noopener" aria-label="Enviar no WhatsApp" href="'+esc(u)+'">'+WA_IC+'<span class="wa-txt">Enviar no WhatsApp</span></a>':'')+
        '<button class="btn '+(u?'btn-ghost':'btn-primary')+'" type="button" id="bfCopy">Copiar mensagem</button>'+
        '<button class="btn btn-ghost" type="button" id="bfReset">Recomeçar</button>'+
      '</div>'+
      (String(CONFIG.email||'').trim()?'<p class="bf-mail">Prefere e-mail? Copie a mensagem e envie para <b>'+esc(CONFIG.email)+'</b>.</p>':'')+
      '<p class="hint" id="bfHint" role="status">'+(u?'O WhatsApp abre com a mensagem pronta. É só conferir e enviar.':'')+'</p>';
  }
  bfBody.innerHTML=h;
  if(bf.passo===5)$('#bfMsg').textContent=mensagem();
}
function lerPasso(){
  const val=n=>{const r=$('input[name="'+n+'"]:checked',bfBody);return r?r.value:''};
  const p=bf.passo;
  if(p===0){bf.tipo=val('tipo');if(!bf.tipo)return 'Escolha o que você quer criar.';if(!(BRIEFING.objetivos[bf.tipo]||[]).includes(bf.objetivo))bf.objetivo=''}
  if(p===1){bf.objetivo=val('objetivo');if(!bf.objetivo)return 'Escolha o objetivo principal.'}
  if(p===2){bf.recursos=$$('input[name="recursos"]:checked',bfBody).map(i=>i.value);bf.paginas=bf.tipo==='sistema'?'':val('paginas')}
  if(p===3){bf.prazo=val('prazo');bf.invest=val('invest');if(!bf.prazo)return 'Escolha um prazo.'}
  if(p===4){
    bf.nome=$('#bfNome').value.trim();bf.empresa=$('#bfEmp').value.trim();bf.email=$('#bfEmail').value.trim();bf.whats=$('#bfWa').value.trim();bf.desc=$('#bfDesc').value.trim();
    if(bf.nome.length<2){$('#bfNome').setAttribute('aria-invalid','true');$('#bfNome').focus();return 'Escreva seu nome para a mensagem ficar completa.'}
    if(bf.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(bf.email)){$('#bfEmail').setAttribute('aria-invalid','true');$('#bfEmail').focus();return 'O e-mail parece incompleto. Confira ou deixe em branco.'}
    const d=bf.whats.replace(/\D/g,'');
    if(bf.whats&&(d.length<10||d.length>13)){$('#bfWa').setAttribute('aria-invalid','true');$('#bfWa').focus();return 'O WhatsApp precisa ter DDD e número. Confira ou deixe em branco.'}
  }
  return '';
}
function focarPasso(){const f=$('input,textarea,#bfWaBtn,#bfCopy',bfBody);if(f)f.focus({preventScroll:true})}
$('#bf').addEventListener('submit',e=>{
  e.preventDefault();
  const erro=lerPasso();
  if(erro){bfErr.textContent=erro;return}
  if(!bfIniciado){bfIniciado=true;track('briefing_inicio')}
  bf.passo++;renderBf();focarPasso();
  if(bf.passo===5)track('briefing_concluido',{tipo:bf.tipo});
});
bfBack.addEventListener('click',()=>{lerPasso();if(rapido&&bf.passo===4){rapido=false;bf.passo=0}else{bf.passo=Math.max(0,bf.passo-1)}renderBf();focarPasso()});
/* avança sozinho só quando a escolha foi feita com mouse ou toque; no teclado as setas só
   escolhem a opção e quem avança é o botão Continuar */
let bfPonteiro=false;
bfBody.addEventListener('pointerdown',()=>{bfPonteiro=true});
bfBody.addEventListener('keydown',()=>{bfPonteiro=false});
bfBody.addEventListener('change',e=>{
  const ponteiro=bfPonteiro;bfPonteiro=false;
  if(ponteiro&&e.target.type==='radio'&&bf.passo<2&&e.target.name!=='invest'){$('#bf').requestSubmit?$('#bf').requestSubmit():$('#bf').dispatchEvent(new Event('submit',{cancelable:true}))}
});
bfBody.addEventListener('click',async e=>{
  if(e.target.closest('#bfCopy')){
    const ok=await copiar(mensagem());track('briefing_copiar');
    $('#bfHint').textContent=ok?'Mensagem copiada. Agora é só colar e enviar.':'Não foi possível copiar sozinho. A mensagem está selecionada: use Ctrl+C ou o menu de copiar.';
    if(!ok)selecionar($('#bfMsg'));
  }
  if(e.target.closest('#bfWaBtn'))track('clique_whatsapp');
  if(e.target.closest('#bfRapido')){rapido=true;bf.passo=4;renderBf();focarPasso();track('briefing_rapido')}
  if(e.target.closest('#bfReset')){rapido=false;Object.assign(bf,{passo:0,tipo:'',objetivo:'',recursos:[],paginas:'',prazo:'',invest:'',desc:''});renderBf();focarPasso()}
});
/* o pedido em etapas fica recolhido no contato; abre pelo botão "Monte seu pedido" */
const bfToggle=$('#bfToggle'),bfArea=$('#bfArea');
function abrirPedido(on){
  if(!bfArea)return;
  bfArea.hidden=!on;if(bfToggle)bfToggle.setAttribute('aria-expanded',String(on));
  if(on&&!bfIniciado)track('briefing_abrir');
}
if(bfToggle)bfToggle.addEventListener('click',()=>{const on=bfArea.hidden;abrirPedido(on);if(on)focarPasso()});
function briefingRapido(desc){
  abrirPedido(true);
  rapido=true;bf.desc=desc||'';bf.passo=4;renderBf();
  $('#contato').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  setTimeout(focarPasso,reduce?0:600);
}
function iniciarBriefing(tipo){
  abrirPedido(true);
  if(tipo&&BRIEFING.objetivos[tipo]){if(bf.tipo!==tipo){bf.tipo=tipo;bf.objetivo=''}if(bf.passo<1||bf.passo===5)bf.passo=1}
  renderBf();
  $('#contato').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  setTimeout(focarPasso,reduce?0:600);
}
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('[data-brief]');if(!a)return;
  e.preventDefault();iniciarBriefing(a.dataset.brief);
  fecharMenu();
});

/* ----- todos os botões de WhatsApp da página -----
   data-wa-msg escolhe uma mensagem de WA_MSGS. Quem chega pelo link "Quero um site assim"
   de um site de demonstração (index.html?demo=ticao#contato) já leva o nome do demo na mensagem. */
const NOME_WA=CONFIG.marca||'Richards';
const WA_MSGS={
  duvida:()=>'Olá, '+NOME_WA+'! Vi o seu site e fiquei com uma dúvida: ',
  orcamento:()=>'Olá, '+NOME_WA+'! Quero saber quanto fica um site para o meu negócio.\n\nMeu negócio: \nCidade: ',
  precos:()=>'Olá, '+NOME_WA+'! Vi os pacotes no seu site e quero um orçamento.\n\nPacote que me interessa: \nMeu negócio: ',
  laboratorio:()=>'Olá, '+NOME_WA+'! Vi o laboratório do seu site e quero recursos assim no site do meu negócio.\n\nRecurso que mais gostei: \nMeu negócio: ',
  transformacao:()=>'Olá, '+NOME_WA+'! Vi o antes e depois no seu site e quero melhorar o site do meu negócio.\n\nMeu site ou Instagram hoje: ',
  recurso:a=>{const t=a&&a.closest('article,.tl-nota,section');const h=t&&t.querySelector('h3,h2');const n=h?h.textContent.trim():'';
    return 'Olá, '+NOME_WA+'! Vi '+(n?'o recurso "'+n+'"':'os recursos')+' no seu site e quero algo assim no meu.\n\nMeu negócio: '}
};
const demoOrigem=(function(){try{const id=new URLSearchParams(location.search).get('demo');return id?PROJETOS.find(p=>p.site===id)||null:null}catch(e){return null}})();
$$('[data-wa]').forEach(a=>{const k=a.dataset.waMsg;prepararWa(a,k&&WA_MSGS[k]?WA_MSGS[k](a):demoOrigem?msgQuero(demoOrigem):undefined)});
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href^="https://wa.me/"]');
  if(a){track('clique_whatsapp');fecharMenu()}
});

/* ----- contato: WhatsApp em destaque; e-mail e redes só se preenchidos ----- */
{
  const wa=numeroWa(),box=$('#waBox');
  if(wa&&box){$('#waNum').textContent=fmtWa(wa);box.hidden=false}
  if(!wa&&bfArea)abrirPedido(true);
}
const canais=[];
const emailCfg=String(CONFIG.email||'').trim(),igCfg=String(CONFIG.instagram||'').replace(/^@/,'').trim();
if(emailCfg)canais.push('<div class="ch"><span class="ch-k">E-mail</span><span class="ch-v">'+esc(emailCfg).replace('@','@<wbr>')+'</span><button class="mini-btn" type="button" data-copy="'+esc(emailCfg)+'">'+ICON.copy+'Copiar</button></div>');
const redesHTML=[];
if(igCfg)redesHTML.push('<a class="ch-link" href="https://instagram.com/'+encodeURIComponent(igCfg)+'" target="_blank" rel="noopener">Instagram @'+esc(igCfg)+' '+ICON.ext+'</a>');
(CONFIG.links||[]).forEach(l=>{if(l&&l.url&&l.label)redesHTML.push('<a class="ch-link" href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label)+' '+ICON.ext+'</a>')});
canais.push(...redesHTML);
const chEl=$('#channels');
if(chEl&&canais.length){chEl.innerHTML='<p class="next-k">Outros canais</p>'+canais.join('');chEl.hidden=false}

/* ----- quem está por trás: foto, nome, cidade e redes só se preenchidos ----- */
{
  const abL=$('#aboutLinks');
  if(abL&&redesHTML.length){abL.innerHTML=redesHTML.join('');abL.hidden=false}
  const nc=String(CONFIG.nomeCompleto||'').trim();
  if(nc){const sn=$('#sobreNome');if(sn)sn.textContent=nc}
  const cid=String(CONFIG.cidade||'').trim(),uf=String(CONFIG.uf||'').trim(),ac=$('#aboutCidade');
  if(ac){if(cid){ac.textContent='Estúdio em '+cid+(uf?', '+uf:'')+(String(CONFIG.atendimento||'').trim()?' · '+String(CONFIG.atendimento).trim():'');ac.hidden=false}else ac.hidden=true}
  const foto=String(CONFIG.foto||'').trim(),pt=$('#portrait');
  if(foto&&pt){
    pt.classList.add('tem-foto');pt.removeAttribute('aria-hidden');
    pt.innerHTML='<img src="'+esc(foto)+'" alt="Foto de '+esc(nc||CONFIG.nome)+'" width="320" height="320" loading="lazy" decoding="async">';
  }
  const cnpj=String(CONFIG.cnpj||'').trim(),fc=$('#footCnpj');
  if(cnpj&&fc){fc.textContent=' · CNPJ '+cnpj;fc.hidden=false}
}
if(chEl)chEl.addEventListener('click',async e=>{
  const b=e.target.closest('[data-copy]');if(!b)return;
  const ok=await copiar(b.dataset.copy);track('clique_email');
  b.lastChild.textContent=ok?'Copiado':'Selecione e copie';
  if(!ok)selecionar(b.parentNode.querySelector('.ch-v'));
});
renderBf();

/* ----- menu no celular ----- */
const bar=$('.bar'),menuBtn=$('#menuBtn');
function fecharMenu(foco){if(!bar.classList.contains('menu-on'))return;bar.classList.remove('menu-on');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-label','Abrir menu');if(foco)menuBtn.focus()}
menuBtn.addEventListener('click',()=>{const on=!bar.classList.contains('menu-on');bar.classList.toggle('menu-on',on);menuBtn.setAttribute('aria-expanded',String(on));menuBtn.setAttribute('aria-label',on?'Fechar menu':'Abrir menu');if(on){const a=$('#nav a');if(a)a.focus()}});
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))fecharMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')fecharMenu(true)});
/* tocar fora do menu fecha */
document.addEventListener('click',e=>{if(!e.target.closest('.bar'))fecharMenu()});

/* ----- da ideia ao site: 9 etapas, o navegador se monta conforme a rolagem ----- */
const bw=$('#bw'),bwLabel=$('#bwLabel'),bwFrame=$('#bwFrame'),passosIdeia=$$('.ideia-step'),bwDots=$$('#bwDots i');
const NOMES_IDEIA=passosIdeia.map(li=>li.querySelector('h3').textContent);
let devManual=false,devTimer=null;
const mmPlayer=window.matchMedia?matchMedia('(max-width: 899px)'):null;
const modoPlayer=()=>!!(mmPlayer&&mmPlayer.matches);
function dispositivo(d,manual){
  if(manual){devManual=true;clearTimeout(devTimer)}
  bwFrame.dataset.dev=d;
  $$('#devSwitch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dev===d)));
}
$('#devSwitch').addEventListener('click',e=>{const b=e.target.closest('button');if(b){dispositivo(b.dataset.dev,true);track('ideia_dispositivo',{dispositivo:b.dataset.dev})}});
function etapaIdeia(n){
  if(bw.dataset.s===String(n))return;
  bw.dataset.s=String(n);
  bw.dataset.fase=n<=3?'rascunho':n===4?'wire':'cor';
  bwLabel.textContent='Etapa '+n+' de 9: '+NOMES_IDEIA[n-1];
  passosIdeia.forEach(li=>{const k=+li.dataset.step;li.classList.toggle('on',k===n);li.dataset.st=k<n?'feito':k===n?'agora':'depois'});
  if(typeof aoMudarEtapa==='function')aoMudarEtapa(n);
  bwDots.forEach((d,i)=>d.classList.toggle('on',i<n));
  if(!devManual){
    clearTimeout(devTimer);
    if(n===7){dispositivo('tablet');devTimer=setTimeout(()=>{if(bw.dataset.s==='7'&&!devManual)dispositivo('mobile')},modoPlayer()?1800:800)}
    else dispositivo('desktop');
  }
}
if('IntersectionObserver' in window){
  const ratios=new Map();
  const ioIdeia=new IntersectionObserver(es=>{
    es.forEach(en=>ratios.set(en.target,en.isIntersecting?en.intersectionRatio:0));
    if(modoPlayer())return;
    if(innerHeight<=1500){porCentro();return}
    let melhor=null,mr=0;
    passosIdeia.forEach(li=>{const r=ratios.get(li)||0;if(r>=mr&&r>0){mr=r;melhor=li}});
    if(melhor)etapaIdeia(+melhor.dataset.step);
  },{threshold:[0,.2,.4,.6,.8,1]});
  passosIdeia.forEach(li=>ioIdeia.observe(li));
}else{etapaIdeia(9)}
let rafIdeia=0;
function porCentro(){
  rafIdeia=0;if(innerHeight>1500||modoPlayer())return;
  const g=$('#ideia').getBoundingClientRect();if(g.bottom<0||g.top>innerHeight)return;
  const alvo=innerHeight*.45;let m=null,md=1e9;
  passosIdeia.forEach(li=>{const r=li.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-alvo);if(d<md){md=d;m=li}});
  if(m)etapaIdeia(+m.dataset.step);
}
addEventListener('scroll',()=>{if(!rafIdeia)rafIdeia=requestAnimationFrame(porCentro)},{passive:true});
if(passosIdeia[0])passosIdeia[0].classList.add('on');
passosIdeia.forEach((li,i)=>{li.dataset.st=i===0?'agora':'depois'});

/* ----- no celular: player com registro de atualizações e rolagem inteligente -----
   Antes, o painel do navegador ficava fixo no topo e ocupava mais da metade da tela,
   enquanto os textos das etapas passavam por baixo dele e a etapa mudava sozinha
   conforme a página rolava. No celular a etapa agora só muda pelos botões ou pelo
   modo automático, e os textos ficam num registro com altura própria. */
const ideiaSec=$('#ideia'),logEl=$('#ideiaSteps'),novoBtn=$('#ideiaNovo'),ctrl=$('#ideiaCtrl'),playBtn=$('#idPlay');
let seguir=true,novos=0,playTimer=null,tocando=false,ideiaVisivel=false,jaTocou=false,pausaToque=0;
const PASSO_MS=5200;
const pertoDoFim=()=>logEl.scrollHeight-logEl.scrollTop-logEl.clientHeight<48;
let rolandoAuto=0;
function irAoFim(suave){rolandoAuto=Date.now()+700;logEl.scrollTo({top:logEl.scrollHeight,behavior:suave&&!reduce?'smooth':'auto'});seguir=true;novos=0;novoBtn.hidden=true;logEl.parentNode.classList.remove('tem-novo')}
function aoMudarEtapa(){
  if(!modoPlayer())return;
  requestAnimationFrame(()=>{
    if(seguir)irAoFim(true);
    else{novos++;novoBtn.hidden=false;logEl.parentNode.classList.add('tem-novo');novoBtn.textContent=(novos>1?novos+' atualizações novas':'Nova atualização')+' ↓'}
  });
}
/* a rolagem feita pelo próprio registro não conta como "o visitante subiu para ler" */
logEl.addEventListener('scroll',()=>{if(!modoPlayer()||Date.now()<rolandoAuto)return;seguir=pertoDoFim();if(seguir){novos=0;novoBtn.hidden=true;logEl.parentNode.classList.remove('tem-novo')}},{passive:true});
novoBtn.addEventListener('click',()=>irAoFim(true));
function etapaAtual(){return +bw.dataset.s||1}
function irEtapa(n){etapaIdeia(Math.max(1,Math.min(9,n)));atualizarCtrl()}
function atualizarCtrl(){
  const n=etapaAtual();
  $('#idAnt').disabled=n<=1;$('#idProx').disabled=n>=9;
  playBtn.setAttribute('aria-pressed',String(tocando));
  playBtn.textContent=tocando?'Pausar':(n>=9?'Montar de novo':(jaTocou?'Continuar':'Montar automaticamente'));
}
function parar(){tocando=false;clearTimeout(playTimer);atualizarCtrl()}
function agendar(){
  clearTimeout(playTimer);if(!tocando)return;
  playTimer=setTimeout(()=>{
    if(!tocando)return;
    if(!ideiaVisivel||document.hidden||Date.now()<pausaToque){agendar();return}
    if(etapaAtual()>=9){parar();return}
    irEtapa(etapaAtual()+1);
    if(etapaAtual()>=9)parar();else agendar();
  },PASSO_MS);
}
function tocar(){
  if(etapaAtual()>=9){devManual=false;irEtapa(1);logEl.scrollTop=0;seguir=true}
  tocando=true;jaTocou=true;atualizarCtrl();agendar();
}
playBtn.addEventListener('click',()=>{tocando?parar():tocar();track('ideia_player',{acao:tocando?'tocar':'pausar'})});
$('#idAnt').addEventListener('click',()=>{parar();seguir=true;irEtapa(etapaAtual()-1)});
$('#idProx').addEventListener('click',()=>{parar();seguir=true;irEtapa(etapaAtual()+1)});
/* quem toca ou rola o registro ganha tempo extra de leitura antes da próxima etapa */
['touchstart','pointerdown','wheel'].forEach(ev=>logEl.addEventListener(ev,()=>{pausaToque=Date.now()+4000},{passive:true}));
if('IntersectionObserver' in window){
  new IntersectionObserver(es=>{es.forEach(en=>{
    ideiaVisivel=en.isIntersecting&&en.intersectionRatio>=.3;
    root.classList.toggle('ideia-foco',en.isIntersecting&&modoPlayer());
    if(ideiaVisivel&&modoPlayer()&&!jaTocou&&!reduce&&root.dataset.motion!=='parado')tocar();
  })},{threshold:[0,.3,.35,.6]}).observe($('.ideia-grid'));
}else ideiaVisivel=true;
function montarPlayer(){
  const on=modoPlayer();
  ideiaSec.classList.toggle('ideia-player',on);ctrl.hidden=!on;
  if(!on){parar();novoBtn.hidden=true;porCentro();return}
  atualizarCtrl();requestAnimationFrame(()=>irAoFim(false));
}
if(mmPlayer&&mmPlayer.addEventListener)mmPlayer.addEventListener('change',montarPlayer);
montarPlayer();
if(bwDots[0])bwDots[0].classList.add('on');

/* ----- lanterna ----- */
const luz=$('.pg-demo.demo-luz');
if(luz){
  const mover=e=>{const r=luz.getBoundingClientRect();luz.classList.add('manual');luz.style.setProperty('--lx',(e.clientX-r.left)+'px');luz.style.setProperty('--ly',(e.clientY-r.top)+'px')};
  luz.addEventListener('pointermove',mover);luz.addEventListener('pointerdown',mover);
  luz.addEventListener('pointerleave',()=>{luz.classList.remove('manual');luz.style.removeProperty('--lx');luz.style.removeProperty('--ly')});
}

/* ----- efeitos ----- */
document.addEventListener('pointermove',e=>{
  const el=e.target.closest&&e.target.closest('[data-spot]');if(!el)return;
  const r=el.getBoundingClientRect();
  el.style.setProperty('--mx',(e.clientX-r.left)+'px');
  el.style.setProperty('--my',(e.clientY-r.top)+'px');
},{passive:true});

const stage=$('#stage'),win=$('#win');
if(stage&&win&&window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    win.style.setProperty('--ry',(x*16-4).toFixed(2)+'deg');
    win.style.setProperty('--rx',(-y*12+3).toFixed(2)+'deg');
  });
  stage.addEventListener('pointerleave',()=>{win.style.removeProperty('--ry');win.style.removeProperty('--rx')});
}

/* ----- botão flutuante do WhatsApp (só no celular; o CSS esconde no computador) -----
   Aparece depois da primeira tela e some quando os pacotes, o contato ou o rodapé
   estão na tela, e no Laboratório. */
const dock=$('#dock');
dock.inert=true;
let passou=false,noFim=false,noLab=false;
function mostrarDock(){const on=passou&&!noFim&&!noLab;dock.dataset.show=String(on);dock.inert=!on}
const aoLab=on=>{
  noLab=on;mostrarDock();
  /* ao sair do Laboratório, o Studio fecha junto */
  if(!on){const tw=$('#tweak'),f=$('#stFechar');if(tw&&!tw.hidden&&f)f.click()}
};
if('IntersectionObserver' in window){
  new IntersectionObserver(es=>{
    const en=es[0];
    passou=!en.isIntersecting&&en.boundingClientRect.top<0;
    mostrarDock();
  }).observe($('.hero'));
  const fim={};
  const obsFim=new IntersectionObserver(es=>{
    es.forEach(en=>{fim[en.target.id]=en.isIntersecting});
    noFim=Object.keys(fim).some(k=>fim[k]);
    mostrarDock();
  });
  ['pkGrid','contato','rodape'].forEach(id=>{const el=document.getElementById(id);if(el)obsFim.observe(el)});
  const live=new IntersectionObserver(es=>es.forEach(en=>en.target.classList.toggle('is-live',en.isIntersecting)));
  $$('[data-live]').forEach(el=>live.observe(el));
}

/* ----- faixa em carrossel quando o movimento automático está desligado ----- */
(function(){
  const mq=$('.marquee'),tr=mq&&$('.track',mq);if(!tr)return;
  const mmR=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  let timer=null,parado=false;
  /* corre sozinha sempre (pedido do Ricardo); só vira lista com setas quando o visitante escolhe "Parado" no Studio */
  const manual=()=>root.dataset.motion==='parado';
  const passo=dir=>{
    const lis=$$('.mq-list:first-child li',tr),x=tr.scrollLeft,fim=tr.scrollWidth-tr.clientWidth-4;
    if(dir>0&&x>=fim){tr.scrollTo({left:0,behavior:'smooth'});return}
    let alvo=dir>0?lis.find(li=>li.offsetLeft>x+4):[...lis].reverse().find(li=>li.offsetLeft<x-4);
    tr.scrollTo({left:alvo?alvo.offsetLeft:(dir>0?fim:0),behavior:'smooth'});
  };
  /* nunca avança sozinha: em modo manual (Parado ou "reduzir animações") só anda pelas setas, pelo teclado ou pelo dedo */
  const auto=()=>{clearInterval(timer)};
  function montar(){
    const on=manual();mq.classList.toggle('mq-manual',on);
    if(on&&!$('.mq-nav',mq)){
      mq.insertAdjacentHTML('beforeend','<div class="mq-nav"><button type="button" class="icon-btn" data-mq="-1" aria-label="Item anterior">‹</button><button type="button" class="icon-btn" data-mq="1" aria-label="Próximo item">›</button></div>');
      tr.setAttribute('tabindex','0');
    }
    if(!on)tr.scrollLeft=0;
    auto();
  }
  mq.addEventListener('click',e=>{const b=e.target.closest('[data-mq]');if(b){passo(+b.dataset.mq);auto()}});
  tr.addEventListener('keydown',e=>{if(!mq.classList.contains('mq-manual'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();passo(e.key==='ArrowRight'?1:-1);auto()}});
  ['pointerenter','focusin','touchstart'].forEach(ev=>mq.addEventListener(ev,()=>{parado=true;clearInterval(timer)},{passive:true}));
  ['pointerleave','focusout'].forEach(ev=>mq.addEventListener(ev,()=>{parado=false;auto()}));
  if(mmR&&mmR.addEventListener)mmR.addEventListener('change',montar);
  new MutationObserver(montar).observe(root,{attributes:true,attributeFilter:['data-motion']});
  montar();
})();

/* ----- faixa que entorta com a velocidade da rolagem ----- */
const mqEl=$('.marquee');
if(mqEl&&!reduce){
  let ultimo=scrollY,sk=0,aplicado=0,rodando=false;
  function entortar(){
    const y=scrollY,v=y-ultimo;ultimo=y;
    const alvo=root.dataset.motion==='completo'?Math.max(-14,Math.min(14,v*.5)):0;
    sk+=(alvo-sk)*.12;
    if(Math.abs(sk-aplicado)>.05){aplicado=sk;mqEl.style.setProperty('--sk',(-sk).toFixed(2)+'deg')}
    if(v===0&&Math.abs(sk)<.05){sk=aplicado=0;mqEl.style.setProperty('--sk','0deg');rodando=false;return}
    requestAnimationFrame(entortar);
  }
  /* só roda enquanto a página está rolando (economiza bateria) */
  addEventListener('scroll',()=>{if(!rodando){rodando=true;requestAnimationFrame(entortar)}},{passive:true});
}

/* ----- faíscas ao clicar ----- */
document.addEventListener('pointerdown',e=>{
  if(reduce||root.dataset.motion!=='completo'||root.dataset.micro==='off'||root.dataset.leitura==='on')return;
  const t=e.target&&e.target.closest&&e.target.closest('.btn,.fchip,.opt,.sw,.dk,.icon-btn,.mini-btn');if(!t)return;
  const cores=['var(--a1)','var(--a2)','var(--a3)'];
  for(let i=0;i<14;i++){
    const s=document.createElement('i'),a=Math.random()*6.2832,d=40+Math.random()*60;
    s.className='spark-b';
    s.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;--dx:'+(Math.cos(a)*d).toFixed(0)+'px;--dy:'+(Math.sin(a)*d).toFixed(0)+'px;--c:'+cores[i%3];
    document.body.appendChild(s);setTimeout(()=>s.remove(),750);
  }
},{passive:true});

/* ----- texto que se decodifica ----- */
const GLY='!<>-_/[]{}=+*^?#01ABCDEFXYZ';
/* só no computador: no celular, reescrever o título a cada quadro atrasa a primeira tela pronta (LCP) e pesa no aparelho */
const ponteiroFino=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);
function scramble(el){
  if(!el||reduce||!ponteiroFino||root.dataset.motion==='parado'||el.dataset.sc)return;
  el.dataset.sc='1';
  const txt=el.textContent,n=txt.length,fim=Array.from(txt,(c,i)=>6+Math.floor(Math.random()*16)+i);
  let f=0;el.setAttribute('aria-label',txt);
  (function passo(){
    let out='',ok=0;
    for(let i=0;i<n;i++){const c=txt[i];if(c===' '||f>=fim[i]){out+=c;ok++}else out+=GLY[Math.floor(Math.random()*GLY.length)]}
    el.textContent=out;f++;
    if(ok<n)requestAnimationFrame(passo);else el.removeAttribute('aria-label');
  })();
}
if(!reduce&&'IntersectionObserver' in window){
  const ioT=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){scramble(en.target);ioT.unobserve(en.target)}}),{rootMargin:'0px 0px -15% 0px'});
}

/* ----- abertura: curta e dá para pular ----- */
const intro=$('#intro');
if(intro&&root.classList.contains('intro-on')){
  const nIntro=$('#introNum'),bar0=$('#introBar'),t0=performance.now(),D=850;let fim=false;
  const acabar=()=>{if(fim)return;fim=true;intro.classList.add('done');setTimeout(()=>{root.classList.remove('intro-on');scramble($('.grad'))},200);setTimeout(()=>intro.remove(),1100)};
  intro.addEventListener('click',acabar);addEventListener('keydown',acabar,{once:true});
  (function tick(t){
    if(fim)return;
    const p=Math.min(1,Math.max(0,(t-t0)/D)),v=Math.round((1-Math.pow(1-p,3))*100);
    nIntro.textContent=String(v).padStart(3,'0');bar0.style.setProperty('--p',v+'%');
    if(p<1)requestAnimationFrame(tick);else acabar();
  })(t0);
}else{if(intro)intro.remove();scramble($('.grad'))}

/* ----- partículas: formam o R no topo e se soltam quando você desce ----- */
const cv=$('#heroFx'),stageEl=$('#stage');
if(cv&&cv.getContext){
  const ctx=cv.getContext('2d'),probe=$('#fxProbe'),mouse={x:-9999,y:-9999};
  const mob=!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);
  const NR=mob?90:160,NL=mob?20:45;
  let W=0,H=0,pts=[],c1='#22b8cf',c2='#4c6ef5',formou=false;
  function amostrarR(){
    if(!stageEl)return [];
    const r=stageEl.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);
    if(w<60||h<60)return [];
    const oc=document.createElement('canvas');oc.width=w;oc.height=h;
    const o=oc.getContext('2d'),fam=(getComputedStyle(root).getPropertyValue('--font-display')||'sans-serif').trim();
    const fs=Math.min(h*.92,w*1.05);
    o.font='800 '+fs+'px '+fam;o.textAlign='center';o.textBaseline='middle';o.fillText('R',w/2,h/2+fs*.04);
    const d=o.getImageData(0,0,w,h).data,out=[],passo=Math.max(3,Math.round(fs/60));
    for(let y=0;y<h;y+=passo)for(let x=0;x<w;x+=passo)if(d[(y*w+x)*4+3]>140)out.push([x,y]);
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=out[i];out[i]=out[j];out[j]=t}
    return out.slice(0,NR);
  }
  function tamanho(){
    const dpr=Math.min(window.devicePixelRatio||1,mob?1.5:2);W=innerWidth;H=Math.min(innerHeight,1600);
    cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    const alvos=amostrarR(),n=alvos.length+NL,novos=[];
    for(let i=0;i<n;i++){
      const p=pts[i]||{x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,r:Math.random()*1.4+.8};
      p.alvo=alvos[i]||null;novos.push(p);
    }
    pts=novos;
  }
  function cores(){const cs=getComputedStyle(probe);c1=cs.color;c2=cs.borderTopColor}
  let tr=null;const refazer=()=>{clearTimeout(tr);tr=setTimeout(tamanho,250)};
  tamanho();cores();addEventListener('resize',refazer);
  /* a cor só muda quando o tema, a paleta ou o estilo mudam: escuta o <html> em vez de consultar a cada 400 ms */
  new MutationObserver(cores).observe(root,{attributes:true});
  if(window.matchMedia){const mqE=matchMedia('(prefers-color-scheme: dark)');if(mqE.addEventListener)mqE.addEventListener('change',cores)}
  setInterval(cores,3000);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refazer);
  new MutationObserver(()=>setTimeout(refazer,350)).observe(root,{attributes:true,attributeFilter:['data-font']});
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){mouse.x=mouse.y=-9999}});
  document.documentElement.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-9999});
  let fr=0,limpo=false;
  (function quadro(){
    if(reduce||root.dataset.bg!=='particulas'||root.dataset.motion==='parado'||root.dataset.leitura==='on'||root.dataset.desempenho==='economico'){if(!limpo){ctx.clearRect(0,0,W,H);limpo=true}root.classList.remove('r-live');setTimeout(quadro,500);return}
    limpo=false;
    const sr=stageEl?stageEl.getBoundingClientRect():{top:0,left:0,bottom:0},formar=!!stageEl&&sr.bottom>40&&sr.top<Math.min(H,innerHeight)-40;
    root.classList.toggle('r-live',formar&&pts.some(p=>p.alvo));
    if(formou&&!formar){for(const p of pts){if(p.alvo){const a=Math.random()*6.2832,f=3+Math.random()*5;p.vx+=Math.cos(a)*f;p.vy+=Math.sin(a)*f}}}
    formou=formar;
    for(const p of pts){
      if(formar&&p.alvo){p.vx+=(sr.left+p.alvo[0]-p.x)*.014;p.vy+=(sr.top+p.alvo[1]-p.y)*.014;p.vx*=.84;p.vy*=.84}
      else{p.vx+=(Math.random()-.5)*.04;p.vy+=(Math.random()-.5)*.04;const v=Math.hypot(p.vx,p.vy);if(v>.7){p.vx*=.965;p.vy*=.965}}
      const dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy;
      if(d2<14400){const d=Math.sqrt(d2)||1,f=(120-d)/120*(formar?4:1.4);p.vx+=dx/d*f;p.vy+=dy/d*f}
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0){p.x=0;p.vx=Math.abs(p.vx)}if(p.x>W){p.x=W;p.vx=-Math.abs(p.vx)}
      if(p.y<0){p.y=0;p.vy=Math.abs(p.vy)}if(p.y>H){p.y=H;p.vy=-Math.abs(p.vy)}
    }
    /* no celular o movimento segue a 60 quadros por segundo e o desenho sai a 30: metade do custo, o mesmo efeito */
    if(mob&&(fr++&1)){requestAnimationFrame(quadro);return}
    ctx.clearRect(0,0,W,H);
    ctx.lineWidth=1;ctx.strokeStyle=c1;
    for(let i=0;i<pts.length;i++){
      const a=pts[i];
      for(let j=i+1;j<pts.length;j++){
        const b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy,L2=(a.alvo&&b.alvo)?2116:12100;
        if(d2<L2){ctx.globalAlpha=(1-d2/L2)*.45;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
    }
    ctx.strokeStyle=c2;
    for(const a of pts){const mx=a.x-mouse.x,my=a.y-mouse.y,m2=mx*mx+my*my;if(m2<32400){ctx.globalAlpha=(1-m2/32400)*.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}}
    ctx.fillStyle=c1;
    for(const p of pts){const f=p.alvo&&formar;ctx.globalAlpha=f?.95:.7;ctx.beginPath();ctx.arc(p.x,p.y,f?p.r+.6:p.r,0,6.2832);ctx.fill()}
    ctx.globalAlpha=1;
    requestAnimationFrame(quadro);
  })();
}

/* ----- botões magnéticos e cartões 3D (o cursor personalizado saiu a pedido do Ricardo) -----
   seguem ativos com "reduzir animações" do sistema; param quando o visitante escolhe "Parado" no Studio */
if(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let x=-100,y=-100,mag=null,tilt=null;
  document.addEventListener('pointermove',e=>{
    x=e.clientX;y=e.clientY;
    if(root.dataset.motion==='parado'||root.dataset.hover3d==='off'||root.dataset.leitura==='on'){if(mag){mag.style.translate='';mag=null}if(tilt){tilt.style.transform='';tilt=null}return}
    const t=e.target&&e.target.closest?e.target:null;if(!t)return;
    const b=t.closest('.btn');
    if(mag&&mag!==b){mag.style.translate='';mag=null}
    if(b){const r=b.getBoundingClientRect();b.style.translate=((x-r.left-r.width/2)*.25).toFixed(1)+'px '+((y-r.top-r.height/2)*.35).toFixed(1)+'px';mag=b}
    const c=t.closest('.card,.svc,.lab-card,.pk');
    if(tilt&&tilt!==c){tilt.style.transform='';tilt=null}
    if(c){const r=c.getBoundingClientRect(),px=(x-r.left)/r.width-.5,py=(y-r.top)/r.height-.5;/* inclinação suave: cartões grandes giravam demais com o mesmo ângulo dos pequenos */
    const k=Math.min(1,320/Math.max(r.width,r.height));c.style.transform='perspective(2200px) rotateX('+(-py*4*k).toFixed(2)+'deg) rotateY('+(px*5*k).toFixed(2)+'deg) translateY(-3px)';tilt=c}
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{x=y=-100;if(mag){mag.style.translate='';mag=null}if(tilt){tilt.style.transform='';tilt=null}});
}

/* ----- revelação conforme a rolagem ----- */
addEventListener('scroll',function pin(){if(scrollY>40){root.classList.add('pin-ok');removeEventListener('scroll',pin)}},{passive:true});
if(!reduce&&'IntersectionObserver' in window){
  root.classList.add('rv-on');
  const alvo=new Map();
  const rvIO=new IntersectionObserver(es=>es.forEach(en=>{
    if(!en.isIntersecting)return;
    rvIO.unobserve(en.target);
    (alvo.get(en.target)||[en.target]).forEach(el=>{
      el.classList.add('in');
      /* o que está dentro de uma caixa revelada por máscara não pode ser observado sozinho: revela junto */
      if(el.dataset.rv==='curtain'||el.dataset.rv==='circle')el.querySelectorAll('[data-rv]').forEach(d=>{d.classList.add('in');rvIO.unobserve(d)});
      if(el.classList.contains('card')){const d=parseFloat(el.style.getPropertyValue('--d'))||0;setTimeout(()=>el.classList.add('pronto'),700+d)}
    });
  }),{rootMargin:'0px 0px -10% 0px',threshold:.08});
  const marcar=(sel,tipo,passo)=>$$(sel).forEach(el=>{
    if(el.dataset.rv)return;
    const irm=Array.from(el.parentNode.children).filter(x=>x.matches(sel));
    el.dataset.rv=tipo;el.style.setProperty('--d',(Math.min(irm.indexOf(el),3)*Math.min(passo||0,60))+'ms');
    const obs=(tipo==='circle'||tipo==='curtain')?el.parentNode:el;
    if(obs!==el){if(!alvo.has(obs))alvo.set(obs,[]);alvo.get(obs).push(el)}
    rvIO.observe(obs);
  });
  const tudo=()=>{
    marcar('.sec-head,.lab-head','up',0);
    marcar('.card','tilt',140);
    marcar('.tile','up',0);
    marcar('.svc','circle',150);
    marcar('.step','zoom',140);
    marcar('.lab-card','tilt',120);
    marcar('.portrait','zoom',0);
    marcar('.about-text>p,.about-text>.d-h,.about-text .ticks li','up',60);
    marcar('.contact','curtain',0);
    marcar('.ideia-step','up',0);
    marcar('.pk','tilt',110);
    marcar('.valor,.calc,.proc-aside,.faq-i','up',70);
    marcar('.trust','up',0);
    marcar('.pg-card','up',60);
    marcar('.mt,.dev-switch','up',0);
    marcar('.next','up',0);
    marcar('.vitrine,.pj,.tl,.ds,.rl,.labs-nav','up',0);
  };
  tudo();fxHook=tudo;
}

$('#ano').textContent=new Date().getFullYear();

/* ----- primeira tela e título: mudam sozinhos quando preço, prazo e cidade forem preenchidos ----- */
{
  const cid=String(CONFIG.cidade||'').trim();
  if(cid)document.title='Criação de sites para pequenos negócios em '+cid+' | '+(CONFIG.marca||'Richards');
  const preco=valorBRL(CONFIG.precoEssencial),prazo=String(CONFIG.prazoEssencial||'').trim();
  if(preco&&prazo){
    const h1=$('#h1'),lead=$('#heroLead'),cta=$('#heroCta');
    if(h1)h1.innerHTML='Seu site no ar a partir de '+esc(prazo)+', com <em class="grad ac">preço fechado</em> antes de começar.';
    if(lead)lead.textContent='Fazemos sites para clínicas, restaurantes, salões, escritórios e autônomos, a partir de '+preco+'. Você aprova cada etapa e fala direto com a gente.';
    if(cta){const t=cta.querySelector('.wa-txt');if(t)t.textContent='Pedir orçamento no WhatsApp';prepararWa(cta,WA_MSGS.orcamento(cta))}
  }else{
    /* sem preço e prazo no CONFIG: volta ao texto neutro (o HTML já vem com a versão com preço, para não pular na tela) */
    const h1=$('#h1'),lead=$('#heroLead'),cta=$('#heroCta');
    if(h1)h1.innerHTML='Um site que faz o cliente <em class="grad ac">te chamar</em> no WhatsApp.';
    if(lead)lead.textContent='Criamos o site do seu negócio do zero, bonito no celular, fácil de entender e com o botão de contato sempre à mão. Você recebe valor e prazo antes de começar e aprova cada etapa.';
    if(cta){const t=cta.querySelector('.wa-txt');if(t)t.textContent='Chamar no WhatsApp';prepararWa(cta,WA_MSGS.orcamento(cta))}
  }
}
const tituloBase=document.title;
/* animações sem fim só rodam na parte da página que está na tela (economiza bateria) */
if('IntersectionObserver' in window){const ioAnim=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('anim-fora',!e.isIntersecting)),{rootMargin:'100px'});$$('main section,.marquee,.foot').forEach(el=>ioAnim.observe(el))}
window.R={$,$$,esc,root,reduce,observarCapas,carregarFonte,setHue,track,iniciarBriefing,briefingRapido,copiar,selecionar,ICON,PALETAS,capaHTML,abrirCase:abrir,abrirDemo,linkWhatsApp,aoLab,tituloBase};
/* =====================================================================
   DEMONSTRAÇÃO NAVEGÁVEL DO AI JOB HUNTER (dentro do case; veio do experiencias.js)
   ===================================================================== */
const VAGAS=[
  {cargo:'Desenvolvedor front-end',emp:'Empresa fictícia A',loc:'Híbrido',ats:86},
  {cargo:'Analista de suporte web',emp:'Empresa fictícia B',loc:'Remoto',ats:72},
  {cargo:'Estágio em desenvolvimento',emp:'Empresa fictícia C',loc:'Presencial',ats:91}
];
const mov=()=>!reduce&&root.dataset.motion!=='parado'&&root.dataset.leitura!=='on';
R.iniciarSwipe=function(box){
  if(!box)return;
  let i=0;const salvas=[];
  function desenhar(){
    if(i>=VAGAS.length){
      box.innerHTML='<div class="swd-fim"><b>Fim das vagas de exemplo</b><p>'+(salvas.length?'Você guardou: '+esc(salvas.join(', '))+'.':'Você não guardou nenhuma vaga.')+'</p><button type="button" class="mini-btn" id="swRe">Ver de novo</button></div>';
      return;
    }
    const v=VAGAS[i];
    box.innerHTML='<div class="swd-card" id="swCard" tabindex="0" aria-label="Vaga de exemplo: '+esc(v.cargo)+'"><span class="swd-tag">Vaga de exemplo '+(i+1)+' de '+VAGAS.length+'</span><b>'+esc(v.cargo)+'</b><span>'+esc(v.emp)+' · '+esc(v.loc)+'</span><span class="swd-ats" style="--p:'+v.ats+'"><u>'+v.ats+'%</u> compatível</span></div>'+
      '<div class="swd-bt"><button type="button" class="btn btn-ghost btn-sm" data-sw="nao">Ignorar</button><button type="button" class="btn btn-primary btn-sm" data-sw="sim">Quero esta</button></div><p class="swd-dica">Arraste o cartão para os lados ou use os botões.</p>';
    const c=$('#swCard',box);let x0=null;
    c.addEventListener('pointerdown',e=>{x0=e.clientX;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;c.style.translate=dx+'px 0';c.style.rotate=(dx/14)+'deg'});
    c.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>80)decidir(dx>0);else{c.style.translate='';c.style.rotate=''}});
    c.addEventListener('keydown',e=>{if(e.key==='ArrowRight')decidir(true);if(e.key==='ArrowLeft')decidir(false)});
  }
  function decidir(sim){
    const c=$('#swCard',box);
    if(sim)salvas.push(VAGAS[i].cargo);
    if(c&&mov()){c.style.transition='translate .35s,rotate .35s,opacity .35s';c.style.translate=(sim?420:-420)+'px 0';c.style.rotate=(sim?18:-18)+'deg';c.style.opacity='0';setTimeout(()=>{i++;desenhar()},300)}
    else{i++;desenhar()}
    track('case_demo');
  }
  box.onclick=e=>{const b=e.target.closest('[data-sw]');if(b)decidir(b.dataset.sw==='sim');if(e.target.closest('#swRe')){i=0;salvas.length=0;desenhar()}};
  desenhar();
};
})();
