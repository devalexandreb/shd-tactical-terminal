<div align="center">

# 🎯 SHD TACTICAL TERMINAL

### O terminal tático do The Division 2 em português — com opção em inglês

**Builds · Criador de Build · Arsenal completo · Alertas de loot · Guias de raid e incursão · Loot da semana**

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**[Acessar o site](https://shd-tactical-terminal.vercel.app)**

</div>

---

## 📡 Sobre o projeto

O **SHD Tactical Terminal** é um site interativo de fã para **The Division 2**, com estética de terminal tático da SHD: fundo industrial escuro, laranja SHD, ciano tático, scanlines e cantos chanfrados.

É uma **ferramenta de uso diário** para o agente brasileiro: abrir, ver o que vale farmar na semana, consultar a build e ir pro jogo.

> 🇧🇷 Conteúdo em **português**, com seletor **PT/EN** para a versão em inglês.

## ✨ Funcionalidades

- **🛰️ SHD Hub** — prioridades da semana e nível de ameaça das facções
- **🔥 Builds** — 10 builds com busca, filtros (PvE, PVP, Raids, Incursões, Médico/Suporte e mais), paginação e configuração completa peça por peça, com imagem real da build
- **👤 Conta de usuário** — cadastro e login com nome de agente e plataforma que joga (PlayStation, Xbox ou PC); salve builds na sua conta e filtre por **★ Minhas salvas**
- **🔍 Busca global** — um campo só (ou `Ctrl+K`) para achar builds, itens do arsenal, raides e DLCs
- **⚖️ Comparar builds** — duas builds lado a lado
- **🧩 Criador de Build** — monte armas e equipamentos do Arsenal, veja a leitura da build, compartilhe por link, baixe em PNG ou salve na conta
- **🔗 Compartilhar build** — link direto para a build, em PT ou EN
- **🔫 Arsenal Completo** — 348 itens com busca e filtro: 85 exóticos, armas e equipamentos nomeados, conjuntos verdes, marcas e armas base
- **🏴‍☠️ Guias de Raids e Incursões** — Terra de Cego, Cavalo de Ferro, Paraíso Perdido e mais
- **📦 Loot da Semana** — loot direcionado, vendedores e destaques, atualizado após o reset semanal
- **🗺️ Mapa de loot do dia** — escolha a região (Washington, Nova York, Brooklyn ou Central Park) e veja o mapa do jogo com o saque selecionado de cada distrito
- **🧮 Calculadora de DPS** — burst e sustentado com recarga, crítico e headshot
- **◆ Protótipos** — tetos, augments e como conseguir
- **🎬 Vídeos** — vídeos de The Division 2 carregados automaticamente do YouTube
- **🃏 Card de build** — imagem PNG da build para compartilhar
- **⭐ Meus Alvos** — marque os itens que procura e veja se estão disponíveis na semana
- **🔔 Alertas de loot** — sino no topo avisando, ao abrir o site, quando um item, conjunto, marca ou build marcada está disponível e onde farmar
- **📰 Atualizações e Novidades** — notícias oficiais do The Division 2 (também na tela principal), temporada, patches e changelog do site
- **❓ Ajuda / FAQ** — perguntas frequentes com busca e formulário de contato
- **📱 Leve no celular** — pensado para consultar no meio da partida

## 🗂️ Estrutura

Site em camadas, sem framework:

```
index.html                  página principal
admin.html                  painel administrativo (login restrito)
assets/
  css/estilo.css            visual do terminal
  js/app.js                 lógica do site (encapsulada em módulos)
  js/supabase.min.js        biblioteca do Supabase (conta de usuário)
  dados/*.json              builds, arsenal, exóticos, guias, loot, ajuda, novidades e textos PT/EN
  mapas/*.jpg               mapas das regiões (Washington, Nova York, Brooklyn, Central Park)
  *.jpg                     imagens reais das builds
```

Os dados de loot são atualizados **toda terça-feira, após o reset semanal** (08:00 UTC), a partir de fontes da comunidade.

## 🛠️ Tecnologias

- **HTML, CSS e JavaScript puros** — sem framework, carregamento instantâneo
- **Supabase** — autenticação de usuários e banco de dados do painel admin
- **YouTube Data API v3** — aba de vídeos
- **Deploy na Vercel** com atualização automática a cada commit
- Fontes: Rajdhani, Chakra Petch, Share Tech Mono e Inter

## 👤 Autor

Site criado por **[Alexandre](https://alexandre-portfolio-five.vercel.app)**.

## ⚠️ Aviso

Projeto de fã, sem afiliação com a Ubisoft. The Division e todos os nomes de itens, missões e facções pertencem à Ubisoft. Os dados de loot vêm da comunidade e podem divergir do jogo — confira sempre no seu inventário.

---

<div align="center">

**© 2026 Alexandre. Todos os direitos reservados.**

*Agente, a cidade precisa de você. Boa caçada.* 🎯

</div>
