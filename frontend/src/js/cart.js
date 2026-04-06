import { trackEvent } from "./events.js";

function getCart() {
  const raw = localStorage.getItem("smartshop_cart");
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem("smartshop_cart", JSON.stringify(cart));
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function computeTotal(cart) {
  return cart.reduce((sum, item) => sum + Number(item.price || 0), 0);
}

function updateSummary(cart) {
  const itemCount = cart.length;
  const total = computeTotal(cart);

  const cartItemsCount = document.getElementById("cart-items-count");
  const cartTotalValue = document.getElementById("cart-total-value");
  const summaryItemsCount = document.getElementById("summary-items-count");
  const summaryTotalPrice = document.getElementById("summary-total-price");

  if (cartItemsCount) cartItemsCount.textContent = String(itemCount);
  if (cartTotalValue) cartTotalValue.textContent = formatPrice(total);
  if (summaryItemsCount) summaryItemsCount.textContent = String(itemCount);
  if (summaryTotalPrice) summaryTotalPrice.textContent = formatPrice(total);
}

function renderEmptyCart(container) {
  container.innerHTML = `
    <div class="empty-cart">
      <h2>Your cart is empty</h2>
      <p>
        Browse the products page and add a few items to generate meaningful
        cart and purchase events for the streaming pipeline.
      </p>
      <a href="./products.html" class="btn btn-primary">Go to Products</a>
    </div>
  `;
}

function renderCartItems(container, cart) {
  container.innerHTML = `
    <div class="cart-list">
      ${cart.map((item, index) => `
        <article class="cart-item" data-index="${index}">
          <div class="cart-item-image">
            <img src="${item.image}" alt="${item.name}" />
          </div>

          <div class="cart-item-info">
            <h3>${item.name}</h3>

            <div class="cart-item-meta">
              <span class="cart-pill">${item.category}</span>
              <span class="cart-pill">${item.id}</span>
            </div>

            <p class="cart-item-description">
              ${item.description}
            </p>
          </div>

          <div class="cart-item-actions">
            <div class="cart-item-price">${formatPrice(Number(item.price))}</div>
            <button class="btn btn-secondary remove-btn" data-index="${index}">
              Remove
            </button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

async function handleRemoveItem(index) {
  const cart = getCart();
  const item = cart[index];

  if (!item) return;

  cart.splice(index, 1);
  saveCart(cart);

  await trackEvent({
    eventType: "remove_from_cart",
    page: "/cart",
    productId: item.id,
    category: item.category,
    price: item.price
  });

  renderPage();
}

async function handleCheckout() {
  const cart = getCart();

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  await trackEvent({
    eventType: "checkout",
    page: "/cart"
  });

  await trackEvent({
    eventType: "purchase",
    page: "/purchase-success"
  });

  localStorage.removeItem("smartshop_cart");

  window.location.href = "./purchase-success.html";
}

function bindActions() {
  const container = document.getElementById("cart-items-container");
  const continueShoppingBtn = document.getElementById("continue-shopping-btn");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (container) {
    container.addEventListener("click", async (event) => {
      const target = event.target;

      if (!(target instanceof HTMLElement)) return;

      const removeBtn = target.closest(".remove-btn");
      if (removeBtn instanceof HTMLButtonElement) {
        const index = Number(removeBtn.dataset.index);
        if (!Number.isNaN(index)) {
          await handleRemoveItem(index);
        }
      }
    });
  }

  if (continueShoppingBtn) {
    continueShoppingBtn.addEventListener("click", async () => {
      await trackEvent({
        eventType: "page_view",
        page: "/products"
      });

      window.location.href = "./products.html";
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", async () => {
      await handleCheckout();
    });
  }
}

function renderPage() {
  const cart = getCart();
  const container = document.getElementById("cart-items-container");

  if (!container) return;

  updateSummary(cart);

  if (cart.length === 0) {
    renderEmptyCart(container);
    return;
  }

  renderCartItems(container, cart);
}

document.addEventListener("DOMContentLoaded", async () => {
  renderPage();
  bindActions();

  await trackEvent({
    eventType: "page_view",
    page: "/cart"
  });
});