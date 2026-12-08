const products = [
  { id: 1, name: "Fresh Tomatoes", category: "Vegetables", price: 85, unit: "kg", farmer: "Sita Organic Farm", location: "Kirtipur, Kathmandu", tag: "Farm fresh", image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700&h=550&fit=crop" },
  { id: 2, name: "Green Broccoli", category: "Vegetables", price: 120, unit: "kg", farmer: "Hari's Green Farm", location: "Godawari, Lalitpur", tag: "Popular", image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=700&h=550&fit=crop" },
  { id: 3, name: "Sweet Oranges", category: "Fruits", price: 150, unit: "kg", farmer: "Sunrise Orchard", location: "Dhading, Nepal", tag: "Seasonal", image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=700&h=550&fit=crop" },
  { id: 4, name: "Red Apples", category: "Fruits", price: 220, unit: "kg", farmer: "Mountain Fruit Farm", location: "Mustang, Nepal", tag: "Fresh pick", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700&h=550&fit=crop" },
  { id: 5, name: "Organic Carrots", category: "Vegetables", price: 90, unit: "kg", farmer: "Green Valley Farm", location: "Bhaktapur, Nepal", tag: "Organic", image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700&h=550&fit=crop" },
  { id: 6, name: "Fresh Strawberries", category: "Fruits", price: 300, unit: "500 g", farmer: "Berry Best Farm", location: "Kavre, Nepal", tag: "Seasonal", image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=700&h=550&fit=crop" },
  { id: 7, name: "Local Rice", category: "Grains", price: 110, unit: "kg", farmer: "Terai Harvest Co-op", location: "Chitwan, Nepal", tag: "Local harvest", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&h=550&fit=crop" },
  { id: 8, name: "Green Spinach", category: "Vegetables", price: 60, unit: "bunch", farmer: "Sita Organic Farm", location: "Kirtipur, Kathmandu", tag: "Fresh today", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=700&h=550&fit=crop" }
];

const formatNPR = amount => "रु " + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
let selectedCategory = "All";
let cart = JSON.parse(localStorage.getItem("kisanconnect-cart") || "[]");
let toastTimer;

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");

function renderProducts() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(product =>
    (selectedCategory === "All" || product.category === selectedCategory) &&
    [product.name, product.category, product.farmer, product.location].some(value => value.toLowerCase().includes(term))
  );

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="farmer-name">👨‍🌾 ${product.farmer} · ${product.location}</p>
        <div class="product-bottom">
          <div class="price">${formatNPR(product.price)} <small>/ ${product.unit}</small></div>
          <button class="add-button" data-add="${product.id}" aria-label="Add ${product.name} to cart">+</button>
        </div>
      </div>
    </article>
  `).join("");

  resultCount.textContent = `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
  emptyState.hidden = filtered.length !== 0;
}

function setCategory(category) {
  selectedCategory = category;
  document.querySelectorAll("[data-category]").forEach(button => {
    button.classList.toggle("active", button.classList.contains("filter-chip") && button.dataset.category === category);
    if (button.classList.contains("category-card")) button.classList.toggle("selected", button.dataset.category === category);
  });
  renderProducts();
}

document.querySelectorAll(".filter-chip, .category-card").forEach(button => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});
searchInput.addEventListener("input", renderProducts);
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(Number(button.dataset.add));
});

function saveCart() {
  localStorage.setItem("kisanconnect-cart", JSON.stringify(cart));
  updateCart();
}
function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  showToast("Added to your basket 🧺");
}
function changeQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
}
function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  const cartItems = document.getElementById("cartItems");
  if (!cart.length) {
    cartItems.innerHTML = '<div class="cart-empty">🧺<br><br>Your basket is waiting for something fresh.</div>';
  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = products.find(product => product.id === item.id);
      if (!product) return "";
      return `<div class="cart-line">
        <img src="${product.image}" alt="${product.name}">
        <div><strong>${product.name}</strong><small>${formatNPR(product.price)} / ${product.unit}</small>
          <div class="quantity-control">
            <button data-change="-1" data-id="${product.id}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button data-change="1" data-id="${product.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <span class="line-price">${formatNPR(product.price * item.quantity)}</span>
      </div>`;
    }).join("");
  }
  const total = cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  document.getElementById("cartTotal").textContent = formatNPR(total);
}
document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (button) changeQuantity(Number(button.dataset.id), Number(button.dataset.change));
});
const drawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("drawerBackdrop");
function openCart() {
  drawer.classList.add("open"); backdrop.classList.add("show");
  drawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  drawer.classList.remove("open"); backdrop.classList.remove("show");
  drawer.setAttribute("aria-hidden", "true");
}
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) { showToast("Your basket is empty."); return; }
  showToast("Demo checkout: connect a backend to place real orders.");
});
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("navLinks").classList.remove("open");
}));

renderProducts();
updateCart();
