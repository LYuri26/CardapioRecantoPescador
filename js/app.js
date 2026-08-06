/* ====================================================
   RECANTO PESCADOR - APP.JS (Recursos Gerais & QR Code)
   ==================================================== */

window.WHATSAPP_NUMBER = "553484012368";
window.MAX_QTY_PER_ITEM = 10;

document.addEventListener("DOMContentLoaded", function () {
  /* ----------------------------------------------------
     1. AUTO-DETECTAR MESA VIA PARÂMETRO QR CODE IN URL
     Exemplo: recantopescador.github.io/?mesa=08
  ---------------------------------------------------- */
  const urlParams = new URLSearchParams(window.location.search);
  const tableFromUrl =
    urlParams.get("mesa") || urlParams.get("table") || urlParams.get("m");

  if (tableFromUrl) {
    const formattedTable = `Mesa ${tableFromUrl.trim()}`;
    StorageManager.saveUserInfo({ table: formattedTable });

    const tableNameInput = document.getElementById("tableNameInput");
    if (tableNameInput) {
      tableNameInput.value = formattedTable;
    }
  }

  /* ----------------------------------------------------
     2. MUDANÇA AUTOMÁTICA DA NAVBAR E FECHAMENTO MÓVEL
  ---------------------------------------------------- */
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");
  const navbarCollapse = document.getElementById("navbarNav");

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (navbarCollapse && navbarCollapse.classList.contains("show")) {
        const bsCollapse =
          bootstrap.Collapse.getInstance(navbarCollapse) ||
          new bootstrap.Collapse(navbarCollapse);
        bsCollapse.hide();
      }
    });
  });

  const navbar = document.querySelector(".rustic-navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 40) {
        navbar.classList.add("shadow-lg");
      } else {
        navbar.classList.remove("shadow-lg");
      }
    });
  }

  console.log("🟢 Recanto Pescador: app.js pronto!");
});
