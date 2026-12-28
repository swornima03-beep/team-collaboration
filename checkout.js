import { auth, placeOrder, logActivity } from "./firebase.js";

// Wait until Firebase says who is logged in (script.js sets this), then protect the page.
await authReady;
if (!requireLogin()) throw new Error("Not logged in");
const cart = getCart();

function formatPrice(n) {
  return "Rs. " + n.toLocaleString("en-US");
}

function deliveryFee(subtotal) {
  return subtotal >= 10000 || subtotal === 0 ? 0 : 150;
}

function showSummary() {
  const box = document.getElementById("summary-items");
  let subtotal = 0;
  cart.forEach(item => {
    subtotal += item.price * item.qty;
    box.innerHTML += `
      <div class="mini-row">
        <div class="mini-photo">${item.image ? `<img src="${item.image}" alt="${item.name}">` : "[PHOTO]"}</div>
        <div class="mini-info"><strong>${item.name}</strong><br><span>Qty ${item.qty}</span></div>
        <span class="mini-price">${formatPrice(item.price * item.qty)}</span>
      </div>`;
  });
  const delivery = deliveryFee(subtotal);
  document.getElementById("c-subtotal").textContent = formatPrice(subtotal);
  document.getElementById("c-delivery").textContent = delivery === 0 ? "Free" : formatPrice(delivery);
  document.getElementById("c-total").textContent = formatPrice(subtotal + delivery);
  return subtotal + delivery;
}

if (cart.length === 0) {
  document.getElementById("checkout-view").innerHTML =
    '<h1 class="cart-title">Checkout</h1><p class="empty-msg">Your cart is empty. <a href="season.html" style="text-decoration:underline">Start shopping</a></p>';
} else {
  const total = showSummary();

  const loggedIn = { email: auth.currentUser.email };
  if (loggedIn.email) document.getElementById("email").value = loggedIn.email;

  document.getElementById("checkout-form").addEventListener("submit", async e => {
    e.preventDefault();
    const submitButton = e.target.querySelector("button[type=submit]");
    if (submitButton) submitButton.disabled = true;

    const orderNo = "DOU-" + Math.floor(100000 + Math.random() * 900000);
    const payment = document.querySelector('input[name="pay"]:checked').value;
    const email = loggedIn.email || document.getElementById("email").value;

    try {
      await placeOrder({
        no: orderNo,
        email: email,
        name: document.getElementById("name").value,
        phone: document.getElementById("phone").value,
        address: document.getElementById("address").value + ", " + document.getElementById("city").value,
        payment: payment,
        total: total,
        items: cart.map(item => ({ name: item.name, qty: item.qty, price: item.price })),
      });
    } catch (err) {
      console.error("Order failed:", err);
      alert("Sorry, we could not place your order. Please check your connection and try again.");
      if (submitButton) submitButton.disabled = false;
      return;
    }

    document.getElementById("order-no").textContent = orderNo;
    document.getElementById("done-text").textContent =
      document.getElementById("name").value + ", your order of " + formatPrice(total) +
      " will be delivered to " + document.getElementById("address").value + ", " +
      document.getElementById("city").value + ". Payment: " + payment + ".";

    await logActivity("Placed order " + orderNo, email);

    saveCart([]);
    document.getElementById("checkout-view").hidden = true;
    document.getElementById("done-view").hidden = false;
    window.scrollTo(0, 0);
  });
}
