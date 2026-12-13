// ---------- Season colors ----------
// A page can fix its own season (like summer.html); otherwise use the saved one.
const saved = localStorage.getItem("season");
if (document.body.dataset.season) {
  localStorage.setItem("season", document.body.dataset.season);
} else if (saved) {
  document.body.dataset.season = saved;
}

document.querySelectorAll(".season-card").forEach((card) => {
  card.addEventListener("click", () => {
    document.body.dataset.season = card.dataset.season;
    localStorage.setItem("season", card.dataset.season);
    if (card.dataset.go) location.href = card.dataset.go; // e.g. Summer opens summer.html
  });
});

// ---------- Product list (used by search and by the cart) ----------
// If you add or rename a product on a page, change it here too.
const seasonPages = {
  summer: { label: "Summer", page: "summer.html", groups: {
    clothes: ["Clothes", [["Linen Button Shirt", "Rs. 3,900"], ["Flowy Sundress", "Rs. 4,900"], ["Cotton Shorts", "Rs. 3,100"], ["Sleeveless Cotton Top", "Rs. 2,500"]]],
    accessories: ["Accessories", [["Straw Hat", "Rs. 1,800"], ["Sunglasses", "Rs. 2,200"], ["Woven Sandals", "Rs. 3,500"], ["Beach Bag", "Rs. 2,900"]]],
    homewear: ["Home wear", [["Cotton Bedsheet Set", "Rs. 5,200"], ["Linen Curtains", "Rs. 4,600"], ["Striped Beach Towel", "Rs. 1,900"], ["Glass Pitcher", "Rs. 1,500"]]],
  } },
  winter: { label: "Winter", page: "winter.html", groups: {
    clothes: ["Clothes", [["Wool Knit Sweater", "Rs. 6,300"], ["Padded Jacket", "Rs. 11,000"], ["Fleece Hoodie", "Rs. 5,500"], ["Corduroy Pants", "Rs. 4,800"]]],
    accessories: ["Accessories", [["Wool Scarf", "Rs. 2,400"], ["Knit Beanie", "Rs. 1,500"], ["Leather Gloves", "Rs. 3,200"], ["Thermal Socks", "Rs. 900"]]],
    homewear: ["Home wear", [["Fleece Blanket", "Rs. 4,500"], ["Wool Cushion Cover", "Rs. 1,800"], ["Ceramic Mug Set", "Rs. 2,600"], ["Scented Candle", "Rs. 1,200"]]],
  } },
  springautumn: { label: "Spring / Autumn", page: "springautumn.html", groups: {
    clothes: ["Clothes", [["Beige Cardigan", "Rs. 5,300"], ["Light Trench Coat", "Rs. 9,000"], ["Sage Overshirt", "Rs. 5,900"], ["Striped Long-Sleeve Tee", "Rs. 3,400"]]],
    accessories: ["Accessories", [["Canvas Tote Bag", "Rs. 2,200"], ["Silk Scarf", "Rs. 2,800"], ["Bucket Hat", "Rs. 1,600"], ["Leather Belt", "Rs. 2,500"]]],
    homewear: ["Home wear", [["Linen Throw", "Rs. 4,200"], ["Cotton Cushion Cover", "Rs. 1,700"], ["Ceramic Vase", "Rs. 2,300"], ["Linen Napkin Set", "Rs. 1,400"]]],
  } },
};

const catalog = [
  { name: "Summer", price: "", label: "Season", href: "summer.html" },
  { name: "Winter", price: "", label: "Season", href: "winter.html" },
  { name: "Spring / Autumn", price: "", label: "Season", href: "springautumn.html" },
];
Object.values(seasonPages).forEach((season) => {
  Object.entries(season.groups).forEach(([id, [category, items]]) => {
    items.forEach(([name, price]) => {
      catalog.push({ name, price, label: season.label + " · " + category, href: season.page + "#" + id });
    });
  });
});

// ---------- Cart helpers ----------
const MAX_ITEMS = 10;
const getCart = () => {
  try { return JSON.parse(localStorage.getItem("cart")) || []; } catch (e) { return []; }
};
const saveCart = (cart) => localStorage.setItem("cart", JSON.stringify(cart));
const countItems = (cart) => cart.reduce((total, item) => total + item.qty, 0);
const money = (amount) => "Rs. " + amount.toLocaleString("en-US");
const labelFor = (name) => {
  const product = catalog.find((p) => p.price && p.name === name);
  return product ? product.label : "Featured";
};

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// Small number next to "Cart" in the top bar.
function updateCartBadge() {
  const total = countItems(getCart());
  document.querySelectorAll('.nav nav a[href="cart.html"]').forEach((link) => {
    let badge = link.querySelector(".cart-count");
    if (!total) { if (badge) badge.remove(); return; }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "cart-count";
      link.append(badge);
    }
    badge.textContent = total;
  });
}

function addToCart(button) {
  const card = button.closest(".product");
  const name = card.querySelector("h3").textContent.trim();
  const price = parseInt(card.querySelector("p").textContent.replace(/\D/g, ""), 10);
  const photo = card.querySelector(".product-photo img");
  const cart = getCart();

  if (countItems(cart) >= MAX_ITEMS) {
    showToast("Your cart is full. You can only have " + MAX_ITEMS + " items.");
    return;
  }
  const existing = cart.find((item) => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, label: labelFor(name), img: photo ? photo.getAttribute("src") : "", qty: 1 });
  }
  saveCart(cart);
  updateCartBadge();
  button.textContent = "Added \u2713";
  setTimeout(() => { button.textContent = "Add to cart"; }, 1200);
}

// ---------- Login (demo only: any email and password works) ----------
let user = null;
try { user = JSON.parse(localStorage.getItem("user")); } catch (e) {}

// When logged in: Log in button in the nav becomes the profile, footer link is hidden.
if (user) {
  document.querySelectorAll("[data-login]").forEach((link) => {
    if (!link.classList.contains("btn")) { link.remove(); return; }
    const profile = document.createElement("div");
    profile.className = "profile";
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = user.name.charAt(0);
    const name = document.createElement("span");
    name.className = "profile-name";
    name.textContent = user.name;
    const logout = document.createElement("button");
    logout.className = "logout";
    logout.textContent = "Log out";
    logout.addEventListener("click", () => {
      localStorage.removeItem("user");
      location.href = "index.html";
    });
    profile.append(avatar, name, logout);
    link.replaceWith(profile);
  });
}

// Make every "Cart" link in the top bar and footer open cart.html.
document.querySelectorAll(".nav nav a, .footer nav a").forEach((link) => {
  if (link.firstChild && link.firstChild.textContent.trim() === "Cart") {
    link.setAttribute("href", "cart.html");
  }
});

updateCartBadge();

// Pages marked data-protected (like season.html) need a login.
if (document.body.hasAttribute("data-protected") && !user) {
  localStorage.setItem("afterLogin", location.pathname.split("/").pop() || "index.html");
  location.href = "login.html";
}

// Choosing a season on season.html saves it, then the link opens the next page.
document.querySelectorAll(".enter").forEach((link) => {
  link.addEventListener("click", () => {
    localStorage.setItem("season", link.dataset.season);
  });
});

// Shop, Shop Now and Add to cart need a login first.
document.querySelectorAll("[data-requires-login]").forEach((el) => {
  el.addEventListener("click", (event) => {
    if (!user) {
      event.preventDefault();
      localStorage.setItem("afterLogin", el.getAttribute("href") || "index.html#featured");
      location.href = "login.html";
    } else if (el.hasAttribute("data-cart")) {
      addToCart(el);
    }
  });
});

// Login form
const loginForm = document.getElementById("login-form");
if (loginForm) {
  if (user) location.href = "index.html"; // already logged in
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const name = email.split("@")[0];
    localStorage.setItem("user", JSON.stringify({ email, name }));
    const next = localStorage.getItem("afterLogin") || "index.html";
    localStorage.removeItem("afterLogin");
    location.href = next;
  });
  document.getElementById("create-account").addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("login-note").textContent =
      "This is a demo: log in with any email and password.";
  });
}

// ---------- Cart page (cart.html) ----------
const cartList = document.getElementById("cart-items");
if (cartList) {
  const checkoutButton = document.getElementById("checkout");

  const renderCart = () => {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartList.replaceChildren();

    if (!cart.length) {
      const empty = document.createElement("div");
      empty.className = "cart-empty";
      const text = document.createElement("p");
      text.textContent = "Your cart is empty.";
      const link = document.createElement("a");
      link.className = "btn";
      link.href = "season.html";
      link.textContent = "Browse seasons";
      empty.append(text, link);
      cartList.append(empty);
    }

    cart.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-item";

      const photo = document.createElement("div");
      photo.className = "cart-photo";
      if (item.img) {
        const img = document.createElement("img");
        img.src = item.img;
        img.alt = item.name;
        photo.append(img);
      } else {
        photo.textContent = "[PHOTO]";
      }

      const info = document.createElement("div");
      info.className = "cart-info";
      const name = document.createElement("strong");
      name.textContent = item.name;
      const label = document.createElement("span");
      label.textContent = item.label;
      info.append(name, label);

      const qty = document.createElement("div");
      qty.className = "qty";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "\u2212";
      minus.setAttribute("aria-label", "Decrease quantity of " + item.name);
      minus.disabled = item.qty <= 1;
      const count = document.createElement("span");
      count.textContent = item.qty;
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Increase quantity of " + item.name);
      plus.disabled = countItems(cart) >= MAX_ITEMS;
      plus.title = plus.disabled ? "Maximum " + MAX_ITEMS + " items" : "";
      qty.append(minus, count, plus);

      const price = document.createElement("span");
      price.className = "cart-price";
      price.textContent = money(item.price * item.qty);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-btn";
      remove.textContent = "Remove";

      const change = (fn) => {
        fn();
        saveCart(cart.filter((i) => i.qty > 0));
        updateCartBadge();
        renderCart();
      };
      minus.addEventListener("click", () => change(() => { item.qty -= 1; }));
      plus.addEventListener("click", () => change(() => { item.qty += 1; }));
      remove.addEventListener("click", () => change(() => { item.qty = 0; }));

      row.append(photo, info, qty, price, remove);
      cartList.append(row);
    });

    document.getElementById("subtotal").textContent = money(total);
    document.getElementById("total").textContent = money(total);
    document.getElementById("cart-note").textContent =
      cart.length ? countItems(cart) + " of " + MAX_ITEMS + " items" : "";
    checkoutButton.disabled = !cart.length;
  };

  checkoutButton.addEventListener("click", () => {
    if (!getCart().length) return;
    saveCart([]);
    updateCartBadge();
    renderCart();
    const done = document.getElementById("order-done");
    done.hidden = false;
    document.body.classList.add("no-scroll");
    done.querySelector("a").focus();
  });

  renderCart();
}

// ---------- Search (adds a magnifier button to the top bar of every page) ----------
const topNav = document.querySelector(".nav nav");
if (topNav) {
  const box = document.createElement("div");
  box.className = "search";
  box.innerHTML =
    '<button class="search-toggle" type="button" aria-label="Search" aria-expanded="false">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg></button>' +
    '<div class="search-panel">' +
    '<input class="search-input" type="search" placeholder="Search products or seasons" aria-label="Search">' +
    '<ul class="search-results" role="listbox"></ul></div>';
  topNav.insertBefore(box, topNav.querySelector(".profile, [data-login]"));

  const toggle = box.querySelector(".search-toggle");
  const input = box.querySelector(".search-input");
  const list = box.querySelector(".search-results");
  let matches = [];

  const setOpen = (open) => {
    box.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  };

  const render = () => {
    const q = input.value.trim().toLowerCase();
    list.replaceChildren();
    matches = q ? catalog.filter((p) => (p.name + " " + p.label).toLowerCase().includes(q)).slice(0, 6) : [];
    if (q && matches.length === 0) {
      const none = document.createElement("li");
      none.className = "search-empty";
      none.textContent = "No matches found.";
      list.append(none);
    }
    matches.forEach((p) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = p.href;
      const name = document.createElement("strong");
      name.textContent = p.name;
      const meta = document.createElement("span");
      meta.textContent = p.price ? p.label + " · " + p.price : p.label;
      a.append(name, meta);
      li.append(a);
      list.append(li);
    });
  };

  toggle.addEventListener("click", () => setOpen(!box.classList.contains("open")));
  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && matches.length) location.href = matches[0].href;
    if (event.key === "Escape") { setOpen(false); toggle.focus(); }
  });
  document.addEventListener("click", (event) => {
    if (!box.contains(event.target)) setOpen(false);
  });
}

// ---------- Category pills (summer, winter and spring / autumn pages) ----------
const pills = document.querySelectorAll(".pill");
if (pills.length) {
  const title = document.getElementById("category-title");
  const crumb = document.getElementById("crumb-category");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));
      document.querySelectorAll(".product-group").forEach((group) => {
        group.hidden = group.id !== pill.dataset.target;
      });
      title.textContent = title.dataset.seasonName + " · " + pill.textContent;
      crumb.textContent = pill.textContent;
    });
  });
  // A link like winter.html#accessories opens that tab.
  const start = document.querySelector('.pill[data-target="' + location.hash.slice(1) + '"]');
  if (start) start.click();
}

// ---------- Contact form (demo only) ----------
const form = document.getElementById("contact-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("form-note").textContent = "Thank you! Your message has been received.";
    form.reset();
  });
}
