document.addEventListener("DOMContentLoaded", function () {
  const storyImageModal = document.getElementById("storyImageModal");
  const openStoryImage = document.getElementById("openStoryImage");
  const closeStoryImage = document.getElementById("closeStoryImage");
  if (storyImageModal && openStoryImage && closeStoryImage) {
    openStoryImage.addEventListener("click", function () { storyImageModal.showModal(); });
    closeStoryImage.addEventListener("click", function () { storyImageModal.close(); });
    storyImageModal.addEventListener("click", function (event) {
      if (event.target === storyImageModal) storyImageModal.close();
    });
  }

  const customerReviews = document.getElementById("customerReviews");
  if (!customerReviews) return;
  const submittedReviews = readCafeStore("cafeCustomerReviews", []);
  const defaultReviews = [
    { name: "Mika L.", rating: 5, message: "The coffee is comforting and the café feels warm from the moment you walk in." },
    { name: "Andre P.", rating: 5, message: "A quiet place for a good drink and a sweet treat. I always leave with a smile." },
    { name: "Jamie R.", rating: 5, message: "My favorite stop for a relaxed afternoon. The service and pastries are lovely." }
  ];
  const reviews = submittedReviews.length ? submittedReviews.slice(0, 6) : defaultReviews;
  customerReviews.innerHTML = reviews.map(function (review) {
    const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
    return `<article class="customer-review">
      <div><div class="review-stars" aria-label="${rating} out of 5 stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</div>
      <blockquote>“${escapeCafeHTML(review.message)}”</blockquote></div>
      <cite>— ${escapeCafeHTML(review.name)}</cite>
    </article>`;
  }).join("");
});
