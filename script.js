// ---------- Season colors ----------
const saved = localStorage.getItem("season");
if (saved) document.body.dataset.season = saved;

document.querySelectorAll(".season-card").forEach((card) => {
  card.addEventListener("click", () => {
    document.body.dataset.season = card.dataset.season;
    localStorage.setItem("season", card.dataset.season);
  });
});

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

// Shop Now and Add to cart need a login first.
document.querySelectorAll("[data-requires-login]").forEach((el) => {
  el.addEventListener("click", (event) => {
    if (!user) {
      event.preventDefault();
      localStorage.setItem("afterLogin", "index.html#featured");
      location.href = "login.html";
    } else if (el.hasAttribute("data-cart")) {
      el.textContent = "Added \u2713";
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

// ---------- Contact form (demo only) ----------
const form = document.getElementById("contact-form");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("form-note").textContent = "Thank you! Your message has been received.";
    form.reset();
  });
}
