// ---------- 1. DATA ----------
// Prices are stored as numbers. We only format them when showing them.
var products = [
  { id: 1, name: "Notebook", price: 120, category: "Stationery", image: "images/notebook.jpg" },
  { id: 2, name: "Pen pack", price: 80, category: "Stationery", image: "images/pen-pack.jpg" },
  { id: 3, name: "Desk lamp", price: 650, category: "Home", image: "images/desk-lamp.jpg" },
  { id: 4, name: "Water bottle", price: 299, category: "Lifestyle", image: "images/water-bottle.jpg" },
  { id: 5, name: "Backpack", price: 1499, category: "Bags", image: "images/backpack.jpg" },
  { id: 6, name: "Headphones", price: 899, category: "Electronics", image: "images/headphones.jpg" },
  { id: 7, name: "Sticky notes", price: 60, category: "Stationery", image: "images/sticky-notes.jpg" },
  { id: 8, name: "Phone stand", price: 249, category: "Electronics", image: "images/phone-stand.jpg" }
];

// ---------- 2. CART STATE ----------
// cart looks like { "1": 2, "3": 1 }  (product id -> quantity)
var cart = {};

try {
  cart = JSON.parse(localStorage.getItem("cart")) || {};
} catch (error) {
  cart = {};
}

// ---------- 3. GET HTML ELEMENTS ----------
var productList = document.getElementById("product-list");
var cartArea = document.getElementById("cart-area");
var cartCount = document.getElementById("cart-count");
var dialog = document.getElementById("checkout-dialog");
var checkoutContent = document.getElementById("checkout-content");
var closeDialogBtn = document.getElementById("close-dialog");
var placeOrderBtn = document.getElementById("place-order");

// ---------- 4. HELPER FUNCTIONS ----------
function formatMoney(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function findProduct(id) {
  // find by id, NOT by array position
  return products.find(function (p) {
    return p.id === Number(id);
  });
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// ---------- 5. CART FUNCTIONS ----------
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) {
    delete cart[id];
  }
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function getItemCount() {
  return Object.keys(cart).reduce(function (sum, id) {
    return sum + cart[id];
  }, 0);
}

function getTotals() {
  var subtotal = Object.keys(cart).reduce(function (sum, id) {
    var product = findProduct(id);
    if (!product) {
      return sum; // skip items that no longer exist
    }
    return sum + product.price * cart[id];
  }, 0);

  // Delivery rule: Rs. 40 if subtotal is below Rs. 500, otherwise free.
  // No delivery fee when the cart is empty.
  var delivery = 0;
  if (subtotal > 0 && subtotal < 500) {
    delivery = 40;
  }

  return {
    subtotal: subtotal,
    delivery: delivery,
    total: subtotal + delivery
  };
}

// ---------- 6. RENDER THE PRODUCTS ----------
function renderProducts() {
  var html = "";

  products.forEach(function (p) {
    html += '<div class="card">';
    html += '  <img class="product-img" src="' + p.image + '" alt="' + p.name + '">';
    html += "  <h3>" + p.name + "</h3>";
    html += '  <p class="category">' + p.category + "</p>";
    html += '  <p class="price">' + formatMoney(p.price) + "</p>";
    html += '  <button data-id="' + p.id + '" data-action="add">Add to cart</button>';
    html += "</div>";
  });

  productList.innerHTML = html;
}

// ---------- 7. RENDER THE CART ----------
function renderCart() {
  cartCount.textContent = getItemCount();

  var ids = Object.keys(cart);

  // Empty cart message
  if (ids.length === 0) {
    cartArea.innerHTML = '<p class="empty-message">Your cart is empty. Add something from the products above!</p>';
    return;
  }

  var html = "<table>";
  html += "<tr><th>Item</th><th>Price</th><th>Quantity</th><th>Line total</th><th></th></tr>";

  ids.forEach(function (id) {
    var product = findProduct(id);
    if (!product) {
      return;
    }
    var lineTotal = product.price * cart[id];

    html += "<tr>";
    html += '<td><img src="' + product.image + '" alt="" width="40" height="40" style="object-fit:cover;border-radius:4px;vertical-align:middle;"> ' + product.name + "</td>";
    html += "<td>" + formatMoney(product.price) + "</td>";
    html += "<td>";
    html += '<button class="qty-btn" data-id="' + id + '" data-action="minus">-</button> ';
    html += cart[id];
    html += ' <button class="qty-btn" data-id="' + id + '" data-action="plus">+</button>';
    html += "</td>";
    html += "<td>" + formatMoney(lineTotal) + "</td>";
    html += '<td><button class="remove-btn" data-id="' + id + '" data-action="remove">Remove</button></td>';
    html += "</tr>";
  });

  html += "</table>";

  var t = getTotals();
  html += '<div class="totals">';
  html += "<p>Subtotal: " + formatMoney(t.subtotal) + "</p>";
  if (t.delivery > 0) {
    html += "<p>Delivery: " + formatMoney(t.delivery) + "</p>";
  } else {
    html += "<p>Delivery: Free</p>";
  }
  html += '<p class="grand-total">Total: ' + formatMoney(t.total) + "</p>";
  html += '<button id="checkout-btn" data-action="checkout">Checkout preview</button>';
  html += "</div>";

  cartArea.innerHTML = html;
}

// ---------- 8. CHECKOUT PREVIEW (MODAL) ----------
function openCheckout() {
  var html = "<ul>";

  Object.keys(cart).forEach(function (id) {
    var product = findProduct(id);
    if (!product) {
      return;
    }
    html += "<li>" + product.name + " x " + cart[id] + " = " + formatMoney(product.price * cart[id]) + "</li>";
  });

  html += "</ul>";

  var t = getTotals();
  html += "<p>Subtotal: " + formatMoney(t.subtotal) + "</p>";
  html += "<p>Delivery: " + (t.delivery > 0 ? formatMoney(t.delivery) : "Free") + "</p>";
  html += "<p><strong>Total: " + formatMoney(t.total) + "</strong></p>";

  checkoutContent.innerHTML = html;
  dialog.showModal();
}

// ---------- 9. EVENTS ----------
// One listener for the product buttons
productList.addEventListener("click", function (event) {
  var id = event.target.dataset.id;
  if (event.target.dataset.action === "add") {
    addToCart(id);
  }
});

// One listener for the cart buttons
cartArea.addEventListener("click", function (event) {
  var action = event.target.dataset.action;
  var id = event.target.dataset.id;

  if (action === "plus") {
    changeQuantity(id, 1);
  } else if (action === "minus") {
    changeQuantity(id, -1);
  } else if (action === "remove") {
    removeItem(id);
  } else if (action === "checkout") {
    openCheckout();
  }
});

closeDialogBtn.addEventListener("click", function () {
  dialog.close();
});

placeOrderBtn.addEventListener("click", function () {
  cart = {};
  saveCart();
  renderCart();
  dialog.close();
  alert("Demo order placed! No payment was taken.");
});

// ---------- 10. START THE APP ----------
renderProducts();
renderCart();