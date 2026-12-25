/* =====================================================================
   RICHARDS STUDIO
   Painel que muda o visual do site inteiro. Cada controle grava um
   atributo data-* ou uma variável CSS no elemento <html>; o CSS faz o resto.
   As escolhas ficam salvas só durante a sessão (sessionStorage).
   ===================================================================== */
(function(){
'use strict';
const R=window.R;if(!R)return;
const {$,$$,esc,root,setHue,track}=R;

/* tipo: 'op' = escolha (atributo data-k), 'opv' = escolha que vira variável CSS,
   'faixa' = controle deslizante (variável CSS), 'liga' = liga/desliga (atributo on/off),
   'cor' = paleta, 'tema' = claro/escuro/sistema */
const STUDIO=[
  {cat:'Identidade visual',itens:[
    {k:'cor',tipo:'cor',rot:'Paleta principal'},
    {k:'h2',tipo:'faixa',rot:'Cor secundária',min:-120,max:120,passo:2,padrao:38,fmt:v=>(v>0?'+':'')+v+'°'},
    {k:'grad',tipo:'liga',rot:'Gradientes',padrao:'on'},
    {k:'sat',tipo:'faixa',rot:'Saturação',min:0,max:1.5,passo:.05,padrao:1,fmt:v=>Math.round(v*100)+'%'},
    {k:'contraste',tipo:'op',rot:'Contraste',ops:[['normal','Normal'],['alto','Alto']],padrao:'normal'},
    {k:'brilho',tipo:'faixa',rot:'Intensidade de brilho',min:0,max:2,passo:.1,padrao:1,fmt:v=>Math.round(v*100)+'%'},
    {k:'tema',tipo:'tema',rot:'Modo',ops:[['sistema','Automático'],['claro','Claro'],['escuro','Escuro']]}
  ]},
  {cat:'Letras',itens:[
    {k:'font',tipo:'op',rot:'Letra dos títulos',ops:[['moderna','Moderna'],['elegante','Elegante'],['tech','Tecnológica'],['mono','Mono']],padrao:'moderna'},
    {k:'texto',tipo:'op',rot:'Letra dos textos',ops:[['sans','Limpa'],['sistema','Do sistema'],['serifada','Serifada']],padrao:'sans'},
    {k:'escala',tipo:'faixa',rot:'Tamanho geral',min:.9,max:1.15,passo:.05,padrao:1,fmt:v=>Math.round(v*100)+'%'},
    {k:'peso',tipo:'opv',rot:'Peso dos títulos',ops:[['600','Médio'],['700','Forte'],['800','Extra']],padrao:'700'},
    {k:'ls',tipo:'opv',rot:'Espaçamento entre letras',ops:[['-.045em','Justo'],['-.025em','Normal'],['0em','Aberto']],padrao:'-.025em'},
    {k:'lh',tipo:'faixa',rot:'Altura de linha',min:1.4,max:1.9,passo:.05,padrao:1.6,fmt:v=>(+v).toFixed(2)}
  ]},
  {cat:'Organização',itens:[
    {k:'radius',tipo:'op',rot:'Cantos',ops:[['reto','Retos'],['suave','Suaves'],['redondo','Redondos']],padrao:'redondo'},
    {k:'bordas',tipo:'op',rot:'Bordas',ops:[['sem','Sem'],['finas','Finas'],['marcadas','Marcadas']],padrao:'finas'},
    {k:'sombra',tipo:'op',rot:'Sombras',ops:[['nenhuma','Nenhuma'],['suave','Suaves'],['forte','Fortes']],padrao:'nenhuma'},
    {k:'largura',tipo:'opv',rot:'Largura do conteúdo',ops:[['1040px','Estreita'],['1240px','Padrão'],['1440px','Larga']],padrao:'1240px'},
    {k:'espaco',tipo:'opv',rot:'Espaço entre seções',ops:[['.65','Compacto'],['1','Padrão'],['1.35','Amplo']],padrao:'1'},
    {k:'densidade',tipo:'op',rot:'Densidade',ops:[['confortavel','Confortável'],['compacta','Compacta']],padrao:'confortavel'},
    {k:'cartao',tipo:'op',rot:'Estilo dos cartões',ops:[['vidro','Vidro'],['solido','Sólido'],['contorno','Contorno']],padrao:'vidro'}
  ]},
  {cat:'Movimento',itens:[
    {k:'motion',tipo:'op',rot:'Intensidade',ops:[['completo','Completo'],['leve','Leve'],['parado','Parado']],padrao:'completo'},
    {k:'spd',tipo:'opv',rot:'Velocidade',ops:[['1.6','Lenta'],['1','Normal'],['.55','Rápida']],padrao:'1'},
    {k:'parallax',tipo:'liga',rot:'Camadas em movimento ao rolar',padrao:'on'},
    {k:'revelar',tipo:'liga',rot:'Revelação dos elementos',padrao:'on'},
    {k:'hover3d',tipo:'liga',rot:'Efeitos de hover e ímã',padrao:'on'}
  ]},
  {cat:'Atmosfera',itens:[
    {k:'bg',tipo:'op',rot:'Fundo',ops:[['particulas','Partículas'],['aurora','Aurora'],['grade','Grade'],['ondas','Ondas'],['neblina','Neblina'],['ruido','Ruído'],['linhas','Linhas'],['minimalista','Minimalista']],padrao:'particulas'},
    {k:'fx',tipo:'faixa',rot:'Intensidade dos efeitos',min:0,max:1.5,passo:.1,padrao:1,fmt:v=>Math.round(v*100)+'%'},
    {k:'desempenho',tipo:'op',rot:'Desempenho',ops:[['completo','Visual completo'],['economico','Economia de bateria']],padrao:'completo'}
  ]},
  {cat:'Facilidade de uso',itens:[
    {k:'progresso',tipo:'liga',rot:'Barra de progresso',padrao:'on'},
    {k:'menufixo',tipo:'liga',rot:'Menu fixo no topo',padrao:'on'},
    {k:'micro',tipo:'liga',rot:'Microinterações',padrao:'on'},
    {k:'leitura',tipo:'liga',rot:'Modo de leitura',padrao:'off'},
    {k:'a11y',tipo:'liga',rot:'Modo acessibilidade',padrao:'off'}
  ]}
];
const TODOS=STUDIO.flatMap(c=>c.itens);
const CAMPO=Object.fromEntries(TODOS.map(i=>[i.k,i]));
const tw=$('#tweak'),twBtn=$('#tweakBtn'),body=$('#twBody'),tabs=$('#stTabs'),presetsEl=$('#stPresets');
let aba=0;

/* ----- ler e gravar ----- */
function valor(k){
  const c=CAMPO[k];
  if(c.tipo==='faixa'||c.tipo==='opv'){const v=root.style.getPropertyValue('--'+k).trim();return v===''?String(c.padrao):v}
  if(c.tipo==='tema')return root.dataset.theme==='light'?'claro':root.dataset.theme==='dark'?'escuro':'sistema';
  if(c.tipo==='cor')return String(Math.round(parseFloat(root.style.getPropertyValue('--h')||getComputedStyle(root).getPropertyValue('--h'))||205));
  return root.getAttribute('data-'+k)||c.padrao;
}
function aplicar(k,v){
  const c=CAMPO[k];if(!c)return;
  if(c.tipo==='faixa'||c.tipo==='opv'){
    if(String(v)===String(c.padrao))root.style.removeProperty('--'+k);else root.style.setProperty('--'+k,v);
    if(k==='h2'){const h3=Math.round(-v*.85);if(String(v)===String(c.padrao))root.style.removeProperty('--h3');else root.style.setProperty('--h3',h3)}
  }else if(c.tipo==='tema'){
    if(v==='claro')root.dataset.theme='light';else if(v==='escuro')root.dataset.theme='dark';else delete root.dataset.theme;
  }else if(c.tipo==='cor'){setHue(+v,false)}
  else root.setAttribute('data-'+k,v);
  if(k==='a11y'){
    const on=v==='on';
    root.setAttribute('data-contraste',on?'alto':'normal');
    root.setAttribute('data-motion',on?'parado':'completo');
    root.setAttribute('data-hover3d',on?'off':'on');
    if(on)root.style.setProperty('--escala','1.1');else root.style.removeProperty('--escala');
  }
}
function estado(){
  const a={},v={};
  TODOS.forEach(c=>{
    if(c.tipo==='op'||c.tipo==='liga'){const x=root.getAttribute('data-'+c.k);if(x&&x!==c.padrao)a[c.k]=x}
    if(c.tipo==='faixa'||c.tipo==='opv'){const x=root.style.getPropertyValue('--'+c.k).trim();if(x)v[c.k]=x}
  });
  ['bg','font','radius','motion'].forEach(k=>{a[k]=root.getAttribute('data-'+k)||CAMPO[k].padrao});
  const h3=root.style.getPropertyValue('--h3').trim();if(h3)v.h3=h3;
  return {a,v,h:Math.round(parseFloat(root.style.getPropertyValue('--h')||getComputedStyle(root).getPropertyValue('--h'))||205),tema:valor('tema')};
}
function salvar(){
  try{sessionStorage.setItem('richards-studio',JSON.stringify(estado()))}catch(e){}
}
/* valida um estado vindo de fora (importação ou preset salvo) e devolve só o que é permitido */
function validar(d){
  if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('O arquivo não tem o formato do Studio.');
  const ok={a:{},v:{},h:205,tema:'sistema'};let n=0;
  Object.entries(d.a||{}).forEach(([k,x])=>{const c=CAMPO[k];if(!c)return;
    if(c.tipo==='op'&&c.ops.some(o=>o[0]===x)){ok.a[k]=x;n++}
    if(c.tipo==='liga'&&(x==='on'||x==='off')){ok.a[k]=x;n++}});
  Object.entries(d.v||{}).forEach(([k,x])=>{
    if(k==='h3'){const y=+x;if(Number.isFinite(y)&&Math.abs(y)<=180)ok.v.h3=String(y);return}
    const c=CAMPO[k];if(!c)return;
    if(c.tipo==='faixa'){const y=+x;if(Number.isFinite(y)&&y>=c.min&&y<=c.max){ok.v[k]=String(y);n++}}
    if(c.tipo==='opv'&&c.ops.some(o=>o[0]===String(x))){ok.v[k]=String(x);n++}});
  if(d.h!==undefined){const h=+d.h;if(!Number.isFinite(h)||h<0||h>360)throw new Error('A cor principal precisa ser um número entre 0 e 360.');ok.h=Math.round(h);n++}
  if(['sistema','claro','escuro'].includes(d.tema))ok.tema=d.tema;
  if(!n)throw new Error('Nenhum ajuste reconhecido no arquivo.');
  return ok;
}
R.salvarStudio=salvar;

/* ----- desenhar o painel ----- */
function controle(c){
  const v=valor(c.k),id='st-'+c.k;
  if(c.tipo==='faixa'){
    return '<div class="st-c"><label for="'+id+'"><span>'+esc(c.rot)+'</span><output id="'+id+'-o">'+esc(c.fmt?c.fmt(+v):v)+'</output></label><input type="range" id="'+id+'" data-k="'+c.k+'" min="'+c.min+'" max="'+c.max+'" step="'+c.passo+'" value="'+esc(v)+'"></div>';
  }
  if(c.tipo==='liga'){
    return '<div class="st-c st-liga"><label class="sw-tg" for="'+id+'"><input type="checkbox" id="'+id+'" data-k="'+c.k+'"'+(v==='on'?' checked':'')+'><span>'+esc(c.rot)+'</span></label></div>';
  }
  if(c.tipo==='cor'){
    return '<fieldset class="st-c"><legend>'+esc(c.rot)+'</legend><div class="opts tw-dots">'+R.PALETAS.map(p=>'<label class="opt" title="'+esc(p.nome)+'"><input type="radio" name="tw-cor" id="tw-cor-'+p.id+'" data-k="cor" value="'+p.h+'" aria-label="'+esc(p.nome)+'"'+(+v===p.h?' checked':'')+'><span style="--c:oklch(0.74 0.18 '+p.h+')"></span></label>').join('')+'</div></fieldset>';
  }
  return '<fieldset class="st-c"><legend>'+esc(c.rot)+'</legend><div class="opts">'+c.ops.map(o=>'<label class="opt"><input type="radio" name="st-'+c.k+'" id="'+id+'-'+o[0].replace(/[^a-z0-9]/gi,'')+'" data-k="'+c.k+'" value="'+esc(o[0])+'"'+(String(v)===o[0]?' checked':'')+'><span>'+esc(o[1])+'</span></label>').join('')+'</div></fieldset>';
}
function desenhar(){
  tabs.innerHTML=STUDIO.map(c=>c.cat).concat('Ferramentas').map((c,i)=>'<button type="button" role="tab" id="st-tab-'+i+'" aria-controls="twBody" aria-selected="'+(i===aba)+'" tabindex="'+(i===aba?0:-1)+'">'+esc(c)+'</button>').join('');
  body.setAttribute('role','tabpanel');body.setAttribute('aria-labelledby','st-tab-'+aba);
  if(aba===STUDIO.length)body.innerHTML=ferramentasHTML();
  else body.innerHTML=STUDIO[aba].itens.map(controle).join('')+'<button type="button" class="mini-btn st-restaura" id="stRestCat">Restaurar “'+esc(STUDIO[aba].cat)+'”</button>';
  presetsEl.innerHTML='<p class="st-k">Presets</p><div class="opts">'+PRESETS.map(p=>'<button type="button" class="st-pre" data-p="'+p.id+'"><i style="--c:oklch(0.7 '+(0.18*(p.v.sat??1)).toFixed(3)+' '+p.h+')"></i>'+esc(p.nome)+'</button>').join('')+'</div>';
}
tabs.addEventListener('click',e=>{const b=e.target.closest('[role="tab"]');if(!b)return;aba=+b.id.split('-').pop();desenhar();$('#st-tab-'+aba).focus()});
tabs.addEventListener('keydown',e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  aba=(aba+(e.key==='ArrowRight'?1:-1)+STUDIO.length+1)%(STUDIO.length+1);desenhar();$('#st-tab-'+aba).focus();
});
body.addEventListener('input',e=>{
  const i=e.target;if(!i.dataset||!i.dataset.k)return;
  const c=CAMPO[i.dataset.k];
  if(c.tipo==='faixa'){aplicar(c.k,i.value);const o=$('#st-'+c.k+'-o');if(o)o.textContent=c.fmt?c.fmt(+i.value):i.value;salvar()}
});
body.addEventListener('change',e=>{
  const i=e.target;if(!i.dataset||!i.dataset.k)return;
  const c=CAMPO[i.dataset.k];
  if(c.tipo==='liga')aplicar(c.k,i.checked?'on':'off');
  else if(c.tipo!=='faixa')aplicar(c.k,i.value);
  salvar();track('studio_ajuste',{opcao:c.k});
});

/* ----- presets, aleatório e restaurar ----- */
function restaurar(silencioso){
  TODOS.forEach(c=>{if(c.tipo==='op'||c.tipo==='liga')root.setAttribute('data-'+c.k,c.padrao);if(c.tipo==='faixa'||c.tipo==='opv')root.style.removeProperty('--'+c.k)});
  root.style.removeProperty('--h3');delete root.dataset.theme;
  setHue(R.PALETAS[0].h,false);
  if(!silencioso){salvar();desenhar()}
}
function preset(p){
  restaurar(true);
  Object.entries(p.a||{}).forEach(([k,v])=>aplicar(k,v));
  Object.entries(p.v||{}).forEach(([k,v])=>aplicar(k,v));
  aplicar('tema',p.tema||'sistema');setHue(p.h,false);
  salvar();desenhar();track('studio_preset',{preset:p.id});
}
presetsEl.addEventListener('click',e=>{const b=e.target.closest('.st-pre');if(b)preset(PRESETS.find(p=>p.id===b.dataset.p))});
$('#twReset').addEventListener('click',()=>{restaurar(false)});
$('#stAleatorio').addEventListener('click',()=>{
  /* aleatório inteligente: parte de um preset e varia só o que combina com ele */
  const base=PRESETS[Math.floor(Math.random()*PRESETS.length)];
  const escolher=a=>a[Math.floor(Math.random()*a.length)];
  const p={id:'aleatorio',h:Math.round(Math.random()*360),tema:base.tema,
    v:Object.assign({},base.v,{h2:String(escolher([20,38,60,-40,90])),sat:String(base.v.sat===0?0:(.6+Math.random()*.7).toFixed(2))}),
    a:Object.assign({},base.a,{bg:escolher(['particulas','aurora','grade','ondas','neblina','linhas','minimalista']),radius:escolher(['reto','suave','redondo']),cartao:escolher(['vidro','solido','contorno'])})};
  preset(p);
});

/* ----- restaurar uma categoria ----- */
function restaurarCategoria(i){
  STUDIO[i].itens.forEach(c=>{
    if(c.tipo==='cor')setHue(R.PALETAS[0].h,false);
    else if(c.tipo==='tema')aplicar('tema','sistema');
    else aplicar(c.k,c.padrao);
  });
  salvar();desenhar();
  const b=$('#stRestCat');if(b)b.focus();
  track('studio_restaurar_categoria',{categoria:STUDIO[i].cat});
}
body.addEventListener('click',e=>{
  if(e.target.closest('#stRestCat'))restaurarCategoria(aba);
});

/* ----- ferramentas: exportar, importar, presets próprios, comparar ----- */
const LS='richards-meus-presets';
function meus(){try{const x=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(x)?x:[]}catch(e){return []}}
function gravarMeus(l){try{localStorage.setItem(LS,JSON.stringify(l));return true}catch(e){return false}}
const ab={A:null,B:null,ver:null};
function aplicarEstado(d){
  restaurar(true);
  Object.entries(d.a).forEach(([k,v])=>aplicar(k,v));
  Object.entries(d.v).forEach(([k,v])=>{if(k==='h3')root.style.setProperty('--h3',v);else aplicar(k,v)});
  aplicar('tema',d.tema);setHue(d.h,false);salvar();
}
function ferramentasHTML(){
  const l=meus();
  return '<div class="st-tools">'+
  '<div class="st-prev" aria-label="Prévia dos componentes com o visual atual"><b>Prévia dos componentes</b><p>Título, texto e botões usando o visual atual.</p><div class="row"><span class="btn btn-primary btn-sm">Principal</span><span class="btn btn-ghost btn-sm">Secundário</span></div><div class="row"><span class="ds-badge" data-t="ok">Aprovado</span><span class="ds-badge" data-t="aviso">Em revisão</span><span class="ds-badge">Novo</span></div></div>'+
  '<div class="st-box"><h3>Comparar dois visuais</h3><p>Guarde o visual atual como A, mude o que quiser, guarde como B e alterne entre os dois.</p><div class="row"><button type="button" class="mini-btn" data-ab="gA">Guardar como A</button><button type="button" class="mini-btn" data-ab="gB">Guardar como B</button></div><div class="row"><button type="button" class="mini-btn" data-ab="A"'+(ab.A?'':' disabled')+(ab.ver==='A'?' aria-pressed="true"':'')+'>Ver A</button><button type="button" class="mini-btn" data-ab="B"'+(ab.B?'':' disabled')+(ab.ver==='B'?' aria-pressed="true"':'')+'>Ver B</button></div><p class="st-msg" id="stAbMsg" role="status"></p></div>'+
  '<div class="st-box"><h3>Meus presets</h3><p>Ficam guardados neste navegador.</p><div class="row"><label class="sr-only" for="stNomePre">Nome do preset</label><input type="text" id="stNomePre" maxlength="30" placeholder="Nome do preset"><button type="button" class="mini-btn" id="stSalvaPre">Salvar</button></div>'+
  '<div class="st-meus">'+(l.length?l.map((p,i)=>'<span class="st-meu"><button type="button" data-meu="'+i+'">'+esc(p.nome)+'</button><button type="button" data-apaga="'+i+'" aria-label="Apagar '+esc(p.nome)+'">×</button></span>').join(''):'<p>Nenhum preset salvo ainda.</p>')+'</div><p class="st-msg" id="stPreMsg" role="status"></p></div>'+
  '<div class="st-box"><h3>Exportar e importar</h3><p>Copie o código do visual atual ou cole um código para aplicar.</p><label class="sr-only" for="stJson">Configuração em JSON</label><textarea id="stJson" spellcheck="false"></textarea><div class="row"><button type="button" class="mini-btn" id="stExp">Exportar</button><button type="button" class="mini-btn" id="stCopiaJson">Copiar</button><button type="button" class="mini-btn" id="stImp">Importar</button></div><p class="st-msg" id="stJsonMsg" role="status"></p></div>'+
  '</div>';
}
function msg(id,t,erro){const m=$('#'+id);if(m){m.textContent=t;m.dataset.t=erro?'erro':'ok'}}
body.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ab){
    const k=b.dataset.ab;
    if(k==='gA'||k==='gB'){ab[k[1]]=estado();ab.ver=null;desenhar();msg('stAbMsg','Visual '+k[1]+' guardado.')}
    else if(ab[k]){aplicarEstado(ab[k]);ab.ver=k;desenhar();msg('stAbMsg','Mostrando o visual '+k+'.');$('[data-ab="'+k+'"]').focus()}
    return;
  }
  if(b.id==='stSalvaPre'){
    const nome=($('#stNomePre').value||'').trim();
    if(!nome){msg('stPreMsg','Dê um nome ao preset.',true);$('#stNomePre').focus();return}
    const l=meus().filter(p=>p.nome!==nome);l.push({nome,d:estado()});
    if(l.length>12)l.shift();
    if(gravarMeus(l)){desenhar();msg('stPreMsg','Preset “'+nome+'” salvo.')}else msg('stPreMsg','Este navegador não deixou salvar. Use Exportar.',true);
    return;
  }
  if(b.dataset.meu){const p=meus()[+b.dataset.meu];if(p){try{aplicarEstado(validar(p.d));desenhar();msg('stPreMsg','Preset “'+p.nome+'” aplicado.')}catch(err){msg('stPreMsg',err.message,true)}}return}
  if(b.dataset.apaga){const l=meus();const p=l.splice(+b.dataset.apaga,1)[0];gravarMeus(l);desenhar();if(p)msg('stPreMsg','Preset “'+p.nome+'” apagado.');return}
  if(b.id==='stExp'){$('#stJson').value=JSON.stringify(Object.assign({studio:'richards',versao:1},estado()),null,1);msg('stJsonMsg','Código gerado. Copie e guarde onde quiser.');return}
  if(b.id==='stCopiaJson'){const t=$('#stJson');if(!t.value)t.value=JSON.stringify(Object.assign({studio:'richards',versao:1},estado()),null,1);R.copiar(t.value).then(ok=>{if(ok)msg('stJsonMsg','Copiado.');else{t.focus();t.select();msg('stJsonMsg','Não deu para copiar direto. O texto está selecionado: use Ctrl+C.',true)}});return}
  if(b.id==='stImp'){
    const t=$('#stJson').value.trim();
    if(!t){msg('stJsonMsg','Cole um código exportado antes de importar.',true);return}
    let d;try{d=JSON.parse(t)}catch(err){msg('stJsonMsg','O texto não é um JSON válido. Confira se copiou tudo.',true);return}
    try{const ok=validar(d);aplicarEstado(ok);const v=$('#stJson').value;desenhar();$('#stJson').value=v;msg('stJsonMsg','Visual importado e aplicado.')}catch(err){msg('stJsonMsg',err.message,true)}
  }
});

/* ----- abrir e fechar ----- */
function abrir(on){
  tw.hidden=!on;twBtn.setAttribute('aria-expanded',String(on));
  if(on){desenhar();const f=$('#st-tab-'+aba);if(f)f.focus();track('studio_abrir')}
}
R.abrirStudio=()=>abrir(true);
twBtn.addEventListener('click',e=>{e.stopPropagation();const on=tw.hidden;(R.carregarLab?R.carregarLab():Promise.resolve()).then(()=>abrir(on))});
$('#stFechar').addEventListener('click',()=>{abrir(false);twBtn.focus()});
document.addEventListener('click',e=>{if(tw.hidden)return;const cam=e.composedPath?e.composedPath():[e.target];if(cam.indexOf(tw)>-1||cam.some(n=>n.id==='dlgStudio'||n.id==='tweakBtn'))return;abrir(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tw.hidden){abrir(false);twBtn.focus()}});
})();
