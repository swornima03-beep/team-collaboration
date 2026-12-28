const CART_KEY = "douceurCart";

// script.js (which talks to Firebase) fills in window.currentUser and then calls window.resolveAuth().
// Pages that need to know "is someone logged in?" wait for: await authReady
window.currentUser = null;
window.authReady = new Promise((resolve) => { window.resolveAuth = resolve; });

function requireLogin() {
  if (window.currentUser) return true;
  localStorage.setItem("afterLogin", location.pathname.split("/").pop() || "index.html");
  location.href = "login.html";
  return false;
}

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

// The cart is kept in the browser (fast) AND saved to Firebase (so it follows the user to other browsers).
// script.js provides window.cloudSaveCart once Firebase is ready.
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  if (window.cloudSaveCart) window.cloudSaveCart(cart);
}

function addToCart(product, season) {
  if (!requireLogin()) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      label: season + " · " + product.category,
      image: product.image
    });
  }
  saveCart(cart);
  showToast(product.name + " added to cart");
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText = "position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:#2f2a24;color:#fff;padding:14px 28px;border-radius:40px;opacity:0;transition:opacity .3s;pointer-events:none;z-index:99";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = 1;
  setTimeout(() => { toast.style.opacity = 0; }, 1800);
}
