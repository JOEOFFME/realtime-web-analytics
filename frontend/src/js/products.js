import { trackEvent } from "./events.js";

const products = [
  {
    id: "P001",
    name: "Wireless Headphones",
    category: "electronics",
    price: 89.99,
    image: "../assets/images/products/headphones.jpg",
    description: "Noise-reducing wireless headphones for daily listening."
  },
  {
    id: "P002",
    name: "Smart Watch",
    category: "wearables",
    price: 149.99,
    image: "../assets/images/products/smartwatch.jpg",
    description: "Track activity, notifications, and health metrics."
  },
  {
    id: "P003",
    name: "Gaming Mouse",
    category: "gaming",
    price: 59.99,
    image: "../assets/images/products/mouse.jpg",
    description: "High-precision mouse designed for performance."
  },
  {
    id: "P004",
    name: "Mechanical Keyboard",
    category: "accessories",
    price: 119.99,
    image: "../assets/images/products/keyboard.jpg",
    description: "Tactile mechanical keyboard with minimalist design."
  }
];

function getCart() {
  const cart = localStorage.getItem("smartshop_cart");
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem("smartshop_cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  const cartCountElement = document.getElementById("cart-count");
  if (cartCountElement) {
    cartCountElement.textContent = String(cart.length);
  }
}

function renderProducts() {
  const grid = document.getElementById("products-grid");
  const productCountElement = document.getElementById("product-count");

  if (!grid) return;

  grid.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" />
        </div>

      <div class="product-content">
        <div class="product-meta">
          <span class="product-category">${product.category}</span>
          <span class="product-id">${product.id}</span>
        </div>

        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>

        <div class="product-footer">
          <strong class="product-price">$${product.price.toFixed(2)} </strong>

          <div class="product-actions">
            <button class="btn btn-secondary view-btn" data-id="${product.id}">
              View
            </button>
            <button class="btn btn-primary add-btn" data-id="${product.id}">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  if (productCountElement) {
    productCountElement.textContent = String(products.length);
  }
}

function getProductById(productId) {
  return products.find((product) => product.id === productId) || null;
}

async function handleViewProduct(productId) {
  const product = getProductById(productId);
  if (!product) return;

  localStorage.setItem("smartshop_selected_product", JSON.stringify(product));

  await trackEvent({
    eventType: "product_view",
    page: `/product/${product.id}`,
    productId: product.id,
    category: product.category,
    price: product.price
  });

  window.location.href = "./product-detail.html";
}

async function handleAddToCart(productId) {
  const product = getProductById(productId);
  if (!product) return;

  const cart = getCart();
  cart.push(product);
  saveCart(cart);
  updateCartCount();

  await trackEvent({
    eventType: "add_to_cart",
    page: "/products",
    productId: product.id,
    category: product.category,
    price: product.price
  });

  alert(`${product.name} added to cart.`);
}

function bindEvents() {
  const simulateListViewBtn = document.getElementById("simulate-list-view-btn");
  const goToCartBtn = document.getElementById("go-to-cart-btn");
  const grid = document.getElementById("products-grid");

  if (simulateListViewBtn) {
    simulateListViewBtn.addEventListener("click", async () => {
      await trackEvent({
        eventType: "page_view",
        page: "/products"
      });

      alert("Products page view event sent.");
    });
  }

  if (goToCartBtn) {
    goToCartBtn.addEventListener("click", async () => {
      await trackEvent({
        eventType: "page_view",
        page: "/cart"
      });

      window.location.href = "./cart.html";
    });
  }

  if (grid) {
    grid.addEventListener("click", async (event) => {
      const target = event.target;

      if (!(target instanceof HTMLElement)) return;

      const viewBtn = target.closest(".view-btn");
      if (viewBtn instanceof HTMLButtonElement) {
        const productId = viewBtn.dataset.id;
        if (productId) {
          await handleViewProduct(productId);
        }
        return;
      }

      const addBtn = target.closest(".add-btn");
      if (addBtn instanceof HTMLButtonElement) {
        const productId = addBtn.dataset.id;
        if (productId) {
          await handleAddToCart(productId);
        }
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  renderProducts();
  updateCartCount();
  bindEvents();

  await trackEvent({
    eventType: "page_view",
    page: "/products"
  });
});