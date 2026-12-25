/* =====================================================================
   EXPERIÊNCIAS: Richards Playground e configurador "Monte uma ideia".
   Carregado só quando o Laboratório abre (estudio3.js, R.carregarLab).
   A demonstração do AI Job Hunter passou para o app.js (abre num case da página principal).
   ===================================================================== */
(function(){
'use strict';
const R=window.R;if(!R)return;
const {$,$$,esc,root,track}=R;
const movimento=()=>!R.reduce&&root.dataset.motion!=='parado'&&root.dataset.leitura!=='on';
const movMouse=()=>root.dataset.motion!=='parado'&&root.dataset.leitura!=='on';
const toque=!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);
let usouPlay=false;
const usou=()=>{if(!usouPlay){usouPlay=true;track('playground_uso')}};

/* ---------- 1. tipografia viva (proximidade variável) ---------- */
const vp=$('#vpTexto'),vpIn=$('#vpInput');
function desenharVP(){
  const t=(vpIn.value.trim()||'Richards').slice(0,14);
  vp.setAttribute('aria-label',t);
  vp.innerHTML=Array.from(t).map(c=>'<span aria-hidden="true">'+(c===' '?'&nbsp;':esc(c))+'</span>').join('');
}
function proximidade(x,y){
  $$('span',vp).forEach(sp=>{
    const r=sp.getBoundingClientRect(),d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));
    const f=Math.max(0,1-d/170);
    sp.style.fontVariationSettings='"wght" '+Math.round(300+500*f)+',"wdth" '+Math.round(78+22*f);
    sp.style.scale=String(1+.28*f);
  });
}
desenharVP();
vpIn.addEventListener('input',()=>{desenharVP();usou()});
const vpBox=vp.parentNode;
vpBox.addEventListener('pointermove',e=>{if(movMouse())proximidade(e.clientX,e.clientY)});
vpBox.addEventListener('pointerleave',()=>$$('span',vp).forEach(sp=>{sp.style.fontVariationSettings='';sp.style.scale=''}));

/* ---------- 2. botões animados ---------- */
const demoB=$('#demoB');
$$('input[name="pgb"]').forEach(i=>i.addEventListener('change',()=>{demoB.dataset.estilo=i.value;demoB.style.translate='';usou()}));
demoB.addEventListener('pointermove',e=>{
  if(demoB.dataset.estilo!=='ima'||!movMouse())return;
  const r=demoB.getBoundingClientRect();
  demoB.style.translate=((e.clientX-r.left-r.width/2)*.35).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.45).toFixed(1)+'px';
});
demoB.parentNode.addEventListener('pointerleave',()=>{demoB.style.translate=''});
demoB.addEventListener('click',()=>{demoB.classList.remove('clicou');void demoB.offsetWidth;demoB.classList.add('clicou');usou()});

/* ---------- 3. card com profundidade ---------- */
const tc=$('#tiltCard'),tiltMax=$('#tiltMax');
const tcBox=tc.parentNode;
tcBox.addEventListener('pointermove',e=>{
  if(!movMouse())return;
  const r=tc.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5,m=+tiltMax.value;
  tc.style.transform='perspective(800px) rotateX('+(-py*m).toFixed(2)+'deg) rotateY('+(px*m).toFixed(2)+'deg)';
  tc.style.setProperty('--gx',((px+.5)*100).toFixed(0)+'%');tc.style.setProperty('--gy',((py+.5)*100).toFixed(0)+'%');
});
tcBox.addEventListener('pointerleave',()=>{tc.style.transform=''});
tiltMax.addEventListener('input',()=>{tc.style.transform='perspective(800px) rotateX('+(tiltMax.value/2)+'deg) rotateY('+(-tiltMax.value/2)+'deg)';usou()});

/* ---------- 4. iluminação ---------- */
const luz=$('.pg-demo.demo-luz'),luzR=$('#luzR');
luzR.addEventListener('input',()=>{luz.style.setProperty('--lr',luzR.value+'px');usou()});

/* ---------- 5. menu tipo dock ---------- */
const dock=$('#dockDemo'),dockZoom=$('#dockZoom'),dockOut=$('#dockOut');
dock.addEventListener('pointermove',e=>{
  if(!movMouse())return;
  const z=+dockZoom.value;
  $$('button',dock).forEach(b=>{const r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2)),f=Math.max(0,1-d/110);b.style.scale=String(1+(z-1)*f)});
});
dock.addEventListener('pointerleave',()=>$$('button',dock).forEach(b=>{b.style.scale=''}));
dock.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',dock).forEach(x=>x.classList.toggle('on',x===b));dockOut.textContent='Você abriu: '+b.dataset.l;usou()});
$$('button',dock).forEach(b=>b.setAttribute('aria-label',b.dataset.l));
dockZoom.addEventListener('input',usou);

/* ---------- 6. fundos animados ---------- */
const fxBg=$('#fxBg');
$$('input[name="pgf"]').forEach(i=>i.addEventListener('change',()=>{fxBg.dataset.fundo=i.value;usou()}));

/* ---------- 7. parallax ---------- */
const px=$('#pxScene'),pxF=$('#pxForca');
function moverPx(fx,fy){
  const f=+pxF.value;
  [['.px1',.3],['.px2',.6],['.px3',1],['.px4',-.45]].forEach(([sel,k])=>{const el=$(sel,px);el.style.translate=(fx*f*k).toFixed(1)+'px '+(fy*f*k).toFixed(1)+'px'});
}
px.addEventListener('pointermove',e=>{if(!movMouse())return;const r=px.getBoundingClientRect();moverPx((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)});
px.addEventListener('pointerleave',()=>moverPx(0,0));
pxF.addEventListener('input',()=>{moverPx(.5,.3);usou()});

/* ---------- 8. carrossel ---------- */
const car=$('#car'),slides=$$('.car-slide',car),carPos=$('#carPos'),carAuto=$('#carAuto');
let carI=0,carTimer=null,carVisivel=false;
function irPara(i){carI=(i+slides.length)%slides.length;car.scrollTo({left:slides[carI].offsetLeft-car.offsetLeft,behavior:movimento()?'smooth':'auto'})}
car.addEventListener('scroll',()=>{const i=Math.round(car.scrollLeft/car.clientWidth);if(i!==carI&&slides[i]){carI=i}carPos.textContent=(carI+1)+' de '+slides.length},{passive:true});
$('#carPrev').addEventListener('click',()=>{irPara(carI-1);usou()});
$('#carNext').addEventListener('click',()=>{irPara(carI+1);usou()});
car.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();irPara(carI+1)}if(e.key==='ArrowLeft'){e.preventDefault();irPara(carI-1)}});
function auto(){clearInterval(carTimer);if(carAuto.checked&&carVisivel&&movimento())carTimer=setInterval(()=>irPara(carI+1),2600)}
carAuto.addEventListener('change',()=>{auto();usou()});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{carVisivel=es[0].isIntersecting;auto()}).observe(car);

/* ---------- 9. lista animada (pedidos de exemplo) ---------- */
const al=$('#alLista');
const EVENTOS=[['Novo contato pelo site','agora'],['Orçamento solicitado','agora'],['Agendamento confirmado','agora'],['Formulário enviado','agora'],['Pedido recebido','agora']];
let alN=0;
function addItem(){
  const ev=EVENTOS[alN%EVENTOS.length];alN++;
  const li=document.createElement('li');li.className='al-i';
  li.innerHTML='<i aria-hidden="true"></i><span><b>'+esc(ev[0])+'</b><small>Exemplo #'+alN+'</small></span><em>'+ev[1]+'</em>';
  al.prepend(li);
  while(al.children.length>4)al.lastElementChild.remove();
}
addItem();addItem();
$('#alAdd').addEventListener('click',()=>{addItem();usou()});
$('#alLimpar').addEventListener('click',()=>{al.innerHTML='';usou()});

/* ---------- 10. transições de página ---------- */
const pt=$('#ptView');
$('#ptBtn').addEventListener('click',()=>{
  const tipo=($('input[name="pgt"]:checked')||{}).value||'deslizar';
  pt.dataset.tipo=tipo;
  const troca=()=>{pt.dataset.pag=pt.dataset.pag==='1'?'2':'1'};
  pt.classList.remove('anim');void pt.offsetWidth;
  if(movimento())pt.classList.add('anim');
  troca();usou();
});

/* ---------- 11. antes e depois ---------- */
const ad=$('#adBox'),adPos=$('#adPos');
adPos.addEventListener('input',()=>{ad.style.setProperty('--pos',adPos.value+'%');usou()});
ad.addEventListener('pointerdown',e=>{
  const mover=ev=>{const r=ad.getBoundingClientRect(),v=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100));ad.style.setProperty('--pos',v+'%');adPos.value=Math.round(v)};
  mover(e);ad.setPointerCapture(e.pointerId);
  ad.onpointermove=mover;ad.onpointerup=()=>{ad.onpointermove=null};usou();
});

/* =====================================================================
   CONFIGURADOR "MONTE UMA IDEIA"
   ===================================================================== */
const form=$('#mtForm'),mp=$('#mp');
const st={negocio:MONTE.negocios[0].id,estilo:'moderno',cor:'205',fonte:'moderna',nav:'topo',cartao:'arredondado',anim:'suaves',secoes:['destaque','servicos','sobre','contato']};
const radios=(nome,rot,ops,sel)=>'<fieldset class="mt-f"><legend>'+rot+'</legend><div class="opts">'+ops.map(o=>'<label class="opt"><input type="radio" name="mt-'+nome+'" id="mt-'+nome+'-'+o[0]+'" value="'+o[0]+'"'+(o[0]===sel?' checked':'')+'><span>'+esc(o[1])+'</span></label>').join('')+'</div></fieldset>';
function desenharForm(){
  form.innerHTML=
    '<div class="mt-f"><label for="mtNeg">Tipo de negócio</label><select id="mtNeg">'+MONTE.negocios.map(n=>'<option value="'+n.id+'"'+(n.id===st.negocio?' selected':'')+'>'+esc(n.nome)+'</option>').join('')+'</select></div>'+
    radios('estilo','Estilo visual',MONTE.estilos,st.estilo)+
    '<fieldset class="mt-f"><legend>Paleta de cores</legend><div class="opts tw-dots">'+MONTE.cores.map(c=>'<label class="opt" title="'+esc(c[1])+'"><input type="radio" name="mt-cor" id="mt-cor-'+c[0]+'" value="'+c[0]+'" aria-label="'+esc(c[1])+'"'+(c[0]===st.cor?' checked':'')+'><span style="--c:oklch(0.68 0.16 '+c[0]+')"></span></label>').join('')+'</div></fieldset>'+
    radios('fonte','Letras',MONTE.fontes,st.fonte)+
    radios('nav','Navegação',MONTE.navs,st.nav)+
    radios('cartao','Estilo de cartões',MONTE.cartoes,st.cartao)+
    radios('anim','Animações',MONTE.animacoes,st.anim)+
    '<fieldset class="mt-f"><legend>Estrutura da página</legend><div class="opts">'+MONTE.secoes.map(s=>'<label class="opt"><input type="checkbox" name="mt-sec" id="mt-sec-'+s[0]+'" value="'+s[0]+'"'+(st.secoes.indexOf(s[0])>-1?' checked':'')+'><span>'+esc(s[1])+'</span></label>').join('')+'</div></fieldset>';
}
const negocio=()=>MONTE.negocios.find(n=>n.id===st.negocio)||MONTE.negocios[0];
const nomeOp=(lista,v)=>{const o=lista.find(x=>x[0]===v);return o?o[1]:v};
function desenharPrev(){
  const n=negocio();
  mp.dataset.estilo=st.estilo;mp.dataset.fonte=st.fonte;mp.dataset.nav=st.nav;mp.dataset.cartao=st.cartao;mp.dataset.anim=st.anim;
  mp.style.setProperty('--mh',st.cor);
  const sec=MONTE.secoes.filter(s=>st.secoes.indexOf(s[0])>-1).map(s=>s[0]);
  const nomeSec=k=>n.secoes[k]||nomeOp(MONTE.secoes,k);
  let h='<div class="mp-nav"><b class="mp-logo">Sua marca</b>'+(st.nav==='minima'?'<span class="mp-burger" aria-hidden="true"><i></i><i></i><i></i></span>':'<span class="mp-links">'+sec.filter(k=>k!=='destaque').slice(0,4).map(k=>'<i>'+esc(nomeSec(k))+'</i>').join('')+'</span>')+'</div><div class="mp-main">';
  sec.forEach((k,i)=>{
    const d=' style="--i:'+i+'"';
    if(k==='destaque')h+='<div class="mp-hero"'+d+'><p class="mp-eb">'+esc(n.nome)+'</p><p class="mp-h">'+esc(n.titulo)+'</p><span class="mp-cta">'+esc(n.secoes.contato)+'</span></div>';
    if(k==='servicos')h+='<div class="mp-sec"'+d+'><p class="mp-t">'+esc(nomeSec(k))+'</p><div class="mp-cards"><i></i><i></i><i></i></div></div>';
    if(k==='galeria')h+='<div class="mp-sec"'+d+'><p class="mp-t">'+esc(nomeSec(k))+'</p><div class="mp-gal"><i></i><i></i><i></i><i></i></div></div>';
    if(k==='sobre')h+='<div class="mp-sec mp-sobre"'+d+'><i class="mp-foto"></i><div><p class="mp-t">'+esc(nomeSec(k))+'</p><span class="mp-l"></span><span class="mp-l c"></span></div></div>';
    if(k==='faq')h+='<div class="mp-sec"'+d+'><p class="mp-t">Perguntas</p><span class="mp-q"></span><span class="mp-q"></span></div>';
    if(k==='contato')h+='<div class="mp-sec mp-ct"'+d+'><p class="mp-t">'+esc(n.secoes.contato)+'</p><span class="mp-in"></span><span class="mp-cta">Enviar</span></div>';
  });
  if(!sec.length)h+='<p class="mp-vazio">Escolha ao menos uma parte da estrutura.</p>';
  mp.innerHTML=h+'</div>';
}
function resumo(){
  const n=negocio();
  return [['Tipo de negócio',n.nome],['Estilo visual',nomeOp(MONTE.estilos,st.estilo)],['Paleta',nomeOp(MONTE.cores,st.cor)],['Letras',nomeOp(MONTE.fontes,st.fonte)],['Navegação',nomeOp(MONTE.navs,st.nav)],['Cartões',nomeOp(MONTE.cartoes,st.cartao)],['Animações',nomeOp(MONTE.animacoes,st.anim)],['Estrutura',MONTE.secoes.filter(s=>st.secoes.indexOf(s[0])>-1).map(s=>s[1]).join(', ')||'A definir']];
}
const textoResumo=()=>'Montei uma ideia no configurador do site (prévia conceitual):\n'+resumo().map(r=>'- '+r[0]+': '+r[1]).join('\n');
let usouMonte=false;
form.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='mtNeg')st.negocio=t.value;
  else if(t.name==='mt-sec')st.secoes=$$('input[name="mt-sec"]:checked',form).map(i=>i.value);
  else if(t.name&&t.name.indexOf('mt-')===0){st[t.name.slice(3)]=t.value;if(t.name==='mt-fonte'&&R.carregarFonte)R.carregarFonte(t.value)}
  desenharPrev();
  if(!usouMonte){usouMonte=true;track('configurador_uso')}
  if(!$('#mtResumo').hidden)mostrarResumo(false);
});
function mostrarResumo(focar){
  $('#mtDl').innerHTML=resumo().map(r=>'<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>').join('');
  $('#mtResumo').hidden=false;
  if(focar){$('#mtResumo').focus({preventScroll:true});$('#mtResumo').scrollIntoView({behavior:movimento()?'smooth':'auto',block:'nearest'})}
}
$('#mtResumoBtn').addEventListener('click',()=>{mostrarResumo(true);track('configurador_resumo')});
$('#mtRevisar').addEventListener('click',()=>{form.scrollIntoView({behavior:movimento()?'smooth':'auto',block:'start'});const f=$('#mtNeg');if(f)f.focus({preventScroll:true})});
$('#mtCopiar').addEventListener('click',async()=>{
  const ok=await R.copiar(textoResumo());
  $('#mtHint').textContent=ok?'Resumo copiado.':'Não foi possível copiar sozinho. Selecione o resumo e copie.';
  if(!ok)R.selecionar($('#mtDl'));
});
/* o botão abre o WhatsApp com o resumo da ideia já escrito */
$('#mtBriefing').addEventListener('click',e=>{track('configurador_briefing');const u=R.linkWhatsApp('Olá, '+(CONFIG.marca||'Richards')+'! '+textoResumo());if(u)e.currentTarget.href=u;else{e.preventDefault();R.briefingRapido(textoResumo())}});
desenharForm();desenharPrev();

})();
