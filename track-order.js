document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("trackingForm");
  const referenceInput = document.getElementById("orderReference");
  const result = document.getElementById("trackingResult");

  function showOrder(order) {
    const items = order.items.map(function (item) {
      const options = [item.size, item.sugar, item.ice].filter(Boolean).join(" · ");
      const extras = item.extras?.length ? " · " + item.extras.join(", ") : "";
      return escapeCafeHTML(item.name + " × " + item.quantity + (options || extras ? " (" + options + extras + ")" : ""));
    }).join("<br>");
    result.className = "tracking-result is-active";
    result.innerHTML = `<div><span>Order</span><strong>${escapeCafeHTML(order.id)}</strong></div>
      <div><span>Customer</span><strong>${escapeCafeHTML(order.customer)}</strong></div>
      <div><span>Contact</span><strong>${escapeCafeHTML(order.contact)}</strong></div>
      <div><span>Type</span><strong>${escapeCafeHTML(order.orderType)}</strong></div>
      <div><span>Status</span><strong>${escapeCafeHTML(order.status)}</strong></div>
      <div><span>Placed</span><strong>${escapeCafeHTML(order.createdAt)}</strong></div>
      <div><span>Items</span><strong>${items}</strong></div>
      <div><span>Total</span><strong>${formatCafeMoney(order.total)}</strong></div>
      <div><span>Note</span><strong>${escapeCafeHTML(order.note)}</strong></div>`;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const reference = referenceInput.value.trim().toUpperCase();
    const orders = readCafeStore("cafeOrders", []);
    const order = orders.find(function (item) { return item.id.toUpperCase() === reference; });
    if (!order) {
      result.className = "tracking-result is-error";
      result.textContent = "We couldn't find an order with that reference.";
      return;
    }
    showOrder(order);
  });
});
