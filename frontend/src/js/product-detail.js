import { trackEvent } from "./events.js";

function getSelectedProduct() {
  const raw = localStorage.getItem("smartshop_selected_product");
  return raw ? JSON.parse(raw) : null;
}

function getCart() {
  const cart = localStorage.getItem("smartshop_cart");
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem("smartshop_cart", JSON.stringify(cart));
}

async function addToCart(product) {
  const cart = getCart();
  cart.push(product);
  saveCart(cart);

  await trackEvent({
    eventType: "add_to_cart",
    page: `/product/${product.id}`,
    productId: product.id,
    category: product.category,
    price: product.price
  });

  alert(`${product.name} added to cart.`);
}

function renderEmptyState(container) {
  container.innerHTML = `
    <div class="empty-state">
      <h2>No product selected</h2>
      <p>
        It looks like you opened the product detail page directly.
        Go back to the products page and select an item first.
      </p>
      <a href="./products.html" class="btn btn-primary">Back to Products</a>
    </div>
  `;
}

function renderProduct(container, product) {
  container.innerHTML = `
    <div class="product-layout">
      <section class="product-visual">
        <img src="${product.image}" alt="${product.name}" />
      </section>

      <section class="product-info">
        <div>
          <div class="product-badges">
            <span class="badge">${product.category}</span>
            <span class="badge">${product.id}</span>
          </div>

          <h1 class="product-title">${product.name}</h1>

          <p class="product-description">
            ${product.description}
          </p>

          <div class="product-highlights">
            <div class="highlight-item">
              <span>Category:</span> ${product.category}
            </div>
            <div class="highlight-item">
              <span>Product ID:</span> ${product.id}
            </div>
            <div class="highlight-item">
              <span>Analytics ready:</span> This item can generate real-time product_view and add_to_cart events.
            </div>
          </div>
        </div>

        <div class="product-bottom">
          <div class="product-price">$${product.price.toFixed(2)}</div>

          <div class="product-actions">
            <button id="back-btn" class="btn btn-secondary">Back to Products</button>
            <button id="add-to-cart-btn" class="btn btn-primary">Add to Cart</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("product-detail-container");
  const product = getSelectedProduct();

  if (!container) return;

  if (!product) {
    renderEmptyState(container);
    return;
  }

  renderProduct(container, product);

  await trackEvent({
    eventType: "product_view",
    page: `/product/${product.id}`,
    productId: product.id,
    category: product.category,
    price: product.price
  });

  const backBtn = document.getElementById("back-btn");
  const addToCartBtn = document.getElementById("add-to-cart-btn");

  if (backBtn) {
    backBtn.addEventListener("click", async () => {
      await trackEvent({
        eventType: "page_view",
        page: "/products"
      });

      window.location.href = "./products.html";
    });
  }

  if (addToCartBtn) {
    addToCartBtn.addEventListener("click", async () => {
      await addToCart(product);
    });
  }
});