/* ====================================================
   RECANTO PESCADOR - SCRIPT.JS (Micro-Interações e Util)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const preventMultiClick = function (btnElement) {
    if (btnElement.dataset.clicked === "true") return true;
    btnElement.dataset.clicked = "true";
    setTimeout(() => {
      btnElement.dataset.clicked = "false";
    }, 400);
    return false;
  };

  const confirmBtn = document.getElementById("confirmAddToCartBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", function (e) {
      if (preventMultiClick(this)) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  // Atalho Tecla ESC para Fechar Modais
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      const openModalElem = document.querySelector(".modal.show");
      if (openModalElem) {
        const modalInstance = bootstrap.Modal.getInstance(openModalElem);
        if (modalInstance) modalInstance.hide();
      }
    }
  });

  console.log("🟢 Recanto Pescador: script.js carregado com sucesso!");
});
