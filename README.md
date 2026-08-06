# 🐟 Recanto Pescador — Cardápio Digital Interativo & Pesque Pague

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Active-brightgreen?style=for-the-badge&logo=github)](https://lyuri26.github.io/CardapioRecanto/)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5.3.2-purple?style=for-the-badge&logo=bootstrap)](https://getbootstrap.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

> Aplicação web interativa desenvolvida para o **Restaurante & Pesque Pague Recanto Pescador**. O sistema funciona como um cardápio digital completo, permitindo aos clientes buscar pratos, selecionar tamanhos de porção, gerenciar comanda em tempo real e enviar o pedido formatado diretamente para o WhatsApp do estabelecimento.

---

## 🌐 Demonstração Online

Acesse o cardápio ao vivo publicado no GitHub Pages:
👉 **[https://lyuri26.github.io/CardapioRecanto/](https://lyuri26.github.io/CardapioRecanto/)**

---

## ✨ Funcionalidades Principais

- 🔍 **Busca Dinâmica em Tempo Real:** Pesquisa rápida por nome do prato, ingredientes ou bebidas (ex: *tilápia*, *chopp*, *picanha*).
- 🏷️ **Filtro por Categorias:** Navegação rápida entre Porções, À La Carte, Bebidas e Pesca Esportiva.
- 🍲 **Escolha de Tamanho de Porção:** Modal interativo para selecionar o peso/tamanho desejado (500g ou 800g) com cálculo automático de valor.
- ✏️ **Observações no Item:** Permite adicionar preferências personalizadas (ex: *"sem cebola"*, *"molho à parte"*, *"bem passado"*).
- 🧾 **Comanda Virtual / Carrinho:**
  - Adição e remoção dinâmica de itens.
  - Contador de itens na barra flutuante e na navbar.
  - Campo obrigatório para identificação da mesa/cliente.
  - Campo de observações gerais do pedido.
  - Cálculo do valor total atualizado em tempo real.
- 📲 **Envio de Pedido para o WhatsApp:** Formatação automática do resumo do pedido para envio direto ao atendimento com número da mesa, itens, quantidades e observações.
- 🎣 **Informativo de Pesca Esportiva:** Seção dedicada às espécies disponíveis no lago, modalidades de pesca e regulamento interno.
- 📱 **Design Rústico e Responsivo:** Layout adaptável para smartphones, tablets e computadores, com visual acolhedor e focado na experiência do usuário (UX/UI).

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estruturação semântica da página.
- **CSS3:** Estilização personalizada, animações e regras de responsividade (`style.css`, `responsive.css`, `animations.css`).
- **Bootstrap 5 (v5.3.2):** Sistema de grid responsivo, modais, componentes de interface e utilitários.
- **JavaScript (Vanilla ES6+):** Lógica da comanda/carrinho, busca dinâmica, filtros e formatação da mensagem do WhatsApp.
- **Font Awesome 6:** Ícones vetoriais modernos.
- **Google Fonts:** Tipografias *Playfair Display* e *Poppins*.

---

## 📂 Estrutura do Projeto

```text
CardapioRecanto/
├── css/
│   ├── animations.css    # Animações de entrada e efeitos visuais
│   ├── responsive.css    # Ajustes e media queries para telas menores
│   └── style.css         # Estilos rústicos do tema principal
├── js/
│   ├── app.js            # Gerenciamento da comanda, carrinho e WhatsApp
│   ├── menu.js           # Lógica do modal de seleção de pratos e porções
│   ├── search.js         # Filtros de categorias e barra de busca em tempo real
│   └── script.js         # Inicializações globais e interações da interface
├── .nojekyll             # Arquivo para compatibilidade com o GitHub Pages
├── index.html            # Estrutura principal da aplicação
└── README.md             # Documentação do projeto