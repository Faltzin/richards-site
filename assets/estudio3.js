/* =====================================================================
   RICHARDS 3.0: Showcase imersivo, Project Journey, Transformation Lab,
   Design System Explorer e Responsive Lab.
   ===================================================================== */
(function(){
'use strict';
const R=window.R;if(!R)return;
const {$,$$,esc,root,track}=R;
const movimento=()=>!R.reduce&&root.dataset.motion!=='parado'&&root.dataset.leitura!=='on'&&root.dataset.desempenho!=='economico';
/* o que responde ao mouse não depende do "reduzir animações" do sistema: só do Studio */
const movMouse=()=>root.dataset.motion!=='parado'&&root.dataset.leitura!=='on'&&root.dataset.desempenho!=='economico';

/* ---------- 1. SHOWCASE IMERSIVO ---------- */
(function(){
  const stage=$('#scStage');if(!stage)return;
  /* inclinação fixa dos aparelhos (o controle "Ângulo 3D" saiu da página) */
  const d3=$('#sc3d'),ang={value:14};let i=0;
  const dots=$('#scDots');
  function mostrar(n){
    i=(n+PROJETOS.length)%PROJETOS.length;const p=PROJETOS[i];
    $('#scN').textContent=String(i+1).padStart(2,'0')+' / '+String(PROJETOS.length).padStart(2,'0');
    $('#scTitulo').textContent=p.titulo;
    $('#scCat').textContent=(p.categoria||'')+' · '+p.status;
    $('#scTexto').textContent=p.curta;
    $('#scLap').innerHTML=R.capaHTML(p);$('#scTab').innerHTML=R.capaHTML(p,'cel');$('#scCel').innerHTML=R.capaHTML(p,'cel');
    const ss=$('#scSite');if(ss)ss.hidden=!p.site;
    dots.innerHTML=PROJETOS.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('');
    stage.classList.remove('troca');void stage.offsetWidth;if(movimento())stage.classList.add('troca');
  }
  function girar(rx,ry){d3.style.transform='rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)'}
  const base=()=>{const a=+ang.value;girar(a*.35,-a)};
  stage.addEventListener('pointermove',e=>{
    if(!movMouse())return;const r=stage.getBoundingClientRect(),a=+ang.value;
    /* gira pouco em volta da posição de repouso: os aparelhos não invadem o texto nem as setas */
    girar(a*.35+((e.clientY-r.top)/r.height-.5)*-a*.35,-a+((e.clientX-r.left)/r.width-.5)*a*.7);
  });
  stage.addEventListener('pointerleave',base);
  $$('input[name="scFoco"]').forEach(x=>x.addEventListener('change',()=>{stage.dataset.foco=x.value}));
  $('#scPrev').addEventListener('click',()=>mostrar(i-1));
  $('#scNext').addEventListener('click',()=>mostrar(i+1));
  $('#scAbrir').addEventListener('click',e=>{track('showcase_abrir',{projeto:PROJETOS[i].id});R.abrirCase(PROJETOS[i].id,e.currentTarget)});
  const scSite=$('#scSite');
  if(scSite)scSite.addEventListener('click',e=>{const p=PROJETOS[i];if(p.site&&R.abrirDemo)R.abrirDemo(p.site,e.currentTarget)});
  mostrar(0);base();
})();

/* ---------- 2. PROJECT JOURNEY ---------- */
(function(){
  const lista=$('#pjLista');if(!lista)return;
  const ETAPAS=[
    ['Solicitação inicial','Você','Você envia a mensagem pelo briefing ou pelo canal que preferir.','Sua ideia registrada'],
    ['Briefing','Juntos','Conversamos sobre objetivo, público, referências e o que o site precisa fazer.','Resumo do que foi combinado'],
    ['Planejamento','Equipe Richards','Definimos páginas, recursos, valor e prazo numa proposta.','Proposta para você aprovar'],
    ['Protótipo','Equipe Richards','Montamos a estrutura navegável, ainda sem o visual final.','Link do protótipo'],
    ['Desenvolvimento','Equipe Richards','Aplicamos identidade, textos e código feito para o projeto.','Versão de teste on-line'],
    ['Revisão','Você','Você navega, comenta e pede ajustes dentro do escopo combinado.','Lista de ajustes'],
    ['Aprovação','Você','Você aprova a versão final antes de ela ir ao ar.','Versão final aprovada'],
    ['Publicação','Equipe Richards','Colocamos o site no ar no seu domínio e conferimos tudo funcionando.','Site publicado'],
    ['Suporte','Juntos','Quando contratado, cuidamos de correções, atualizações e melhorias.','Acompanhamento contínuo']
  ];
  let atual=4,aberta=4;
  function desenhar(){
    lista.innerHTML=ETAPAS.map((e,k)=>{
      const st=k<atual?'feito':k===atual?'agora':'depois';
      return '<li class="pj-i" data-st="'+st+'"><button type="button" class="pj-b" aria-expanded="'+(k===aberta)+'" aria-controls="pj-d-'+k+'" data-k="'+k+'"><span class="pj-n">'+(k+1)+'</span><span class="pj-t">'+esc(e[0])+'</span><span class="pj-s">'+(st==='feito'?'Concluída':st==='agora'?'Em andamento':'A seguir')+'</span></button>'+
        '<div class="pj-d" id="pj-d-'+k+'"'+(k===aberta?'':' hidden')+'><p>'+esc(e[2])+'</p><p class="pj-meta"><b>Quem age:</b> '+esc(e[1])+' · <b>Entrega:</b> '+esc(e[3])+'</p><button type="button" class="mini-btn" data-marcar="'+k+'">Simular projeto nesta etapa</button></div></li>';
    }).join('');
    $('#pjFill').style.width=(atual/(ETAPAS.length-1)*100)+'%';
    const e=ETAPAS[atual],prox=ETAPAS[atual+1];
    $('#pjCard').innerHTML='<p class="pj-k">Projeto de exemplo</p><b class="pj-nome">Site da Clínica Exemplo</b><span class="pj-chip">Etapa '+(atual+1)+' de 9: '+esc(e[0])+'</span>'+
      '<dl><dt>O que está acontecendo</dt><dd>'+esc(e[2])+'</dd><dt>Próximo passo</dt><dd>'+(prox?esc(prox[0])+' ('+esc(prox[1])+')':'Projeto concluído')+'</dd></dl>'+
      '<p class="pj-aviso">Demonstração com projeto fictício.</p><a class="pg-cta" href="#contato" data-brief="" data-track="cta_jornada">Começar o meu projeto</a>';
  }
  lista.addEventListener('click',e=>{
    const m=e.target.closest('[data-marcar]');if(m){atual=+m.dataset.marcar;desenhar();track('jornada_uso');return}
    const b=e.target.closest('.pj-b');if(!b)return;const k=+b.dataset.k;aberta=aberta===k?-1:k;desenhar();
    const nb=$('.pj-b[data-k="'+k+'"]',lista);if(nb)nb.focus();
  });
  desenhar();
})();

/* ---------- 3. TRANSFORMATION LAB ---------- */
(function(){
  const palco=$('#tlPalco');if(!palco)return;
  const T={
    organizacao:['Dez links no menu, com páginas como "Missão", "Visão" e "Links". O visitante não sabe por onde começar.','Três caminhos claros, Especialidades, Convênios e Contato, e um botão de agendar sempre à vista.'],
    hierarquia:['"Seja bem vindo!" é o maior texto da página e não diz nada. A ação principal é um link escondido.','O título diz o que a clínica oferece e o botão de agendar é o elemento mais forte da tela.'],
    tipografia:['Fonte de jornal antiga, tamanhos parecidos e um bloco de texto corrido difícil de ler.','Uma família moderna, poucos tamanhos bem definidos e frases curtas.'],
    cores:['Faixa vermelha piscante, texto cinza sobre cinza e cores sem relação com a marca.','Uma cor principal para ações, fundo claro e contraste suficiente para ler sem esforço.'],
    espacamento:['Tudo encostado: texto, imagens e links disputam o mesmo espaço.','Respiro entre blocos, alinhamento consistente e agrupamento do que é parecido.'],
    responsividade:['Menu em uma linha só e fotos em quatro colunas fixas: no celular, tudo fica minúsculo ou sai da tela.','Menu que vira botão, cartões que se reorganizam e textos que mantêm o tamanho de leitura.'],
    experiencia:['Para marcar consulta, é preciso ligar em horário comercial. O site não ajuda o visitante a agir.','Agendamento on-line em destaque e informações que respondem às dúvidas antes da ligação.']
  };
  const tabs=$$('#tlTabs [role="tab"]');
  function asp(k,foco){
    palco.dataset.asp=k;$('#tlProb').textContent=T[k][0];$('#tlSol').textContent=T[k][1];
    tabs.forEach(t=>{const on=t.dataset.a===k;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;if(on&&foco)t.focus()});
  }
  $('#tlTabs').addEventListener('click',e=>{const t=e.target.closest('[role="tab"]');if(t){asp(t.dataset.a);track('transformacao_uso')}});
  $('#tlTabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const k=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');const n=(k+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;asp(tabs[n].dataset.a,true)});
  $$('input[name="tlModo"]').forEach(x=>x.addEventListener('change',()=>{palco.dataset.modo=x.value}));
  $('#tlPos').addEventListener('input',e=>palco.style.setProperty('--pos',e.target.value+'%'));
  palco.addEventListener('pointerdown',e=>{
    if(palco.dataset.modo!=='comparar')return;
    const mover=ev=>{const r=palco.getBoundingClientRect(),v=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));palco.style.setProperty('--pos',v+'%');$('#tlPos').value=Math.round(v)};
    mover(e);palco.setPointerCapture(e.pointerId);palco.onpointermove=mover;palco.onpointerup=()=>{palco.onpointermove=null};
  });
  asp('organizacao');
})();

/* ---------- 4. DESIGN SYSTEM EXPLORER ---------- */
(function(){
  const tabsEl=$('#dsTabs'),painel=$('#dsPainel');if(!tabsEl)return;
  const SPIN='<i class="ds-spin" aria-hidden="true"></i>';
  const C=[
    ['botoes','Botões',()=>'<div class="ds-row"><button class="btn btn-primary" type="button">Principal</button><button class="btn btn-ink" type="button">Escuro</button><button class="btn btn-ghost" type="button">Contorno</button><button class="btn btn-primary" type="button" disabled>Desabilitado</button><button class="btn btn-primary" type="button" id="dsLoad">Enviar</button></div><p class="ds-nota">Clique em "Enviar" para ver o estado de carregamento. O botão desabilitado não responde ao clique.</p>'],
    ['campos','Campos e formulário',()=>'<form class="ds-form" id="dsForm" novalidate><div class="bf-f"><label for="dsNome">Nome</label><input id="dsNome" type="text" placeholder="Seu nome" autocomplete="off"></div><div class="bf-f"><label for="dsMail">E-mail</label><input id="dsMail" type="email" placeholder="voce@exemplo.com.br" aria-describedby="dsMailMsg" autocomplete="off"><small class="ds-msg" id="dsMailMsg"></small></div><div class="bf-f"><label for="dsDes">Campo desabilitado</label><input id="dsDes" type="text" value="Não editável" disabled></div><label class="sw-tg" for="dsAceite"><input type="checkbox" id="dsAceite"><span>Quero receber a proposta por e-mail</span></label><button class="btn btn-primary" type="submit">Validar formulário</button><p class="ds-ok" id="dsOk" role="status"></p></form>'],
    ['cards','Cartões',()=>'<div class="ds-cards"><article class="ds-card"><span class="ds-badge">Novo</span><b>Card simples</b><p>Título, texto e uma ação.</p><a href="#componentes" class="ds-link">Ver mais</a></article><article class="ds-card ds-card-img"><i></i><b>Card com imagem</b><p>Imagem no topo e conteúdo abaixo.</p></article><article class="ds-card ds-card-sel" tabindex="0" role="button" aria-pressed="false"><b>Card selecionável</b><p>Clique para marcar e desmarcar.</p></article></div>'],
    ['navegacao','Navegação e menus',()=>'<nav class="ds-crumb" aria-label="Exemplo de trilha"><a href="#componentes">Início</a><span>/</span><a href="#componentes">Serviços</a><span>/</span><b>Sites</b></nav><div class="ds-tabs2" role="tablist" aria-label="Abas de exemplo"><button role="tab" type="button" aria-selected="true" data-t="0">Visão geral</button><button role="tab" type="button" aria-selected="false" data-t="1">Detalhes</button><button role="tab" type="button" aria-selected="false" data-t="2">Histórico</button></div><p class="ds-tabtxt" id="dsTabTxt">Conteúdo da aba Visão geral.</p><div class="ds-menu"><button class="btn btn-ghost btn-sm" type="button" id="dsMenuBtn" aria-expanded="false" aria-controls="dsMenu">Ações ▾</button><ul class="ds-menu-l" id="dsMenu" hidden><li><button type="button">Duplicar</button></li><li><button type="button">Arquivar</button></li><li><button type="button" class="ds-perigo">Excluir</button></li></ul><span class="ds-menu-out" id="dsMenuOut" role="status"></span></div>'],
    ['modal','Modal',()=>'<button class="btn btn-primary" type="button" id="dsModalBtn">Abrir modal de confirmação</button><p class="ds-ok" id="dsModalOut" role="status"></p><dialog class="ds-dlg" id="dsDlg" aria-labelledby="dsDlgT"><h3 id="dsDlgT">Publicar alterações?</h3><p>Esta é uma janela de exemplo. Nada será publicado.</p><div class="ds-row"><button class="btn btn-ghost btn-sm" type="button" value="nao">Cancelar</button><button class="btn btn-primary btn-sm" type="button" value="sim">Publicar</button></div></dialog>'],
    ['tabela','Tabela',()=>'<div class="ds-tab-wrap"><table class="ds-table"><caption>Pedidos de exemplo. Clique nos títulos para ordenar.</caption><thead><tr><th scope="col"><button type="button" data-c="0">Cliente</button></th><th scope="col"><button type="button" data-c="1">Serviço</button></th><th scope="col"><button type="button" data-c="2">Status</button></th></tr></thead><tbody id="dsTbody"></tbody></table></div>'],
    ['alertas','Alertas e badges',()=>'<div class="ds-alerts" id="dsAlerts">'+[['info','Informação','Sua proposta foi gerada.'],['ok','Sucesso','Mensagem copiada.'],['aviso','Atenção','Faltam dados de contato.'],['erro','Erro','Não foi possível enviar. Tente de novo.']].map(a=>'<div class="ds-alert" data-t="'+a[0]+'" role="'+(a[0]==='erro'?'alert':'status')+'"><b>'+a[1]+'</b><span>'+a[2]+'</span><button type="button" class="ds-x" aria-label="Fechar alerta">×</button></div>').join('')+'</div><button class="mini-btn" type="button" id="dsAlertRe">Mostrar alertas de novo</button><div class="ds-row ds-badges"><span class="ds-badge">Novo</span><span class="ds-badge" data-t="ok">No ar</span><span class="ds-badge" data-t="aviso">Em revisão</span><span class="ds-badge" data-t="erro">Atrasado</span><span class="ds-badge" data-t="neutro">Rascunho</span></div>'],
    ['dashboard','Painel de números',()=>'<p class="ds-nota">Números de exemplo, só para demonstrar o componente.</p><div class="ds-kpis">'+[['Contatos no mês','48','+12%',[3,5,4,7,6,9,8]],['Orçamentos','17','+4%',[2,3,3,4,3,5,6]],['Tempo médio de resposta','5 h','−1 h',[8,7,7,6,6,5,5]]].map(k=>'<div class="ds-kpi"><span>'+k[0]+'</span><b>'+k[1]+'</b><em>'+k[2]+'</em>'+spark(k[3])+'</div>').join('')+'</div><div class="ds-prog"><span>Meta do mês</span><div class="ds-pbar" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="Meta do mês"><i style="width:64%"></i></div><b>64%</b></div>'],
    ['estados','Carregando, vazio e erro',()=>'<div class="ds-row">'+['carregando','vazio','erro','pronto'].map((s,k)=>'<button type="button" class="mini-btn'+(k===0?' on':'')+'" data-est="'+s+'">'+({carregando:'Carregando',vazio:'Vazio',erro:'Erro',pronto:'Com dados'})[s]+'</button>').join('')+'</div><div class="ds-estado" id="dsEstado" aria-live="polite"></div>']
  ];
  function spark(v){const m=Math.max(...v),pts=v.map((y,k)=>(k*(100/(v.length-1))).toFixed(1)+','+(30-y/m*26).toFixed(1)).join(' ');return '<svg viewBox="0 0 100 32" class="ds-spark" aria-hidden="true"><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>'}
  const PED=[['Padaria Exemplo','Página para anúncio','No ar'],['Studio Fictício','Portfólio','Em revisão'],['Clínica Exemplo','Site institucional','Em produção'],['Loja Modelo','Manutenção','No ar']];
  let ordem={c:0,asc:true};
  const ESTADOS={
    carregando:'<div class="ds-skel"><i></i><i></i><i></i></div><p class="ds-nota">'+SPIN+' Carregando pedidos…</p>',
    vazio:'<div class="ds-vazio"><b>Nenhum pedido ainda</b><p>Quando um cliente enviar o briefing, ele aparece aqui.</p><button class="btn btn-primary btn-sm" type="button" data-est="pronto">Criar pedido de exemplo</button></div>',
    erro:'<div class="ds-alert" data-t="erro" role="alert"><b>Não foi possível carregar</b><span>A conexão falhou. Seus dados estão seguros.</span></div><button class="btn btn-ghost btn-sm" type="button" data-est="carregando" id="dsRetry">Tentar de novo</button>',
    pronto:'<ul class="al">'+PED.slice(0,3).map(p=>'<li class="al-i"><i aria-hidden="true"></i><span><b>'+p[0]+'</b><small>'+p[1]+'</small></span><em>'+p[2]+'</em></li>').join('')+'</ul>'
  };
  let aba=0,timer=null;
  function tabela(){
    const linhas=PED.slice().sort((a,b)=>a[ordem.c].localeCompare(b[ordem.c],'pt-BR')*(ordem.asc?1:-1));
    $('#dsTbody').innerHTML=linhas.map(l=>'<tr><td>'+esc(l[0])+'</td><td>'+esc(l[1])+'</td><td><span class="ds-badge" data-t="'+(l[2]==='No ar'?'ok':l[2]==='Em revisão'?'aviso':'neutro')+'">'+esc(l[2])+'</span></td></tr>').join('');
    $$('.ds-table th button').forEach(b=>{const th=b.parentNode;th.setAttribute('aria-sort',+b.dataset.c===ordem.c?(ordem.asc?'ascending':'descending'):'none')});
  }
  function estado(s){
    clearTimeout(timer);const alvo=$('#dsEstado');if(!alvo)return;alvo.innerHTML=ESTADOS[s];
    $$('[data-est]',painel).forEach(b=>{if(b.classList.contains('mini-btn'))b.classList.toggle('on',b.dataset.est===s)});
    if(s==='carregando')timer=setTimeout(()=>estado('pronto'),1400);
  }
  function desenhar(){
    clearTimeout(timer);
    tabsEl.innerHTML=C.map((c,k)=>'<button type="button" role="tab" id="ds-t-'+k+'" aria-selected="'+(k===aba)+'" tabindex="'+(k===aba?0:-1)+'">'+c[1]+'</button>').join('');
    painel.setAttribute('aria-labelledby','ds-t-'+aba);painel.innerHTML=C[aba][2]();
    if(C[aba][0]==='tabela')tabela();
    if(C[aba][0]==='estados')estado('carregando');
  }
  tabsEl.addEventListener('click',e=>{const b=e.target.closest('[role="tab"]');if(!b)return;aba=+b.id.split('-').pop();desenhar();$('#ds-t-'+aba).focus();track('componentes_uso')});
  tabsEl.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;aba=(aba+(e.key==='ArrowRight'?1:-1)+C.length)%C.length;desenhar();$('#ds-t-'+aba).focus()});
  painel.addEventListener('click',e=>{
    const t=e.target;
    if(t.closest('#dsLoad')){const b=t.closest('#dsLoad');if(b.disabled)return;b.disabled=true;b.innerHTML=SPIN+' Enviando…';setTimeout(()=>{b.innerHTML='Enviado ✓';setTimeout(()=>{b.disabled=false;b.textContent='Enviar'},1400)},1400)}
    const sel=t.closest('.ds-card-sel');if(sel){const on=sel.getAttribute('aria-pressed')!=='true';sel.setAttribute('aria-pressed',String(on))}
    const tb=t.closest('.ds-tabs2 [role="tab"]');if(tb){$$('.ds-tabs2 [role="tab"]',painel).forEach(x=>x.setAttribute('aria-selected',String(x===tb)));$('#dsTabTxt').textContent='Conteúdo da aba '+tb.textContent+'.'}
    if(t.closest('#dsMenuBtn')){const m=$('#dsMenu'),b=$('#dsMenuBtn');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));if(!m.hidden)$('button',m).focus()}
    const mi=t.closest('#dsMenu button');if(mi){$('#dsMenu').hidden=true;$('#dsMenuBtn').setAttribute('aria-expanded','false');$('#dsMenuOut').textContent='Ação escolhida: '+mi.textContent;$('#dsMenuBtn').focus()}
    if(t.closest('#dsModalBtn')){const d=$('#dsDlg');if(d.showModal)d.showModal();else d.setAttribute('open','')}
    const dv=t.closest('#dsDlg button');if(dv){$('#dsDlg').close();$('#dsModalOut').textContent=dv.value==='sim'?'Você escolheu Publicar (exemplo).':'Você cancelou.';$('#dsModalBtn').focus()}
    const th=t.closest('.ds-table th button');if(th){const c=+th.dataset.c;ordem={c,asc:ordem.c===c?!ordem.asc:true};tabela()}
    const x=t.closest('.ds-x');if(x){x.parentNode.remove()}
    if(t.closest('#dsAlertRe')){const a=aba;desenhar();aba=a}
    const es=t.closest('[data-est]');if(es)estado(es.dataset.est);
  });
  painel.addEventListener('keydown',e=>{
    const sel=e.target.closest('.ds-card-sel');if(sel&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel.click()}
    if(e.key==='Escape'&&$('#dsMenu')&&!$('#dsMenu').hidden){$('#dsMenu').hidden=true;$('#dsMenuBtn').setAttribute('aria-expanded','false');$('#dsMenuBtn').focus()}
  });
  painel.addEventListener('input',e=>{if(e.target.id==='dsMail'){const v=e.target.value,ok=!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);e.target.setAttribute('aria-invalid',String(!ok));$('#dsMailMsg').textContent=ok?'':'Confira o e-mail: falta o @ ou o domínio.'}});
  painel.addEventListener('submit',e=>{
    e.preventDefault();const n=$('#dsNome'),m=$('#dsMail'),out=$('#dsOk');
    if(!n.value.trim()){n.setAttribute('aria-invalid','true');n.focus();out.textContent='Preencha o nome.';out.dataset.t='erro';return}
    n.removeAttribute('aria-invalid');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value)){m.setAttribute('aria-invalid','true');m.focus();out.textContent='Informe um e-mail válido.';out.dataset.t='erro';return}
    out.textContent='Tudo certo! Formulário válido (nada foi enviado).';out.dataset.t='ok';
  });
  desenhar();
})();

/* ---------- 5. RESPONSIVE LAB ---------- */
(function(){
  const area=$('#rlArea'),win=$('#rlWin'),site=$('#rlSite'),w=$('#rlW');if(!area)return;
  const NOME=v=>v>=1200?'Computador':v>=900?'Notebook':v>=600?'Tablet':'Celular';
  const NOTAS={
    Computador:['Menu completo com todos os links','Título e imagem lado a lado','Quatro cartões em uma linha','Rodapé em três colunas'],
    Notebook:['Menu completo, com menos espaço entre os links','Título e imagem lado a lado, imagem menor','Cartões em duas linhas de dois','Rodapé em três colunas'],
    Tablet:['Links somem e o menu vira um botão','Título acima da imagem','Cartões em duas colunas','Rodapé em duas colunas'],
    Celular:['Menu vira um botão e o agendar continua visível','Tudo em uma coluna, texto em tamanho de leitura','Cartões empilhados','Rodapé empilhado']
  };
  function aplicar(v){
    v=Math.max(320,Math.min(1280,Math.round(v)));w.value=v;
    const disp=area.clientWidth,k=Math.min(1,disp/v);
    win.style.width=v+'px';win.style.transform='scale('+k+')';
    area.style.height=(win.offsetHeight*k)+'px';
    const n=NOME(v);$('#rlOut').textContent=v+' px · '+n;
    $('#rlNotas').innerHTML=NOTAS[n].map(t=>'<li>'+t+'</li>').join('');
    $$('input[name="rlDev"]').forEach(x=>{x.checked=NOME(+x.value)===n});
  }
  w.addEventListener('input',()=>{aplicar(+w.value);track('responsive_lab')});
  $$('input[name="rlDev"]').forEach(x=>x.addEventListener('change',()=>aplicar(+x.value)));
  const alca=$('#rlAlca');
  alca.addEventListener('pointerdown',e=>{
    e.preventDefault();const r=win.getBoundingClientRect(),k=r.width/win.offsetWidth;alca.setPointerCapture(e.pointerId);
    alca.onpointermove=ev=>aplicar((ev.clientX-r.left)/k);alca.onpointerup=()=>{alca.onpointermove=null};
  });
  alca.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();aplicar(+w.value-20)}if(e.key==='ArrowRight'){e.preventDefault();aplicar(+w.value+20)}});
  if('ResizeObserver' in window)new ResizeObserver(()=>aplicar(+w.value)).observe(area);
  aplicar(1280);
})();
})();

/* =====================================================================
   PÁGINA DO LABORATÓRIO
   As demonstrações ficam numa "página" própria, aberta pelo endereço
   #laboratorio (ou por um link para uma das demonstrações). A página
   inicial fica só com o que importa para contratar.
   ===================================================================== */
(function(){
  const R=window.R;if(!R)return;
  const {$,root,track}=R;
  const area=$('#laboratorio');if(!area)return;
  const tit=$('#t-lab');
  /* Playground, configurador e painel do Studio: experiencias.css e .js baixam só na primeira vez que o Laboratório abre */
  let labPromessa=null;
  R.carregarLab=function(){
    if(labPromessa)return labPromessa;
    const css=new Promise(ok=>{const l=document.createElement('link');l.rel='stylesheet';l.href='assets/experiencias.css?v=20261224';l.onload=l.onerror=()=>ok();
      const ref=document.querySelector('link[href*="estudio3.css"]');if(ref)ref.before(l);else document.head.appendChild(l)});
    const js=new Promise(ok=>{const s=document.createElement('script');s.src='assets/experiencias.js?v=20261224';s.onload=s.onerror=()=>ok();document.body.appendChild(s)});
    labPromessa=Promise.all([css,js]);
    return labPromessa;
  };
  const dentro=id=>{if(!id)return false;if(id==='laboratorio')return true;const el=document.getElementById(id);return !!(el&&area.contains(el))};
  let ativo=false;
  function mostrar(on){
    if(on===ativo)return;ativo=on;
    root.classList.toggle('ver-lab',on);area.hidden=!on;
    if(on&&!labPromessa){area.dataset.carregando='';R.carregarLab().then(()=>{delete area.dataset.carregando;window.dispatchEvent(new Event('resize'))})}
    document.title=on?'Laboratório | Richards':(R.tituloBase||document.title);
    if(R.aoLab)R.aoLab(on);
    if(on)track('lab_abrir');
    /* elementos que estavam escondidos precisam medir de novo (Responsive Lab, carrossel) */
    requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  function rota(focar){
    const id=decodeURIComponent(location.hash.slice(1));
    const lab=dentro(id);
    const mudou=lab!==ativo;
    mostrar(lab);
    if(!focar&&!mudou)return;
    requestAnimationFrame(()=>{
      if(id==='laboratorio'){scrollTo({top:0,behavior:'instant'});if(tit)tit.focus({preventScroll:true})}
      else if(id){const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start',behavior:'instant'})}
      else if(mudou)scrollTo({top:0,behavior:'instant'});
    });
  }
  /* um link para fora do laboratório (ou um botão de orçamento) fecha a página antes de rolar até o destino */
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href^="#"],[data-brief]');if(!a||!ativo)return;
    const href=a.getAttribute('href')||'#contato';const id=href.slice(1);
    if(a.hasAttribute('data-brief')||!dentro(id)){mostrar(false)}
  },true);
  addEventListener('hashchange',()=>rota(true));
  rota(true);
})();

/* =====================================================================
   PRIMEIRA DOBRA: três dos sites de demonstração, com a primeira tela
   real de cada um. Clicar na imagem abre o site funcionando.
   As marcas (MARCAS) e os projetos (PROJETOS) ficam no dados.js.
   ===================================================================== */
(function(){
  const R=window.R;if(!R)return;
  const {$,$$,root,reduce,track}=R;
  const box=$('#heroShow'),win=$('#hsWin'),site=$('#hsSite'),img=$('#hsImg');if(!box||!win||!img)return;
  const T=MARCAS;
  const projeto=t=>PROJETOS.find(p=>p.marca===t&&p.site);
  /* a ordem vem das abas da primeira tela */
  const tabs=$$('.hs-tabs [role="tab"]',box),ordem=tabs.map(b=>b.dataset.t).filter(t=>T[t]&&projeto(t));
  const src=p=>(window.CAPAS&&window.CAPAS[p.site])||'demos/capas/'+p.site+'.webp';
  let atual=ordem[0],timer=null,pausado=false,visivel=true;
  function mostrar(t,foco,semAnim){
    if(!T[t]||!projeto(t))return;const d=T[t],p=projeto(t);atual=t;
    tabs.forEach(b=>{const on=b.dataset.t===t;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&foco)b.focus()});
    win.setAttribute('aria-labelledby','hs-t-'+t);
    const aplicar=()=>{
      win.dataset.t=t;$('#hsUrl').textContent=d.url;
      img.src=src(p);site.dataset.demo=p.site;site.setAttribute('aria-label','Abrir e usar o site '+p.titulo);
      $('#hsFonte').textContent=d.fonte;$$('#hsCores i').forEach((i,k)=>{i.style.background=d.cores[k]});
    };
    if(!semAnim)preCarregar();
    if(semAnim||reduce||root.dataset.motion==='parado'){aplicar();return}
    site.classList.add('troca');setTimeout(()=>{aplicar();site.classList.remove('troca')},260);
  }
  tabs.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.t===atual)return;mostrar(b.dataset.t);parar();track('hero_estilo',{estilo:b.dataset.t})}));
  $('.hs-tabs',box).addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();
    let i=ordem.indexOf(atual);
    i=e.key==='Home'?0:e.key==='End'?ordem.length-1:(i+(e.key==='ArrowRight'?1:-1)+ordem.length)%ordem.length;
    mostrar(ordem[i],true);parar();
  });
  site.addEventListener('click',()=>{parar();track('hero_abrir_demo',{projeto:site.dataset.demo});if(R.abrirDemo)R.abrirDemo(site.dataset.demo,site)});
  /* troca sozinha a cada 6 s enquanto ninguém mexe; para quando a pessoa escolhe ou abre um site */
  let parou=false;
  function parar(){parou=true;clearInterval(timer)}
  function girar(){
    clearInterval(timer);if(parou||reduce||root.dataset.motion==='parado')return;
    timer=setInterval(()=>{if(pausado||!visivel||document.hidden)return;const i=(ordem.indexOf(atual)+1)%ordem.length;mostrar(ordem[i])},6000);
  }
  box.addEventListener('pointerenter',()=>{pausado=true});box.addEventListener('pointerleave',()=>{pausado=false});
  box.addEventListener('focusin',()=>{pausado=true});box.addEventListener('focusout',()=>{pausado=false});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{visivel=es[0].isIntersecting}).observe(box);
  /* as outras duas imagens só baixam quando vão ser usadas: ao mexer nas abas ou pouco antes da primeira troca automática */
  let pre=false;
  const preCarregar=()=>{if(pre)return;pre=true;ordem.slice(1).forEach(t=>{const i=new Image();i.src=src(projeto(t))})};
  ['pointerenter','focusin','touchstart'].forEach(ev=>$('.hs-tabs',box).addEventListener(ev,preCarregar,{passive:true,once:true}));
  if(!reduce&&root.dataset.motion!=='parado')setTimeout(()=>{if(!parou&&visivel)preCarregar()},4500);
  mostrar(atual,false,true);girar();
})();
