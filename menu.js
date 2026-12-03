const menuDefaultProducts = [
  { name: "Classic Latte", price: 120, stock: 20, note: "Available", category: "coffee", customizable: true },
  { name: "Chocolate Mocha", price: 135, stock: 20, note: "Available", category: "coffee", customizable: true },
  { name: "Iced Americano", price: 110, stock: 20, note: "Available", category: "coffee", customizable: true },
  { name: "Iced Matcha", price: 130, stock: 20, note: "Available", category: "non-coffee", customizable: true },
  { name: "Strawberry Milk", price: 125, stock: 20, note: "Available", category: "non-coffee", customizable: true },
  { name: "Slice of Cake", price: 95, stock: 20, note: "Available", category: "treats", customizable: false }
];
const menuProductDescriptions = {
  "Classic Latte": "Smooth espresso with creamy milk.",
  "Chocolate Mocha": "Espresso with rich chocolate notes.",
  "Iced Americano": "Bold espresso served over ice.",
  "Iced Matcha": "Earthy matcha with chilled milk.",
  "Strawberry Milk": "Sweet strawberry and cold milk.",
  "Slice of Cake": "A sweet companion to your drink."
};

document.addEventListener("DOMContentLoaded", function () {
  const products = readCafeStore("cafeProducts", menuDefaultProducts);
  const menuGrid = document.getElementById("items");
  const artClasses = ["latte-art", "mocha-art", "americano-art", "matcha-art", "strawberry-art", "cake-art"];
  const artImages = ["images/latte.jpg", "images/mocha.jpg", "images/americano.jpg", "images/matchaa.jpg", "images/strawberry.jpg", "images/cake.jpg"];
  if (menuGrid) {
    menuGrid.innerHTML = products.map(function (product, index) {
      const unavailable = Number(product.stock) <= 0;
      const category = product.category || "treats";
      const label = category === "non-coffee" ? "NON-COFFEE" : category === "coffee" ? "COFFEE" : "TREATS";
      const description = product.description || menuProductDescriptions[product.name] || "Freshly prepared with care.";
      return `<article class="menu-card" data-cat="${category}" data-image="${artImages[index % artImages.length]}" tabindex="0" aria-label="Show details for ${escapeCafeHTML(product.name)}">
        <div class="menu-product-art ${artClasses[index % artClasses.length]}">${String(index + 1).padStart(2, "0")}</div>
        <span>${label}</span><h3>${escapeCafeHTML(product.name)}</h3>
        <p class="product-description" hidden>${escapeCafeHTML(description)}</p>
        <b>${formatCafeMoney(product.price)}</b>
        <button class="add" data-name="${escapeCafeHTML(product.name)}" data-price="${Number(product.price)}" ${unavailable ? "disabled" : ""}>${unavailable ? "Unavailable" : "Add +"}</button>
      </article>`;
    }).join("");
  }
  const productDescriptionModal = document.getElementById("productDescriptionModal");
  function showProductDescription(card) {
    const title = card.querySelector("h3").textContent;
    document.getElementById("productDescriptionTitle").textContent = title;
    document.getElementById("productDescriptionText").textContent = card.querySelector(".product-description").textContent;
    const image = document.getElementById("productDescriptionImage");
    image.src = card.dataset.image;
    image.alt = title;
    productDescriptionModal.showModal();
  }
  if (menuGrid && productDescriptionModal) {
    menuGrid.addEventListener("click", function (event) {
      const card = event.target.closest(".menu-card");
      if (!card || event.target.closest(".add")) return;
      showProductDescription(card);
    });
    menuGrid.addEventListener("keydown", function (event) {
      if (event.target.matches(".menu-card") && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        showProductDescription(event.target);
      }
    });
    document.getElementById("closeProductDescription").addEventListener("click", function () {
      productDescriptionModal.close();
    });
  }

  const search = document.getElementById("search");
  const cards = Array.from(document.querySelectorAll(".menu-card"));
  const filterButtons = document.querySelectorAll("[data-filter]");
  let activeFilter = "all";
  function filterMenu() {
    const term = search ? search.value.trim().toLowerCase() : "";
    let visible = 0;
    cards.forEach(function (card) {
      const matchesText = card.textContent.toLowerCase().includes(term);
      const matchesCategory = activeFilter === "all" || card.dataset.cat === activeFilter;
      card.hidden = !(matchesText && matchesCategory);
      if (!card.hidden) visible++;
    });
    const noResults = document.getElementById("noResults");
    if (noResults) noResults.hidden = visible !== 0;
  }
  if (search) search.addEventListener("input", filterMenu);
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.filter;
      filterButtons.forEach(function (item) { item.classList.toggle("active", item === button); });
      filterMenu();
    });
  });

  let cart = readCafeStore("cafeCart", []);
  if (!Array.isArray(cart)) cart = [];
  function saveCart() {
    writeCafeStore("cafeCart", cart);
    updateCafeCartIndicator(cart);
  }

  const customizeModal = document.getElementById("customizeModal");
  let pendingProduct = null;
  function updateCustomizePrice() {
    if (!pendingProduct) return;
    const size = customizeModal.querySelector('input[name="size"]:checked')?.value || "Small";
    const sizeExtra = size === "Medium" ? 15 : size === "Large" ? 25 : 0;
    const extrasExtra = Array.from(customizeModal.querySelectorAll(".extras-options input:checked")).reduce(function (sum, input) {
      return sum + Number(input.dataset.extraPrice || 0);
    }, 0);
    document.getElementById("customizePrice").textContent = formatCafeMoney(Number(pendingProduct.price) + sizeExtra + extrasExtra);
  }
  document.querySelectorAll(".add").forEach(function (button) {
    button.addEventListener("click", function () {
      const product = products.find(function (item) { return item.name === button.dataset.name; });
      if (!product || Number(product.stock) <= 0) return;
      if (product.customizable !== false) {
        pendingProduct = product;
        document.getElementById("customizeProduct").textContent = product.name + " — " + formatCafeMoney(product.price);
        document.getElementById("customizeForm").reset();
        updateCustomizePrice();
        customizeModal.showModal();
      } else {
        cart.push({ key: product.name, name: product.name, price: product.price, quantity: 1, extras: [] });
        saveCart();
      }
    });
  });
  customizeModal.querySelectorAll('input[name="size"], .extras-options input').forEach(function (input) {
    input.addEventListener("change", updateCustomizePrice);
  });
  document.getElementById("customizeForm").addEventListener("submit", function (event) {
    event.preventDefault();
    if (event.submitter?.id === "closeCustomize") { customizeModal.close(); return; }
    if (!pendingProduct) return;
    const size = customizeModal.querySelector('input[name="size"]:checked')?.value || "Small";
    const sugar = document.getElementById("sugarLevel").value;
    const ice = document.getElementById("iceLevel").value;
    const extras = Array.from(customizeModal.querySelectorAll(".extras-options input:checked")).map(function (input) {
      return { name: input.value, price: Number(input.dataset.extraPrice || 0) };
    });
    const sizeExtra = size === "Medium" ? 15 : size === "Large" ? 25 : 0;
    const extrasExtra = extras.reduce(function (sum, extra) { return sum + extra.price; }, 0);
    cart.push({ key: [pendingProduct.name, size, sugar, ice, extras.map(function (extra) { return extra.name; }).join("|")].join("__"), name: pendingProduct.name, price: Number(pendingProduct.price) + sizeExtra + extrasExtra, quantity: 1, size: size, sugar: sugar, ice: ice, extras: extras.map(function (extra) { return extra.name; }) });
    saveCart();
    customizeModal.close();
  });
  updateCafeCartIndicator(cart);
});
