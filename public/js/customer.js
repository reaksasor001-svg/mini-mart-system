(() => {
  const state = { user: null, products: [], orders: [], cart: new Map(), query: "", category: "All categories", submitting: false, payment: "Cash on delivery" };
  const iconPaths = {
    plus: '<path d="M12 5v14M5 12h14"></path>',
    box: '<path d="m12 3 9 5-9 5-9-5 9-5z"></path><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"></path>',
    basket: '<path d="M3 10h18l-2 10H5L3 10zM8 10l4-7 4 7"></path>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3z"></path><path d="M8 8h8M8 12h8M8 16h4"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
    leaf: '<path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16z"></path><path d="M5 20c2-5 6-8 11-11"></path>'
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const icon = (name) => `<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24">${iconPaths[name]}</svg>`;
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const money = (amount) => `$${Number(amount || 0).toFixed(2)}`;
  const dateLabel = (date) => new Date(date).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const toast = (message) => {
    const item = document.createElement("div");
    item.className = "customer-toast";
    item.textContent = message;
    $("#toastRoot").append(item);
    window.setTimeout(() => item.remove(), 3200);
  };
  const responseData = async (response) => {
    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error("The store returned an unreadable response.");
    }
    if (response.status === 401) {
      window.location.replace("/login.html");
      throw new Error("Please sign in again.");
    }
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
  };
  const filteredProducts = () => state.products.filter((product) => {
    const matchesText = `${product.name} ${product.category}`.toLowerCase().includes(state.query.toLowerCase());
    return matchesText && (state.category === "All categories" || product.category === state.category);
  });
  const cartItems = () => [...state.cart.entries()].map(([id, quantity]) => {
    const product = state.products.find((item) => item.id === id);
    return product ? { ...product, quantity } : null;
  }).filter(Boolean);
  function renderCatalog() {
    const products = filteredProducts();
    $("#productCount").textContent = `Showing ${products.length} ${products.length === 1 ? "item" : "items"}`;
    $("#productGrid").innerHTML = products.length ? products.map((product) => {
      const inCart = state.cart.get(product.id) || 0;
      const available = Math.max(0, Number(product.quantity) - inCart);
      return `<article class="product-card"><div class="product-visual" aria-hidden="true"><span class="product-emoji">${escapeHTML(product.emoji || "📦")}</span><span class="product-category">${escapeHTML(product.category)}</span></div><div class="product-copy"><small>${escapeHTML(product.category)}</small><h3>${escapeHTML(product.name)}</h3><div class="product-bottom"><strong class="product-price">${money(product.price)}</strong><button class="add-button" type="button" data-action="add" data-id="${escapeHTML(product.id)}" ${available < 1 ? "disabled" : ""}>${available < 1 ? "" : icon("plus")}<span>${available < 1 ? "Sold out" : "Add"}</span></button></div><div class="product-stock">${icon("box")}<span>${available} available</span></div></div></article>`;
    }).join("") : '<p class="empty-message">No products match this search yet.</p>';
  }
  function renderCart() {
    const items = cartItems();
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    $("#cartCount").textContent = String(count);
    $("#cartTotal").textContent = money(total);
    $("#checkoutButton").disabled = !items.length || state.submitting;
    $("#checkoutButton").querySelector("span").textContent = state.submitting ? "Placing order…" : "Continue to checkout";
    $("#paymentMethods").querySelectorAll("[data-payment]").forEach((button) => {
      button.classList.toggle("active", button.dataset.payment === state.payment);
    });
    $("#qrPaymentPreview").hidden = state.payment !== "QR Payment";
    $("#deliveryNote").textContent = state.payment === "Cash on delivery"
      ? "Pay when your order arrives."
      : state.payment === "Cash"
        ? "Record the amount of cash received at checkout."
        : "Confirm QR payment before placing the order.";
    $("#cartItems").innerHTML = items.length ? items.map((item) => `<div class="cart-line"><span class="cart-emoji">${escapeHTML(item.emoji || "📦")}</span><span class="cart-line-copy"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} each</small></span><span class="quantity-control"><button type="button" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="-1" aria-label="Remove one ${escapeHTML(item.name)}">−</button><span>${item.quantity}</span><button type="button" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="1" aria-label="Add one ${escapeHTML(item.name)}">+</button></span></div>`).join("") : `<div class="cart-empty">${icon("basket")}<strong>Your basket is waiting</strong><span>Add a few favorites to get started.</span></div>`;
    renderCatalog();
  }
  function renderOrders() {
    const totalValue = state.orders.reduce((sum, order) => sum + Number(order.total), 0);
    const active = state.orders.filter((order) => order.status !== "Completed").length;
    const completed = state.orders.filter((order) => order.status === "Completed").length;
    $("#reportCards").innerHTML = `<article class="report-card"><span class="report-icon">${icon("receipt")}</span><small>Orders placed</small><strong>${state.orders.length}</strong><span class="report-caption">All your orders</span></article><article class="report-card"><span class="report-icon report-icon-peach">${icon("basket")}</span><small>Order value</small><strong>${money(totalValue)}</strong><span class="report-caption">All payment methods</span></article><article class="report-card"><span class="report-icon report-icon-lilac">${icon("clock")}</span><small>In progress</small><strong>${active}</strong><span class="report-caption">${completed} completed</span></article>`;
    $("#ordersList").innerHTML = state.orders.length ? state.orders.map((order) => {
      const summary = order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ");
      const shortId = order.id.slice(-7).toUpperCase();
      const paymentLabel = order.paymentStatus === "Paid" ? "Paid" : order.status === "Completed" ? "Payment confirmation pending" : "Payment due on delivery";
      return `<article class="order-card"><div class="order-main"><strong>Order #${escapeHTML(shortId)} · ${escapeHTML(dateLabel(order.createdAt))}</strong><p>${escapeHTML(summary)}<br />${escapeHTML(order.paymentMethod)} · ${paymentLabel}</p></div><div class="order-meta"><strong>${money(order.total)}</strong><span class="order-status">${escapeHTML(order.status)}</span></div></article>`;
    }).join("") : '<p class="empty-message">Your orders and personal report will appear here after checkout.</p>';
  }
  function renderCategories() {
    const categories = [...new Set(state.products.map((product) => product.category))].sort();
    $("#categoryFilter").innerHTML = `<option>All categories</option>${categories.map((category) => `<option ${category === state.category ? "selected" : ""}>${escapeHTML(category)}</option>`).join("")}`;
  }
  async function loadProducts() {
    const data = await responseData(await fetch("/api/store/products", { headers: { Accept: "application/json" } }));
    if (!Array.isArray(data.products)) throw new Error("The catalog response is invalid.");
    state.products = data.products;
    renderCategories();
    renderCart();
  }
  async function loadOrders() {
    const data = await responseData(await fetch("/api/store/orders/mine", { headers: { Accept: "application/json" } }));
    if (!Array.isArray(data.orders)) throw new Error("Your order report could not be read.");
    state.orders = data.orders;
    renderOrders();
  }
  function showAccount() {
    $("#modalRoot").innerHTML = `<div class="customer-modal-backdrop"><section class="customer-modal" role="dialog" aria-modal="true" aria-labelledby="accountTitle"><div class="customer-modal-head"><div><h2 id="accountTitle">My account</h2><p>Update your contact details and password.</p></div><button class="customer-modal-close" type="button" data-action="close" aria-label="Close">×</button></div><form class="customer-form" id="profileForm"><label>Full name<input name="name" value="${escapeHTML(state.user.name)}" required minlength="2" maxlength="80" autocomplete="name" /></label><label>Email address<input name="email" type="email" value="${escapeHTML(state.user.email)}" required autocomplete="email" /></label><button type="submit">Save profile</button></form><hr /><form class="customer-form" id="passwordForm"><label>Current password<input name="currentPassword" type="password" required autocomplete="current-password" /></label><label>New password<input name="newPassword" type="password" required minlength="8" maxlength="72" autocomplete="new-password" /></label><label>Confirm new password<input name="confirmPassword" type="password" required minlength="8" maxlength="72" autocomplete="new-password" /></label><button type="submit">Change password</button></form></section></div>`;
  }
  async function placeOrder() {
    const items = cartItems();
    if (!items.length || state.submitting) return;
    showCheckout(items);
  }
  function showCheckout(items) {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const paymentDetails = state.payment === "Cash"
      ? `<label>Cash received ($)<input id="cashReceived" name="cashReceived" type="number" min="${total.toFixed(2)}" step="0.01" value="${total.toFixed(2)}" required /></label>`
      : state.payment === "QR Payment"
        ? `<div class="payment-confirmation"><strong>QR payment</strong><p>Scan the QR code to pay ${money(total)}.</p><img class="checkout-qr-image" src="./image/istockphoto-1347277582-612x612.jpg" alt="QR code for payment" /><label class="payment-checkbox"><input type="checkbox" id="qrConfirmed" name="qrConfirmed" required /> I confirm my QR payment</label></div>`
        : `<div class="payment-confirmation"><strong>Cash on delivery</strong><p>You will pay ${money(total)} when the order arrives.</p></div>`;
    $("#modalRoot").innerHTML = `<div class="customer-modal-backdrop"><section class="customer-modal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle"><div class="customer-modal-head"><div><h2 id="checkoutTitle">Complete payment</h2><p>Review your order and confirm payment.</p></div><button class="customer-modal-close" type="button" data-action="close" aria-label="Close">×</button></div><div class="checkout-summary">${items.map((item) => `<div><span>${escapeHTML(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join("")}<div class="checkout-total"><span>Total due</span><strong>${money(total)}</strong></div></div><form class="customer-form" id="paymentForm">${paymentDetails}<button type="submit">${state.submitting ? "Placing order…" : "Confirm and place order"}</button></form></section></div>`;
  }
  async function submitOrder(form) {
    state.submitting = true;
    renderCart();
    try {
      const fields = new FormData(form);
      if (state.payment === "Cash") {
        const cashReceived = Number(fields.get("cashReceived"));
        if (!Number.isFinite(cashReceived) || cashReceived < cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0)) {
          throw new Error("Cash received must cover the amount due.");
        }
      }
      const response = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          items: cartItems().map((item) => ({ productId: item.id, quantity: item.quantity })),
          paymentMethod: state.payment,
          cashReceived: state.payment === "Cash"
            ? Number(new FormData(form).get("cashReceived"))
            : undefined
        })
      });
      await responseData(response);
      state.cart.clear();
      await Promise.all([loadProducts(), loadOrders()]);
      $("#modalRoot").innerHTML = "";
      $("#pageMessage").textContent = state.payment === "Cash on delivery"
        ? "Your order is placed! Please have cash ready when it arrives."
        : "Your order is placed and your payment is recorded.";
      $("#orders").scrollIntoView({ behavior: "smooth", block: "start" });
      toast(`${state.payment} order placed.`);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Your order could not be placed.");
    } finally {
      state.submitting = false;
      renderCart();
    }
  }
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === "add") {
      const product = state.products.find((item) => item.id === id);
      if (!product) return;
      const quantity = state.cart.get(id) || 0;
      if (quantity >= Number(product.quantity)) {
        toast("There is no more stock available for this product.");
        return;
      }
      state.cart.set(id, quantity + 1);
      renderCart();
    } else if (action === "quantity") {
      const product = state.products.find((item) => item.id === id);
      const quantity = (state.cart.get(id) || 0) + Number(button.dataset.delta);
      if (quantity <= 0) state.cart.delete(id);
      else if (product && quantity <= Number(product.quantity)) state.cart.set(id, quantity);
      else toast("You have reached the available stock limit.");
      renderCart();
    } else if (action === "close") {
      $("#modalRoot").innerHTML = "";
    }
  });
  $("#paymentMethods").addEventListener("click", (event) => {
    const button = event.target.closest("[data-payment]");
    if (!button) return;
    state.payment = button.dataset.payment;
    renderCart();
  });
  $("#productSearch").addEventListener("input", (event) => {
    state.query = event.target.value;
    renderCatalog();
  });
  $("#categoryFilter").addEventListener("change", (event) => {
    state.category = event.target.value;
    renderCatalog();
  });
  $("#checkoutButton").addEventListener("click", placeOrder);
  $("#accountButton").addEventListener("click", showAccount);
  $("#signOutButton").addEventListener("click", async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Could not sign out. Please try again.");
      window.location.assign("/login.html");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not sign out.");
    }
  });
  $("#modalRoot").addEventListener("click", (event) => {
    if (event.target.classList.contains("customer-modal-backdrop")) $("#modalRoot").innerHTML = "";
  });
  $("#modalRoot").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const fields = new FormData(form);
      if (form.id === "paymentForm") {
        await submitOrder(form);
        submit.disabled = false;
        return;
      } else if (form.id === "profileForm") {
        const response = await fetch("/api/auth/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: String(fields.get("name")).trim(), email: String(fields.get("email")).trim() })
        });
        const data = await responseData(response);
        state.user = data.user;
        $("#welcomeText").textContent = `Welcome, ${state.user.name}. Browse the shelves and order for cash on delivery.`;
        toast("Your profile was updated.");
      } else {
        const currentPassword = String(fields.get("currentPassword"));
        const newPassword = String(fields.get("newPassword"));
        if (newPassword !== String(fields.get("confirmPassword"))) throw new Error("The new passwords do not match.");
        const response = await fetch("/api/auth/password", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ currentPassword, newPassword })
        });
        await responseData(response);
        form.reset();
        toast("Your password was changed.");
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Your account could not be updated.");
    } finally {
      submit.disabled = false;
    }
  });
  async function initialize() {
    try {
      const data = await responseData(await fetch("/api/auth/me", { headers: { Accept: "application/json" } }));
      if (!data.user || data.user.role !== "Customer") {
        window.location.replace("/");
        return;
      }
      state.user = data.user;
      $("#welcomeText").textContent = `Welcome, ${state.user.name}. Browse the shelves and order for cash on delivery.`;
      await Promise.all([loadProducts(), loadOrders()]);
    } catch (error) {
      console.error("Could not load the customer shop:", error);
      $("#pageMessage").textContent = error instanceof Error ? error.message : "The shop could not be loaded.";
      $("#productGrid").innerHTML = '<p class="empty-message">Please refresh the page or contact your store team.</p>';
    }
  }
  initialize();
})();
