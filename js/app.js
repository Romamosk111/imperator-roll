
document.addEventListener("DOMContentLoaded", () => {
  const products = window.catalog || [];

 const catalogTitle = document.getElementById("catalogTitle");
 const categoryCards = document.querySelectorAll(".category-card");

const categoryNames = {
  all: "Все блюда",
  sets: "Сеты",
  rolls: "Роллы",
  sushi: "Суши",
  wok: "WOK"
};

  // =====================================
  // КАТАЛОГ И КАРТОЧКИ ТОВАРОВ
  // =====================================

  function formatPrice(price) {
    return Number(price || 0).toLocaleString("ru-RU") + " ₽";
  }

  function createProductCard(product, showCategory = false) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    const imageContainer = document.createElement("div");
    imageContainer.className = "product-image";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";

    image.addEventListener("error", () => {
      image.style.display = "none";
      imageContainer.classList.add("image-failed");
    });

    imageContainer.appendChild(image);

    const info = document.createElement("div");
    info.className = "product-info";

    if (showCategory) {
  const categoryLabel = document.createElement("span");
  categoryLabel.className = "product-category-label";
  categoryLabel.textContent =
    categoryNames[product.category] || "Блюдо";

  info.appendChild(categoryLabel);
}

const name = document.createElement("h3");
name.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const actionContainer = document.createElement("div");
    actionContainer.className = "product-cart-action";

    bottom.append(price, actionContainer);
    info.append(name, description, bottom);
    card.append(imageContainer, info);

    renderProductCartAction(product, actionContainer);

    return card;
  }

  // Отображение кнопки добавления или счётчика товара
  function renderProductCartAction(product, container) {
    container.innerHTML = "";

    const cartItem = cart.find(
      item => Number(item.id) === Number(product.id)
    );

    // Товар ещё не добавлен
    if (!cartItem) {
      const addButton = document.createElement("button");

      addButton.className = "add-to-cart";
      addButton.type = "button";
      addButton.textContent = "В корзину";

      addButton.addEventListener("click", () => {
        addToCart(product.id);
      });

      container.appendChild(addButton);
      return;
    }

    // Товар уже в корзине
    const controls = document.createElement("div");
    controls.className = "product-quantity-controls";

    const minus = document.createElement("button");
    minus.className = "product-quantity-button";
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Уменьшить количество");

    minus.addEventListener("click", () => {
      changeCartQuantity(product.id, -1);
    });

    const quantity = document.createElement("span");
    quantity.className = "product-quantity-value";
    quantity.textContent = cartItem.quantity;

    const plus = document.createElement("button");
    plus.className = "product-quantity-button";
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Увеличить количество");

    plus.addEventListener("click", () => {
      changeCartQuantity(product.id, 1);
    });

    const remove = document.createElement("button");
    remove.className = "product-remove-button";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Убрать товар из корзины");

    remove.addEventListener("click", () => {
      removeFromCart(product.id);
    });

    controls.append(minus, quantity, plus, remove);
    container.appendChild(controls);
  }

  // Обновление всех карточек после изменения корзины
  window.updateProductCardControls = function () {
    document.querySelectorAll(".product-card").forEach(card => {
      const productId = Number(card.dataset.productId);

      const product = products.find(
        item => Number(item.id) === productId
      );

      const container = card.querySelector(".product-cart-action");

      if (product && container) {
        renderProductCartAction(product, container);
      }
    });
  };

  function renderProducts(category = "all") {
    if (!productGrid) return;
if (catalogTitle) {
  catalogTitle.textContent = categoryNames[category] || "Все блюда";
}
    const filteredProducts = category === "all"
      ? products
      : products.filter(product => product.category === category);

    productGrid.innerHTML = "";

    if (filteredProducts.length === 0) {
      const message = document.createElement("p");
      message.className = "empty-message";
      message.textContent = "В этой категории пока нет товаров.";
      productGrid.appendChild(message);
      return;
    }

    filteredProducts.forEach(product => {
  productGrid.appendChild(
    createProductCard(product, category === "all")
  );
});
  }

  function renderFeaturedSets() {
    if (!featuredSetsGrid) return;

    const sets = products
      .filter(product => product.category === "sets")
      .slice(0, 3);

    featuredSetsGrid.innerHTML = "";

    if (sets.length === 0) {
      const message = document.createElement("p");
      message.className = "empty-message";
      message.textContent = "Популярные сеты скоро появятся.";
      featuredSetsGrid.appendChild(message);
      return;
    }

    sets.forEach(product => {
      featuredSetsGrid.appendChild(createProductCard(product));
    });
  }

  categoryCards.forEach(card => {
    card.addEventListener("click", () => {
      const category = card.dataset.category;
      if (!category) return;

      categoryCards.forEach(item => {
        item.classList.toggle(
          "active",
          item.dataset.category === category
        );
      });

      renderProducts(category);

      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  // =====================================
  // МОБИЛЬНОЕ МЕНЮ
  // =====================================

  const mobileMenu = document.getElementById("mobileMenu");
  const navigation = document.getElementById("navigation");

  function closeMobileMenu() {
    if (!mobileMenu || !navigation) return;

    mobileMenu.classList.remove("active");
    navigation.classList.remove("active");

    mobileMenu.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-label", "Открыть меню");
  }

  if (mobileMenu && navigation) {
    mobileMenu.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("active");

      mobileMenu.classList.toggle("active", isOpen);
      mobileMenu.setAttribute("aria-expanded", String(isOpen));
      mobileMenu.setAttribute(
        "aria-label",
        isOpen ? "Закрыть меню" : "Открыть меню"
      );
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMobileMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) {
        closeMobileMenu();
      }
    });
  }

  // =====================================
  // ПЕРЕКЛЮЧЕНИЕ ДОСТАВКИ И САМОВЫВОЗА
  // =====================================

  const orderTypeInputs = document.querySelectorAll(
    'input[name="orderType"]'
  );

  const deliveryFields = document.getElementById("deliveryFields");
  const pickupFields = document.getElementById("pickupFields");

  const customerStreet = document.getElementById("customerStreet");
  const pickupPoint = document.getElementById("pickupPoint");

  function updateOrderType() {
    const selectedType = document.querySelector(
      'input[name="orderType"]:checked'
    )?.value || "delivery";

    const isDelivery = selectedType === "delivery";

    if (deliveryFields) {
      deliveryFields.hidden = !isDelivery;
    }

    if (pickupFields) {
      pickupFields.hidden = isDelivery;
    }

    if (customerStreet) {
      customerStreet.required = isDelivery;
      customerStreet.disabled = !isDelivery;
    }

    if (pickupPoint) {
      pickupPoint.required = !isDelivery;
      pickupPoint.disabled = isDelivery;
    }
  }

  orderTypeInputs.forEach(input => {
    input.addEventListener("change", updateOrderType);
  });

  updateOrderType();

  // =====================================
  // РОССИЙСКИЙ НОМЕР ТЕЛЕФОНА +7
  // =====================================

  const phoneInput = document.getElementById("customerPhone");

  function formatRussianPhone(value) {
    let digits = String(value).replace(/\D/g, "");

    if (digits.startsWith("8") || digits.startsWith("7")) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 10);

    let result = "+7";

    if (digits.length > 0) {
      result += " (" + digits.slice(0, 3);
    }

    if (digits.length >= 3) {
      result += ")";
    }

    if (digits.length > 3) {
      result += " " + digits.slice(3, 6);
    }

    if (digits.length > 6) {
      result += "-" + digits.slice(6, 8);
    }

    if (digits.length > 8) {
      result += "-" + digits.slice(8, 10);
    }

    return result;
  }

  function getPhoneDigits(value) {
    return String(value).replace(/\D/g, "");
  }

  if (phoneInput) {
    phoneInput.value = "+7";
    phoneInput.maxLength = 18;

    phoneInput.addEventListener("focus", () => {
      if (!phoneInput.value) {
        phoneInput.value = "+7";
      }
    });

    phoneInput.addEventListener("input", () => {
      phoneInput.value = formatRussianPhone(phoneInput.value);
    });

    phoneInput.addEventListener("keydown", event => {
      if (
        (event.key === "Backspace" || event.key === "Delete") &&
        phoneInput.selectionStart <= 2 &&
        phoneInput.selectionEnd <= 2
      ) {
        event.preventDefault();
      }
    });

    phoneInput.addEventListener("paste", event => {
      event.preventDefault();

      const pastedText = event.clipboardData.getData("text");
      phoneInput.value = formatRussianPhone(pastedText);
    });
  }

  // =====================================
  // ОФОРМЛЕНИЕ И ОТПРАВКА ЗАКАЗА
  // =====================================

  const checkoutForm = document.getElementById("checkoutForm");
  const submitButton = checkoutForm?.querySelector(
    'button[type="submit"]'
  );

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!checkoutForm.reportValidity()) return;

      if (typeof cart === "undefined" || cart.length === 0) {
        alert("Корзина пуста. Добавьте товары перед оформлением.");
        return;
      }

      const name = document.getElementById("customerName").value.trim();
      const phone = phoneInput.value;
      const phoneDigits = getPhoneDigits(phone);

      if (phoneDigits.length !== 11 || !phoneDigits.startsWith("7")) {
        alert("Введите корректный российский номер телефона.");
        phoneInput.focus();
        return;
      }

      const orderType = document.querySelector(
        'input[name="orderType"]:checked'
      ).value;

      const paymentType = document.getElementById("paymentType").value;

      if (!paymentType) {
        alert("Выберите способ оплаты.");
        return;
      }

      const orderData = {
        customerName: name,
        phone: phone,
        orderType: orderType,
        address: orderType === "delivery"
          ? customerStreet.value.trim()
          : "",
        apartment: orderType === "delivery"
          ? document.getElementById("customerApartment").value.trim()
          : "",
        entrance: orderType === "delivery"
          ? document.getElementById("customerEntrance").value.trim()
          : "",
        floor: orderType === "delivery"
          ? document.getElementById("customerFloor").value.trim()
          : "",
        intercom: orderType === "delivery"
          ? document.getElementById("customerIntercom").value.trim()
          : "",
        pickupPoint: orderType === "pickup"
          ? pickupPoint.value
          : "",
        paymentType: paymentType,
        comment: document.getElementById("customerComment").value.trim(),
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: item.quantity
        })),
        total: getCartTotal()
      };

      if (orderType === "pickup" && !orderData.pickupPoint) {
        alert("Выберите точку самовывоза.");
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Отправляем заказ...";
      }

      try {
        const response = await fetch(
  window.location.hostname === "localhost"
    ? "/api/order"
    : "https://imperator-roll-api.roma-mosk655.workers.dev",
  {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Не удалось отправить заказ."
          );
        }

        alert(
          "Спасибо за заказ!\n\n" +
          "Ваш заказ успешно отправлен.\n" +
          "Сумма: " + formatPrice(orderData.total)
        );

        cart.splice(0, cart.length);

        updateCartCount();
        renderCart();

        if (typeof window.updateProductCardControls === "function") {
          window.updateProductCardControls();
        }

        checkoutForm.reset();
        phoneInput.value = "+7";

        const deliveryRadio = document.querySelector(
          'input[name="orderType"][value="delivery"]'
        );

        if (deliveryRadio) {
          deliveryRadio.checked = true;
        }

        updateOrderType();
        closeCheckout();

      } catch (error) {
        console.error("Ошибка отправки заказа:", error);

        alert(
          "Не удалось отправить заказ.\n\n" +
          error.message +
          "\n\nПроверьте соединение и попробуйте ещё раз."
        );

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Подтвердить заказ";
        }
      }
    });
  }

  // =====================================
  // ИНИЦИАЛИЗАЦИЯ
  // =====================================

  renderProducts();
  renderFeaturedSets();
  updateCartCount();
  renderCart();
});