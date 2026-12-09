(() => {
  const STORE_KEY = "minimart-demo-v1";
  const PROFILE_KEY = "minimart-demo-profile-v1";
  const normalizeRole = (role) => {
    if (role === "Cashier") return "Customer";
    if (role === "Owner" || role === "Admin") return "Admin";
    if (role === "Manager" || role === "Staff" || role === "Customer") return role;
    return "Staff";
  };
  const rolePages = {
    Admin: ["dashboard", "products", "inventory", "pos", "sales", "orders", "expenses", "reports", "employees", "approvals"],
    Manager: ["reports", "orders", "approvals"],
    Staff: ["products", "inventory", "pos", "orders", "employees"],
    Customer: []
  };
  const dateOffset = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const initialData = {
    profile: { name: "Jamie Davis", email: "jamie@marketstreet.com", role: "Admin" },
    products: [
      { id: "P001", name: "Coca-Cola Classic", category: "Drinks", buy: 0.4, price: 0.6, quantity: 46, expires: dateOffset(190), emoji: "🥤" },
      { id: "P002", name: "Fresh whole milk", category: "Dairy", buy: 1.15, price: 1.65, quantity: 7, expires: dateOffset(8), emoji: "🥛" },
      { id: "P003", name: "Sea salt chips", category: "Snacks", buy: 0.72, price: 1.2, quantity: 32, expires: dateOffset(120), emoji: "🥔" },
      { id: "P004", name: "Spring water", category: "Drinks", buy: 0.25, price: 0.5, quantity: 58, expires: dateOffset(365), emoji: "💧" },
      { id: "P005", name: "Sourdough bread", category: "Bakery", buy: 1.1, price: 1.8, quantity: 5, expires: dateOffset(3), emoji: "🍞" },
      { id: "P006", name: "Sweet bananas", category: "Produce", buy: 0.65, price: 1.1, quantity: 24, expires: dateOffset(5), emoji: "🍌" },
      { id: "P007", name: "Dark chocolate", category: "Snacks", buy: 1.05, price: 1.75, quantity: 18, expires: dateOffset(240), emoji: "🍫" },
      { id: "P008", name: "Free-range eggs", category: "Dairy", buy: 2.1, price: 2.9, quantity: 14, expires: dateOffset(20), emoji: "🥚" },
      { id: "P009", name: "Green apples", category: "Produce", buy: 0.35, price: 0.7, quantity: 3, expires: dateOffset(12), emoji: "🍏" },
      { id: "P010", name: "Orange juice", category: "Drinks", buy: 1.2, price: 1.85, quantity: 16, expires: dateOffset(28), emoji: "🧃" }
    ],
    sales: [
      { id: "S-1042", date: new Date().toISOString(), customer: "Walk-in customer", method: "Cash", items: [{ productId: "P001", name: "Coca-Cola Classic", emoji: "🥤", price: 0.6, quantity: 2 }, { productId: "P003", name: "Sea salt chips", emoji: "🥔", price: 1.2, quantity: 1 }], total: 2.4 },
      { id: "S-1041", date: new Date(Date.now() - 52 * 60000).toISOString(), customer: "Walk-in customer", method: "QR Payment", items: [{ productId: "P004", name: "Spring water", emoji: "💧", price: 0.5, quantity: 3 }, { productId: "P006", name: "Sweet bananas", emoji: "🍌", price: 1.1, quantity: 1 }], total: 2.6 },
      { id: "S-1040", date: new Date(Date.now() - 2 * 3600000).toISOString(), customer: "Walk-in customer", method: "Cash", items: [{ productId: "P008", name: "Free-range eggs", emoji: "🥚", price: 2.9, quantity: 1 }], total: 2.9 },
      { id: "S-1039", date: new Date(Date.now() - 26 * 3600000).toISOString(), customer: "Walk-in customer", method: "Cash", items: [{ productId: "P007", name: "Dark chocolate", emoji: "🍫", price: 1.75, quantity: 2 }], total: 3.5 },
      { id: "S-1038", date: new Date(Date.now() - 49 * 3600000).toISOString(), customer: "Walk-in customer", method: "QR Payment", items: [{ productId: "P010", name: "Orange juice", emoji: "🧃", price: 1.85, quantity: 1 }, { productId: "P003", name: "Sea salt chips", emoji: "🥔", price: 1.2, quantity: 1 }], total: 3.05 },
      { id: "S-1037", date: new Date(Date.now() - 3 * 86400000).toISOString(), customer: "Walk-in customer", method: "Cash", items: [{ productId: "P001", name: "Coca-Cola Classic", emoji: "🥤", price: 0.6, quantity: 4 }], total: 2.4 }
    ],
    expenses: [
      { id: "E-204", title: "Weekly produce delivery", category: "Stock purchase", amount: 86.4, date: dateOffset(0), note: "Fresh fruit and vegetables" },
      { id: "E-203", title: "Electricity bill", category: "Utilities", amount: 124.5, date: dateOffset(-1), note: "" },
      { id: "E-202", title: "Paper shopping bags", category: "Supplies", amount: 32, date: dateOffset(-2), note: "" },
      { id: "E-201", title: "Front window repair", category: "Maintenance", amount: 65, date: dateOffset(-4), note: "" }
    ],
    employees: [],
    approvals: []
  };
  const loadData = () => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (!saved) return structuredClone(initialData);
      const parsed = JSON.parse(saved);
      return {
        ...initialData,
        ...parsed,
        approvals: Array.isArray(parsed.approvals) ? parsed.approvals : [],
        employees: [],
      };
    } catch (error) {
      console.error("Could not load saved MiniMart demo data:", error);
      return structuredClone(initialData);
    }
  };
  const loadProfile = () => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      const profile = saved ? { ...initialData.profile, ...JSON.parse(saved) } : { ...initialData.profile };
      return { ...profile, role: normalizeRole(profile.role) };
    } catch (error) {
      console.error("Could not load the demo account profile:", error);
      return { ...initialData.profile };
    }
  };
  const demoStores = [
    { id: "market-street", name: "Market Street", location: "Downtown store", initial: "M" },
    { id: "riverside-market", name: "Riverside Market", location: "Riverside store", initial: "R" },
    { id: "central-market", name: "Central Market", location: "City center", initial: "C" }
  ];
  const savedData = loadData();
  const savedProfile = loadProfile();
  const linkedEmployee = savedData.employees.find((employee) => employee.email.toLowerCase() === savedProfile.email.toLowerCase());
  if (!savedProfile.photo && linkedEmployee?.photo) savedProfile.photo = linkedEmployee.photo;
  const state = { ...savedData, profile: savedProfile, employeeLoadError: "", orders: [], storeId: demoStores.some((store) => store.id === savedData.storeId) ? savedData.storeId : demoStores[0].id, page: "dashboard", cart: [], payment: "Cash", productFilter: "All categories", inventoryFilter: "All stock", posFilter: "All", queries: {}, saleRange: "all", reportRange: "week" };
  const currentStore = () => demoStores.find((store) => store.id === state.storeId) || demoStores[0];
  const labels = { dashboard: "Overview", products: "Products", inventory: "Inventory", pos: "Point of sale", sales: "Sales history", orders: "Customer orders", expenses: "Expenses", reports: "Reports", employees: "Team members", approvals: "Approvals" };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const initialsFor = (name) => String(name || "").split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const avatarContent = (name, photo) => photo ? `<img src="${escapeHTML(photo)}" alt="" />` : escapeHTML(initialsFor(name));
  const photoField = (photo = "") => `<div class="form-field full photo-upload-field"><label for="field-photo-file">Profile picture</label><div class="photo-upload-row"><span class="photo-preview" id="photo-preview">${photo ? `<img src="${escapeHTML(photo)}" alt="" />` : "<span>+</span>"}</span><div class="photo-upload-input"><input id="field-photo-file" name="photoFile" type="file" accept="image/*" data-photo-upload /><input type="hidden" name="photoData" value="${escapeHTML(photo)}" /><small>Choose an image up to 10 MB. It will be resized for storage.</small></div></div></div>`;
  const resizePhoto = (file) => new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("Choose an image smaller than 10 MB."));
      return;
    }
    const reader = new FileReader();
    const image = new Image();
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    image.onerror = () => reject(new Error("The selected image could not be opened."));
    image.onload = () => {
      const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("The selected image could not be processed."));
        return;
      }
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch (error) {
        reject(new Error("The selected image could not be processed."));
      }
    };
    reader.onload = () => { image.src = String(reader.result); };
    reader.readAsDataURL(file);
  });
  const money = (amount) => `$${Number(amount || 0).toFixed(2)}`;
  const shortDate = (date) => new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const timeLabel = (date) => new Date(date).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const persist = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ products: state.products, sales: state.sales, expenses: state.expenses, approvals: state.approvals, storeId: state.storeId }));
    } catch (error) {
      console.error("Could not save MiniMart demo data:", error);
      toast("Changes could not be saved in this browser.");
    }
  };
  const createApproval = (type, payload, title, summary) => ({
    id: `APR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type,
    payload,
    title,
    summary,
    submittedBy: state.profile.name,
    submittedAt: new Date().toISOString(),
    status: "Pending"
  });
  const canManage = () => state.profile.role === "Admin";
  const canApprove = () => state.profile.role === "Manager" || state.profile.role === "Admin";
  const toast = (message) => {
    const root = $("#toast-root");
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    root.append(item);
    window.setTimeout(() => item.remove(), 2800);
  };
  const storeRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
    });
    if (response.status === 204) {
      if (!response.ok) throw new Error("The store could not complete that request.");
      return {};
    }
    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error("The store returned an unreadable response.");
    }
    if (!response.ok) throw new Error(data.error || "The store could not complete that request.");
    return data;
  };
  const setPage = (page) => {
    if (!labels[page]) return;
    if (!rolePages[state.profile.role].includes(page)) {
      toast("Your role doesn’t have access to that page.");
      return;
    }
    state.page = page;
    $("#sidebar").classList.remove("open");
    render();
    window.scrollTo(0, 0);
  };
  const pageHeading = (title, subtitle, action = "") => {
    const store = currentStore();
    return `<div class="page-heading"><div><div class="eyebrow">${escapeHTML(store.name.toUpperCase())} · ${escapeHTML(store.location.toUpperCase())}</div><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${action}</div></div>`;
  };
  const searchBox = (placeholder = "Search...") => `<label class="search-box"><span>⌕</span><input data-search="${state.page}" value="${escapeHTML(state.queries[state.page] || "")}" placeholder="${placeholder}" /></label>`;
  const emptyRow = (cols, message = "Nothing to show here yet.") => `<tr><td class="table-empty" colspan="${cols}">${message}</td></tr>`;
  const lowProducts = () => state.products.filter((product) => Number(product.quantity) <= 8);
  const expiryProducts = () => state.products.filter((product) => {
    const days = Math.ceil((new Date(`${product.expires}T00:00:00`) - new Date(new Date().toDateString())) / 86400000);
    return days >= 0 && days <= 30;
  }).sort((a, b) => a.expires.localeCompare(b.expires));
  const todaySales = () => state.sales.filter((sale) => new Date(sale.date).toDateString() === new Date().toDateString());
  const totalToday = () => todaySales().reduce((sum, sale) => sum + Number(sale.total), 0);
  const totalUnits = () => state.products.reduce((sum, product) => sum + Number(product.quantity), 0);
  const todayExpenses = () => state.expenses.filter((expense) => expense.date === dateOffset(0)).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const statusPill = (quantity) => quantity <= 0 ? '<span class="pill pill-red">Out of stock</span>' : quantity <= 8 ? '<span class="pill pill-yellow">Low stock</span>' : '<span class="pill pill-green">In stock</span>';
  const productCell = (product) => `<div class="product-name-cell"><span class="product-thumb">${escapeHTML(product.emoji || "📦")}</span><span><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.id)}</small></span></div>`;
  const actionsCell = (id, inventory = false) => `<button class="table-action" data-action="${inventory ? "adjust-stock" : "edit-product"}" data-id="${escapeHTML(id)}" aria-label="${inventory ? "Adjust stock" : "Edit product"}">···</button>`;

  function dashboard() {
    const sales = todaySales();
    const revenue = totalToday();
    const categoryTotals = [...new Set(state.products.map((item) => item.category))].map((category, index) => {
      const products = state.products.filter((item) => item.category === category);
      const units = products.reduce((sum, item) => sum + Number(item.quantity), 0);
      const icons = ["🥤", "🍪", "🥛", "🍎", "🍞", "🧺"];
      return `<div class="category-row"><span class="category-emoji">${icons[index % icons.length]}</span><span class="category-info"><strong>${escapeHTML(category)}</strong><small>${products.length} products · ${units} units</small></span><span class="category-value">${units}<small>in stock</small></span></div>`;
    }).slice(0, 5).join("");
    const recent = [...state.sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
    const alertList = expiryProducts().slice(0, 3);
    const chartDays = Array.from({ length: 7 }, (_, index) => {
      const currentDay = new Date();
      currentDay.setDate(currentDay.getDate() - (6 - index));
      const previousDay = new Date(currentDay);
      previousDay.setDate(previousDay.getDate() - 7);
      const totalForDay = (day) => state.sales.filter((sale) => new Date(sale.date).toDateString() === day.toDateString()).reduce((sum, sale) => sum + Number(sale.total), 0);
      return { label: currentDay.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 1), current: totalForDay(currentDay), previous: totalForDay(previousDay) };
    });
    const chartMax = Math.max(10, ...chartDays.flatMap((day) => [day.current, day.previous])) * 1.15;
    const yLabels = [chartMax, chartMax * 2 / 3, chartMax / 3, 0].map((amount) => `<span>$${Math.round(amount)}</span>`).join("");
    const saleBars = chartDays.map((day) => `<div class="bar-column"><div class="bar" style="height:${Math.max(2, day.previous / chartMax * 100)}%"></div><div class="bar primary" style="height:${Math.max(2, day.current / chartMax * 100)}%"></div><span class="bar-label">${escapeHTML(day.label)}</span></div>`).join("");
    return `${pageHeading(`Good morning, ${escapeHTML(state.profile.name.split(" ")[0] || "there")} 👋`, "Here’s what’s happening at your store today.", `<button class="button" data-action="export-sales">↓ &nbsp;Export</button><button class="button button-primary" data-page="pos"><span class="button-icon">＋</span> New sale</button>`)}
      <div class="stats-grid">
        <article class="stat-card"><div class="stat-top"><span class="stat-label">Today’s revenue</span><span class="stat-icon">↗</span></div><div class="stat-value">${money(revenue)}</div><div class="stat-foot"><span class="trend">↗ ${sales.length ? "Looking good" : "Ready for sales"}</span>from ${sales.length} transactions</div></article>
        <article class="stat-card"><div class="stat-top"><span class="stat-label">Transactions</span><span class="stat-icon purple">▣</span></div><div class="stat-value">${sales.length}</div><div class="stat-foot"><span class="trend">Today</span>customer checkouts</div></article>
        <article class="stat-card"><div class="stat-top"><span class="stat-label">Products in stock</span><span class="stat-icon gold">▦</span></div><div class="stat-value">${totalUnits().toLocaleString()}</div><div class="stat-foot"><span class="trend">${state.products.length} products</span>across all categories</div></article>
        <article class="stat-card"><div class="stat-top"><span class="stat-label">Low stock alerts</span><span class="stat-icon coral">⚑</span></div><div class="stat-value">${lowProducts().length}</div><div class="stat-foot"><span class="${lowProducts().length ? "trend-down" : "trend"}">${lowProducts().length ? "Needs attention" : "All stocked"}</span>products running low</div></article>
      </div>
      <div class="dashboard-grid">
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Sales overview</h2><p class="panel-subtitle">A little snapshot of your store this week</p></div><div class="chart-legend"><span><i class="legend-dot"></i>This week</span><span><i class="legend-dot pale"></i>Last week</span></div></div><div class="chart-wrap"><div class="chart-y-labels">${yLabels}</div><div class="chart-grid"><span></span><span></span><span></span><span></span></div><div class="bars">${saleBars}</div><div class="chart-note"><strong>${money(revenue)}</strong>today so far</div></div></section>
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Your categories</h2><p class="panel-subtitle">Stock across your shelves</p></div><button class="text-link" data-page="products">View all →</button></div><div class="category-list">${categoryTotals || '<div class="empty-state">Add products to see categories.</div>'}</div></section>
      </div>
      <div class="dashboard-bottom">
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Recent transactions</h2><p class="panel-subtitle">The latest activity at your counter</p></div><button class="text-link" data-page="sales">See all →</button></div><div class="activity-list">${recent.map((sale) => `<div class="activity-item"><span class="activity-icon">${sale.method === "Cash" ? "💵" : "▦"}</span><span class="activity-copy"><strong>${escapeHTML(sale.id)} · ${sale.items.length} ${sale.items.length === 1 ? "item" : "items"}</strong><small>${timeLabel(sale.date)} · ${escapeHTML(sale.method)}</small></span><span class="activity-amount">${money(sale.total)}<small>Paid</small></span></div>`).join("") || '<div class="empty-state">Your sales will show up here.</div>'}</div></section>
        <section class="panel"><div class="panel-header"><div><h2 class="panel-title">Expiring soon</h2><p class="panel-subtitle">Keep an eye on these products</p></div><button class="text-link" data-page="inventory">View stock →</button></div><div>${alertList.map((product) => { const days = Math.ceil((new Date(`${product.expires}T00:00:00`) - new Date(new Date().toDateString())) / 86400000); return `<div class="expiry-item"><span class="expiry-date">${days}<small>${days === 1 ? "day" : "days"}</small></span><span class="expiry-copy"><strong>${escapeHTML(product.name)}</strong><small>${product.quantity} units left · ${shortDate(product.expires)}</small></span></div>`; }).join("") || '<div class="empty-state">No products expiring soon 🎉</div>'}</div></section>
      </div>`;
  }

  function productsPage() {
    const query = (state.queries.products || "").toLowerCase();
    const filtered = state.products.filter((product) => (state.productFilter === "All categories" || product.category === state.productFilter) && `${product.id} ${product.name} ${product.category}`.toLowerCase().includes(query));
    const categories = [...new Set(state.products.map((product) => product.category))];
    return `${pageHeading("Products", "Keep your shelves organized and your product details up to date.", `<button class="button" data-action="export-products">↓ &nbsp;Export</button><button class="button button-primary" data-action="add-product"><span class="button-icon">＋</span>Add product</button>`)}
      <div class="page-toolbar"><div class="filter-row">${searchBox("Search name or ID")}<select class="select-filter" data-filter="products"><option>All categories</option>${categories.map((category) => `<option ${state.productFilter === category ? "selected" : ""}>${escapeHTML(category)}</option>`).join("")}</select></div><span class="panel-subtitle">${filtered.length} products</span></div>
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Purchase price</th><th>Selling price</th><th>Quantity</th><th>Status</th><th></th></tr></thead><tbody>${filtered.map((product) => `<tr><td>${productCell(product)}</td><td>${escapeHTML(product.category)}</td><td>${money(product.buy)}</td><td><strong>${money(product.price)}</strong></td><td>${Number(product.quantity)} units</td><td>${statusPill(Number(product.quantity))}</td><td>${actionsCell(product.id)}</td></tr>`).join("") || emptyRow(7, "No products match your search.")}</tbody></table></div></section>`;
  }

  function inventoryPage() {
    const query = (state.queries.inventory || "").toLowerCase();
    const filtered = state.products.filter((product) => {
      const quantity = Number(product.quantity);
      const days = Math.ceil((new Date(`${product.expires}T00:00:00`) - new Date(new Date().toDateString())) / 86400000);
      const matches = state.inventoryFilter === "All stock" || (state.inventoryFilter === "Low stock" && quantity > 0 && quantity <= 8) || (state.inventoryFilter === "Out of stock" && quantity === 0) || (state.inventoryFilter === "Expiring soon" && days >= 0 && days <= 30) || (state.inventoryFilter === "Expired" && days < 0);
      return matches && `${product.name} ${product.id} ${product.category}`.toLowerCase().includes(query);
    });
    const expired = state.products.filter((product) => product.expires < dateOffset(0)).length;
    return `${pageHeading("Inventory", "Stay on top of what’s on your shelves and what needs a restock.", `<button class="button button-primary" data-action="adjust-stock"><span class="button-icon">＋</span>${canManage() ? "Receive stock" : "Request stock adjustment"}</button>`)}
      <div class="inventory-summary"><div class="summary-chip"><small>Total units</small><strong>${totalUnits()}</strong></div><div class="summary-chip"><small>Low stock</small><strong style="color:#b17c2d">${lowProducts().length}</strong></div><div class="summary-chip"><small>Expiring soon</small><strong>${expiryProducts().length}</strong></div><div class="summary-chip"><small>Expired</small><strong style="color:${expired ? "#c25248" : "inherit"}">${expired}</strong></div></div>
      <div class="page-toolbar"><div class="filter-row">${searchBox("Search products")}<select class="select-filter" data-filter="inventory">${["All stock", "Low stock", "Out of stock", "Expiring soon", "Expired"].map((item) => `<option ${state.inventoryFilter === item ? "selected" : ""}>${item}</option>`).join("")}</select></div><span class="panel-subtitle">${filtered.length} products</span></div>
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Product</th><th>Available</th><th>Stock status</th><th>Expiration date</th><th>Purchase price</th><th></th></tr></thead><tbody>${filtered.map((product) => { const days = Math.ceil((new Date(`${product.expires}T00:00:00`) - new Date(new Date().toDateString())) / 86400000); const expiry = days < 0 ? '<span class="pill pill-red">Expired</span>' : days <= 30 ? `<span class="pill pill-yellow">${days} days</span>` : ""; return `<tr><td>${productCell(product)}</td><td><strong>${Number(product.quantity)}</strong> units</td><td>${statusPill(Number(product.quantity))}</td><td>${shortDate(`${product.expires}T00:00:00`)} ${expiry}</td><td>${money(product.buy)}</td><td>${actionsCell(product.id, true)}</td></tr>`; }).join("") || emptyRow(6)}</tbody></table></div></section>`;
  }

  function posPage() {
    const query = (state.queries.pos || "").toLowerCase();
    const categories = ["All", ...new Set(state.products.map((product) => product.category))];
    const products = state.products.filter((product) => Number(product.quantity) > 0 && (state.posFilter === "All" || product.category === state.posFilter) && `${product.name} ${product.id}`.toLowerCase().includes(query));
    const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return `${pageHeading("Point of sale", "Tap a product to add it to the cart. Ready when you are.", `<button class="button" data-action="clear-cart">Clear cart</button>`)}
      <div class="pos-layout"><div class="pos-catalog"><div class="page-toolbar">${searchBox("Find a product")}</div><div class="category-tabs">${categories.map((category) => `<button class="category-tab ${state.posFilter === category ? "active" : ""}" data-pos-filter="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join("")}</div><div class="pos-products">${products.map((product) => `<button class="pos-product" data-action="cart-add" data-id="${escapeHTML(product.id)}"><span class="pos-product-emoji">${escapeHTML(product.emoji || "📦")}</span><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.category)} · ${product.quantity} left</small><span class="pos-product-bottom"><b>${money(product.price)}</b><span>+ Add</span></span></button>`).join("") || '<div class="empty-state">No products found. Try another search.</div>'}</div></div>
      <aside class="panel cart-panel"><div class="cart-head"><strong>Current order</strong><span class="cart-count">${count} ${count === 1 ? "item" : "items"}</span></div><div class="cart-lines">${state.cart.length ? state.cart.map((item) => `<div class="cart-item"><span class="cart-item-icon">${escapeHTML(item.emoji)}</span><span class="cart-item-copy"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} each</small></span><span class="qty-control"><button data-action="cart-qty" data-id="${escapeHTML(item.id)}" data-delta="-1" aria-label="Remove one">−</button><span>${item.quantity}</span><button data-action="cart-qty" data-id="${escapeHTML(item.id)}" data-delta="1" aria-label="Add one">+</button></span></div>`).join("") : '<div class="cart-empty"><span>🛍️</span>Your cart is waiting.<br>Add something from the shelf.</div>'}</div><div class="cart-totals"><div class="total-line"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="total-line"><span>Tax</span><span>$0.00</span></div><div class="total-line grand"><span>Total due</span><span>${money(subtotal)}</span></div><span class="payment-label">Payment method</span><div class="payment-methods"><button class="payment-choice ${state.payment === "Cash" ? "active" : ""}" data-payment="Cash">💵 &nbsp;Cash</button><button class="payment-choice ${state.payment === "QR Payment" ? "active" : ""}" data-payment="QR Payment">▦ &nbsp;QR payment</button></div><button class="button button-primary checkout-button" data-action="checkout" ${state.cart.length ? "" : "disabled"}>Charge ${money(subtotal)} <span>→</span></button></div></aside></div>`;
  }

  function salesPage() {
    const query = (state.queries.sales || "").toLowerCase();
    const filtered = [...state.sales].sort((a, b) => new Date(b.date) - new Date(a.date)).filter((sale) => {
      const matchesQuery = `${sale.id} ${sale.customer} ${sale.method}`.toLowerCase().includes(query);
      const age = Date.now() - new Date(sale.date).getTime();
      const inRange = state.saleRange === "all" || age <= Number(state.saleRange) * 86400000;
      return matchesQuery && inRange;
    });
    return `${pageHeading("Sales history", "Every checkout, all in one place. Click a sale to see what was in the bag.", `<button class="button" data-action="export-sales">↓ &nbsp;Export sales</button><button class="button button-primary" data-page="pos"><span class="button-icon">＋</span>New sale</button>`)}
      <div class="page-toolbar"><div class="filter-row">${searchBox("Search transaction")}<select class="select-filter" data-filter="sales"><option value="all" ${state.saleRange === "all" ? "selected" : ""}>All time</option><option value="1" ${state.saleRange === "1" ? "selected" : ""}>Today</option><option value="7" ${state.saleRange === "7" ? "selected" : ""}>Last 7 days</option><option value="30" ${state.saleRange === "30" ? "selected" : ""}>Last 30 days</option></select></div><span class="panel-subtitle">${filtered.length} transactions</span></div>
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Date & time</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th><th></th></tr></thead><tbody>${filtered.map((sale) => `<tr><td><strong>${escapeHTML(sale.id)}</strong></td><td>${shortDate(sale.date)} · ${timeLabel(sale.date)}</td><td>${escapeHTML(sale.customer)}</td><td>${sale.items.reduce((sum, item) => sum + item.quantity, 0)} items</td><td><span class="pill pill-gray">${escapeHTML(sale.method)}</span></td><td><strong>${money(sale.total)}</strong></td><td><button class="button button-small" data-action="sale-details" data-id="${escapeHTML(sale.id)}">Details</button></td></tr>`).join("") || emptyRow(7, "No transactions found.")}</tbody></table></div></section>`;
  }

  function expensesPage() {
    const query = (state.queries.expenses || "").toLowerCase();
    const filtered = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).filter((expense) => `${expense.title} ${expense.category}`.toLowerCase().includes(query));
    const total = state.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    const categories = [...new Set(state.expenses.map((expense) => expense.category))];
    return `${pageHeading("Expenses", "Track the little things and big bills that keep your shop running.", `<button class="button button-primary" data-action="add-expense"><span class="button-icon">＋</span>Add expense</button>`)}
      <div class="stats-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:530px"><article class="stat-card"><div class="stat-top"><span class="stat-label">Recorded expenses</span><span class="stat-icon coral">↙</span></div><div class="stat-value">${money(total)}</div><div class="stat-foot">${state.expenses.length} expense records</div></article><article class="stat-card"><div class="stat-top"><span class="stat-label">Spent today</span><span class="stat-icon gold">◷</span></div><div class="stat-value">${money(todayExpenses())}</div><div class="stat-foot">Expenses dated today</div></article></div>
      <div class="page-toolbar"><div class="filter-row">${searchBox("Search expenses")}<select class="select-filter" data-filter="expense-category"><option>All categories</option>${categories.map((category) => `<option ${state.queries.expenseCategory === category ? "selected" : ""}>${escapeHTML(category)}</option>`).join("")}</select></div><span class="panel-subtitle">${filtered.length} expenses</span></div>
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Expense</th><th>Category</th><th>Date</th><th>Notes</th><th>Amount</th><th></th></tr></thead><tbody>${filtered.filter((item) => !state.queries.expenseCategory || state.queries.expenseCategory === "All categories" || item.category === state.queries.expenseCategory).map((expense) => `<tr><td><strong>${escapeHTML(expense.title)}</strong></td><td><span class="pill pill-gray">${escapeHTML(expense.category)}</span></td><td>${shortDate(`${expense.date}T00:00:00`)}</td><td>${escapeHTML(expense.note || "—")}</td><td><strong>${money(expense.amount)}</strong></td><td><button class="table-action" data-action="delete-expense" data-id="${escapeHTML(expense.id)}" aria-label="Delete expense">×</button></td></tr>`).join("") || emptyRow(6, "No expenses found.")}</tbody></table></div></section>`;
  }

  function reportsPage() {
    const days = state.reportRange === "day" ? 1 : state.reportRange === "week" ? 7 : 30;
    const from = Date.now() - days * 86400000;
    const sales = state.sales.filter((sale) => new Date(sale.date).getTime() >= from);
    const expenses = state.expenses.filter((expense) => new Date(`${expense.date}T23:59:59`).getTime() >= from);
    const revenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0);
    const spend = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    const profit = revenue - spend;
    const best = {};
    sales.forEach((sale) => sale.items.forEach((item) => { best[item.name] = (best[item.name] || 0) + item.quantity; }));
    const bestSellers = Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `${pageHeading("Reports", "A clear picture of how your store is doing.", `<select class="date-picker" data-filter="report-range"><option value="day" ${state.reportRange === "day" ? "selected" : ""}>Today</option><option value="week" ${state.reportRange === "week" ? "selected" : ""}>Last 7 days</option><option value="month" ${state.reportRange === "month" ? "selected" : ""}>Last 30 days</option></select><button class="button" data-action="print">⎙ &nbsp;Print report</button>`)}
      <div class="report-cards"><article class="report-card"><small>Sales revenue</small><strong>${money(revenue)}</strong><span>${sales.length} transactions · selected period</span></article><article class="report-card"><small>Expenses</small><strong>${money(spend)}</strong><span>${expenses.length} recorded expenses</span></article><article class="report-card"><small>Estimated profit</small><strong style="color:${profit < 0 ? "#bd554a" : "#31795d"}">${money(profit)}</strong><span>Revenue minus recorded expenses</span></article></div>
      <div class="dashboard-grid"><section class="panel"><div class="panel-header"><div><h2 class="panel-title">Best-selling products</h2><p class="panel-subtitle">Based on completed sales in this period</p></div></div>${bestSellers.length ? bestSellers.map(([name, quantity], index) => `<div class="expiry-item"><span class="expiry-date" style="background:#edf5ef;color:#43805b">${index + 1}<small>top</small></span><span class="expiry-copy"><strong>${escapeHTML(name)}</strong><small>${quantity} units sold</small></span></div>`).join("") : '<div class="empty-state">Complete a sale to see your best sellers.</div>'}</section><section class="panel"><div class="panel-header"><div><h2 class="panel-title">Quick summary</h2><p class="panel-subtitle">Selected reporting period</p></div></div><div class="total-line"><span>Average transaction</span><strong>${money(sales.length ? revenue / sales.length : 0)}</strong></div><div class="total-line"><span>Units sold</span><strong>${sales.reduce((sum, sale) => sum + sale.items.reduce((subtotal, item) => subtotal + item.quantity, 0), 0)}</strong></div><div class="total-line"><span>Payment by cash</span><strong>${money(sales.filter((sale) => sale.method === "Cash").reduce((sum, sale) => sum + sale.total, 0))}</strong></div><div class="total-line"><span>Payment by QR</span><strong>${money(sales.filter((sale) => sale.method === "QR Payment").reduce((sum, sale) => sum + sale.total, 0))}</strong></div><div class="total-line"><span>Cash on delivery</span><strong>${money(sales.filter((sale) => sale.method === "Cash on delivery").reduce((sum, sale) => sum + sale.total, 0))}</strong></div></section></div>`;
  }

  function employeesPage() {
    const query = (state.queries.employees || "").toLowerCase();
    const employees = state.employees.filter((employee) => `${employee.name} ${employee.email} ${employee.role}`.toLowerCase().includes(query));
    const canCreateAccount = canManage() || state.profile.role === "Staff";
    const action = canCreateAccount ? `<button class="button button-primary" data-action="add-employee"><span class="button-icon">＋</span>${canManage() ? "Add account" : "Create staff account"}</button>` : "";
    const heading = state.profile.role === "Admin" ? "Manage all accounts and store access." : canManage() ? "Manage the people who make your store feel like home." : "Create additional Staff logins for your store.";
    const accountNote = state.profile.role === "Admin"
      ? "Admin can manage every role and all store data. Keep at least one Admin account active."
      : state.profile.role === "Owner"
        ? "Create Admin, Manager, and Staff logins here. Admin accounts can manage every role."
        : "Staff accounts can create additional Staff logins only. Share temporary passwords privately and ask each person to change theirs after signing in.";
    return `${pageHeading(state.profile.role === "Admin" ? "Accounts" : "Team members", heading, action)}
      <div class="page-toolbar"><div class="filter-row">${searchBox("Search team")}</div><span class="panel-subtitle">${state.employees.length} ${state.profile.role === "Admin" ? "accounts" : "team members"}</span></div>
      ${state.employeeLoadError ? `<p class="login-message" role="alert">${escapeHTML(state.employeeLoadError)}</p>` : ""}
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Team member</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${employees.map((employee) => `<tr><td><div class="product-name-cell"><span class="employee-avatar">${avatarContent(employee.name, employee.photo)}</span><strong>${escapeHTML(employee.name)}</strong></div></td><td>${escapeHTML(employee.email)}</td><td><span class="pill pill-gray">${escapeHTML(employee.role)}</span></td><td><span class="pill pill-green">Active</span></td><td>${canManage() ? `<button class="table-action" data-action="edit-employee" data-id="${escapeHTML(employee.id)}" aria-label="Edit team member">···</button>` : ""}</td></tr>`).join("") || emptyRow(5, state.employeeLoadError ? "Team accounts could not be loaded." : query ? "No team members match your search." : "No team accounts yet. Create a team account to give them login access.")}</tbody></table></div></section><p class="panel-subtitle" style="margin-top:12px">${canManage() ? "Create Manager and Staff logins here. Share temporary passwords privately and ask each person to change theirs from Account after signing in." : "Staff accounts can create additional Staff logins only. Share temporary passwords privately and ask each person to change theirs after signing in."}</p>`;
  }

  function approvalsPage() {
    const requests = [...state.approvals].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const pending = requests.filter((request) => request.status === "Pending");
    const typeLabels = { product: "Product change", stock: "Stock adjustment", employee: "Employee / role change" };
    return `${pageHeading("Approvals", "Review product, stock, and employee changes before they take effect.", `<span class="pill ${pending.length ? "pill-yellow" : "pill-green"}">${pending.length} pending</span>`)}
      <section class="panel approvals-panel"><div class="panel-header"><div><h2 class="panel-title">Requests</h2><p class="panel-subtitle">Staff and Admins can submit requests for Manager review.</p></div></div>${requests.length ? requests.map((request) => `<article class="approval-item"><div class="approval-copy"><div class="approval-title-row"><strong>${escapeHTML(request.title)}</strong><span class="pill ${request.status === "Pending" ? "pill-yellow" : request.status === "Approved" ? "pill-green" : "pill-gray"}">${escapeHTML(request.status)}</span></div><span class="approval-type">${escapeHTML(typeLabels[request.type] || "Request")} · ${escapeHTML(request.submittedBy)} · ${shortDate(request.submittedAt)} ${timeLabel(request.submittedAt)}</span><p>${escapeHTML(request.summary)}</p>${request.status !== "Pending" ? `<small class="approval-review">Reviewed by ${escapeHTML(request.reviewedBy || "Manager")}</small>` : ""}</div>${request.status === "Pending" && canApprove() ? `<div class="approval-actions"><button class="button button-small button-danger" data-action="reject-request" data-id="${escapeHTML(request.id)}">Reject</button><button class="button button-small button-primary" data-action="approve-request" data-id="${escapeHTML(request.id)}">Approve</button></div>` : ""}</article>`).join("") : '<div class="empty-state">No requests yet. New product, stock, and employee changes will appear here.</div>'}</section>`;
  }

  function ordersPage() {
    const orders = state.orders;
    return `${pageHeading("Customer orders", "Track deliveries and confirm cash received from customers.", `<button class="button" data-action="refresh-orders">↻ &nbsp;Refresh</button>`)}
      <div class="page-toolbar"><span class="panel-subtitle">${orders.length} recent orders</span></div>
      <section class="panel table-panel"><div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Placed</th><th>Total</th><th>Status</th><th>Payment</th><th></th></tr></thead><tbody>${orders.map((order) => {
        const nextStatus = { Placed: "Processing", Processing: "Ready", Ready: "Completed" }[order.status];
        const summary = order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ");
        const payment = order.paymentStatus === "Paid"
          ? '<span class="pill pill-green">Paid</span>'
          : order.status === "Completed"
            ? `<button class="button button-small button-primary" data-action="confirm-order-payment" data-id="${escapeHTML(order.id)}">Confirm cash received</button>`
            : '<span class="pill pill-yellow">Due on delivery</span>';
        return `<tr><td><strong>#${escapeHTML(order.id.slice(-7).toUpperCase())}</strong></td><td>${escapeHTML(order.customerName)}<small style="display:block;color:#8b948d;margin-top:3px">${escapeHTML(order.customerEmail)}</small></td><td>${escapeHTML(summary)}</td><td>${shortDate(order.createdAt)} · ${timeLabel(order.createdAt)}</td><td><strong>${money(order.total)}</strong></td><td><span class="pill ${order.status === "Completed" ? "pill-green" : "pill-yellow"}">${escapeHTML(order.status)}</span></td><td>${payment}</td><td>${nextStatus ? `<button class="button button-small button-primary" data-action="advance-order" data-id="${escapeHTML(order.id)}" data-status="${escapeHTML(order.status)}" data-next-status="${nextStatus}">Mark ${nextStatus.toLowerCase()}</button>` : ""}</td></tr>`;
      }).join("") || emptyRow(8, "Customer orders will appear here.")}</tbody></table></div></section>`;
  }

  const renderers = { dashboard, products: productsPage, inventory: inventoryPage, pos: posPage, sales: salesPage, orders: ordersPage, expenses: expensesPage, reports: reportsPage, employees: employeesPage, approvals: approvalsPage };
  function updateStoreSwitcher() {
    const selected = currentStore();
    $("#store-avatar").textContent = selected.initial;
    $("#store-name").textContent = selected.name;
    $("#store-location").textContent = selected.location;
    $("#store-switch").setAttribute("aria-label", `Current store: ${selected.name}. Select store.`);
    $("#store-menu").innerHTML = `<div class="store-menu-heading">Choose a store</div>${demoStores.map((store) => `<button class="store-option" type="button" data-action="select-store" data-store-id="${escapeHTML(store.id)}" aria-pressed="${store.id === selected.id}"><span class="store-option-avatar">${escapeHTML(store.initial)}</span><span class="store-option-copy"><strong>${escapeHTML(store.name)}</strong><small>${escapeHTML(store.location)}</small></span>${store.id === selected.id ? '<span class="store-option-check" aria-hidden="true">✓</span>' : ""}</button>`).join("")}<div class="store-menu-note">Sample stores share demo products, sales, and inventory.</div>`;
  }
  function toggleStoreMenu() {
    const menu = $("#store-menu");
    const open = menu.hidden;
    menu.hidden = !open;
    $("#store-switch").setAttribute("aria-expanded", String(open));
  }
  function closeStoreMenu(returnFocus = false) {
    const menu = $("#store-menu");
    const wasOpen = !menu.hidden;
    menu.hidden = true;
    $("#store-switch").setAttribute("aria-expanded", "false");
    if (returnFocus && wasOpen) $("#store-switch").focus();
  }
  function selectStore(id) {
    const store = demoStores.find((item) => item.id === id);
    if (!store) { closeStoreMenu(true); toast("That demo store is not available."); return; }
    if (store.id === state.storeId) { closeStoreMenu(true); return; }
    state.storeId = store.id;
    persist();
    closeStoreMenu(true);
    render();
  }
  function render() {
    const allowedPages = rolePages[state.profile.role];
    if (!allowedPages.includes(state.page)) state.page = allowedPages[0];
    updateStoreSwitcher();
    $("#page-content").innerHTML = renderers[state.page]();
    $("#breadcrumb-current").textContent = labels[state.page];
    $("#today-label").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    $("#stock-badge").textContent = lowProducts().length;
    $("#approval-badge").textContent = state.approvals.filter((request) => request.status === "Pending").length;
    const avatar = avatarContent(state.profile.name, state.profile.photo);
    $(".profile-avatar").innerHTML = avatar;
    $(".profile-copy strong").textContent = state.profile.name;
    $(".profile-copy small").textContent = state.profile.role;
    $(".topbar-avatar").innerHTML = avatar;
    $(".profile-button").setAttribute("aria-label", `View ${state.profile.name}'s account`);
    $$(".nav-link").forEach((link) => {
      link.style.display = allowedPages.includes(link.dataset.page) ? "flex" : "none";
      link.classList.toggle("active", link.dataset.page === state.page);
    });
    $(".nav-label-spaced").style.display = canManage() || state.profile.role === "Staff" ? "" : "none";
  }

  function showModal(title, subtitle, body, onSubmit, submitText = "Save changes") {
    const root = $("#modal-root");
    root.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><h2 id="modal-title">${title}</h2><p>${subtitle}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Close">×</button></div><form id="modal-form">${body}<div class="modal-actions"><button type="button" class="button" data-action="close-modal">Cancel</button><button type="submit" class="button button-primary">${submitText}</button></div></form></section></div>`;
    root.onclick = (event) => {
      if (event.target.classList.contains("modal-backdrop") || event.target.closest('[data-action="close-modal"]')) root.innerHTML = "";
    };
    $("#modal-form").onsubmit = (event) => {
      event.preventDefault();
      const submittedForm = event.currentTarget;
      if (submittedForm.dataset.photoProcessing === "true") {
        toast("Please wait for the photo to finish processing.");
        return;
      }
      const formData = new FormData(event.currentTarget);
      const result = onSubmit(formData);
      if (result && typeof result.then === "function") {
        const submitButton = $('button[type="submit"]', submittedForm);
        submitButton.disabled = true;
        Promise.resolve(result).then((shouldClose) => {
          if (shouldClose !== false && submittedForm.isConnected) root.innerHTML = "";
        }).catch((error) => {
          console.error("Could not submit the form:", error);
          toast(error instanceof Error ? error.message : "Could not save your changes.");
        }).finally(() => {
          if (submitButton.isConnected) submitButton.disabled = false;
        });
        return;
      }
      if (result !== false) {
        window.setTimeout(() => {
          if (submittedForm.isConnected) root.innerHTML = "";
        }, 0);
      }
    };
    const first = $('input:not([type="file"]), select, textarea', root);
    if (first) first.focus();
  }
  const field = (label, name, value = "", type = "text", required = true, extra = "") => `<div class="form-field"><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" type="${type}" value="${escapeHTML(value)}" ${required ? "required" : ""} ${extra} /></div>`;
  const selectField = (label, name, options, value) => `<div class="form-field"><label for="field-${name}">${label}</label><select id="field-${name}" name="${name}" required>${options.map((option) => `<option ${option === value ? "selected" : ""}>${escapeHTML(option)}</option>`).join("")}</select></div>`;
  function productForm(product = null) {
    if (!canManage() && state.profile.role !== "Staff") {
      toast("Your role can’t change products.");
      return;
    }
    const item = product || { id: `P${String(Date.now()).slice(-4)}`, name: "", category: "Drinks", buy: "", price: "", quantity: 0, expires: dateOffset(180), emoji: "📦" };
    showModal(product ? "Edit product" : "Add a product", state.profile.role === "Staff" ? "Submit product changes for Manager approval." : "Give this shelf item the details it needs.", `<div class="form-grid">${field("Product ID", "id", item.id)}${field("Product name", "name", item.name)}${selectField("Category", "category", [...new Set(["Drinks", "Snacks", "Dairy", "Produce", "Bakery", ...state.products.map((entry) => entry.category)])], item.category)}${field("Product emoji", "emoji", item.emoji || "📦")}${field("Purchase price ($)", "buy", item.buy, "number", true, 'min="0" step="0.01"')}${field("Selling price ($)", "price", item.price, "number", true, 'min="0" step="0.01"')}${field("Quantity", "quantity", item.quantity, "number", true, 'min="0" step="1"')}${field("Expiration date", "expires", item.expires, "date")}</div>${product && canManage() ? `<button type="button" class="button button-danger" style="margin-top:12px" data-action="delete-product" data-id="${escapeHTML(product.id)}">Delete product</button>` : ""}`, async (form) => {
      const name = String(form.get("name")).trim();
      const id = String(form.get("id")).trim();
      const buy = Number(form.get("buy"));
      const price = Number(form.get("price"));
      const quantity = Number(form.get("quantity"));
      if (!name || !id || !Number.isFinite(buy) || !Number.isFinite(price) || !Number.isInteger(quantity) || buy < 0 || price < 0 || quantity < 0) {
        toast("Check the product details and try again.");
        return false;
      }
      if (state.products.some((entry) => entry.id.toLowerCase() === id.toLowerCase() && entry.id !== item.id)) {
        toast("That product ID is already in use.");
        return false;
      }
      const updated = { id, name, category: String(form.get("category")), emoji: String(form.get("emoji")).trim() || "📦", buy, price, quantity, expires: String(form.get("expires")) };
      if (state.profile.role === "Staff") {
        const duplicatePendingProduct = state.approvals.some((request) => request.type === "product" && request.status === "Pending" && request.payload.product.id.toLowerCase() === id.toLowerCase() && request.payload.product.id !== product?.id);
        if (duplicatePendingProduct) {
          toast("A product request with that ID is already waiting for approval.");
          return false;
        }
        const summary = `${updated.name} · ${updated.category} · ${updated.quantity} units · ${money(updated.price)} each`;
        state.approvals.unshift(createApproval("product", { action: product ? "update" : "create", product: updated, previousId: product?.id }, product ? `Update ${updated.name}` : `Add ${updated.name}`, summary));
        persist();
        render();
        toast("Product request sent to a Manager for approval.");
        return;
      }
      const saved = await storeRequest(product ? `/api/store/products/${encodeURIComponent(product.id)}` : "/api/store/products", {
        method: product ? "PATCH" : "POST",
        body: JSON.stringify(updated)
      });
      if (product) state.products = state.products.map((entry) => entry.id === product.id ? saved.product : entry);
      else state.products.unshift(saved.product);
      persist();
      render();
      toast(product ? "Product updated." : "Product added to your shelves.");
    }, product ? "Save product" : "Add product");
  }
  function stockForm(product = null) {
    if (!canManage() && state.profile.role !== "Staff") {
      toast("Your role can’t adjust stock.");
      return;
    }
    const options = state.products.map((item) => `<option value="${escapeHTML(item.id)}" ${product?.id === item.id ? "selected" : ""}>${escapeHTML(item.name)} (${item.quantity} in stock)</option>`).join("");
    if (!state.products.length) { toast("Add a product before receiving stock."); return; }
    showModal(canManage() ? "Receive stock" : "Request stock adjustment", canManage() ? "Record incoming stock to keep quantities accurate." : "A Manager must approve stock quantity changes.", `<div class="form-grid"><div class="form-field full"><label for="stock-product">Product</label><select id="stock-product" name="productId" required>${options}</select></div>${field("Quantity received", "quantity", 1, "number", true, 'min="1" step="1"')}${field("Note (optional)", "note", "", "text", false)}</div>`, async (form) => {
      const chosen = state.products.find((item) => item.id === form.get("productId"));
      const quantity = Number(form.get("quantity"));
      if (!chosen || !Number.isInteger(quantity) || quantity <= 0) { toast("Enter a valid quantity to receive."); return false; }
      if (state.profile.role === "Staff") {
        const note = String(form.get("note")).trim();
        state.approvals.unshift(createApproval("stock", { productId: chosen.id, quantity, note }, `Add ${quantity} units of ${chosen.name}`, `${chosen.quantity} current units · ${note || "No note provided"}`));
        persist();
        render();
        toast("Stock adjustment sent to a Manager for approval.");
        return;
      }
      const result = await storeRequest(`/api/store/products/${encodeURIComponent(chosen.id)}/stock`, {
        method: "POST",
        body: JSON.stringify({ quantity })
      });
      Object.assign(chosen, result.product);
      persist();
      render();
      toast(`${quantity} units added to ${chosen.name}.`);
    }, "Receive stock");
  }
  function expenseForm() {
    showModal("Add an expense", "Keep a note of money spent for your store.", `<div class="form-grid">${field("Expense name", "title")}${selectField("Category", "category", ["Stock purchase", "Utilities", "Supplies", "Maintenance", "Rent", "Other"], "Stock purchase")}${field("Amount ($)", "amount", "", "number", true, 'min="0.01" step="0.01"')}${field("Date", "date", dateOffset(0), "date") }<div class="form-field full"><label for="field-note">Note (optional)</label><textarea id="field-note" name="note" placeholder="Add a little detail..."></textarea></div></div>`, (form) => {
      const amount = Number(form.get("amount"));
      if (!Number.isFinite(amount) || amount <= 0) { toast("Enter an amount greater than zero."); return false; }
      state.expenses.unshift({ id: `E-${String(Date.now()).slice(-5)}`, title: String(form.get("title")).trim(), category: String(form.get("category")), amount, date: String(form.get("date")), note: String(form.get("note")).trim() });
      persist();
      render();
      toast("Expense recorded.");
    }, "Save expense");
  }
  function employeeForm(employee = null) {
    if (!canManage() && !(state.profile.role === "Staff" && !employee)) {
      toast("Only the Admin can manage team members. Staff may create Staff accounts.");
      return;
    }
    const item = employee || { name: "", email: "", role: "Staff" };
    const roles = canManage() ? ["Manager", "Staff"] : ["Staff"];
    const passwordField = field(employee ? "Reset password (optional)" : "Temporary password", "password", "", "password", !employee, 'minlength="8" maxlength="72" autocomplete="new-password"');
    const note = employee
      ? "Leave the password blank to keep it unchanged. Only the Admin can reset a team member’s password."
      : canManage()
        ? state.profile.role === "Admin"
          ? "Use at least 8 characters. Admin accounts can change every role and manage all store data; assign this role only to trusted users."
          : "Use at least 8 characters. Share this temporary password privately; the employee can change it from Account after signing in."
        : "Staff can create multiple Staff accounts. Use at least 8 characters and share the temporary password privately.";
    showModal(employee ? "Edit team account" : canManage() ? "Create a team account" : "Create a Staff account", "This creates real sign-in access for the selected role.", `<div class="form-grid">${field("Full name", "name", item.name)}${field("Email address", "email", item.email, "email", true, 'autocomplete="off"')}${selectField("Role", "role", roles, item.role)}${passwordField}<p class="panel-subtitle full" style="grid-column:1/-1">${escapeHTML(note)}</p></div>${employee && canManage() ? `<button type="button" class="button button-danger" style="margin-top:12px" data-action="delete-employee" data-id="${escapeHTML(employee.id)}">Remove team account</button>` : ""}`, async (form) => {
      const payload = {
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        role: String(form.get("role"))
      };
      const password = String(form.get("password") || "");
      if (password) payload.password = password;

      const response = await fetch(employee ? `/api/auth/users/${encodeURIComponent(employee.id)}` : "/api/auth/users", {
        method: employee ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        if (response.status !== 204) throw new Error("The account service returned an unreadable response.");
      }
      if (!response.ok) throw new Error(data.error || "The team account could not be saved.");
      const account = { ...data.user, id: data.user.id, status: "Active" };
      if (employee) state.employees = state.employees.map((person) => person.id === employee.id ? account : person);
      else state.employees.push(account);
      state.employeeLoadError = "";
      if (employee && employee.email.toLowerCase() === state.profile.email.toLowerCase()) {
        window.location.assign("/");
        return;
      }
      render();
      toast(employee ? "Team account updated." : `${account.role} account created. They can now sign in.`);
    }, employee ? "Save account" : "Create account");
  }
  function checkoutModal() {
    if (!state.cart.length) return;
    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const paymentCopy = state.payment === "Cash" ? `<div class="form-field"><label for="cash-received">Cash received ($)</label><input id="cash-received" name="cash" type="number" min="${total.toFixed(2)}" step="0.01" value="${total.toFixed(2)}" required /></div>` : `<div class="receipt"><div class="receipt-row"><span>QR payment</span><strong>Demo confirmation</strong></div><p style="margin:10px 0 0;color:#7f8981">No payment gateway is connected. Confirming records this sale as paid by QR.</p></div>`;
    showModal("Complete checkout", state.payment === "Cash" ? "Confirm cash received from your customer." : "Confirm the customer’s QR payment.", `<div class="receipt">${state.cart.map((item) => `<div class="receipt-row"><span>${escapeHTML(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join("")}<div class="receipt-row"><span>Total due</span><strong>${money(total)}</strong></div></div>${paymentCopy}`, async (form) => {
      const received = state.payment === "Cash" ? Number(form.get("cash")) : total;
      if (!Number.isFinite(received) || received < total) { toast("Cash received must cover the amount due."); return false; }
      const { sale } = await storeRequest("/api/store/sales/checkout", {
        method: "POST",
        body: JSON.stringify({
          items: state.cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
          method: state.payment,
          cashReceived: state.payment === "Cash" ? received : undefined
        })
      });
      sale.date = sale.date || new Date().toISOString();
      sale.items = sale.items.map((item) => ({ ...item }));
      sale.items.forEach((item) => {
        const product = state.products.find((entry) => entry.id === item.productId);
        if (product) product.quantity = Math.max(0, Number(product.quantity) - Number(item.quantity));
      });
      state.sales.unshift(sale);
      state.cart = [];
      persist();
      render();
      receiptModal(sale, Number(sale.change || 0));
      return false;
    }, state.payment === "Cash" ? "Confirm cash payment" : "Confirm QR payment");
  }
  function receiptModal(sale, change) {
    showModal("Sale complete ✓", `${escapeHTML(sale.id)} · ${shortDate(sale.date)} at ${timeLabel(sale.date)}`, `<div class="receipt">${sale.items.map((item) => `<div class="receipt-row"><span>${escapeHTML(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join("")}<div class="receipt-row"><span>Total paid · ${escapeHTML(sale.method)}</span><strong>${money(sale.total)}</strong></div>${sale.method === "Cash" ? `<div class="receipt-row"><span>Change</span><strong>${money(change)}</strong></div>` : ""}</div>`, () => { window.print(); return false; }, "Print receipt");
    const cancel = $(".modal-actions button", $("#modal-root"));
    cancel.textContent = "Done";
    cancel.onclick = () => { $("#modal-root").innerHTML = ""; };
  }
  function saleDetails(sale) {
    showModal(`Sale ${escapeHTML(sale.id)}`, `${shortDate(sale.date)} · ${timeLabel(sale.date)} · ${escapeHTML(sale.method)}`, `<div class="receipt">${sale.items.map((item) => `<div class="receipt-row"><span>${escapeHTML(item.name)} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join("")}<div class="receipt-row"><span>Total</span><strong>${money(sale.total)}</strong></div></div>`, () => true, "Close");
    $(".modal-actions button", $("#modal-root")).remove();
  }
  function accountModal() {
    const store = currentStore();
    showModal("Your account", "Profile details for this store workspace.", `<div class="account-profile"><span class="account-avatar">${avatarContent(state.profile.name, state.profile.photo)}</span><div><strong>${escapeHTML(state.profile.name)}</strong><small>${escapeHTML(state.profile.role)}</small></div><button type="button" class="button button-small" data-action="edit-profile">Edit profile</button></div><div class="account-details"><div><small>Email address</small><strong>${escapeHTML(state.profile.email)}</strong></div><div><small>Store</small><strong>${escapeHTML(store.name)} · ${escapeHTML(store.location)}</strong></div><div><small>Account access</small><strong>Verified sign-in account</strong></div></div><button type="button" class="button" data-action="change-email">Change email</button><button type="button" class="button" data-action="change-password">Change password</button><button type="button" class="button button-danger" data-action="logout">Sign out</button>`, () => true, "Done");
    $(".modal-actions button:first-child", $("#modal-root")).textContent = "Close";
  }
  function changeEmailModal() {
    showModal("Change email", "Update the email address used to sign in.", `<div class="form-grid">${field("Email address", "email", state.profile.email, "email", true, 'autocomplete="email"')}</div>`, async (form) => {
      const email = String(form.get("email")).trim();
      const oldEmail = state.profile.email;
      if (!email) {
        toast("Enter a valid email address.");
        return false;
      }
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: state.profile.name, email })
      });
      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        data = {};
      }
      if (!response.ok) throw new Error(data.error || "Your email address could not be changed.");
      state.profile = { ...state.profile, ...data.user };
      const employee = state.employees.find((person) => person.email.toLowerCase() === oldEmail.toLowerCase());
      if (employee) {
        employee.email = data.user.email;
        persist();
      }
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
      } catch (error) {
        console.error("Could not save the updated account email:", error);
      }
      render();
      toast("Email address changed successfully.");
      return true;
    }, "Change email");
  }
  function changePasswordModal() {
    showModal("Change password", "Verify your current password before choosing a new one.", `<div class="form-grid">${field("Current password", "currentPassword", "", "password", true, 'autocomplete="current-password"')}${field("New password", "newPassword", "", "password", true, 'minlength="8" maxlength="72" autocomplete="new-password"')}${field("Confirm new password", "confirmPassword", "", "password", true, 'minlength="8" maxlength="72" autocomplete="new-password"')}</div>`, async (form) => {
      const currentPassword = String(form.get("currentPassword"));
      const newPassword = String(form.get("newPassword"));
      if (newPassword !== String(form.get("confirmPassword"))) {
        toast("The new passwords do not match.");
        return false;
      }
      const response = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        throw new Error("The account service returned an unreadable response.");
      }
      if (!response.ok) throw new Error(data.error || "Your password could not be changed.");
      toast("Password changed successfully.");
      return true;
    }, "Change password");
  }
  async function signOut() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Could not sign out. Please try again.");
      localStorage.removeItem(PROFILE_KEY);
      window.location.assign("/login.html");
    } catch (error) {
      console.error("Could not sign out:", error);
      toast(error instanceof Error ? error.message : "Could not sign out.");
    }
  }
  function closeNotifications(returnFocus = false) {
    const popover = $("#notifications-popover");
    const wasOpen = !popover.hidden;
    popover.hidden = true;
    $(".notification-button").setAttribute("aria-expanded", "false");
    if (returnFocus && wasOpen) $(".notification-button").focus();
  }
  function toggleNotifications() {
    const popover = $("#notifications-popover");
    if (!popover.hidden) {
      closeNotifications(true);
      return;
    }
    const notifications = [];
    if (canApprove()) {
      state.approvals.filter((request) => request.status === "Pending").forEach((request) => {
        notifications.push({ icon: "✓", title: `Approval needed: ${request.title}`, detail: `${request.submittedBy} · ${request.summary}` });
      });
    }
    lowProducts().forEach((product) => {
      notifications.push({ icon: "!", title: product.quantity <= 0 ? `${product.name} is out of stock` : `Low stock: ${product.name}`, detail: `${product.quantity} units remaining`, action: "view-inventory-alert", productId: product.id, filter: Number(product.quantity) <= 0 ? "Out of stock" : "Low stock" });
    });
    expiryProducts().forEach((product) => {
      notifications.push({ icon: "◷", title: `${product.name} is expiring soon`, detail: `Expiration date: ${shortDate(`${product.expires}T00:00:00`)}`, action: "view-inventory-alert", productId: product.id, filter: "Expiring soon" });
    });
    const content = notifications.length
      ? `<div class="notification-list">${notifications.map((item) => {
        const content = `<span class="notification-mark">${item.icon}</span><span><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.detail)}</small></span>`;
        return item.action
          ? `<button class="notification-item notification-action" type="button" data-action="${item.action}" data-id="${escapeHTML(item.productId)}" data-filter="${escapeHTML(item.filter)}" aria-label="View ${escapeHTML(item.title)} in inventory">${content}</button>`
          : `<article class="notification-item">${content}</article>`;
      }).join("")}</div>`
      : '<div class="notification-empty">You’re all caught up. There are no new store alerts.</div>';
    popover.innerHTML = `<div class="notification-popover-header"><div><strong id="notifications-title">Notifications</strong><small>Approvals and store alerts</small></div><button class="notification-close" type="button" data-action="close-notifications" aria-label="Close notifications">×</button></div>${content}`;
    popover.hidden = false;
    $(".notification-button").setAttribute("aria-expanded", "true");
  }
  function editProfileModal() {
    showModal("Edit profile", "Update your account details.", `<div class="form-grid">${photoField(state.profile.photo)}${field("Full name", "name", state.profile.name)}${field("Email address", "email", state.profile.email, "email")}</div><p class="profile-demo-note">Your role is <strong>${escapeHTML(state.profile.role)}</strong>. Contact the store Admin to change account roles.</p>`, async (form) => {
      const name = String(form.get("name")).trim();
      const email = String(form.get("email")).trim();
      if (!name || !email) { toast("Enter your name and email address."); return false; }
      const photo = String(form.get("photoData") || state.profile.photo || "");
      const employee = state.employees.find((person) => person.email.toLowerCase() === state.profile.email.toLowerCase());
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email })
      });
      let data;
      try {
        data = await response.json();
      } catch (error) {
        data = {};
      }
      if (!response.ok) throw new Error(data.error || "Your profile could not be saved.");
      state.profile = { ...state.profile, ...data.user, photo };
      if (employee) {
        employee.name = name;
        employee.email = email;
        employee.photo = photo;
        persist();
      }
      let photoSaved = true;
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
      } catch (error) {
        console.error("Could not save the local profile picture:", error);
        photoSaved = false;
      }
      render();
      toast(photoSaved ? "Profile updated." : "Account details updated, but the profile picture could not be saved in this browser.");
      return true;
    }, "Save profile");
  }
  async function reviewApproval(id, decision) {
    if (!canApprove()) {
      toast("Only a Manager or Admin can review requests.");
      return;
    }
    const request = state.approvals.find((item) => item.id === id && item.status === "Pending");
    if (!request) {
      toast("This request has already been reviewed.");
      return;
    }
    if (decision === "approve") {
      if (request.type === "product") {
        const product = request.payload.product;
        if (request.payload.action === "create") {
          if (state.products.some((item) => item.id.toLowerCase() === product.id.toLowerCase())) {
            toast(`Product ID ${product.id} is already in use. Reject this request and ask Staff to resubmit.`);
            return;
          }
          const saved = await storeRequest("/api/store/products", { method: "POST", body: JSON.stringify(product) });
          state.products.unshift(saved.product);
        } else {
          const current = state.products.find((item) => item.id === request.payload.previousId);
          if (!current) {
            toast("The product no longer exists, so this request cannot be approved.");
            return;
          }
          const saved = await storeRequest(`/api/store/products/${encodeURIComponent(request.payload.previousId)}`, {
            method: "PATCH",
            body: JSON.stringify(product)
          });
          Object.assign(current, saved.product);
        }
      } else if (request.type === "stock") {
        const product = state.products.find((item) => item.id === request.payload.productId);
        if (!product) {
          toast("The product no longer exists, so this stock request cannot be approved.");
          return;
        }
        const updated = await storeRequest(`/api/store/products/${encodeURIComponent(product.id)}/stock`, {
        method: "POST",
        body: JSON.stringify({ quantity: Number(request.payload.quantity) })
        });
        Object.assign(product, updated.product);
      } else if (request.type === "employee") {
        const employee = request.payload.employee;
        if (request.payload.action === "create") {
          if (state.employees.some((item) => item.email.toLowerCase() === employee.email.toLowerCase())) {
            toast("That email already belongs to a team member. Reject this request.");
            return;
          }
          state.employees.unshift(employee);
        } else {
          const current = state.employees.find((item) => item.id === employee.id);
          if (!current) {
            toast("The team member no longer exists, so this request cannot be approved.");
            return;
          }
          Object.assign(current, employee);
        }
      }
      request.status = "Approved";
    } else {
      request.status = "Rejected";
    }
    request.reviewedBy = state.profile.name;
    request.reviewedAt = new Date().toISOString();
    persist();
    render();
    toast(`Request ${request.status.toLowerCase()}.`);
  }
  function downloadCSV(filename, rows) {
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    toast("Your CSV export is ready.");
  }
  async function deleteProduct(id) {
    try {
      await storeRequest(`/api/store/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      state.products = state.products.filter((product) => product.id !== id);
      state.cart = state.cart.filter((item) => item.id !== id);
      persist();
      $("#modal-root").innerHTML = "";
      render();
      toast("Product removed.");
    } catch (error) {
      console.error("Could not remove the product:", error);
      toast(error instanceof Error ? error.message : "The product could not be removed.");
    }
  }
  async function advanceOrder(id, currentStatus, status) {
    try {
      const { order } = await storeRequest(`/api/store/orders/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ currentStatus, status })
      });
      state.orders = state.orders.map((item) => item.id === id ? order : item);
      if (status === "Completed") {
        try {
          await loadStoreSales();
        } catch (error) {
          render();
          console.error("Could not refresh sales after completing the order:", error);
          toast("Order completed, but sales totals could not refresh. Refresh the page to try again.");
          return;
        }
      }
      render();
      toast(`Order marked ${status.toLowerCase()}.`);
    } catch (error) {
      console.error("Could not update the customer order:", error);
      toast(error instanceof Error ? error.message : "The order status could not be updated.");
    }
  }
  async function confirmOrderPayment(id) {
    try {
      const { order } = await storeRequest(`/api/store/orders/${encodeURIComponent(id)}/payment`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus: "Paid" })
      });
      state.orders = state.orders.map((item) => item.id === id ? order : item);
      render();
      toast("Cash payment confirmed.");
    } catch (error) {
      console.error("Could not confirm customer payment:", error);
      toast(error instanceof Error ? error.message : "The payment could not be confirmed.");
    }
  }
  async function loadStoreProducts() {
    let data = await storeRequest("/api/store/products");
    if (!Array.isArray(data.products)) throw new Error("The shared catalog response is invalid.");
    if (!data.products.length && state.profile.role === "Admin") {
      data = await storeRequest("/api/store/products/seed", {
        method: "POST",
        body: JSON.stringify({ products: state.products })
      });
    }
    if (!Array.isArray(data.products)) throw new Error("The shared catalog response is invalid.");
    state.products = data.products.map((product) => ({
      ...product,
      buy: Number(product.buy || 0),
      price: Number(product.price),
      quantity: Number(product.quantity)
    }));
    persist();
  }
  async function loadStoreSales() {
    const data = await storeRequest("/api/store/sales");
    if (!Array.isArray(data.sales)) throw new Error("The sales history response is invalid.");
    state.sales = data.sales;
    persist();
  }
  async function loadStoreOrders() {
    const data = await storeRequest("/api/store/orders");
    if (!Array.isArray(data.orders)) throw new Error("The customer orders response is invalid.");
    state.orders = data.orders;
  }
  async function removeTeamAccount(id) {
    if (!canManage()) {
      toast("Only the Admin can manage team accounts.");
      return;
    }
    if (!window.confirm("Remove this team account? They will no longer be able to sign in.")) return;
    try {
      const response = await fetch(`/api/auth/users/${encodeURIComponent(id)}`, { method: "DELETE", headers: { Accept: "application/json" } });
      if (!response.ok) {
        let data = {};
        try {
          data = await response.json();
        } catch (error) {
          data = {};
        }
        throw new Error(data.error || "The team account could not be removed.");
      }
      state.employees = state.employees.filter((person) => person.id !== id);
      render();
      $("#modal-root").innerHTML = "";
      toast("Team account removed. Their login has been disabled.");
    } catch (error) {
      console.error("Could not remove the team account:", error);
      toast(error instanceof Error ? error.message : "The team account could not be removed.");
    }
  }
  async function loadTeamAccounts() {
    try {
      const response = await fetch("/api/auth/users", { headers: { Accept: "application/json" } });
      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        throw new Error("The account service returned an unreadable response.");
      }
      if (!response.ok) throw new Error(data.error || "Team accounts could not be loaded.");
      if (!Array.isArray(data.users)) throw new Error("The account service returned an invalid team list.");
      state.employees = data.users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: normalizeRole(user.role),
        status: "Active"
      }));
      state.employeeLoadError = "";
    } catch (error) {
      console.error("Could not load team accounts:", error);
      state.employees = [];
      state.employeeLoadError = error instanceof Error ? error.message : "Team accounts could not be loaded.";
    }
  }
  function handleAction(button) {
    const { action, id, storeId } = button.dataset;
    if (action === "menu") $("#sidebar").classList.toggle("open");
    else if (action === "store-switch") toggleStoreMenu();
    else if (action === "select-store") selectStore(storeId);
    else if (action === "account") accountModal();
    else if (action === "change-email") changeEmailModal();
    else if (action === "change-password") changePasswordModal();
    else if (action === "logout") signOut();
    else if (action === "notifications") toggleNotifications();
    else if (action === "close-notifications") closeNotifications(true);
    else if (action === "view-inventory-alert") {
      const product = state.products.find((item) => item.id === id);
      if (!product) { closeNotifications(); toast("This product is no longer available."); return; }
      closeNotifications();
      if (!rolePages[state.profile.role].includes("inventory")) { toast("Your role doesn’t have access to inventory."); return; }
      const filter = button.dataset.filter;
      if (!["Low stock", "Out of stock", "Expiring soon"].includes(filter)) { toast("Unable to open this inventory alert."); return; }
      state.inventoryFilter = filter;
      state.queries.inventory = product.name;
      setPage("inventory");
    }
    else if (action === "edit-profile") editProfileModal();
    else if (action === "add-product") productForm();
    else if (action === "edit-product") { const item = state.products.find((product) => product.id === id); if (item) productForm(item); }
    else if (action === "delete-product") {
      if (!canManage()) { toast("Only the Admin can delete products."); return; }
      if (window.confirm("Delete this product? This cannot be undone.")) deleteProduct(id);
    } else if (action === "adjust-stock") stockForm(id ? state.products.find((item) => item.id === id) : null);
    else if (action === "add-expense") {
      if (!canManage()) { toast("Only the Admin can manage expenses."); return; }
      expenseForm();
    }
    else if (action === "delete-expense") {
      if (!canManage()) { toast("Only the Admin can manage expenses."); return; }
      if (window.confirm("Delete this expense record?")) { state.expenses = state.expenses.filter((expense) => expense.id !== id); persist(); render(); toast("Expense removed."); }
    } else if (action === "add-employee") employeeForm();
    else if (action === "edit-employee") { const item = state.employees.find((person) => person.id === id); if (item) employeeForm(item); }
    else if (action === "delete-employee") removeTeamAccount(id);
    else if (action === "refresh-orders") loadStoreOrders().then(render).catch((error) => toast(error.message));
    else if (action === "advance-order") advanceOrder(id, button.dataset.status, button.dataset.nextStatus);
    else if (action === "confirm-order-payment") confirmOrderPayment(id);
    else if (action === "approve-request") reviewApproval(id, "approve").catch((error) => toast(error.message));
    else if (action === "reject-request") reviewApproval(id, "reject").catch((error) => toast(error.message));
    else if (action === "cart-add") {
      if (!rolePages[state.profile.role].includes("pos")) { toast("Your role can’t use the point of sale."); return; }
      const product = state.products.find((item) => item.id === id);
      if (!product) return;
      const line = state.cart.find((item) => item.id === id);
      if ((line?.quantity || 0) >= Number(product.quantity)) { toast("That’s all the available stock for this product."); return; }
      if (line) line.quantity += 1;
      else state.cart.push({ id: product.id, name: product.name, emoji: product.emoji, price: Number(product.price), quantity: 1 });
      render();
    } else if (action === "cart-qty") {
      if (!rolePages[state.profile.role].includes("pos")) { toast("Your role can’t use the point of sale."); return; }
      const line = state.cart.find((item) => item.id === id);
      const product = state.products.find((item) => item.id === id);
      if (line) {
        line.quantity += Number(button.dataset.delta);
        if (line.quantity <= 0) state.cart = state.cart.filter((item) => item.id !== id);
        else if (product && line.quantity > Number(product.quantity)) { line.quantity = Number(product.quantity); toast("Quantity limited to available stock."); }
      }
      render();
    } else if (action === "clear-cart") {
      if (!rolePages[state.profile.role].includes("pos")) { toast("Your role can’t use the point of sale."); return; }
      state.cart = [];
      render();
    }
    else if (action === "checkout") {
      if (!rolePages[state.profile.role].includes("pos")) { toast("Your role can’t use the point of sale."); return; }
      checkoutModal();
    }
    else if (action === "sale-details") {
      if (!canManage()) { toast("Only the Admin can view sales history."); return; }
      const sale = state.sales.find((item) => item.id === id);
      if (sale) saleDetails(sale);
    }
    else if (action === "export-products") downloadCSV("minimart-products.csv", [["Product ID", "Name", "Category", "Purchase price", "Selling price", "Quantity", "Expiration date"], ...state.products.map((item) => [item.id, item.name, item.category, item.buy, item.price, item.quantity, item.expires])]);
    else if (action === "export-sales") {
      if (!canManage()) { toast("Only the Admin can export sales history."); return; }
      downloadCSV("minimart-sales.csv", [["Transaction", "Date", "Customer", "Payment", "Items", "Total"], ...state.sales.map((item) => [item.id, item.date, item.customer, item.method, item.items.reduce((sum, line) => sum + line.quantity, 0), item.total])]);
    }
    else if (action === "print") {
      if (!canApprove()) { toast("Your role can’t print reports."); return; }
      window.print();
    }
    else if (action === "help") toast("Help center is not connected in this demo.");
  }

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".notification-anchor") && !$("#notifications-popover").hidden) closeNotifications();
    if (!event.target.closest(".store-switch-wrap") && !$("#store-menu").hidden) closeStoreMenu();
    const nav = event.target.closest("[data-page]");
    if (nav) { event.preventDefault(); setPage(nav.dataset.page); return; }
    const filter = event.target.closest("[data-pos-filter]");
    if (filter) { state.posFilter = filter.dataset.posFilter; render(); return; }
    const payment = event.target.closest("[data-payment]");
    if (payment) { state.payment = payment.dataset.payment; render(); return; }
    const action = event.target.closest("[data-action]");
    if (action) handleAction(action);
  });
  document.addEventListener("input", (event) => {
    const input = event.target.closest("[data-search]");
    if (!input) return;
    const page = input.dataset.search;
    const position = input.selectionStart;
    state.queries[page] = input.value;
    render();
    const replacement = $(`[data-search="${page}"]`);
    if (replacement) { replacement.focus(); replacement.setSelectionRange(position, position); }
  });
  document.addEventListener("change", (event) => {
    const upload = event.target.closest("[data-photo-upload]");
    if (upload) {
      const file = upload.files[0];
      if (!file) return;
      const form = upload.closest("form");
      const submit = form && $('button[type="submit"]', form);
      const submitLabel = submit?.textContent || "";
      if (form) form.dataset.photoProcessing = "true";
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Processing photo…";
      }
      resizePhoto(file).then((photo) => {
        const photoData = form && $('[name="photoData"]', form);
        const preview = form && $("#photo-preview", form);
        if (!photoData || !preview) throw new Error("The photo field could not be updated.");
        photoData.value = photo;
        preview.innerHTML = `<img src="${escapeHTML(photo)}" alt="" />`;
        toast("Profile photo ready to save.");
      }).catch((error) => {
        console.error("Could not process the uploaded profile photo:", error);
        toast(error instanceof Error ? error.message : "The selected image could not be processed.");
        upload.value = "";
      }).finally(() => {
        if (form) delete form.dataset.photoProcessing;
        if (submit?.isConnected) {
          submit.disabled = false;
          submit.textContent = submitLabel;
        }
      });
      return;
    }
    const { filter } = event.target.dataset;
    if (filter === "products") state.productFilter = event.target.value;
    else if (filter === "inventory") state.inventoryFilter = event.target.value;
    else if (filter === "sales") state.saleRange = event.target.value;
    else if (filter === "expense-category") state.queries.expenseCategory = event.target.value;
    else if (filter === "report-range") state.reportRange = event.target.value;
    else return;
    render();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPage("pos"); }
    if (event.key === "Escape") {
      $("#modal-root").innerHTML = "";
      closeNotifications(true);
      closeStoreMenu(true);
    }
  });
  async function initializeApp() {
    try {
      const response = await fetch("/api/auth/me", { headers: { Accept: "application/json" } });
      if (response.status === 401) { window.location.replace("/login.html"); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not verify your account.");
      if (!data.user || !data.user.name || !data.user.email || !data.user.role) throw new Error("The account response is incomplete.");
      const savedProfile = loadProfile();
      const linkedEmployee = state.employees.find((employee) => employee.email.toLowerCase() === data.user.email.toLowerCase());
      const photo = savedProfile.email.toLowerCase() === data.user.email.toLowerCase() ? savedProfile.photo : linkedEmployee?.photo;
      state.profile = { ...state.profile, name: data.user.name, email: data.user.email, role: normalizeRole(data.user.role), photo };
      if (["Admin", "Manager", "Staff"].includes(state.profile.role)) await loadStoreProducts();
      await loadStoreSales();
      await loadStoreOrders();
      if (["Admin", "Staff"].includes(state.profile.role)) await loadTeamAccounts();
      render();
    } catch (error) {
      console.error("Could not verify the MiniMart account session:", error);
      window.location.replace("/login.html");
    }
  }
  initializeApp();
})();
