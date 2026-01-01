// --- Login/Signup Toggle ---
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const toggleLink = document.getElementById("toggle-link");
const formTitle = document.getElementById("form-title");

if (toggleLink) {
  toggleLink.addEventListener("click", (e) => {
    e.preventDefault();

    const isLogin = !signupForm.classList.contains("hidden");

    if (isLogin) {
      signupForm.classList.add("hidden");
      loginForm.classList.remove("hidden");
      formTitle.innerText = "Login to Foodie";
      toggleLink.innerText = "Sign up";
    } else {
      signupForm.classList.remove("hidden");
      loginForm.classList.add("hidden");
      formTitle.innerText = "Create an account";
      toggleLink.innerText = "Login";
    }
  });
}

// --- Add to Cart + Load Cart Items ---
document.addEventListener('DOMContentLoaded', function () {
  const buttons = document.querySelectorAll('.btn');

  buttons.forEach(button => {
    button.addEventListener('click', function () {
      const parent = button.closest('.menu-card');
      if (parent) {
        const name = parent.querySelector('h3').innerText;
        const price = parseInt(parent.querySelector('.price').innerText.replace('₹', ''));

        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
          existingItem.qty += 1;
        } else {
          cart.push({ name, price, qty: 1 });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        alert(`${name} added to cart 🛒`);
      }
    });
  });

  // Load Cart Items on Cart Page
  const cartContainer = document.querySelector('.cart-items');
  const totalContainer = document.querySelector('.cart-total h3');

  if (cartContainer && totalContainer) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartContainer.innerHTML = '';

    let total = 0;

    if (cart.length === 0) {
      cartContainer.innerHTML = '<p>Your cart is empty 🛒</p>';
    }

    cart.forEach(item => {
      const itemTotal = item.price * item.qty;
      total += itemTotal;

      cartContainer.innerHTML += `
        <div class="cart-item">
          <p><strong>${item.name}</strong></p>
          <p>₹${item.price} x ${item.qty}</p>
          <p>₹${itemTotal}</p>
        </div>
      `;
    });

    totalContainer.innerText = `Total: ₹${total}`;
  }

  // --- Rating Logic (Stars on Menu Page) ---
  const starContainers = document.querySelectorAll('.stars');
  starContainers.forEach(container => {
    const stars = container.innerText.trim().split('').map((char, index) => {
      const span = document.createElement('span');
      span.innerText = '★';
      span.dataset.index = index + 1;
      span.style.cursor = 'pointer';
      return span;
    });

    container.innerText = ''; // clear original text
    stars.forEach(star => container.appendChild(star));

    stars.forEach(star => {
      star.addEventListener('click', () => {
        const rating = parseInt(star.dataset.index);
        const dishName = container.dataset.dish;
        localStorage.setItem(`rating_${dishName}`, rating);

        stars.forEach((s, i) => {
          s.style.color = i < rating ? 'gold' : 'gray';
        });
      });

      // Load saved rating on page load
      const dishName = container.dataset.dish;
      const savedRating = parseInt(localStorage.getItem(`rating_${dishName}`));
      if (savedRating) {
        stars.forEach((s, i) => {
          s.style.color = i < savedRating ? 'gold' : 'gray';
        });
      } else {
        stars.forEach(s => s.style.color = 'gray');
      }
    });
  });

  // --- Checkout and Rating Modal Logic ---
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = JSON.parse(localStorage.getItem('cart')) || [];

      if (!localStorage.getItem('isLoggedIn') || localStorage.getItem('isLoggedIn') !== 'true') {
        alert("Please login before checkout.");
        window.location.href = "login.html";
        return;
      }

      if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
      }

      const modal = document.getElementById('ratingModal');
      const form = document.getElementById('ratingForm');

      // Prevent multiple modals
      if (!modal.classList.contains('hidden')) return;

      form.innerHTML = '';

      cart.forEach(item => {
        form.innerHTML += `
          <div class="rating-item">
            <label>${item.name}</label><br>
            <select data-item="${item.name}">
              <option value="5">⭐⭐⭐⭐⭐</option>
              <option value="4">⭐⭐⭐⭐</option>
              <option value="3">⭐⭐⭐</option>
              <option value="2">⭐⭐</option>
              <option value="1">⭐</option>
            </select>
          </div>
        `;
      });

      modal.classList.remove('hidden');
    });
  }

  const submitRatings = document.getElementById('submitRatings');
  if (submitRatings) {
    submitRatings.addEventListener('click', () => {
      const selects = document.querySelectorAll('#ratingForm select');
      const ratings = JSON.parse(localStorage.getItem('ratings')) || {};

      selects.forEach(select => {
        const name = select.dataset.item;
        const rating = parseInt(select.value);

        if (!ratings[name]) {
          ratings[name] = [];
        }

        ratings[name].push(rating);
      });

      localStorage.setItem('ratings', JSON.stringify(ratings));
      localStorage.removeItem('cart');

      document.querySelector('.cart-items').innerHTML = '<p>Your cart is now empty.</p>';
      document.querySelector('.cart-total h3').innerText = 'Total: ₹0';

      document.getElementById('ratingModal').classList.add('hidden');
      alert("Thanks for your feedback! ⭐");
    });
  }
});
