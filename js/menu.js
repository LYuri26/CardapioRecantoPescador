/* ====================================================
   RECANTO PESCADOR - MENU.JS (Comanda e Modais)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  let cart = [];
  let currentModalItemData = null;
  let currentModalQty = 1;

  // Elementos do Modal
  const itemModalTitle = document.getElementById("itemModalTitle");
  const portionOptionsContainer = document.getElementById(
    "portionOptionsContainer",
  );
  const singlePriceContainer = document.getElementById("singlePriceContainer");
  const modalSinglePrice = document.getElementById("modalSinglePrice");
  const modalPrice500 = document.getElementById("modalPrice500");
  const modalPrice800 = document.getElementById("modalPrice800");
  const modalQtyDisplay = document.getElementById("modalQtyDisplay");
  const modalSubtotalText = document.getElementById("modalSubtotalText");
  const itemNotesInput = document.getElementById("itemNotesInput");
  const btnDecreaseQty = document.getElementById("btnDecreaseQty");
  const btnIncreaseQty = document.getElementById("btnIncreaseQty");
  const confirmAddToCartBtn = document.getElementById("confirmAddToCartBtn");

  // Elementos da Comanda
  const cartBar = document.getElementById("cartBar");
  const cartTotalText = document.getElementById("cartTotalText");
  const modalCartTotal = document.getElementById("modalCartTotal");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartBadgeCounts = document.querySelectorAll(".cart-badge-count");
  const tableNameInput = document.getElementById("tableNameInput");
  const orderNotesInput = document.getElementById("orderNotesInput");
  const sendOrderWspBtn = document.getElementById("sendOrderWspBtn");
  const menuItems = document.querySelectorAll(".menu-item");

  /* ----------------------------------------------------
     1. ESCUTADOR GLOBAL DE CLIQUES (DELEGAÇÃO DE EVENTOS)
  ---------------------------------------------------- */
  document.addEventListener("click", function (e) {
    // Verifica se clicou em um botão de adicionar
    const addBtn = e.target.closest(".add-to-cart-btn, .order-item-btn");
    if (addBtn) {
      e.preventDefault();

      const type = addBtn.getAttribute("data-type") || "single";
      const name =
        addBtn.getAttribute("data-name") ||
        addBtn.getAttribute("data-item") ||
        "Prato";
      const price = parseFloat(addBtn.getAttribute("data-price") || "0");
      const p500 = parseFloat(addBtn.getAttribute("data-p500") || "0");
      const p800 = parseFloat(addBtn.getAttribute("data-p800") || "0");
      const cardId = addBtn.closest(".menu-item")
        ? addBtn.closest(".menu-item").getAttribute("id")
        : null;

      openItemModal({ cardId, type, name, price, p500, p800 });
      return;
    }

    // Verifica se clicou para abrir a comanda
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
     2. ABERTURA E CONFIGURAÇÃO DO MODAL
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
      if (singlePriceContainer) singlePriceContainer.style.display = "none";
      if (modalPrice500)
        modalPrice500.textContent = window.formatMoney(data.p500);
      if (modalPrice800)
        modalPrice800.textContent = window.formatMoney(data.p800);

      const r500 = document.getElementById("radio500g");
      if (r500) r500.checked = true;
    } else {
      if (portionOptionsContainer)
        portionOptionsContainer.style.display = "none";
      if (singlePriceContainer) singlePriceContainer.style.display = "block";
      if (modalSinglePrice)
        modalSinglePrice.textContent = window.formatMoney(data.price);
    }

    updateModalSubtotal();

    const modalInstance = bootstrap.Modal.getOrCreateInstance(itemModalElem);
    modalInstance.show();
  }

  function getSelectedModalPrice() {
    if (!currentModalItemData) return 0;
    if (currentModalItemData.type === "portion") {
      const selectedRadio = document.querySelector(
        'input[name="portionSizeRadio"]:checked',
      );
      const size = selectedRadio ? selectedRadio.value : "500g";
      return size === "500g"
        ? currentModalItemData.p500
        : currentModalItemData.p800;
    }
    return currentModalItemData.price;
  }

  function updateModalSubtotal() {
    const unitPrice = getSelectedModalPrice();
    const subtotal = unitPrice * currentModalQty;
    if (modalSubtotalText)
      modalSubtotalText.textContent = window.formatMoney(subtotal);
  }

  document
    .querySelectorAll('input[name="portionSizeRadio"]')
    .forEach((radio) => {
      radio.addEventListener("change", updateModalSubtotal);
    });

  if (btnDecreaseQty) {
    btnDecreaseQty.addEventListener("click", function () {
      if (currentModalQty > 1) {
        currentModalQty--;
        modalQtyDisplay.textContent = currentModalQty;
        updateModalSubtotal();
      }
    });
  }

  if (btnIncreaseQty) {
    btnIncreaseQty.addEventListener("click", function () {
      const maxQty = window.MAX_QTY_PER_ITEM || 10;
      if (currentModalQty < maxQty) {
        currentModalQty++;
        modalQtyDisplay.textContent = currentModalQty;
        updateModalSubtotal();
      } else {
        alert(`Limite máximo de ${maxQty} unidades por item.`);
      }
    });
  }

  /* ----------------------------------------------------
     3. CONFIRMAÇÃO E ADIÇÃO
  ---------------------------------------------------- */
  if (confirmAddToCartBtn) {
    confirmAddToCartBtn.addEventListener("click", function () {
      if (!currentModalItemData) return;

      let finalName = currentModalItemData.name;
      let finalPrice = getSelectedModalPrice();

      if (currentModalItemData.type === "portion") {
        const selectedRadio = document.querySelector(
          'input[name="portionSizeRadio"]:checked',
        );
        const size = selectedRadio ? selectedRadio.value : "500g";
        finalName += ` (${size})`;
      }

      const notes = itemNotesInput ? itemNotesInput.value.trim() : "";

      addToCart(
        finalName,
        finalPrice,
        currentModalQty,
        notes,
        currentModalItemData.cardId,
      );

      const itemModalElem = document.getElementById("itemDetailModal");
      if (itemModalElem) {
        const modalInstance = bootstrap.Modal.getInstance(itemModalElem);
        if (modalInstance) modalInstance.hide();
      }
    });
  }

  function addToCart(name, price, qty, notes, cardId) {
    const maxQty = window.MAX_QTY_PER_ITEM || 10;
    const existingIndex = cart.findIndex(
      (item) => item.name === name && item.notes === notes,
    );

    if (existingIndex > -1) {
      if (cart[existingIndex].qty + qty > maxQty) {
        alert(
          `Você já possui este item na comanda. O limite máximo é de ${maxQty} unidades.`,
        );
        return;
      }
      cart[existingIndex].qty += qty;
    } else {
      cart.push({ name, price, qty, notes, cardId });
    }

    updateCartUI();
  }

  /* ----------------------------------------------------
     4. ATUALIZAR INTERFACE E BADGES
  ---------------------------------------------------- */
  function updateCartUI() {
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

    cartBadgeCounts.forEach((b) => (b.textContent = totalItems));

    if (cartBar) {
      cartBar.style.display = totalItems > 0 ? "block" : "none";
    }

    if (cartTotalText)
      cartTotalText.textContent = window.formatMoney(totalPrice);
    if (modalCartTotal)
      modalCartTotal.textContent = window.formatMoney(totalPrice);

    renderCartList();
    updateMenuVisualIndicators();
  }

  function updateMenuVisualIndicators() {
    menuItems.forEach((card) => {
      const cardName = card.getAttribute("data-name");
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
     5. RENDERIZAR COMANDA
  ---------------------------------------------------- */
  function renderCartList() {
    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `<div class="text-center py-4 text-muted">
        <i class="fa-solid fa-cart-flatbed fs-1 d-block mb-2 text-secondary"></i>
        Sua comanda está vazia. Adicione itens do cardápio!
      </div>`;
      return;
    }

    let html = '<ul class="list-group list-group-flush">';
    cart.forEach((item, index) => {
      html += `
        <li class="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
            <div style="max-width: 60%;">
                <strong class="d-block text-dark fs-6">${item.name}</strong>
                <small class="text-muted">${window.formatMoney(item.price)} un</small>
                ${item.notes ? `<small class="d-block text-danger">Obs: ${item.notes}</small>` : ""}
            </div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-danger rounded-circle px-2 py-0 remove-one-btn" data-index="${index}">-</button>
                <span class="fw-bold px-1">${item.qty}</span>
                <button class="btn btn-sm btn-outline-success rounded-circle px-2 py-0 add-one-btn" data-index="${index}">+</button>
                <span class="fw-bold text-success ms-2" style="min-width: 75px; text-align: right;">${window.formatMoney(item.price * item.qty)}</span>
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
          updateCartUI();
        } else {
          alert(`Limite de ${maxQty} unidades por item.`);
        }
      });
    });

    cartItemsList.querySelectorAll(".remove-one-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"));
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        updateCartUI();
      });
    });
  }

  /* ----------------------------------------------------
     6. ENVIAR PARA O WHATSAPP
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
          "⚠️ Por favor, informe o NÚMERO DA MESA ou NOME DO CLIENTE para identificação do pedido!",
        );
        if (tableNameInput) tableNameInput.focus();
        return;
      }

      let msg = `*🐟 NOVO PEDIDO - RECANTO PESCADOR*\n\n`;
      msg += `📍 *Mesa / Identificação:* ${table}\n`;
      msg += `------------------------------------\n`;

      cart.forEach((item) => {
        msg += `• *${item.qty}x* ${item.name} - _${window.formatMoney(item.price * item.qty)}_\n`;
        if (item.notes) msg += `   └ _Obs: ${item.notes}_\n`;
      });

      const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      msg += `------------------------------------\n`;
      msg += `💰 *TOTAL DO PEDIDO:* *${window.formatMoney(totalPrice)}*\n`;

      const notes = orderNotesInput ? orderNotesInput.value.trim() : "";
      if (notes) msg += `\n📝 *Observações Gerais:* ${notes}\n`;

      msg += `\nFavor confirmar o recebimento e tempo de preparo. Obrigado!`;

      const wspNum = window.WHATSAPP_NUMBER || "5500000000000";
      const url = `https://wa.me/${wspNum}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank");
    });
  }

  console.log("🟢 Recanto Pescador: menu.js carregado com sucesso!");
});
