/* ====================================================
   RECANTO PESCADOR - APP.JS (Configurações Gerais e Nav)
   ==================================================== */

// CONFIGURAÇÕES GLOBAIS COMPARTILHADAS (Window Scope)
window.WHATSAPP_NUMBER = "5500000000000"; // INSIRA O NÚMERO REAL COM DDD
window.MAX_QTY_PER_ITEM = 10; // Trava máxima de quantidade por produto

// FORMATADOR MONETÁRIO GLOBAL (R$)
window.formatMoney = function (value) {
  return (value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
};

document.addEventListener("DOMContentLoaded", function () {
  // 1. Fechar menu mobile automaticamente ao clicar em um link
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

  // 2. Mudar transparência e sombra da Navbar ao rolar a página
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

  // 3. Scroll suave para links com ancora (#)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    });
  });

  console.log("🟢 Recanto Pescador: app.js carregado com sucesso!");
});
