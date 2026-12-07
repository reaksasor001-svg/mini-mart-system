(() => {
  const state = { user: null, products: [], orders: [], cart: new Map(), query: "", category: "All categories", submitting: false };
  const $ = (selector, root = document) => root.querySelector(selector);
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
    $("#productGrid").innerHTML = products.length ? products.map((product) => {
      const inCart = state.cart.get(product.id) || 0;
      const available = Math.max(0, Number(product.quantity) - inCart);
      return `<article class="product-card"><div class="product-visual" aria-hidden="true">${escapeHTML(product.emoji || "📦")}</div><div class="product-copy"><small>${escapeHTML(product.category)}</small><h3>${escapeHTML(product.name)}</h3><div class="product-bottom"><strong class="product-price">${money(product.price)}</strong><button class="add-button" type="button" data-action="add" data-id="${escapeHTML(product.id)}" ${available < 1 ? "disabled" : ""}>${available < 1 ? "Unavailable" : "Add +"}</button></div><div class="product-stock">${available} available</div></div></article>`;
    }).join("") : '<p class="empty-message">No products match this search yet.</p>';
  }
  function renderCart() {
    const items = cartItems();
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    $("#cartCount").textContent = String(count);
    $("#cartTotal").textContent = money(total);
    $("#checkoutButton").disabled = !items.length || state.submitting;
    $("#checkoutButton").textContent = state.submitting ? "Placing order…" : "Place order";
    $("#cartItems").innerHTML = items.length ? items.map((item) => `<div class="cart-line"><span class="cart-emoji">${escapeHTML(item.emoji || "📦")}</span><span class="cart-line-copy"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} each</small></span><span class="quantity-control"><button type="button" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="-1" aria-label="Remove one ${escapeHTML(item.name)}">−</button><span>${item.quantity}</span><button type="button" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="1" aria-label="Add one ${escapeHTML(item.name)}">+</button></span></div>`).join("") : '<p class="empty-message">Your bag is waiting for something good.</p>';
    renderCatalog();
  }
  function renderOrders() {
    const totalValue = state.orders.reduce((sum, order) => sum + Number(order.total), 0);
    const active = state.orders.filter((order) => order.status !== "Completed").length;
    const completed = state.orders.filter((order) => order.status === "Completed").length;
    $("#reportCards").innerHTML = `<article class="report-card"><small>Orders placed</small><strong>${state.orders.length}</strong><span>All your orders</span></article><article class="report-card"><small>Order value</small><strong>${money(totalValue)}</strong><span>Cash on delivery</span></article><article class="report-card"><small>In progress</small><strong>${active}</strong><span>${completed} completed</span></article>`;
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
    state.submitting = true;
    renderCart();
    try {
      const response = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ items: items.map((item) => ({ productId: item.id, quantity: item.quantity })) })
      });
      await responseData(response);
      state.cart.clear();
      await Promise.all([loadProducts(), loadOrders()]);
      $("#pageMessage").textContent = "Your order is placed! Please have cash ready when it arrives.";
      $("#orders").scrollIntoView({ behavior: "smooth", block: "start" });
      toast("Cash-on-delivery order placed.");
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
      if (form.id === "profileForm") {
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
