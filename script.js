// ---------- Season colors ----------
// A page can fix its own season (like summer.html); otherwise use the saved one.
const saved = localStorage.getItem("season");
if (document.body.dataset.season) {
  localStorage.setItem("season", document.body.dataset.season);
} else if (saved && !document.getElementById("about")) {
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
    clothes: ["Clothes", [["Beige Cardigan", "Rs. 5,300"], ["Light Trench Coat", "Rs. 9,000"], ["Sage Overshirt", "Rs. 5,900"], ["Striped Long-Sleeve Tee", "Rs. 3,400"], ["Corduroy Trousers", "Rs. 4,800"], ["Denim Jacket", "Rs. 7,200"], ["Knit Vest", "Rs. 3,900"], ["Cotton Midi Skirt", "Rs. 3,600"]]],
    accessories: ["Accessories", [["Canvas Tote Bag", "Rs. 2,200"], ["Wool Scarf", "Rs. 1,800"], ["Bucket Hat", "Rs. 1,500"], ["Leather Belt", "Rs. 2,400"]]],
    homewear: ["Home wear", [["Cotton Pajama Set", "Rs. 4,200"], ["Plush Throw Blanket", "Rs. 3,500"], ["Fuzzy Lounge Set", "Rs. 4,800"], ["Waffle Bathrobe", "Rs. 3,800"]]],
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

/// ---------- Cart helpers ----------
const countItems = (cart) => cart.reduce((total, item) => total + item.qty, 0);
const labelFor = (name) => {
  const product = catalog.find((p) => p.price && p.name === name);
  return product ? product.label : "Featured";
};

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

function addFromCard(button) {
  const card = button.closest(".product");
  const name = card.querySelector("h3").textContent.trim();
  const price = parseInt(card.querySelector("p").textContent.replace(/\D/g, ""), 10);
  const photo = card.querySelector(".product-photo img");
  const [season, category = "Item"] = labelFor(name).split(" · ");
  addToCart({ id: name, name, price, category, image: photo ? photo.getAttribute("src") : "" }, season);
  updateCartBadge();
}

// ---------- Login ----------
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
      logActivity("Logged out", user.email);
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

// Admins get an extra "Admin" link in the top bar and footer.
if (user && user.role === "admin") {
  document.querySelectorAll(".nav nav, .footer nav").forEach((menu) => {
    const link = document.createElement("a");
    link.href = "admin.html";
    link.textContent = "Admin";
    const cartLink = Array.from(menu.querySelectorAll("a")).find((a) => a.textContent.trim() === "Cart");
    menu.insertBefore(link, cartLink || null);
  });
}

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
      addFromCard(el);
    }
  });
});

// Login form: you can only log in with the email and password you created
const loginForm = document.getElementById("login-form");
if (loginForm) {
  if (user) location.href = "index.html";
  let creating = false;
  const error = document.getElementById("login-error");
  const title = loginForm.querySelector("h1");
  const button = loginForm.querySelector("button[type=submit]");

  const hash = async (text) => {
    const bytes = new TextEncoder().encode(text);
    const buffer = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const accounts = JSON.parse(localStorage.getItem("accounts")) || {};
    const passHash = await hash(password);

    if (creating) {
      if (password.length < 8) { error.textContent = "Password must be at least 8 characters."; return; }
      if (accounts[email]) { error.textContent = "This email already has an account. Log in instead."; return; }
      accounts[email] = passHash;
      localStorage.setItem("accounts", JSON.stringify(accounts));
      logActivity("Signed up", email);
    } else if (accounts[email] !== passHash) {
      logActivity("Failed login", email);
      error.textContent = "Wrong email or password.";
      return;
    }

    const role = email === ADMIN_EMAIL ? "admin" : "user";
    localStorage.setItem("user", JSON.stringify({ email, name: email.split("@")[0], role }));
    logActivity("Logged in", email);
    const next = localStorage.getItem("afterLogin") || (role === "admin" ? "admin.html" : "index.html");
    localStorage.removeItem("afterLogin");
    location.href = next;
  });

  document.getElementById("create-account").addEventListener("click", (event) => {
    event.preventDefault();
    creating = !creating;
    title.textContent = creating ? "Create account" : "Log in";
    button.textContent = creating ? "Create account" : "Log in";
    document.getElementById("note-text").textContent = creating ? "Already have an account?" : "New here?";
    event.target.textContent = creating ? "Log in" : "Create an account";
    error.textContent = "";
  });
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
