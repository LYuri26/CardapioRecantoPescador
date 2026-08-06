/* ====================================================
   RECANTO PESCADOR - SEARCH.JS (Busca & Favoritos Bootstrap)
   ==================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const menuSections = document.querySelectorAll(".menu-section");
  const menuItems = document.querySelectorAll(".menu-item");
  const noResultsMsg = document.getElementById("noResultsMsg");

  /* ----------------------------------------------------
     1. RENDERIZAR BOTÃO FAVORITO ESTILO BOOTSTRAP
  ---------------------------------------------------- */
  function renderFavoriteButtons() {
    menuItems.forEach((card) => {
      const cardContent = card.querySelector(".rustic-item-card");
      if (!cardContent) return;

      const itemId =
        card.getAttribute("id") ||
        card.getAttribute("data-id") ||
        card.getAttribute("data-name");
      if (!itemId) return;

      let favBtn = cardContent.querySelector(".btn-favorite");
      if (!favBtn) {
        favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className =
          "btn btn-sm btn-light border shadow-sm rounded-circle btn-favorite btn-press";
        favBtn.setAttribute("aria-label", "Favoritar prato");

        // Insere o botão dentro do container do card
        cardContent.classList.add("position-relative");
        cardContent.appendChild(favBtn);

        favBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isNowFav = StorageManager.toggleFavorite(itemId);
          updateFavBtnState(favBtn, isNowFav);
        });
      }

      const isFav = StorageManager.isFavorite(itemId);
      updateFavBtnState(favBtn, isFav);
    });
  }

  function updateFavBtnState(btn, isFav) {
    if (isFav) {
      btn.innerHTML = `<i class="fa-solid fa-heart text-danger fs-6"></i>`;
      btn.classList.add("btn-danger-subtle", "border-danger");
      btn.classList.remove("btn-light");
      btn.setAttribute("title", "Remover dos favoritos");
    } else {
      btn.innerHTML = `<i class="fa-regular fa-heart text-secondary fs-6"></i>`;
      btn.classList.remove("btn-danger-subtle", "border-danger");
      btn.classList.add("btn-light");
      btn.setAttribute("title", "Adicionar aos favoritos");
    }
  }

  /* ----------------------------------------------------
     2. BUSCA EM TEMPO REAL
  ---------------------------------------------------- */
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

  if (searchInput) searchInput.addEventListener("input", handleSearch);

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", function () {
      searchInput.value = "";
      handleSearch();
      searchInput.focus();
    });
  }

  /* ----------------------------------------------------
     3. FILTROS DE CATEGORIA E ABA DE FAVORITOS
  ---------------------------------------------------- */
  filterButtons.forEach((button) => {
    button.addEventListener("click", function () {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      this.classList.add("active");

      const filterValue = this.getAttribute("data-filter");

      if (searchInput) searchInput.value = "";
      if (clearSearchBtn) clearSearchBtn.style.display = "none";
      if (noResultsMsg) noResultsMsg.style.display = "none";

      if (filterValue === "favorites") {
        const favList = StorageManager.getFavorites();
        let favCount = 0;

        menuItems.forEach((item) => {
          const itemId =
            item.getAttribute("id") ||
            item.getAttribute("data-id") ||
            item.getAttribute("data-name");
          if (favList.includes(itemId)) {
            item.style.display = "";
            favCount++;
          } else {
            item.style.display = "none";
          }
        });

        menuSections.forEach((sec) => {
          const visible = sec.querySelectorAll(
            '.menu-item:not([style*="display: none"])',
          );
          sec.style.display = visible.length > 0 ? "" : "none";
        });

        if (noResultsMsg && favCount === 0) {
          noResultsMsg.querySelector("h5").textContent =
            "Nenhum favorito salvo";
          noResultsMsg.querySelector("p").textContent =
            "Clique no ícone de coração ❤️ nos pratos para salvá-los aqui!";
          noResultsMsg.style.display = "block";
        }
      } else {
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
      }
    });
  });

  renderFavoriteButtons();
  console.log("🟢 Recanto Pescador: Favoritos organizados com Bootstrap!");
});
