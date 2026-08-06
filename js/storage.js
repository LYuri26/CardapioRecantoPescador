/* ====================================================
   RECANTO PESCADOR - LOCAL STORAGE MANAGER
   (Otimizado para GitHub Pages & Dispositivos Móveis)
   ==================================================== */

const STORAGE_KEYS = {
  CART: "recanto_cart",
  USER_INFO: "recanto_user_info", // Mesa, Nome, Observações
  FAVORITES: "recanto_favorites",
  LAST_ORDER: "recanto_last_order",
};

const StorageManager = {
  // Helper com Try/Catch para evitar falhas na navegação anônima do iOS
  _getItem(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.warn(`[LocalStorage] Erro ao ler a chave ${key}:`, e);
      return defaultValue;
    }
  },

  _setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`[LocalStorage] Erro ao gravar a chave ${key}:`, e);
    }
  },

  // --- 1. COMANDA / CARRINHO ---
  getCart() {
    return this._getItem(STORAGE_KEYS.CART, []);
  },

  saveCart(cartItems) {
    this._setItem(STORAGE_KEYS.CART, cartItems);
    this.updateCartBadgeUI();
  },

  clearCart() {
    try {
      localStorage.removeItem(STORAGE_KEYS.CART);
    } catch (e) {
      console.warn(e);
    }
    this.updateCartBadgeUI();
  },

  // --- 2. DADOS DO CLIENTE / MESA ---
  getUserInfo() {
    return this._getItem(STORAGE_KEYS.USER_INFO, {
      table: "",
      name: "",
      orderNotes: "",
    });
  },

  saveUserInfo(info) {
    const current = this.getUserInfo();
    const updated = { ...current, ...info };
    this._setItem(STORAGE_KEYS.USER_INFO, updated);
  },

  // --- 3. PRATOS FAVORITOS ---
  getFavorites() {
    return this._getItem(STORAGE_KEYS.FAVORITES, []);
  },

  isFavorite(itemId) {
    if (!itemId) return false;
    const favs = this.getFavorites();
    return favs.includes(itemId);
  },

  toggleFavorite(itemId) {
    if (!itemId) return false;
    let favs = this.getFavorites();
    let isFav = false;

    if (favs.includes(itemId)) {
      favs = favs.filter((id) => id !== itemId);
    } else {
      favs.push(itemId);
      isFav = true;
    }
    this._setItem(STORAGE_KEYS.FAVORITES, favs);
    return isFav;
  },

  // --- 4. ÚLTIMO PEDIDO (HISTÓRICO LOCAL) ---
  saveLastOrder(orderData) {
    this._setItem(STORAGE_KEYS.LAST_ORDER, {
      ...orderData,
      timestamp: new Date().toISOString(),
    });
  },

  getLastOrder() {
    return this._getItem(STORAGE_KEYS.LAST_ORDER, null);
  },

  // --- 5. ATUALIZAR CONTADOR NA TELA ---
  updateCartBadgeUI() {
    const cart = this.getCart();
    const totalCount = cart.reduce((acc, item) => acc + (item.qty || 1), 0);

    const badgeElems = document.querySelectorAll(".cart-badge-count");
    const cartBar = document.getElementById("cartBar");

    badgeElems.forEach((badge) => {
      badge.textContent = totalCount;
      badge.classList.remove("cart-bounce");
      // Força reflow para reiniciar animação CSS
      void badge.offsetWidth;
      badge.classList.add("cart-bounce");
    });

    if (cartBar) {
      cartBar.style.display = totalCount > 0 ? "block" : "none";
    }
  },
};

// Carregar contadores e UI ao abrir a página
document.addEventListener("DOMContentLoaded", () => {
  StorageManager.updateCartBadgeUI();
});
