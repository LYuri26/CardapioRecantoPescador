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
  const modalQtyDisplay = document.getElementById("modalQtyDisplay");
  const itemNotesInput = document.getElementById("itemNotesInput");
  const btnDecreaseQty = document.getElementById("btnDecreaseQty");
  const btnIncreaseQty = document.getElementById("btnIncreaseQty");
  const confirmAddToCartBtn = document.getElementById("confirmAddToCartBtn");

  // Elementos da Comanda
  const cartBar = document.getElementById("cartBar");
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
    const addBtn = e.target.closest(".add-to-cart-btn, .order-item-btn");
    if (addBtn) {
      e.preventDefault();

      const type = addBtn.getAttribute("data-type") || "single";
      const name =
        addBtn.getAttribute("data-name") ||
        addBtn.getAttribute("data-item") ||
        "Prato";
      const cardId = addBtn.closest(".menu-item")
        ? addBtn.closest(".menu-item").getAttribute("id")
        : null;

      openItemModal({ cardId, type, name });
      return;
    }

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

  /* ----------------------------------------------------
     3. CONFIRMAÇÃO E ADIÇÃO
  ---------------------------------------------------- */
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
        alert(
          `Você já possui este item na comanda. O limite máximo é de ${maxQty} unidades.`,
        );
        return;
      }
      cart[existingIndex].qty += qty;
    } else {
      cart.push({ name, qty, notes, cardId });
    }

    updateCartUI();
  }

  /* ----------------------------------------------------
     4. ATUALIZAR INTERFACE E BADGES
  ---------------------------------------------------- */
  function updateCartUI() {
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);

    cartBadgeCounts.forEach((b) => (b.textContent = totalItems));

    if (cartBar) {
      cartBar.style.display = totalItems > 0 ? "block" : "none";
    }

    if (modalCartTotal) {
      modalCartTotal.textContent = `${totalItems} item(ns)`;
    }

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
            <div style="max-width: 70%;">
                <strong class="d-block text-dark fs-6">${item.name}</strong>
                ${item.notes ? `<small class="d-block text-danger">Obs: ${item.notes}</small>` : ""}
            </div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-danger rounded-circle px-2 py-0 remove-one-btn" data-index="${index}">-</button>
                <span class="fw-bold px-1">${item.qty}</span>
                <button class="btn btn-sm btn-outline-success rounded-circle px-2 py-0 add-one-btn" data-index="${index}">+</button>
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
        msg += `• *${item.qty}x* ${item.name}\n`;
        if (item.notes) msg += `   └ _Obs: ${item.notes}_\n`;
      });

      msg += `------------------------------------\n`;

      const notes = orderNotesInput ? orderNotesInput.value.trim() : "";
      if (notes) msg += `📝 *Observações Gerais:* ${notes}\n\n`;

      msg += `Favor confirmar o recebimento e tempo de preparo. Obrigado!`;

      const wspNum = window.WHATSAPP_NUMBER || "553484012368";
      const url = `https://wa.me/${wspNum}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank");
    });
  }

  console.log("🟢 Recanto Pescador: menu.js carregado com sucesso!");
});
