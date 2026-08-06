/* ====================================================
   RECANTO PESCADOR - MENU.JS (Comanda, Modais & Storage)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  // Carrega o carrinho salvo no LocalStorage
  let cart = StorageManager.getCart();
  let currentModalItemData = null;
  let currentModalQty = 1;

  // Elementos do Modal de Item
  const itemModalTitle = document.getElementById("itemModalTitle");
  const portionOptionsContainer = document.getElementById(
    "portionOptionsContainer",
  );
  const modalQtyDisplay = document.getElementById("modalQtyDisplay");
  const itemNotesInput = document.getElementById("itemNotesInput");
  const btnDecreaseQty = document.getElementById("btnDecreaseQty");
  const btnIncreaseQty = document.getElementById("btnIncreaseQty");
  const confirmAddToCartBtn = document.getElementById("confirmAddToCartBtn");

  // Elementos da Comanda / Carrinho
  const cartBar = document.getElementById("cartBar");
  const modalCartTotal = document.getElementById("modalCartTotal");
  const cartItemsList = document.getElementById("cartItemsList");
  const tableNameInput = document.getElementById("tableNameInput");
  const orderNotesInput = document.getElementById("orderNotesInput");
  const sendOrderWspBtn = document.getElementById("sendOrderWspBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const menuItems = document.querySelectorAll(".menu-item");

  /* ----------------------------------------------------
     1. INICIALIZAÇÃO E RESTAURAÇÃO DO LOCAL STORAGE
  ---------------------------------------------------- */
  function initSavedData() {
    // Restaura informações da Mesa e Observações salvas
    const savedInfo = StorageManager.getUserInfo();
    if (tableNameInput && savedInfo.table) {
      tableNameInput.value = savedInfo.table;
    }
    if (orderNotesInput && savedInfo.orderNotes) {
      orderNotesInput.value = savedInfo.orderNotes;
    }

    // Atualiza a interface com o carrinho persistido
    updateCartUI();
  }

  // Persistir Mesa e Observações conforme o cliente digita no celular
  if (tableNameInput) {
    tableNameInput.addEventListener("input", function () {
      StorageManager.saveUserInfo({ table: this.value.trim() });
    });
  }

  if (orderNotesInput) {
    orderNotesInput.addEventListener("input", function () {
      StorageManager.saveUserInfo({ orderNotes: this.value.trim() });
    });
  }

  /* ----------------------------------------------------
     2. ESCUTADOR GLOBAL DE CLIQUES
  ---------------------------------------------------- */
  document.addEventListener("click", function (e) {
    // Abrir Modal de Adição
    const addBtn = e.target.closest(".add-to-cart-btn, .order-item-btn");
    if (addBtn) {
      e.preventDefault();
      const type = addBtn.getAttribute("data-type") || "single";
      const name =
        addBtn.getAttribute("data-name") ||
        addBtn.getAttribute("data-item") ||
        "Prato";
      const card = addBtn.closest(".menu-item");
      const cardId = card
        ? card.getAttribute("id") || card.getAttribute("data-id")
        : null;

      openItemModal({ cardId, type, name });
      return;
    }

    // Abrir Modal da Comanda
    const cartBtn = e.target.closest(".open-cart-btn");
    if (cartBtn) {
      e.preventDefault();
      const cartModalElem = document.getElementById("cartModal");
      if (cartModalElem) {
        const modalInstance =
          bootstrap.Modal.getOrCreateInstance(cartModalElem);
        modalInstance.show();
      }
    }
  });

  /* ----------------------------------------------------
     3. GERENCIAMENTO DO MODAL DE ITEM
  ---------------------------------------------------- */
  function openItemModal(data) {
    currentModalItemData = data;
    currentModalQty = 1;

    const itemModalElem = document.getElementById("itemDetailModal");
    if (!itemModalElem) return;

    if (itemModalTitle) itemModalTitle.textContent = data.name;
    if (modalQtyDisplay) modalQtyDisplay.textContent = "1";
    if (itemNotesInput) itemNotesInput.value = "";

    if (data.type === "portion") {
      if (portionOptionsContainer)
        portionOptionsContainer.style.display = "block";
      const r500 = document.getElementById("radio500g");
      if (r500) r500.checked = true;
    } else {
      if (portionOptionsContainer)
        portionOptionsContainer.style.display = "none";
    }

    const modalInstance = bootstrap.Modal.getOrCreateInstance(itemModalElem);
    modalInstance.show();
  }

  if (btnDecreaseQty) {
    btnDecreaseQty.addEventListener("click", function () {
      if (currentModalQty > 1) {
        currentModalQty--;
        modalQtyDisplay.textContent = currentModalQty;
      }
    });
  }

  if (btnIncreaseQty) {
    btnIncreaseQty.addEventListener("click", function () {
      const maxQty = window.MAX_QTY_PER_ITEM || 10;
      if (currentModalQty < maxQty) {
        currentModalQty++;
        modalQtyDisplay.textContent = currentModalQty;
      } else {
        alert(`Limite máximo de ${maxQty} unidades por item.`);
      }
    });
  }

  if (confirmAddToCartBtn) {
    confirmAddToCartBtn.addEventListener("click", function () {
      if (!currentModalItemData) return;

      let finalName = currentModalItemData.name;
      if (currentModalItemData.type === "portion") {
        const selectedRadio = document.querySelector(
          'input[name="portionSizeRadio"]:checked',
        );
        const size = selectedRadio ? selectedRadio.value : "500g";
        finalName += ` (${size})`;
      }

      const notes = itemNotesInput ? itemNotesInput.value.trim() : "";
      addToCart(finalName, currentModalQty, notes, currentModalItemData.cardId);

      const itemModalElem = document.getElementById("itemDetailModal");
      if (itemModalElem) {
        const modalInstance = bootstrap.Modal.getInstance(itemModalElem);
        if (modalInstance) modalInstance.hide();
      }
    });
  }

  function addToCart(name, qty, notes, cardId) {
    const maxQty = window.MAX_QTY_PER_ITEM || 10;
    const existingIndex = cart.findIndex(
      (item) => item.name === name && item.notes === notes,
    );

    if (existingIndex > -1) {
      if (cart[existingIndex].qty + qty > maxQty) {
        alert(`Você já possui este item na comanda. Limite: ${maxQty} un.`);
        return;
      }
      cart[existingIndex].qty += qty;
    } else {
      cart.push({ name, qty, notes, cardId });
    }

    // Salva automaticamente no LocalStorage
    StorageManager.saveCart(cart);
    updateCartUI();
  }

  /* ----------------------------------------------------
     4. ATUALIZAR INTERFACE E INDICADORES VISUAIS
  ---------------------------------------------------- */
  function updateCartUI() {
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);

    if (modalCartTotal) {
      modalCartTotal.textContent = `${totalItems} item(ns)`;
    }

    StorageManager.updateCartBadgeUI();
    renderCartList();
    updateMenuVisualIndicators();
  }

  function updateMenuVisualIndicators() {
    menuItems.forEach((card) => {
      const cardName = card.getAttribute("data-name");
      if (!cardName) return;

      const inCartItems = cart.filter((i) => i.name.includes(cardName));
      const totalQtyCard = inCartItems.reduce((sum, i) => sum + i.qty, 0);

      let badgeElem = card.querySelector(".selected-badge");

      if (totalQtyCard > 0) {
        card.classList.add("item-in-cart");
        if (!badgeElem) {
          badgeElem = document.createElement("span");
          badgeElem.className = "selected-badge ms-2";
          const targetTitle = card.querySelector(".card-title, h5, h6");
          if (targetTitle) targetTitle.appendChild(badgeElem);
        }
        badgeElem.textContent = `✓ Na comanda (${totalQtyCard})`;
      } else {
        card.classList.remove("item-in-cart");
        if (badgeElem) badgeElem.remove();
      }
    });
  }

  /* ----------------------------------------------------
     5. RENDERIZAR E EDITAR ITENS DA COMANDA
  ---------------------------------------------------- */
  function renderCartList() {
    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `<div class="text-center py-4 text-muted">
        <i class="fa-solid fa-utensils fs-1 d-block mb-2 text-secondary"></i>
        Sua comanda está vazia.<br><small>Adicione pratos ou bebidas do cardápio!</small>
      </div>`;
      return;
    }

    let html = '<ul class="list-group list-group-flush">';
    cart.forEach((item, index) => {
      html += `
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
            <div style="max-width: 68%;">
                <strong class="d-block text-dark fs-6">${item.name}</strong>
                ${item.notes ? `<small class="d-block text-danger">Obs: ${item.notes}</small>` : ""}
            </div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-danger btn-press rounded-circle px-2 py-0 remove-one-btn" data-index="${index}">-</button>
                <span class="fw-bold px-1">${item.qty}</span>
                <button class="btn btn-sm btn-outline-success btn-press rounded-circle px-2 py-0 add-one-btn" data-index="${index}">+</button>
            </div>
        </li>
      `;
    });
    html += "</ul>";
    cartItemsList.innerHTML = html;

    const maxQty = window.MAX_QTY_PER_ITEM || 10;

    cartItemsList.querySelectorAll(".add-one-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"));
        if (cart[idx].qty < maxQty) {
          cart[idx].qty += 1;
          StorageManager.saveCart(cart);
          updateCartUI();
        } else {
          alert(`Limite máximo de ${maxQty} unidades.`);
        }
      });
    });

    cartItemsList.querySelectorAll(".remove-one-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"));
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        StorageManager.saveCart(cart);
        updateCartUI();
      });
    });
  }

  // Limpar Comanda inteira
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", function () {
      if (cart.length === 0) return;
      if (confirm("Deseja realmente esvaziar sua comanda?")) {
        cart = [];
        StorageManager.clearCart();
        updateCartUI();
      }
    });
  }

  /* ----------------------------------------------------
     6. ENVIAR PEDIDO DIRETO PARA O WHATSAPP
  ---------------------------------------------------- */
  if (sendOrderWspBtn) {
    sendOrderWspBtn.addEventListener("click", function () {
      if (cart.length === 0) {
        alert("⚠️ Sua comanda está vazia! Adicione produtos antes de enviar.");
        return;
      }

      const table = tableNameInput ? tableNameInput.value.trim() : "";
      if (!table) {
        alert(
          "⚠️ Informe o NÚMERO DA MESA ou SEU NOME para enviarmos o pedido!",
        );
        if (tableNameInput) tableNameInput.focus();
        return;
      }

      const generalNotes = orderNotesInput ? orderNotesInput.value.trim() : "";

      // Salva informações do cliente no LocalStorage
      StorageManager.saveUserInfo({ table, orderNotes: generalNotes });

      let msg = `*🐟 NOVO PEDIDO - RECANTO PESCADOR*\n\n`;
      msg += `📍 *Mesa / Identificação:* ${table}\n`;
      msg += `------------------------------------\n`;

      cart.forEach((item) => {
        msg += `• *${item.qty}x* ${item.name}\n`;
        if (item.notes) msg += `   └ _Obs: ${item.notes}_\n`;
      });

      msg += `------------------------------------\n`;
      if (generalNotes) msg += `📝 *Observações Gerais:* ${generalNotes}\n\n`;
      msg += `Favor confirmar o recebimento do pedido. Obrigado!`;

      // Salva histórico local do último pedido enviado
      StorageManager.saveLastOrder({ table, items: cart, notes: generalNotes });

      const wspNum = window.WHATSAPP_NUMBER || "553484012368";
      const url = `https://wa.me/${wspNum}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank");
    });
  }

  // Executa restauração ao iniciar
  initSavedData();
  console.log("🟢 Recanto Pescador: menu.js sincronizado com LocalStorage!");
});
