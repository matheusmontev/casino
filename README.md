# 🎰 Cassino de Brincadeira

Este é um projeto de cassino simulator desenvolvido 100% no frontend, focado em estética **Dark Neon**, animações fluidas e microinterações. O objetivo é puramente recreativo e educativo, utilizando apenas tecnologias web nativas.

> ⚠️ **IMPORTANTE:** Este projeto é uma brincadeira. Não há envolvimento de dinheiro real, apostas reais ou integrações externas. O "saldo" é composto por moedas fictícias.

## 🚀 Tecnologias
- **HTML5**: Estrutura semântica e acessível.
- **CSS3**: Variáveis (CSS Props), Glassmorphism, Flexbox/Grid e animações nativas (`@keyframes`).
- **JavaScript (Vanilla)**: Lógica de jogo baseada em `Math.random()`, manipulação de DOM e Web Audio API.

## 🎮 Minijogos
1.  **Slot Machine**: Mecânica clássica de 3 rolos com 6 ícones diferentes e multiplicadores de até x10.
2.  **Roleta**: Roda circular (SVG inline) com 37 números. Apostas em cores (Vermelho/Preto x2 ou Verde x10).
3.  **Dados (Craps)**: Aposta na soma de dois dados (>7, <7 ou =7).

## ✨ Funcionalidades
- **Saldo Persistente**: Utiliza `localStorage` para manter seu saldo entre sessões.
- **Bônus Diário**: Ganhe moedas extras uma vez por sessão.
- **Feedback Visual**: Notificações flutuantes (toasts) e efeito de confete em grandes vitórias.
- **Sons Dinâmicos**: Efeitos sonoros gerados via código (Web Audio API) sem arquivos externos.
- **Histórico Global**: Registro das últimas 15 jogadas para acompanhar seu desempenho.
- **Design Responsivo**: Adaptado para desktop, tablets e dispositivos mobile.

## 🛠️ Como rodar o projeto
Como o projeto não possui backend nem dependências externas, basta abrir o arquivo `index.html` em qualquer navegador moderno:

1. Clone o repositório ou baixe os arquivos.
2. Navegue até a pasta do projeto.
3. Clique duas vezes em `index.html`.

## 📂 Estrutura de Arquivos
- `index.html`: Toda a estrutura do site e seções.
- `styles.css`: Sistema de design neon, layout responsivo e animações.
- `script.js`: Lógica dos jogos, gerenciamento de estado e efeitos sonoros.

---
Desenvolvido para fins de estudo e diversão. 🎰✨