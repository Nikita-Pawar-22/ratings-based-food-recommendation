(function () {
  const existingModal = document.getElementById("ratingModal");
  if (existingModal) return; // Prevent double injection

  const pendingOrder = JSON.parse(localStorage.getItem("pendingOrder"));
  if (!pendingOrder) return;

  const timePassed = Date.now() - pendingOrder.timestamp;
  const showAfter = 2 * 60 * 1000; // 2 minutes

  const injectModal = () => {
    const modalHTML = `
      <div id="ratingModal" class="modal" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);display:flex;justify-content:center;align-items:center;z-index:999;">
        <div class="modal-content" style="background:white;padding:2rem;border-radius:12px;width:300px;text-align:center;">
          <h3>Rate your items 🍽️</h3>
          <div id="ratingForm"></div>
          <button id="submitRatings" style="margin-top:1rem;">Submit Ratings</button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);
    const form = document.getElementById("ratingForm");
    const submitBtn = document.getElementById("submitRatings");

    pendingOrder.items.forEach(item => {
      const div = document.createElement("div");
      div.className = "rating-item";
      div.innerHTML = `
        <p>${item.name}</p>
        <select data-item='${item.name}' data-restaurant='${item.restaurant}'>
          <option value="">--Rate--</option>
          <option value="1">⭐</option>
          <option value="2">⭐⭐</option>
          <option value="3">⭐⭐⭐</option>
          <option value="4">⭐⭐⭐⭐</option>
          <option value="5">⭐⭐⭐⭐⭐</option>
        </select>
      `;
      form.appendChild(div);
    });

    submitBtn.addEventListener("click", () => {
      const selects = form.querySelectorAll("select");
      const itemRatings = JSON.parse(localStorage.getItem("ratings")) || {};
      const restaurantRatings = JSON.parse(localStorage.getItem("restaurantRatings")) || {};

      selects.forEach(select => {
        const item = select.getAttribute("data-item");
        const restaurant = select.getAttribute("data-restaurant");
        const rating = parseInt(select.value);

        if (!isNaN(rating)) {
          if (!itemRatings[item]) itemRatings[item] = [];
          itemRatings[item].push(rating);

          if (!restaurantRatings[restaurant]) restaurantRatings[restaurant] = [];
          restaurantRatings[restaurant].push(rating);
        }
      });

      localStorage.setItem("ratings", JSON.stringify(itemRatings));
      localStorage.setItem("restaurantRatings", JSON.stringify(restaurantRatings));
      localStorage.removeItem("pendingOrder");
      document.getElementById("ratingModal").remove();
      alert("Thanks for your feedback!");
    });
  };

  if (timePassed >= showAfter) {
    injectModal();
  } else {
    setTimeout(() => {
      injectModal();
    }, showAfter - timePassed);
  }
})();
