/* ====================================================
   RECANTO PESCADOR - SEARCH.JS (Busca & Filtros)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const menuSections = document.querySelectorAll(".menu-section");
  const menuItems = document.querySelectorAll(".menu-item");
  const noResultsMsg = document.getElementById("noResultsMsg");

  // Função de Busca em Tempo Real
  function handleSearch() {
    if (!searchInput) return;
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (clearSearchBtn) {
      clearSearchBtn.style.display = searchTerm.length > 0 ? "block" : "none";
    }

    let totalVisible = 0;

    menuItems.forEach((item) => {
      const itemName = (item.getAttribute("data-name") || "").toLowerCase();
      const textContent = item.textContent.toLowerCase();

      if (itemName.includes(searchTerm) || textContent.includes(searchTerm)) {
        item.style.display = "";
        totalVisible++;
      } else {
        item.style.display = "none";
      }
    });

    menuSections.forEach((section) => {
      if (searchTerm === "") {
        section.style.display = "";
      } else {
        const visibleInSec = section.querySelectorAll(
          '.menu-item:not([style*="display: none"])',
        );
        section.style.display = visibleInSec.length > 0 ? "" : "none";
      }
    });

    if (noResultsMsg) {
      noResultsMsg.style.display =
        totalVisible === 0 && searchTerm !== "" ? "block" : "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", function () {
      searchInput.value = "";
      handleSearch();
      searchInput.focus();
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", function () {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      this.classList.add("active");

      const filterValue = this.getAttribute("data-filter");

      if (searchInput) searchInput.value = "";
      if (clearSearchBtn) clearSearchBtn.style.display = "none";
      if (noResultsMsg) noResultsMsg.style.display = "none";

      menuItems.forEach((item) => (item.style.display = ""));

      menuSections.forEach((section) => {
        if (
          filterValue === "all" ||
          section.getAttribute("data-category") === filterValue
        ) {
          section.style.display = "";
        } else {
          section.style.display = "none";
        }
      });
    });
  });

  console.log("🟢 Recanto Pescador: search.js carregado com sucesso!");
});
