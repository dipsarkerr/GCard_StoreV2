const CART_KEY = "gcardstore-cart";
const FAV_KEY = "gcardstore-favorites";
const ORDER_KEY = "gcardstore-orders";
const USERS_KEY = "gcardstore-users";
const SESSION_KEY = "gcardstore-session";
const DEMO_NUMBER = "01XXX-XXXXXX";
const MAX_QTY = 10;
const PLAYER_ID = /^[A-Za-z0-9#._-]{4,20}$/;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const escapeHtml = (text) => String(text).replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const taka = (amount) => "৳" + Number(amount).toLocaleString("en-IN");
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const regionNote = (p) => p.region === "Global" ? "Works worldwide" : `${p.region} accounts only`;
const inStock = (p) => p.options.filter((o) => !o.out);
const fromPrice = (p) => Math.min(...(inStock(p).length ? inStock(p) : p.options).map((o) => o.price));
const hasDeal = (p) => inStock(p).some((o) => o.was);

function load(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));

/* Cart keeps ids only. Names and prices always come from data.js. */
function readCart() {
  return load(CART_KEY).filter((line) => {
    const product = findProduct(line.id);
    const option = product?.options[line.option];
    return option && !option.out &&
      Number.isInteger(line.qty) && line.qty > 0 && line.qty <= MAX_QTY &&
      (product.cat !== "topup" || PLAYER_ID.test(line.player));
  });
}

function saveCart(cart) {
  store(CART_KEY, cart);
  updateCounts();
}

function cartLines() {
  return readCart().map((line) => {
    const product = findProduct(line.id);
    const option = product.options[line.option];
    return { ...line, product, label: option.label, sum: option.price * line.qty };
  });
}

const cartTotal = () => cartLines().reduce((total, line) => total + line.sum, 0);
const favorites = () => load(FAV_KEY).filter(findProduct);

function updateCounts() {
  $("#cart-count").textContent = readCart().reduce((n, line) => n + line.qty, 0);
  $("#fav-count").textContent = favorites().length;
}

/* DEMO accounts, kept in this browser only. A real store must check sign-in on a server. */
const currentUser = () => load(USERS_KEY).find((u) => u.email === localStorage.getItem(SESSION_KEY));

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

/* Picture inside a product card: supplier art if listed, otherwise the brand logo and name */
function artInner(p) {
  if (CARD_IMAGES[p.id]) return `<img class="cover" src="${CARD_IMAGES[p.id]}" alt="${p.name}">`;
  const file = LOGOS[p.id] || LOGOS[p.brand];
  const logo = file ?
    `<img class="${PLATE_LOGOS.includes(file) ? "plate" : "logo"}" src="images/logos/${file}" alt="">` : "";
  return `${logo}<strong>${p.brand}</strong>`;
}

const sampleReviews = (count) => `
  <p class="warn">Sample reviews. These are made up to show the layout and are not from real customers.</p>
  <ul class="reviews">${SAMPLE_REVIEWS.slice(0, count).map((r) => `
    <li><span class="tag">Sample</span>
      <p class="stars" aria-label="${r.stars} out of 5">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</p>
      <p>${r.text}</p><b>${r.name}</b></li>`).join("")}
  </ul>`;

/* Header and footer shared by every page */
function drawFrame(page) {
  const params = new URLSearchParams(location.search);
  const here = page === "shop" ? params.get("cat") : null;
  const link = (href, text, current) =>
    `<a href="${href}" ${current ? 'aria-current="page"' : ""}>${text}</a>`;

  document.body.insertAdjacentHTML("afterbegin", `
    <div class="demo">Demo site with sample prices. Please do not send any money.</div>
    <header class="site-head"><div class="wrap">
      <div class="head-top">
        <a class="brand" href="index.html">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="2" y="2" width="44" height="44" fill="#fff" stroke="#17171c" stroke-width="3"/>
            <path d="M9 17h30M9 33h30" stroke="#17171c" stroke-width="3"/>
            <path fill="#2747e0" d="M11 7h7v8h-7zM20 7h7v8h-7zM13 23h7v8h-7z"/>
            <path fill="#f28c28" d="M23 23h7v8h-7zM33 23h5v8h-5z"/>
          </svg>
          <span>GCard Store<small>Gift cards and subscriptions</small></span>
        </a>
        <form class="search" action="shop.html" role="search">
          <input type="search" name="q" placeholder="Search cards, games, plans" aria-label="Search the store">
          <button>Search</button>
        </form>
        <div class="account">
          <a href="shop.html?fav=1">Favorites (<span id="fav-count">0</span>)</a>
          <a href="orders.html">My orders</a>
          ${currentUser() ?
            `<span class="who">Hi, ${escapeHtml(currentUser().name.split(" ")[0])}</span>
             <button type="button" id="sign-out">Sign out</button>` :
            '<a href="account.html">Sign in / Sign up</a>'}
          <a class="cart-link" href="cart.html">Cart (<span id="cart-count">0</span>)</a>
        </div>
      </div>
      <nav class="nav" aria-label="Categories">
        ${link("index.html", "Home", page === "home")}
        ${Object.entries(CATEGORIES).map(([key, name]) =>
          link(`shop.html?cat=${key}`, name, here === key)).join("")}
        ${link("shop.html", "Shop all", page === "shop" && !here && !params.get("fav"))}
        ${link("request.html", "Request a product", page === "request")}
      </nav>
    </div></header>`);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="site-foot"><div class="wrap">
      <div>
        <h3>GCard Store</h3>
        <p>An independent demo store. It is not affiliated with or endorsed by the brands listed.</p>
        <address>House 00, Road 00, Dhanmondi, Dhaka 1209 (sample address)</address>
        <ul class="payments" aria-label="Payment methods">${PAYMENTS.map((m) => `
          <li>${m.file ? `<img src="images/logos/${m.file}" alt="${m.name}">` : `<span>${m.name}</span>`}
            ${m.note ? `<small>${m.note}</small>` : ""}</li>`).join("")}
        </ul>
      </div>
      <div><h3>Shop</h3>${Object.entries(CATEGORIES).map(([key, name]) =>
        `<a href="shop.html?cat=${key}">${name}</a>`).join("")}</div>
      <div><h3>Help</h3>
        <a href="guides.html">Guides</a><a href="contact.html">Contact us</a>
        <a href="orders.html">My orders</a><a href="delivery-refunds.html">Delivery and refunds</a></div>
      <div><h3>Company</h3>
        <a href="about.html">About</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></div>
      <p class="rights">© 2026 GiftCard Store (Shartho). All rights reserved.</p>
    </div></footer>
    <a class="float" href="contact.html">Help</a>`);
  $("#sign-out")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    location.reload();
  });
  updateCounts();
}

/* The box-shaped product card used everywhere */
function productCard(p) {
  const soldOut = !inStock(p).length;
  return `<li><a class="box" href="product.html?id=${p.id}">
    <span class="art" style="--c:${p.color}">
      <span class="region">${p.region}</span>
      ${hasDeal(p) ? '<span class="deal">Deal</span>' : ""}
      ${artInner(p)}
      <em>${CATEGORIES[p.cat]}</em>
    </span>
    <span class="info">
      <b>${p.name}</b>
      <span class="price">${soldOut ? "Out of stock" : "from " + taka(fromPrice(p))}</span>
    </span>
  </a></li>`;
}

const grid = (list) => `<ul class="grid">${list.map(productCard).join("")}</ul>`;

/* Pages */
const PAGES = {
  home() {
    const deals = PRODUCTS.filter(hasDeal).slice(0, 4);
    $("#deals").innerHTML = grid(deals);
    $("#sections").innerHTML = Object.entries(CATEGORIES).map(([key, name]) => `
      <section>
        <div class="head-row"><h2>${name}</h2><a class="btn plain small" href="shop.html?cat=${key}">View all</a></div>
        ${grid(PRODUCTS.filter((p) => p.cat === key).slice(0, 8))}
      </section>`).join("");

    $("#reviews").innerHTML = sampleReviews(3);

    const slides = $$(".slide");
    const dots = $$(".dots button");
    let current = 0;
    let paused = false;
    const go = (n) => {
      current = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("on", i === current));
      dots.forEach((d, i) => d.setAttribute("aria-current", String(i === current)));
    };
    dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));
    const banner = $(".banner");
    ["mouseenter", "focusin"].forEach((e) => banner.addEventListener(e, () => { paused = true; }));
    ["mouseleave", "focusout"].forEach((e) => banner.addEventListener(e, () => { paused = false; }));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInterval(() => { if (!paused) go(current + 1); }, 6000);
    }
    go(0);
  },

  shop() {
    const params = new URLSearchParams(location.search);
    const cat = CATEGORIES[params.get("cat")] ? params.get("cat") : "";
    const favOnly = params.get("fav") === "1";
    let brand = "";

    const base = PRODUCTS.filter((p) =>
      (!cat || p.cat === cat) && (!favOnly || favorites().includes(p.id)));
    $("#title").textContent = favOnly ? "Your favorites" : CATEGORIES[cat] || "All products";
    $("#search").value = params.get("q") || "";

    const brands = [...new Set(base.map((p) => p.brand))].sort();
    $("#brands").innerHTML = ["", ...brands].map((b) => `
      <button type="button" data-brand="${b}" aria-pressed="${b === ""}">
        <span>${b || "All brands"}</span>
        <span>${b ? base.filter((p) => p.brand === b).length : base.length}</span></button>`).join("");
    $("#region").innerHTML = `<option value="">All regions</option>` +
      [...new Set(base.map((p) => p.region))].sort().map((r) => `<option>${r}</option>`).join("");

    const sorters = {
      popular: null,
      low: (a, b) => fromPrice(a) - fromPrice(b),
      high: (a, b) => fromPrice(b) - fromPrice(a),
      name: (a, b) => a.name.localeCompare(b.name)
    };

    const show = () => {
      const words = $("#search").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const region = $("#region").value;
      const found = base.filter((p) => {
        const text = `${p.name} ${p.brand} ${p.region} ${CATEGORIES[p.cat]}`.toLowerCase();
        return (!brand || p.brand === brand) && (!region || p.region === region) &&
          words.every((w) => text.includes(w));
      });
      const sorter = sorters[$("#sort").value];
      if (sorter) found.sort(sorter);
      $("#list").innerHTML = found.map(productCard).join("");
      $("#result").textContent = `${found.length} ${found.length === 1 ? "product" : "products"}`;
      $("#empty").hidden = found.length > 0;
    };

    $("#brands").addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      brand = button.dataset.brand;
      $$("#brands button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      show();
    });
    ["search", "region", "sort"].forEach((id) => $("#" + id).addEventListener("input", show));
    if (matchMedia("(max-width: 820px)").matches) $(".side-cats").open = false;
    show();
  },

  product() {
    const p = findProduct(new URLSearchParams(location.search).get("id"));
    if (!p) {
      $("#product").innerHTML = `<h1 class="page">Product not found</h1>
        <p><a class="btn" href="shop.html">See all products</a></p>`;
      return;
    }
    document.title = p.name + " | GCard Store";

    const first = p.options.findIndex((o) => !o.out);
    const needsPlayer = p.cat === "topup";
    const confirmText = needsPlayer ? "I checked my player ID and it is correct" :
      p.region !== "Global" ? `I have a ${p.region} account and understand this` : "";
    const delivery = needsPlayer ? "Added to your account after the payment check" :
      "Sent by email after the payment check";
    const related = PRODUCTS.filter((r) => r.id !== p.id && r.brand === p.brand)
      .concat(PRODUCTS.filter((r) => r.id !== p.id && r.brand !== p.brand && r.cat === p.cat))
      .slice(0, 4);

    $("#product").innerHTML = `
      <div class="hero-product panel">
        <span class="art" style="--c:${p.color}">${artInner(p)}</span>
        <div>
          <h1><span class="mark">${p.name}</span></h1>
          <p><span class="tag">${regionNote(p)}</span> <span class="tag">${delivery}</span></p>
        </div>
        <button class="btn plain small" type="button" id="fav"></button>
      </div>

      <form id="buy" class="split buy" novalidate>
        <fieldset><legend>Choose ${p.cat === "subscription" ? "a plan" : p.cat === "key" ? "an edition" : "an amount"}</legend>
          <div class="tiles">
            ${p.options.map((o, i) => `<label class="tile ${o.out ? "out" : ""}">
              <input type="radio" name="option" value="${i}" ${i === first ? "checked" : ""} ${o.out ? "disabled" : ""}>
              <span><b>${o.label}</b>
                <span class="price">${taka(o.price)} ${o.was ? `<s>${taka(o.was)}</s>` : ""}</span>
                <small>${o.out ? "Out of stock" : o.was ? `Save ${taka(o.was - o.price)}` : "In stock"}</small>
              </span></label>`).join("")}
          </div>
        </fieldset>
        <div class="panel summary">
          ${needsPlayer ? `<div class="field"><label for="player">Player ID</label>
            <input type="text" id="player" autocomplete="off" maxlength="20"></div>` : ""}
          <div class="field qty"><span>Quantity</span>
            <button type="button" data-step="-1" aria-label="One less">−</button>
            <output id="qty">1</output>
            <button type="button" data-step="1" aria-label="One more">+</button></div>
          <div class="total"><span>Total</span><span id="total"></span></div>
          ${confirmText ? `<label class="check"><input type="checkbox" id="agree"> ${confirmText}</label>` : ""}
          <p class="error" id="error" role="alert"></p>
          <div class="actions">
            <button class="btn" name="buy" value="now" ${first < 0 ? "disabled" : ""}>Buy now</button>
            <button class="btn plain" name="buy" value="cart" ${first < 0 ? "disabled" : ""}>Add to cart</button>
          </div>
          <p class="added" id="added" role="status"></p>
          ${first < 0 ? '<p>Sold out. <a href="request.html">Ask us to restock it</a>.</p>' : ""}
          ${p.options.some((o) => o.out) && first >= 0 ?
            '<p class="muted">Need a sold-out amount? <a href="request.html">Request it</a>.</p>' : ""}
        </div>
      </form>

      <div class="tabs" role="tablist">
        ${["Description", "How to use", "Reviews", "Questions"].map((t, i) =>
          `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${t}</button>`).join("")}
      </div>
      <div class="panel">
        <div class="tab"><p>${p.about}</p><p>${regionNote(p)}. ${delivery}.</p></div>
        <div class="tab" hidden><p>${p.redeem}</p></div>
        <div class="tab" hidden>${sampleReviews(2)}</div>
        <div class="tab faq" hidden>
          <details><summary>Can I get a refund?</summary><p>A delivered code or top-up usually cannot be taken back. See <a href="delivery-refunds.html">delivery and refunds</a>.</p></details>
          <details><summary>Which account will it work on?</summary><p>${regionNote(p)}.</p></details>
        </div>
      </div>

      <section><h2>You may also like</h2>${grid(related)}</section>`;

    let qty = 1;
    const chosen = () => p.options[Number(new FormData($("#buy")).get("option"))];
    const refresh = () => {
      $("#qty").textContent = qty;
      $("#total").textContent = first < 0 ? "—" : taka(chosen().price * qty);
    };
    const drawFav = () => {
      const on = favorites().includes(p.id);
      $("#fav").textContent = on ? "♥ Saved" : "♡ Add to favorites";
      $("#fav").setAttribute("aria-pressed", String(on));
    };

    $("#fav").addEventListener("click", () => {
      const list = favorites();
      store(FAV_KEY, list.includes(p.id) ? list.filter((id) => id !== p.id) : [...list, p.id]);
      drawFav();
      updateCounts();
    });
    $("#buy").addEventListener("change", refresh);
    $$("#buy [data-step]").forEach((b) => b.addEventListener("click", () => {
      qty = Math.min(MAX_QTY, Math.max(1, qty + Number(b.dataset.step)));
      refresh();
    }));
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $$(".tab").forEach((panel, i) => { panel.hidden = i !== Number(b.dataset.tab); });
    }));

    $("#buy").addEventListener("submit", (event) => {
      event.preventDefault();
      $("#added").textContent = "";
      const player = needsPlayer ? $("#player").value.trim() : "";
      if (needsPlayer && !PLAYER_ID.test(player)) {
        $("#error").textContent = "Enter your player ID: 4 to 20 letters or numbers.";
        $("#player").focus();
        return;
      }
      if (confirmText && !$("#agree").checked) {
        $("#error").textContent = "Tick the box to confirm before you continue.";
        return;
      }
      $("#error").textContent = "";
      const option = Number(new FormData(event.target).get("option"));
      const cart = readCart();
      const same = cart.find((l) => l.id === p.id && l.option === option && (l.player || "") === player);
      if (same) same.qty = Math.min(same.qty + qty, MAX_QTY);
      else cart.push({ id: p.id, option, qty, player });
      saveCart(cart);
      if (event.submitter?.value === "now") location.href = "checkout.html";
      else $("#added").innerHTML = `Added to cart. <a href="cart.html">Go to cart</a>`;
    });

    drawFav();
    refresh();
  },

  cart() {
    const show = () => {
      const lines = cartLines();
      if (!lines.length) {
        $("#cart").innerHTML = `<div class="panel"><p>Your cart is empty.</p>
          <p class="actions"><a class="btn" href="shop.html">Browse products</a></p></div>`;
        return;
      }
      $("#cart").innerHTML = `<div class="split">
        <div class="panel">${lines.map((line, i) => `
          <div class="line">
            <div><h3>${line.product.name}, ${line.label}</h3>
              <p class="muted">${regionNote(line.product)}${line.player ? `. Player ID ${escapeHtml(line.player)}` : ""}</p></div>
            <div class="qty">
              <button data-i="${i}" data-step="-1" aria-label="One less">−</button>
              <span>${line.qty}</span>
              <button data-i="${i}" data-step="1" aria-label="One more">+</button>
              <button class="remove" data-i="${i}" data-step="0">Remove</button>
            </div>
            <span class="price">${taka(line.sum)}</span>
          </div>`).join("")}
        </div>
        <div class="panel">
          <div class="total"><span>Total</span><span>${taka(cartTotal())}</span></div>
          <a class="btn" href="checkout.html">${currentUser() ? "Continue to payment" : "Sign in to buy"}</a>
        </div>
      </div>`;
    };

    $("#cart").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-i]");
      if (!button) return;
      const cart = readCart();
      const index = Number(button.dataset.i);
      const step = Number(button.dataset.step);
      cart[index].qty = step === 0 ? 0 : Math.min(cart[index].qty + step, MAX_QTY);
      saveCart(cart.filter((line) => line.qty > 0));
      show();
    });
    show();
  },

  checkout() {
    if (!cartLines().length) {
      location.replace("cart.html");
      return;
    }
    const user = currentUser();
    if (!user) {
      location.replace("account.html?next=checkout.html");
      return;
    }
    const amount = cartTotal();
    $("#summary").innerHTML = cartLines().map((line) =>
      `<div class="line"><span>${line.product.name}, ${line.label} × ${line.qty}</span>
        <span class="price">${taka(line.sum)}</span></div>`).join("") +
      `<div class="total"><span>Total</span><span>${taka(amount)}</span></div>`;

    const form = $("#pay");
    $("#name").value = user.name;
    $("#email").value = user.email;
    const howTo = () => {
      const method = new FormData(form).get("method");
      $("#instructions").innerHTML =
        `In your ${method} app, send <strong>${taka(amount)}</strong> to <strong>${DEMO_NUMBER}</strong>,
         then enter the transaction ID below. This is a demo number, so do not send money.`;
    };
    form.addEventListener("change", howTo);
    howTo();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const value = (name) => data.get(name).trim();
      const checks = [
        ["name", value("name").length >= 2, "Enter your name."],
        ["phone", /^01[3-9]\d{8}$/.test(value("phone")), "Enter an 11-digit mobile number, such as 01712345678."],
        ["email", /^\S+@\S+\.\S+$/.test(value("email")), "Enter an email address so we can send your code."],
        ["trx", /^[A-Za-z0-9]{8,12}$/.test(value("trx")), "Enter the transaction ID: 8 to 12 letters and numbers."]
      ];
      const failed = checks.find(([, ok]) => !ok);
      if (failed) {
        $("#error").textContent = failed[2];
        form.elements[failed[0]].focus();
        return;
      }
      // A real store sends this to a server. The demo keeps no name, phone, email or ID.
      const id = "GC-" + Date.now().toString(36).toUpperCase().slice(-6);
      store(ORDER_KEY, [{
        id,
        owner: user.email,
        date: new Date().toLocaleDateString("en-GB"),
        total: amount,
        items: cartLines().map((l) => `${l.product.name}, ${l.label} × ${l.qty}`)
      }, ...load(ORDER_KEY)].slice(0, 20));
      saveCart([]);
      $("#checkout").innerHTML = `<div class="panel">
        <h2>Order ${id} received</h2>
        <p><span class="tag solid">Waiting for payment check</span></p>
        <p>In the real store, your order is delivered after the payment of ${taka(amount)} is confirmed.
          This demo does not send anything.</p>
        <p class="actions"><a class="btn" href="orders.html">See my orders</a>
          <a class="btn plain" href="shop.html">Back to the shop</a></p>
      </div>`;
      window.scrollTo(0, 0);
    });
  },

  orders() {
    const user = currentUser();
    if (!user) {
      $("#orders").innerHTML = `<div class="panel"><p>Sign in to see your orders.</p>
        <p class="actions"><a class="btn" href="account.html?next=orders.html">Sign in</a></p></div>`;
      return;
    }
    const orders = load(ORDER_KEY).filter((o) => o.owner === user.email);
    $("#orders").innerHTML = orders.length ? orders.map((o) => `
      <div class="panel order">
        <div class="head-row"><h3>${escapeHtml(o.id)}</h3><span class="tag solid">Waiting for payment check</span></div>
        <p class="muted">${escapeHtml(o.date)}</p>
        <ul>${(o.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
        <div class="total"><span>Total</span><span>${taka(o.total)}</span></div>
      </div>`).join("") :
      `<div class="panel"><p>You have no orders yet.</p>
        <p class="actions"><a class="btn" href="shop.html">Browse products</a></p></div>`;
  },

  account() {
    const wanted = new URLSearchParams(location.search).get("next");
    const next = ["checkout.html", "orders.html", "cart.html"].includes(wanted) ? wanted : "index.html";
    if (currentUser()) {
      location.replace(next);
      return;
    }
    if (next === "checkout.html") $("#why").hidden = false;

    let creating = false;
    const form = $("#account-form");
    const draw = () => {
      $("#name-field").hidden = !creating;
      $("#password").autocomplete = creating ? "new-password" : "current-password";
      $("#go").textContent = creating ? "Create account" : "Sign in";
      $("#error").textContent = "";
      $$("[data-mode]").forEach((b) =>
        b.setAttribute("aria-selected", String((b.dataset.mode === "up") === creating)));
    };
    $$("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      creating = b.dataset.mode === "up";
      draw();
    }));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fail = (message) => { $("#error").textContent = message; };
      const name = $("#name").value.trim();
      const email = $("#email").value.trim().toLowerCase();
      const password = $("#password").value;
      if (creating && name.length < 2) return fail("Enter your name.");
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Enter a valid email address.");
      if (password.length < 8) return fail("Use a password of at least 8 characters.");
      if (!window.crypto?.subtle) return fail("Sign-in needs the site to be opened on localhost or https.");

      const users = load(USERS_KEY);
      const found = users.find((u) => u.email === email);
      if (creating) {
        if (found) return fail("This email already has an account. Choose Sign in.");
        const salt = crypto.randomUUID();
        store(USERS_KEY, [...users, { name, email, salt, hash: await hashPassword(password, salt) }]);
      } else if (!found || found.hash !== await hashPassword(password, found.salt)) {
        return fail("Email or password is wrong. New here? Choose Create account.");
      }
      localStorage.setItem(SESSION_KEY, email);
      location.replace(next);
    });
    draw();
  },

  request: demoForm,
  contact: demoForm
};

/* Request and contact forms: checked, but not sent anywhere yet. */
function demoForm() {
  const form = $("#demo-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const empty = [...form.querySelectorAll("[required]")].find((f) => !f.value.trim() || !f.checkValidity());
    if (empty) {
      $("#error").textContent = `Fill in "${empty.labels[0].textContent}" correctly.`;
      empty.focus();
      return;
    }
    $("#error").textContent = "";
    form.reset();
    $("#added").textContent = "Checked. This is a demo, so nothing was sent.";
  });
}

const page = document.body.dataset.page;
drawFrame(page);
PAGES[page]?.();
