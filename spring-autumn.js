const products = [
  { id: "sa-1",  name: "Beige Cardigan",          price: 5300, category: "Clothes", images: ["Images/beige-cardigan-1.jpg", "Images/beige-cardigan-2.jpg"] },
  { id: "sa-2",  name: "Light Trench Coat",       price: 9000, category: "Clothes", images: ["Images/light-trench-coat-1.jpg"] },
  { id: "sa-3",  name: "Sage Overshirt",          price: 5900, category: "Clothes", images: ["Images/sage-overshirt-1.jpg"] },
  { id: "sa-4",  name: "Striped Long-Sleeve Tee", price: 3400, category: "Clothes", images: ["Images/striped-tee-1.jpg", "Images/striped-tee-2.jpg"] },
  { id: "sa-5",  name: "Corduroy Trousers",       price: 4800, category: "Clothes", images: ["Images/corduroy-trousers-1.jpg"] },
  { id: "sa-6",  name: "Denim Jacket",            price: 7200, category: "Clothes", images: ["Images/denim-jacket-1.jpg"] },
  { id: "sa-7",  name: "Knit Vest",               price: 3900, category: "Clothes", images: ["Images/knit-vest-1.jpg"] },
  { id: "sa-8",  name: "Cotton Midi Skirt",       price: 3600, category: "Clothes", images: ["Images/cotton-midi-skirt-1.jpg"] },
  { id: "sa-9",  name: "Canvas Tote Bag",         price: 2200, category: "Accessories", images: ["Images/canvas-tote-bag-1.jpg"] },
  { id: "sa-10", name: "Wool Scarf",              price: 1800, category: "Accessories", images: ["Images/wool-scarf-1.jpg"] },
  { id: "sa-11", name: "Bucket Hat",              price: 1500, category: "Accessories", images: ["Images/bucket-hat-1.jpg", "Images/bucket-hat-2.jpg"] },
  { id: "sa-12", name: "Leather Belt",            price: 2400, category: "Accessories", images: ["Images/leather-belt-1.jpg"] },
  { id: "sa-13", name: "Cotton Pajama Set",       price: 4200, category: "Home wear", images: ["Images/pajama-set-1.jpg"] },
  { id: "sa-14", name: "Plush Throw Blanket",     price: 3500, category: "Home wear", images: ["Images/throw-blanket-1.jpg", "Images/throw-blanket-2.jpg"] },
  { id: "sa-15", name: "Fuzzy Lounge Set",        price: 4800, category: "Home wear", images: ["Images/lounge-set-1.jpg"] },
  { id: "sa-16", name: "Waffle Bathrobe",         price: 3800, category: "Home wear", images: ["Images/bathrobe-1.jpg"] }
];

let currentCategory = "Clothes";

function formatPrice(n) {
  return "Rs. " + n.toLocaleString("en-US");
}

function showProducts() {
  const box = document.getElementById("products");
  box.innerHTML = "";
  products.filter(p => p.category === currentCategory).forEach(p => {
    const many = p.images.length > 1;
    const arrows = many ? `
        <button class="arrow prev" aria-label="Previous picture">&#8249;</button>
        <button class="arrow next" aria-label="Next picture">&#8250;</button>
        <div class="dots">${p.images.map((_, i) => `<span class="dot${i === 0 ? " on" : ""}"></span>`).join("")}</div>` : "";
    box.innerHTML += `
      <article class="product" data-id="${p.id}" data-index="0">
        <div class="product-photo">
          <img src="${p.images[0]}" alt="${p.name}">${arrows}
        </div>
        <h3>${p.name}</h3>
        <p>${formatPrice(p.price)}</p>
        <button class="btn add-btn" data-id="${p.id}">Add to cart</button>
      </article>`;
  });
  document.getElementById("crumb").textContent = currentCategory;
  document.getElementById("title-cat").textContent = currentCategory;
}

function moveSlide(card, step) {
  const product = products.find(p => p.id === card.dataset.id);
  const total = product.images.length;
  let index = (Number(card.dataset.index) + step + total) % total;
  card.dataset.index = index;
  card.querySelector("img").src = product.images[index];
  card.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("on", i === index));
}

function addProduct(id) {
  const p = products.find(item => item.id === id);
  addToCart({ id: p.id, name: p.name, price: p.price, category: p.category, image: p.images[0] },
            "Spring / Autumn");
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
    currentCategory = tab.dataset.cat;
    showProducts();
  });
});
document.getElementById("products").addEventListener("click", e => {
  if (e.target.classList.contains("add-btn")) addProduct(e.target.dataset.id);
  if (e.target.classList.contains("prev")) moveSlide(e.target.closest(".product"), -1);
  if (e.target.classList.contains("next")) moveSlide(e.target.closest(".product"), 1);
});

showProducts();

localStorage.setItem("season", "springautumn");
