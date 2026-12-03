document.addEventListener("DOMContentLoaded", function () {
  let cart = readCafeStore("cafeCart", []);
  if (!Array.isArray(cart)) cart = [];

  const cartItems = document.getElementById("cart-items");
  const totalElement = document.getElementById("total");
  function renderCart() {
    cartItems.innerHTML = cart.length ? cart.map(function (item, index) {
      const options = [item.size, item.sugar, item.ice].filter(Boolean).join(" · ");
      const extras = item.extras?.length ? " · " + item.extras.join(", ") : "";
      return `<div class="cart-row">
        <div class="cart-row-main"><strong>${escapeCafeHTML(item.name)}</strong><small>${escapeCafeHTML(options + extras)}</small></div>
        <div class="cart-row-actions">
          <button type="button" data-cart-action="decrease" data-cart-index="${index}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-cart-action="increase" data-cart-index="${index}" aria-label="Increase quantity">+</button>
          <button type="button" data-cart-action="remove" data-cart-index="${index}" aria-label="Remove item">×</button>
        </div>
        <b>${formatCafeMoney(item.price * item.quantity)}</b>
      </div>`;
    }).join("") : "No items added yet.";
    totalElement.textContent = "Total: " + formatCafeMoney(cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0));
    writeCafeStore("cafeCart", cart);
    updateCafeCartIndicator(cart);
  }

  cartItems.addEventListener("click", function (event) {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const index = Number(button.dataset.cartIndex);
    if (!cart[index]) return;
    if (button.dataset.cartAction === "increase") cart[index].quantity++;
    if (button.dataset.cartAction === "decrease") cart[index].quantity--;
    if (button.dataset.cartAction === "remove" || cart[index].quantity < 1) cart.splice(index, 1);
    renderCart();
  });
  document.getElementById("clear").addEventListener("click", function () {
    cart = [];
    renderCart();
  });

  document.getElementById("orderDetailsForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const feedback = document.getElementById("orderFeedback");
    if (!cart.length) {
      feedback.textContent = "Please add at least one item to your order.";
      return;
    }

    const order = {
      id: "CG-" + String(Date.now()).slice(-6),
      customer: document.getElementById("customerName").value.trim(),
      contact: document.getElementById("customerContact").value.trim(),
      orderType: document.querySelector('input[name="orderType"]:checked')?.value || "Dine-in",
      items: cart.map(function (item) { return { ...item }; }),
      total: cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0),
      note: document.getElementById("customerNote").value.trim() || "No note",
      status: "Pending",
      createdAt: new Date().toLocaleString()
    };
    const orders = readCafeStore("cafeOrders", []);
    orders.unshift(order);
    writeCafeStore("cafeOrders", orders);
    cart = [];
    renderCart();
    feedback.textContent = "Order placed! Your reference number is " + order.id + ".";
  });

  renderCart();
});
