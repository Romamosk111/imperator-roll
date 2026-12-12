
const cart = [];

function refreshProductCards() {
  if (typeof window.updateProductCardControls === "function") {
    window.updateProductCardControls();
  }
}

function addToCart(productId) {
  const product = (window.catalog || []).find(
    item => Number(item.id) === Number(productId)
  );

  if (!product) return false;

  const existingItem = cart.find(
    item => Number(item.id) === Number(productId)
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  updateCartCount();
  renderCart();
  refreshProductCards();

  return true;
}

function updateCartCount() {
  const cartCount = document.getElementById("cartCount");

  if (!cartCount) return;

  const total = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  cartCount.textContent = total;
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    return sum + Number(item.price || 0) * item.quantity;
  }, 0);
}

function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU") + " ₽";
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutButton = document.getElementById("checkoutButton");

  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span>🛍</span>
        <h3>Пока здесь пусто</h3>
        <p>Добавьте что-нибудь вкусное из нашего меню.</p>
      </div>
    `;

    if (cartTotal) {
      cartTotal.textContent = "0 ₽";
    }

    if (checkoutButton) {
      checkoutButton.disabled = true;
    }

    const checkoutTotal = document.getElementById("checkoutTotal");

    if (checkoutTotal) {
      checkoutTotal.textContent = "0 ₽";
    }

    return;
  }

  cartItems.innerHTML = "";

  cart.forEach(item => {
    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";

    const image = document.createElement("img");
    image.className = "cart-item-image";
    image.src = item.image;
    image.alt = item.name;
    image.onerror = () => {
      image.style.visibility = "hidden";
    };

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const price = document.createElement("div");
    price.className = "cart-item-price";
    price.textContent = formatPrice(item.price * item.quantity);

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const minus = document.createElement("button");
    minus.className = "quantity-button";
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Уменьшить количество");
    minus.addEventListener("click", () => {
      changeCartQuantity(item.id, -1);
    });

    const quantity = document.createElement("span");
    quantity.className = "quantity-value";
    quantity.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.className = "quantity-button";
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Увеличить количество");
    plus.addEventListener("click", () => {
      changeCartQuantity(item.id, 1);
    });

    controls.append(minus, quantity, plus);
    info.append(name, price, controls);

    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Удалить товар");
    remove.addEventListener("click", () => {
      removeFromCart(item.id);
    });

    cartItem.append(image, info, remove);
    cartItems.appendChild(cartItem);
  });

  if (cartTotal) {
    cartTotal.textContent = formatPrice(getCartTotal());
  }

  if (checkoutButton) {
    checkoutButton.disabled = false;
  }

  const checkoutTotal = document.getElementById("checkoutTotal");

  if (checkoutTotal) {
    checkoutTotal.textContent = formatPrice(getCartTotal());
  }
}

function changeCartQuantity(productId, change) {
  const item = cart.find(
    product => Number(product.id) === Number(productId)
  );

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  updateCartCount();
  renderCart();
  refreshProductCards();
}

function removeFromCart(productId) {
  const index = cart.findIndex(
    item => Number(item.id) === Number(productId)
  );

  if (index === -1) return;

  cart.splice(index, 1);

  updateCartCount();
  renderCart();
  refreshProductCards();
}

function openCart() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");

  if (!drawer || !overlay) return;

  drawer.classList.add("active");
  overlay.classList.add("active");
  drawer.setAttribute("aria-hidden", "false");

  document.body.classList.add("no-scroll");
  renderCart();
}

function closeCart() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");

  if (!drawer || !overlay) return;

  drawer.classList.remove("active");
  overlay.classList.remove("active");
  drawer.setAttribute("aria-hidden", "true");

  document.body.classList.remove("no-scroll");
}

function openCheckout() {
  if (cart.length === 0) return;

  closeCart();

  const checkoutOverlay = document.getElementById("checkoutOverlay");

  if (!checkoutOverlay) return;

  checkoutOverlay.classList.add("active");
  document.body.classList.add("no-scroll");

  const checkoutTotal = document.getElementById("checkoutTotal");

  if (checkoutTotal) {
    checkoutTotal.textContent = formatPrice(getCartTotal());
  }
}

function closeCheckout() {
  const checkoutOverlay = document.getElementById("checkoutOverlay");

  if (!checkoutOverlay) return;

  checkoutOverlay.classList.remove("active");
  document.body.classList.remove("no-scroll");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("cartButton")?.addEventListener("click", openCart);
  document.getElementById("cartClose")?.addEventListener("click", closeCart);
  document.getElementById("cartOverlay")?.addEventListener("click", closeCart);

  document.getElementById("checkoutButton")?.addEventListener("click", openCheckout);
  document.getElementById("checkoutClose")?.addEventListener("click", closeCheckout);

  document.getElementById("checkoutOverlay")?.addEventListener("click", event => {
    if (event.target.id === "checkoutOverlay") {
      closeCheckout();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeCart();
      closeCheckout();
    }
  });

  updateCartCount();
  renderCart();
});