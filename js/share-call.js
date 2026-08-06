/* ====================================================
   RECANTO PESCADOR - COMPARTILHAR COMANDA & CHAMAR GARÇOM
   (100% Client-Side - GitHub Pages Ready)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  // 1. Detectar e carregar comanda compartilhada recebida na URL
  checkAndImportSharedComanda();

  // 2. Configurar botões de Chamar Garçom
  const callWaiterBtns = document.querySelectorAll(".call-waiter-btn");
  callWaiterBtns.forEach((btn) => {
    btn.addEventListener("click", handleCallWaiter);
  });

  // 3. Configurar botões de Compartilhar Comanda
  const shareCartBtn = document.getElementById("shareCartBtn");
  if (shareCartBtn) {
    shareCartBtn.addEventListener("click", handleShareCart);
  }

  const copyShareLinkBtn = document.getElementById("copyShareLinkBtn");
  if (copyShareLinkBtn) {
    copyShareLinkBtn.addEventListener("click", handleCopyShareLink);
  }
});

/* ----------------------------------------------------
   1. CHAMAR GARÇOM VIA WHATSAPP
---------------------------------------------------- */
function handleCallWaiter() {
  let userInfo = StorageManager.getUserInfo();
  let table = userInfo.table;

  if (!table) {
    table = prompt("Por favor, informe o número da sua MESA:");
    if (!table || table.trim() === "") return;
    StorageManager.saveUserInfo({
      table: `Mesa ${table.replace(/\D/g, "") || table.trim()}`,
    });
    table = StorageManager.getUserInfo().table;
  }

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  let msg = `🛎️ *CHAMADO DE GARÇOM / ATENDIMENTO*\n\n`;
  msg += `📍 *Identificação:* ${table}\n`;
  msg += `⏰ *Horário do Chamado:* ${timeStr}\n\n`;
  msg += `Olá! Precisamos de atendimento na nossa mesa, por gentileza. Obrigado!`;

  const wspNum = window.WHATSAPP_NUMBER || "553484012368";
  const url = `https://wa.me/${wspNum}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

/* ----------------------------------------------------
   2. GERAR LINK E QR CODE DA COMANDA
---------------------------------------------------- */
function generateShareUrl() {
  const cart = StorageManager.getCart();
  const userInfo = StorageManager.getUserInfo();

  if (cart.length === 0) return null;

  const dataToEncode = {
    table: userInfo.table || "",
    items: cart.map((i) => ({ n: i.name, q: i.qty, o: i.notes || "" })),
  };

  // Codificação segura para acentuação em Português (Base64 + UTF8)
  const jsonStr = JSON.stringify(dataToEncode);
  const encodedStr = encodeURIComponent(
    btoa(unescape(encodeURIComponent(jsonStr))),
  );

  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?comanda=${encodedStr}`;
}

function handleShareCart() {
  const cart = StorageManager.getCart();
  if (cart.length === 0) {
    alert("⚠️ Sua comanda está vazia! Adicione itens antes de compartilhar.");
    return;
  }

  const shareUrl = generateShareUrl();
  if (!shareUrl) return;

  // Atualiza QR Code no Modal
  const qrCodeImg = document.getElementById("qrCodeImg");
  if (qrCodeImg) {
    qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(shareUrl)}`;
  }

  // Atualiza Link do WhatsApp
  const wspShareLinkBtn = document.getElementById("wspShareLinkBtn");
  if (wspShareLinkBtn) {
    const wspMsg = `🐟 *Comanda do Recanto Pescador*\n\nAcesse o link abaixo para ver os pratos que selecionamos na nossa mesa:\n\n${shareUrl}`;
    wspShareLinkBtn.href = `https://wa.me/?text=${encodeURIComponent(wspMsg)}`;
  }

  // Armazena URL no botão de cópia
  const copyBtn = document.getElementById("copyShareLinkBtn");
  if (copyBtn) {
    copyBtn.setAttribute("data-share-url", shareUrl);
  }

  // Abre Modal de Compartilhamento
  const shareModalElem = document.getElementById("shareModal");
  if (shareModalElem) {
    const modal = bootstrap.Modal.getOrCreateInstance(shareModalElem);
    modal.show();
  }
}

function handleCopyShareLink() {
  const copyBtn = document.getElementById("copyShareLinkBtn");
  const url = copyBtn ? copyBtn.getAttribute("data-share-url") : null;

  if (url) {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = `<i class="fa-solid fa-check me-1.5"></i> Link Copiado!`;
        copyBtn.classList.replace("btn-warning", "btn-success");

        setTimeout(() => {
          copyBtn.innerHTML = originalHtml;
          copyBtn.classList.replace("btn-success", "btn-warning");
        }, 2500);
      })
      .catch(() => {
        alert("Copie o link da comanda:\n" + url);
      });
  }
}

/* ----------------------------------------------------
   3. IMPORTAR COMANDA COMPARTILHADA DA URL
---------------------------------------------------- */
function checkAndImportSharedComanda() {
  const urlParams = new URLSearchParams(window.location.search);
  const comandaParam = urlParams.get("comanda");

  if (!comandaParam) return;

  try {
    const jsonStr = decodeURIComponent(
      escape(atob(decodeURIComponent(comandaParam))),
    );
    const decodedData = JSON.parse(jsonStr);

    if (decodedData && decodedData.items && decodedData.items.length > 0) {
      const importedCart = decodedData.items.map((i) => ({
        name: i.n,
        qty: i.q,
        notes: i.o || "",
      }));

      // Restaura mesa
      if (decodedData.table) {
        StorageManager.saveUserInfo({ table: decodedData.table });
      }

      // Salva carrinho
      StorageManager.saveCart(importedCart);

      // Limpa parâmetro 'comanda' da URL sem recarregar a página
      const newUrl =
        window.location.pathname +
        (decodedData.table
          ? `?mesa=${encodeURIComponent(decodedData.table)}`
          : "");
      window.history.replaceState({}, document.title, newUrl);

      setTimeout(() => {
        alert(
          `📥 COMANDA COMPARTILHADA DA MESA!\n\nForam carregados ${importedCart.length} item(ns) para a sua tela.`,
        );
        if (typeof updateCartUI === "function") updateCartUI();
      }, 600);
    }
  } catch (e) {
    console.warn("Erro ao importar comanda da URL:", e);
  }
}
