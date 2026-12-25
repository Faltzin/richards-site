<div align="center">

<img src="assets/og-imagem.jpg" alt="Richards — criação de sites para pequenos negócios" width="100%">

# Richards

**Criação de sites para pequenos negócios, com preço fechado antes de começar.**

[**siterichards.com.br**](https://siterichards.com.br) · Curitiba, PR · atendemos todo o Brasil, online

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black)
![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![WCAG 2.2 AA](https://img.shields.io/badge/Acessibilidade-WCAG_2.2_AA-2E7D32?style=flat-square)

</div>

---

## Sobre

O Richards é um estúdio de criação de sites para pequenos negócios. Somos **Ricardo, Caio e Victor**: estudamos juntos na universidade e hoje trabalhamos juntos.

Este repositório tem o código do nosso site: a vitrine do estúdio, com o portfólio, os pacotes, as perguntas frequentes e um briefing que monta o pedido de orçamento e envia direto para o nosso WhatsApp.

## Como está hoje

<p>
  <img src="docs/computador.webp" alt="Página inicial do Richards no computador" width="72%">
  <img src="docs/celular.webp" alt="Página inicial do Richards no celular" width="21%">
</p>

## Destaques

- **18 sites de demonstração**, um para cada ramo, que abrem dentro da página para o visitante testar.
- **Botões "Experimente"** que mostram, dentro de cada demo, os recursos que vêm no site.
- **Briefing passo a passo** que gera a mensagem de orçamento pronta para o WhatsApp.
- **Studio de aparência**: o visitante troca cor, fundo e intensidade das animações.
- **Feito para o celular primeiro**, testado de 320 px a 3440 px de largura.
- **Acessível**: navegação por teclado, contraste adequado e respeito à opção "reduzir animações".
- **Leve e sem rastreamento**: sem cookies e sem ferramentas de análise ativas.
- **Sem dependências externas de script**: todas as bibliotecas ficam no próprio projeto.

## Portfólio de demonstração

As marcas abaixo são fictícias e foram criadas para mostrar como fica um site em cada ramo.

| Ramo | Demo | | Ramo | Demo |
|---|---|---|---|---|
| Restaurante | [Tição](https://siterichards.com.br/demos/ticao.html) | | Imobiliária | [Mainel](https://siterichards.com.br/demos/mainel.html) |
| Arquitetura e reformas | [cumeeira](https://siterichards.com.br/demos/cumeeira.html) | | Barbearia | [Meio-Fio](https://siterichards.com.br/demos/meio-fio.html) |
| Clínica e consultório | [Clínica Arrebol](https://siterichards.com.br/demos/clinica-arrebol.html) | | Loja de roupas | [Ourela](https://siterichards.com.br/demos/ourela.html) |
| Oficina mecânica | [Graxa Limpa](https://siterichards.com.br/demos/graxa-limpa.html) | | Construtora | [Prumada](https://siterichards.com.br/demos/prumada.html) |
| Salão de beleza | [Ateliê Lume](https://siterichards.com.br/demos/atelie-lume.html) | | Dentista | [Sabiá Odontologia](https://siterichards.com.br/demos/sabia.html) |
| Advocacia | [Prado Lins Advocacia](https://siterichards.com.br/demos/prado-lins.html) | | Contabilidade | [Tinteiro Contabilidade](https://siterichards.com.br/demos/tinteiro.html) |
| Academia | [Arranco](https://siterichards.com.br/demos/arranco.html) | | Pet shop | [Trufa & Bigode](https://siterichards.com.br/demos/trufa-e-bigode.html) |
| Agência criativa | [Caxixi](https://siterichards.com.br/demos/caxixi.html) | | Pousada e hotel | [Viração](https://siterichards.com.br/demos/viracao.html) |
| Software e tecnologia | [Fileira](https://siterichards.com.br/demos/fileira.html) | | Pizzaria | [Lapilli](https://siterichards.com.br/demos/lapilli.html) |

## Pacotes

| Pacote | A partir de | Prazo |
|---|---|---|
| Essencial | R$ 900 | 7 dias úteis |
| Profissional | R$ 1.900 | 15 dias úteis |
| Manutenção mensal | sob consulta | — |

Pagamento: 50% para começar e o restante depois da aprovação do site pronto. Domínio e hospedagem ficam no nome do cliente. Suporte de 30 dias após a publicação. Os valores e as condições oficiais são os que estão no site.

## Tecnologias

| Camada | O que usamos |
|---|---|
| Estrutura | HTML, CSS e JavaScript puros, sem etapa de build |
| Animações | [GSAP](https://gsap.com) 3.12 e ScrollTrigger, [Lenis](https://lenis.darkroom.engineering) 1.1, [SplitType](https://github.com/lukePeavey/SplitType) 0.3 |
| 3D | [Three.js](https://threejs.org) r128, carregado só na demo que usa |
| Imagens | WebP em duas resoluções (computador e celular) |
| Hospedagem | Cloudflare Workers (arquivos estáticos) |

## Estrutura de pastas

```
richards-site/
├── index.html          página principal
├── 404.html            página de erro
├── _headers            cache e segurança no Cloudflare
├── robots.txt
├── sitemap.xml
├── CHANGELOG.md       mudanças por data
├── docs/               prints usados neste README
├── assets/
│   ├── dados.js        todo o conteúdo editável (contato, projetos, pacotes, FAQ)
│   ├── app.js          comportamento da página principal
│   ├── estilo.css      estilos base
│   ├── estudio3.css    visual do site e do Studio
│   ├── estudio3.js     Studio de aparência
│   ├── experiencias.*  Laboratório (carregado sob demanda)
│   └── vendor/         bibliotecas (GSAP, Lenis, SplitType, Three.js)
└── demos/
    ├── *.html          os 18 sites de demonstração
    ├── capas/          capas dos cards (computador e celular)
    ├── og/             imagens de compartilhamento de cada demo
    └── img/            fotos das demos
```

## Como editar

Quase tudo o que muda no dia a dia fica em **`assets/dados.js`**:

| O que mudar | Onde |
|---|---|
| WhatsApp, e-mail, cidade, domínio | `CONFIG` |
| Preços, prazos e forma de pagamento | `CONFIG` e `PACOTES` |
| Projetos e demos do portfólio | `PROJETOS` |
| Perguntas frequentes | `FAQ` |
| Depoimentos (seção fica escondida enquanto estiver vazia) | `DEPOIMENTOS` |

Depois de mudar CSS ou JS, atualize o número `?v=` nos links do `index.html` para quem já visitou o site receber a versão nova.

## Rodar no computador

Não precisa instalar nada. Na pasta do projeto:

```bash
# com Python
python -m http.server 8080

# ou com Node
npx serve .
```

Depois abra `http://localhost:8080`.

## Regra de atualização

> **Toda mudança no site também é enviada para este repositório.**
> O GitHub é a fonte oficial do código: o que está no ar no Cloudflare precisa estar igual ao que está aqui.

O fluxo de cada atualização:

1. Faça a mudança nos arquivos.
2. Teste no computador (veja "Rodar no computador").
3. Envie para o GitHub com uma mensagem que diga o que mudou:
   ```bash
   git add .
   git commit -m "Atualiza FAQ com pergunta sobre pagamento"
   git push
   ```
4. Publique no Cloudflare (veja "Publicar").
5. Anote a mudança no [Histórico de atualizações](#histórico-de-atualizações) logo abaixo.

Nunca publique no Cloudflare uma versão que não foi enviada para o GitHub. Assim dá para voltar a qualquer versão anterior se algo der errado.

## Publicar

O site roda no Cloudflare Workers como arquivos estáticos.

**Pelo painel:** Workers & Pages → `richards` → *New deployment* → envie a pasta do projeto → *Deploy*.

**Pela linha de comando:**

```bash
npx wrangler deploy
```

Depois de publicar, abra o site com `Ctrl+F5` e confira `/teste-404` para ver a página de erro.

## Qualidade

Antes de cada publicação, conferimos:

- 0 erros no console e 0 links quebrados na home, na 404 e nas 18 demos
- nenhuma rolagem lateral em 12 larguras de tela (320 px a 3440 px)
- todos os botões "Experimente" funcionando
- briefing completo por toque e por teclado
- todos os botões de WhatsApp com o número e a mensagem certos
- acessibilidade WCAG 2.2 AA sem falhas sérias

## Histórico de atualizações

| Data | O que mudou |
|---|---|
| 25/12/2026 | README com prints do computador e do celular, e CHANGELOG.md. O site não mudou |
| 24/12/2026 | Site passa a falar como equipe ("nós"); Curitiba no site e no Google; prazos claros no título e nas demos; limites no "incluso" das demos; 2 perguntas novas no FAQ; botão do WhatsApp só com ícone no celular; Voltar do celular fecha a demo; ajustes de cache, bateria e acessibilidade; domínio siterichards.com.br |
| 24/12/2026 | Capas dos projetos refeitas em alta resolução |

## Privacidade

O site não usa cookies nem ferramentas de rastreamento. As fontes do texto vêm do Google Fonts, e as escolhas de cor e estilo do visitante ficam salvas só no navegador dele.

## Contato

- **Site:** [siterichards.com.br](https://siterichards.com.br)
- **WhatsApp:** [(41) 98892-9624](https://wa.me/5541988929624)
- **E-mail:** richards.sites.cwb@gmail.com

---

<div align="center">

© 2026 Richards · Curitiba, PR · Todos os direitos reservados.

</div>
