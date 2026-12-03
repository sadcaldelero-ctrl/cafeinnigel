document.addEventListener("DOMContentLoaded", function () {
  const faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const item = button.closest(".faq-item");
      const answer = item ? item.querySelector(".faq-answer") : null;
      const icon = button.querySelector(".faq-icon");
      if (!answer) return;

      const isOpen = button.getAttribute("aria-expanded") === "true";
      faqButtons.forEach(function (otherButton) {
        const otherItem = otherButton.closest(".faq-item");
        const otherAnswer = otherItem ? otherItem.querySelector(".faq-answer") : null;
        const otherIcon = otherButton.querySelector(".faq-icon");
        otherButton.setAttribute("aria-expanded", "false");
        if (otherAnswer) otherAnswer.hidden = true;
        if (otherIcon) otherIcon.textContent = "+";
        if (otherItem) otherItem.classList.remove("open");
      });

      if (!isOpen) {
        button.setAttribute("aria-expanded", "true");
        answer.hidden = false;
        if (icon) icon.textContent = "-";
        if (item) item.classList.add("open");
      }
    });
  });

  const messageForm = document.getElementById("contactForm");
  if (messageForm) {
    messageForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const message = document.getElementById("message").value.trim();
      const feedback = document.getElementById("formFeedback");
      if (!name || !email || !message) {
        feedback.textContent = "Please complete all message fields.";
        return;
      }
      const messages = readCafeStore("cafeMessages", []);
      messages.unshift({ id: "message-" + Date.now(), name: name, email: email, message: message, createdAt: new Date().toLocaleString(), read: false });
      writeCafeStore("cafeMessages", messages);
      feedback.textContent = "Thank you! Your message has been sent to the café administrator.";
      messageForm.reset();
    });
  }

  const reviewForm = document.getElementById("customerReviewForm");
  if (reviewForm) {
    reviewForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = document.getElementById("reviewName").value.trim();
      const message = document.getElementById("reviewMessage").value.trim();
      const rating = document.querySelector('input[name="reviewRating"]:checked')?.value || "5";
      const feedback = document.getElementById("reviewFeedback");
      if (!name || !message) {
        feedback.textContent = "Please enter your name and review.";
        return;
      }
      const reviews = readCafeStore("cafeCustomerReviews", []);
      reviews.unshift({ id: "review-" + Date.now(), name: name, rating: Number(rating), message: message, createdAt: new Date().toLocaleString() });
      writeCafeStore("cafeCustomerReviews", reviews);
      reviewForm.reset();
      const fiveStars = reviewForm.querySelector('input[name="reviewRating"][value="5"]');
      if (fiveStars) fiveStars.checked = true;
      feedback.textContent = "Thank you! Your review has been added.";
    });
  }
});