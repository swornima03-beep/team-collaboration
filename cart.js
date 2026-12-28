let cart = [];   // filled in below, once Firebase has told us who is logged in

function formatPrice(n) {
  return "Rs. " + n.toLocaleString("en-US");
}

function showCart() {
  const box = document.getElementById("cart-items");
  box.innerHTML = "";

  if (cart.length === 0) {
    box.innerHTML = '<p class="empty-msg">Your cart is empty. <a href="season.html" style="text-decoration:underline">Start shopping</a></p>';
  }

  let total = 0;
  cart.forEach((item, index) => {
    const rowPrice = item.price * item.qty;
    total += rowPrice;
    box.innerHTML += `
      <div class="cart-row">
        <div class="cart-photo">${item.image ? `<img src="${item.image}" alt="${item.name}">` : "[PHOTO]"}</div>
        <div class="cart-info">
          <h3>${item.name}</h3>
          <p>${item.label}</p>
        </div>
        <div class="qty">
          <button onclick="changeQty(${index}, -1)" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${index}, 1)" aria-label="Increase quantity">+</button>
        </div>
        <span class="row-price">${formatPrice(rowPrice)}</span>
        <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
      </div>`;
  });

  document.getElementById("subtotal").textContent = formatPrice(total);
  document.getElementById("total").textContent = formatPrice(total);
}

function changeQty(index, change) {
  cart[index].qty += change;
  if (cart[index].qty < 1) cart[index].qty = 1;
  saveCart(cart);
  showCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart(cart);
  showCart();
}

document.querySelector(".checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) alert("Your cart is empty.");
  else window.location.href = "checkout.html";
});

// Wait for login + the saved cart from Firebase, then show it.
authReady.then(() => {
  if (!requireLogin()) return;
  cart = getCart();
  showCart();
});


const lastSeason = localStorage.getItem("season");
document.querySelector(".continue").href = lastSeason ? lastSeason + ".html" : "season.html";
