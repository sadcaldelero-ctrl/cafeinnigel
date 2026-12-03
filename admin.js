document.addEventListener("DOMContentLoaded", function () {
  const loginButton = document.getElementById("adminLoginButton");
  if (!loginButton) return;
  const loginPanel = document.getElementById("adminLogin");
  const dashboard = document.getElementById("adminDashboard");

  const defaultProducts = [
    { name: "Classic Latte", price: 120, stock: 20, note: "Available", category: "coffee", customizable: true },
    { name: "Chocolate Mocha", price: 135, stock: 20, note: "Available", category: "coffee", customizable: true },
    { name: "Iced Americano", price: 110, stock: 20, note: "Available", category: "coffee", customizable: true },
    { name: "Iced Matcha", price: 130, stock: 20, note: "Available", category: "non-coffee", customizable: true },
    { name: "Strawberry Milk", price: 125, stock: 20, note: "Available", category: "non-coffee", customizable: true },
    { name: "Slice of Cake", price: 95, stock: 20, note: "Available", category: "treats", customizable: false }
  ];
  function getProducts() {
    const saved = readCafeStore("cafeProducts", defaultProducts);
    return Array.isArray(saved) ? saved : defaultProducts;
  }

  function renderOrders() {
    const body = document.getElementById("ordersTable");
    const orders = readCafeStore("cafeOrders", []);
    if (!orders.length) { body.innerHTML = '<tr><td colspan="6">No customer orders yet.</td></tr>'; return; }
    body.innerHTML = orders.map(function (order) {
      const items = order.items.map(function (item) { return `${escapeCafeHTML(item.name)} × ${item.quantity}`; }).join("<br>");
      return `<tr>
        <td>${escapeCafeHTML(order.id)}<br><small>${escapeCafeHTML(order.createdAt)}</small></td>
        <td>${escapeCafeHTML(order.customer)}<br><small>${escapeCafeHTML(order.contact)}</small></td>
        <td>${items}</td><td>${formatCafeMoney(order.total)}</td><td>${escapeCafeHTML(order.note)}</td>
        <td><select data-order-id="${escapeCafeHTML(order.id)}" class="order-status">
          ${["Pending", "Confirmed", "Preparing", "Ready for Pickup", "Completed", "Cancelled"].map(function (status) {
            return `<option ${order.status === status ? "selected" : ""}>${status}</option>`;
          }).join("")}
        </select></td></tr>`;
    }).join("");
    body.querySelectorAll(".order-status").forEach(function (select) {
      select.addEventListener("change", function () {
        const all = readCafeStore("cafeOrders", []);
        const order = all.find(function (item) { return item.id === select.dataset.orderId; });
        if (order) { order.status = select.value; writeCafeStore("cafeOrders", all); }
      });
    });
  }

  function renderStock() {
    const container = document.getElementById("stockList");
    container.innerHTML = getProducts().map(function (product, index) {
      return `<div class="stock-row">
        <strong>${escapeCafeHTML(product.name)}</strong>
        <label>Quantity<input type="number" min="0" data-stock="${index}" value="${Number(product.stock)}"></label>
        <label>Availability note<input type="text" data-note="${index}" value="${escapeCafeHTML(product.note || "")}"></label>
        <button type="button" data-remove-product="${index}" class="stock-remove">Remove</button>
        <span class="muted">${Number(product.stock) > 0 ? "In stock" : "Out of stock"}</span>
      </div>`;
    }).join("");
    container.querySelectorAll("[data-remove-product]").forEach(function (button) {
      button.addEventListener("click", function () {
        const products = getProducts();
        products.splice(Number(button.dataset.removeProduct), 1);
        writeCafeStore("cafeProducts", products);
        renderStock();
      });
    });
  }

  function renderMessages() {
    const list = document.getElementById("messagesList");
    const count = document.getElementById("messageCount");
    if (!list || !count) return;
    const messages = readCafeStore("cafeMessages", []);
    count.textContent = String(messages.filter(function (message) { return !message.read; }).length);
    if (!messages.length) { list.innerHTML = '<p class="muted">No customer messages yet.</p>'; return; }
    list.innerHTML = messages.map(function (message) {
      return `<article class="message-card ${message.read ? "" : "is-unread"}">
        <div class="message-card-header"><h3>
        ${escapeCafeHTML(message.name)}</h3>
        <span class="message-card-meta">
        ${escapeCafeHTML(message.createdAt)} · ${message.read ? "Read" : "Unread"}</span></div>
        <p class="message-card-meta">${escapeCafeHTML(message.email)}</p><p>${escapeCafeHTML(message.message)}</p>
        <div class="message-card-actions">
        ${message.read ? "" : 
          `<button type="button" data-mark-message="${escapeCafeHTML(message.id)}">
          Mark as Read</button>`}
          <button type="button" class="delete-message" data-delete-message="
          ${escapeCafeHTML(message.id)}">Delete</button></div>
      </article>`;
    }).join("");
    list.querySelectorAll("[data-mark-message]").forEach(function (button) {
      button.addEventListener("click", function () {
        const all = readCafeStore("cafeMessages", []);
        const message = all.find(function (item) { return item.id === button.dataset.markMessage; });
        if (message) { message.read = true; writeCafeStore("cafeMessages", all); renderMessages(); }
      });
    });
    list.querySelectorAll("[data-delete-message]").forEach(function (button) {
      button.addEventListener("click", function () {
        writeCafeStore("cafeMessages", readCafeStore("cafeMessages", [])
        .filter(function (message) { return message.id !== button.dataset.deleteMessage; }));
        renderMessages();
      });
    });
  }

  function renderReviews() {
    const list = document.getElementById("reviewsList");
    const count = document.getElementById("reviewCount");
    if (!list || !count) return;
    const reviews = readCafeStore("cafeCustomerReviews", []);
    count.textContent = String(reviews.length);
    if (!reviews.length) { list.innerHTML = '<p class="muted">No customer reviews yet.</p>'; return; }
    list.innerHTML = reviews.map(function (review) {
      const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
      return `<article class="review-card">
      <div class="review-card-header">
      <div><h3>${escapeCafeHTML(review.name)}</h3>
      <div class="review-card-stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}
      </div>
      </div>
      <span class="review-card-meta">
      ${escapeCafeHTML(review.createdAt || "Submitted")}
      </span></div>
      <p>${escapeCafeHTML(review.message)}</p>
      <button type="button" class="delete-review" data-delete-review="${escapeCafeHTML(review.id)}">
      Delete Review</button>
      </article>`;

    }).join("");

    list.querySelectorAll("[data-delete-review]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (!confirm("Delete this customer review?")) return;
        writeCafeStore("cafeCustomerReviews", readCafeStore("cafeCustomerReviews", [])
        .filter(function (review) { return review.id !== button.dataset.deleteReview; }));
        renderReviews();
      });
    });
  }

  function showDashboard() {
    loginPanel.hidden = true;
    dashboard.hidden = false;
    document.getElementById("adminLogout").hidden = false;
    renderOrders();
    renderStock();
    renderMessages();
    renderReviews();
  }

  loginButton.addEventListener("click", function () {
    if (document.getElementById("adminPin").value === ADMIN_PIN) {
      sessionStorage.setItem("cafeAdminLoggedIn", "yes");
      showDashboard();
    } else {
      document.getElementById("loginFeedback").textContent = "Incorrect PIN. Please try again.";
    }
  });
  document.getElementById("adminLogout").addEventListener("click", function () {
    sessionStorage.removeItem("cafeAdminLoggedIn");
    dashboard.hidden = true;
    loginPanel.hidden = false;
    document.getElementById("adminLogout").hidden = true;
  });
  if (sessionStorage.getItem("cafeAdminLoggedIn") === "yes") showDashboard();

  document.getElementById("clearMessages")?.addEventListener("click", function () {
    if (!confirm("Clear all customer messages?")) return;
    writeCafeStore("cafeMessages", []);
    renderMessages();
  });
  document.getElementById("clearReviews")?.addEventListener("click", function () {
    if (!confirm("Clear all customer reviews?")) return;
    writeCafeStore("cafeCustomerReviews", []);
    renderReviews();
  });
  document.getElementById("addProductForm")?.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("newProductName").value.trim();
    const price = Number(document.getElementById("newProductPrice").value);
    const stock = Number(document.getElementById("newProductStock").value);
    const category = document.getElementById("newProductCategory").value;
    if (!name || price <= 0) return;
    const products = getProducts();
    products.push({ name: name, price: price, 
      stock: Math.max(0, stock), note: stock > 
      0 ? "Available" : "Out of stock", 
      category: category, customizable: category !== "treats" });
    writeCafeStore("cafeProducts", products);
    event.target.reset();
    renderStock();
  });
  document.getElementById("saveStock")?.addEventListener("click", function () {
    const products = getProducts();
    document.querySelectorAll("[data-stock]").forEach(function (input) { products[Number(input.dataset.stock)].stock = Math.max(0, Number(input.value) || 0); });
    document.querySelectorAll("[data-note]").forEach(function (input) { products[Number(input.dataset.note)].note = input.value.trim(); });
    writeCafeStore("cafeProducts", products);
    document.getElementById("stockFeedback").textContent = "Product availability and notes have been saved.";
    renderStock();
  });
});
