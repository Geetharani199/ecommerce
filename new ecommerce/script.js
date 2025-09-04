/***********************
 * PRODUCT CATALOG (20+)
 ************************/
const PRODUCTS = [
  // Electronics
  {id:1,  name:"iPhone 14",              price:79999, category:"electronics", img:"iphone.jpg",     rating:5},
  {id:2,  name:"Samsung Galaxy S23",     price:69999, category:"electronics", img:"sam.jpg",     rating:4},
  {id:3,  name:"Sony WH-CH720N Headphones", price:8999, category:"electronics", img:"head.jpg", rating:4},
  {id:4,  name:"Dell Inspiron Laptop",   price:55999, category:"electronics", img:"lap.jpg",     rating:5},
  {id:5,  name:"Mi Smart Band 6",        price:2999,  category:"electronics", img:"band.webp",       rating:4},

  // Beauty
  {id:6,  name:"Hydrating Face Cream",   price:699,   category:"beauty",      img:"face.jpg",      rating:5},
  {id:7,  name:"Matte Lipstick Set",     price:999,   category:"beauty",      img:"lip.jpg",   rating:4},
  {id:8,  name:"Aloe Hair Serum",        price:599,   category:"beauty",      img:"serum.jpg",      rating:3},
  {id:9,  name:"Unisex Perfume 100ml",   price:2499,  category:"beauty",      img:"perfume.jpg",    rating:4},
  {id:10, name:"Vitamin C Face Wash",    price:349,   category:"beauty",      img:"face1.jpg",   rating:4},

  // Fashion
  {id:11, name:"Men’s Denim Jacket",     price:1999,  category:"fashion",     img:"jacket.jpg",     rating:4},
  {id:12, name:"Women’s Floral Dress",   price:1499,  category:"fashion",     img:"dress.jpg",      rating:5},
  {id:13, name:"Casual Sneakers",        price:2499,  category:"fashion",     img:"shoes.jpg",      rating:4},
  {id:14, name:"Analog Wrist Watch",     price:3499,  category:"fashion",     img:"watch.jpg",      rating:4},
  {id:15, name:"Sports T-Shirt",         price:699,   category:"fashion",     img:"tshirt.jpg",     rating:4},

  // Books
  {id:16, name:"Harry Potter Box Set",   price:2999,  category:"books",       img:"harry.jpg",rating:5},
  {id:17, name:"Atomic Habits",          price:699,   category:"books",       img:"book.jpg",     rating:5},
  {id:18, name:"Rich Dad Poor Dad",      price:499,   category:"books",       img:"richard.jpg",    rating:4},
  {id:19, name:"The Alchemist",          price:399,   category:"books",       img:"alchemist.jpg",  rating:4},
  {id:20, name:"Clean Code",             price:1099,  category:"books",       img:"cleancode.jpg",  rating:5},

  // Home
  {id:21, name:"3-Seater Sofa",          price:15999, category:"home",        img:"sofa.jpg",       rating:5},
  {id:22, name:"Wooden Dining Table",    price:8999,  category:"home",        img:"table.jpg",     rating:4},
  {id:23, name:"Premium Mixer Grinder",  price:2499,  category:"home",        img:"mixer.jpg",      rating:4},
  {id:24, name:"Minimal Wall Clock",     price:799,   category:"home",        img:"clock.jpg",      rating:3},
];

/***********************
 * UTIL & STATE
 ************************/
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getCart(){ return JSON.parse(localStorage.getItem("cart")||"[]"); }
function setCart(c){ localStorage.setItem("cart", JSON.stringify(c)); }
function isLoggedIn(){ return localStorage.getItem("loggedIn")==="true"; }
function getUser(){ return localStorage.getItem("username")||""; }

function ensureLogin(){
  if(!isLoggedIn()){
    alert("Please login to continue.");
    window.location.href = "login.html";
  }
}

function updateNavbar(){
  const greeting = $("#userGreeting");
  const loginLink = $("#loginLink");
  const count = $("#cartCount");

  if(count){ count.textContent = getCart().reduce((n, it)=>n+it.qty, 0); }

  if(isLoggedIn()){
    const name = getUser();
    if(greeting){ greeting.innerHTML = `Hello, <b>${name}</b> | <a href="#" onclick="logout()">Logout</a>`; }
    if(loginLink){ loginLink.style.display = "none"; }
  }else{
    if(greeting){ greeting.textContent = ""; }
    if(loginLink){ loginLink.style.display = "inline"; }
  }
}

function logout(){
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("username");
  updateNavbar();
  window.location.href = "index.html";
}

/***********************
 * HOME PAGE
 ************************/
function initHome(){
  updateNavbar();
  // Carousel auto
  startCarousel();

  // Render sections
  renderRow("#dealsRow", PRODUCTS.slice(0, 8));
  renderRow("#electronicsRow", PRODUCTS.filter(p=>p.category==="electronics"));
  renderRow("#beautyRow", PRODUCTS.filter(p=>p.category==="beauty"));
  renderRow("#fashionRow", PRODUCTS.filter(p=>p.category==="fashion"));

  // Keep category select in sync when quickbar used
  const catSel = $("#categorySelect");
  if(catSel){ catSel.addEventListener("change", applyFilters); }
}

function renderRow(containerSel, list){
  const wrap = $(containerSel);
  if(!wrap) return;
  wrap.innerHTML = list.map(renderCard).join("");
}

function renderCard(p){
  return `
    <div class="card product">
      <img src="${p.img}" alt="${p.name}"/>
      <div class="title">${p.name}</div>
      <div class="stars">${"★".repeat(p.rating)}${"☆".repeat(5-p.rating)}</div>
      <div class="price">₹${p.price.toLocaleString("en-IN")}</div>
      <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `;
}

function setCategory(cat){
  const sel = $("#categorySelect");
  if(sel){ sel.value = cat; }
  applyFilters();
}

function resetFilters(){
  const sel = $("#categorySelect"); if(sel) sel.value = "all";
  const s = $("#searchInput"); if(s) s.value = "";
  const min = $("#minPrice"); if(min) min.value = "";
  const max = $("#maxPrice"); if(max) max.value = "";
  applyFilters();
}

function applyFilters(){
  const cat = $("#categorySelect")?.value || "all";
  const q = ($("#searchInput")?.value || "").toLowerCase().trim();
  const min = parseInt($("#minPrice")?.value || "0", 10);
  const max = parseInt($("#maxPrice")?.value || "0", 10);
  const upper = isNaN(max) || max<=0 ? Number.MAX_SAFE_INTEGER : max;

  const filtered = PRODUCTS.filter(p=>{
    const inCat = (cat==="all" || p.category===cat);
    const inText = (!q || p.name.toLowerCase().includes(q));
    const inPrice = p.price >= (isNaN(min)?0:min) && p.price <= upper;
    return inCat && inText && inPrice;
  });

  // reuse "dealsRow" as the filter result grid (Amazon often changes the top section content)
  renderRow("#dealsRow", filtered);
}

/***********************
 * LOGIN PAGE
 ************************/
function initLogin(){
  updateNavbar();
}

function doLogin(e){
  e.preventDefault();
  const u = $("#username").value.trim();
  const p = $("#password").value.trim();
  if(!u || !p){ alert("Enter username & password"); return; }
  localStorage.setItem("loggedIn","true");
  localStorage.setItem("username", u);
  alert("Login successful");
  window.location.href = "index.html";
}

/***********************
 * CART
 ************************/
function addToCart(id){
  if(!isLoggedIn()){
    alert("Please login to add items.");
    window.location.href = "login.html";
    return;
  }
  const item = PRODUCTS.find(p=>p.id===id);
  if(!item) return;
  const cart = getCart();
  const idx = cart.findIndex(c=>c.id===id);
  if(idx>-1){ cart[idx].qty += 1; }
  else { cart.push({...item, qty:1}); }
  setCart(cart);
  updateNavbar();
  alert("Added to cart");
}

function initCart(){
  ensureLogin();
  updateNavbar();
  renderCart();
}

function renderCart(){
  const cart = getCart();
  const list = $("#cartItems");
  const subEl = $("#cartSubtotal");
  if(!list || !subEl) return;

  if(cart.length===0){
    list.innerHTML = `<p>Your Amazon Cart is empty.</p>`;
    subEl.textContent = `Subtotal (0 items): ₹0`;
    return;
  }

  let html = "";
  let totalQty = 0;
  let subtotal = 0;

  cart.forEach((it, i)=>{
    const line = it.qty * it.price;
    subtotal += line;
    totalQty += it.qty;
    html += `
      <div class="cart-item">
        <img src="${it.img}" alt="${it.name}"/>
        <div>
          <div><b>${it.name}</b></div>
          <div class="muted">Category: ${it.category}</div>
          <div class="stars">${"★".repeat(it.rating)}${"☆".repeat(5-it.rating)}</div>
          <div class="qty" aria-label="Quantity">
            <button onclick="changeQty(${i}, -1)">−</button>
            <span>${it.qty}</span>
            <button onclick="changeQty(${i}, 1)">+</button>
          </div>
          <button class="btn ghost" onclick="removeItem(${i})">Remove</button>
        </div>
        <div class="line-price">₹${it.price.toLocaleString("en-IN")}</div>
        <div class="line-price">₹${line.toLocaleString("en-IN")}</div>
      </div>
    `;
  });

  list.innerHTML = html;
  subEl.textContent = `Subtotal (${totalQty} items): ₹${subtotal.toLocaleString("en-IN")}`;
}

function changeQty(index, delta){
  const cart = getCart();
  if(!cart[index]) return;
  cart[index].qty += delta;
  if(cart[index].qty<=0){ cart.splice(index,1); }
  setCart(cart);
  updateNavbar();
  renderCart();
}
function removeItem(index){
  const cart = getCart();
  cart.splice(index,1);
  setCart(cart);
  updateNavbar();
  renderCart();
}

/***********************
 * CHECKOUT
 ************************/
function initCheckout(){
  ensureLogin();
  updateNavbar();
  const cart = getCart();
  if(cart.length===0){ window.location.href="cart.html"; return; }
  renderSummary(cart);
}

function renderSummary(cart){
  const list = $("#summaryItems");
  const subEl = $("#sumSubtotal");
  const totalEl = $("#sumTotal");
  let subtotal = 0;
  list.innerHTML = cart.map(it=>{
    const line = it.qty*it.price;
    subtotal += line;
    return `<div class="summary-line"><span>${it.qty} × ${it.name}</span><span>₹${line.toLocaleString("en-IN")}</span></div>`;
  }).join("");
  subEl.textContent = "₹"+subtotal.toLocaleString("en-IN");
  totalEl.textContent = "₹"+subtotal.toLocaleString("en-IN"); // no shipping
}

function placeOrder(e){
  e.preventDefault();
  const cart = getCart();
  if(cart.length===0){ alert("Your cart is empty"); return; }

  // (Optional) validate minimal fields
  const required = ["#fullName","#phone","#address1","#city","#state","#zip","#cardName","#cardNumber","#expiry","#cvv"];
  for(const sel of required){
    const el = $(sel);
    if(!el || !el.value.trim()){
      alert("Please fill all required fields.");
      el?.focus();
      return;
    }
  }

  // Save last order for confirmation page
  const order = {
    items: cart,
    total: cart.reduce((s,it)=>s+it.qty*it.price,0),
    user: getUser(),
    placedAt: new Date().toISOString()
  };
  localStorage.setItem("lastOrder", JSON.stringify(order));
  localStorage.removeItem("cart");
  window.location.href = "confirmation.html";
}

/***********************
 * CONFIRMATION
 ************************/
function initConfirmation(){
  ensureLogin();
  updateNavbar();
  const order = JSON.parse(localStorage.getItem("lastOrder")||"null");
  if(!order){ window.location.href="index.html"; return; }

  const list = $("#confirmItems");
  const total = $("#confirmTotal");
  list.innerHTML = order.items.map(it=>{
    const line = it.qty*it.price;
    return `<div class="summary-line"><span>${it.qty} × ${it.name}</span><span>₹${line.toLocaleString("en-IN")}</span></div>`;
  }).join("");
  total.textContent = "₹"+order.total.toLocaleString("en-IN");
}

/***********************
 * CAROUSEL (2 slides)
 ************************/
let slideIndex = 0;
function showSlide(i){
  const slides = $$(".carousel .slide");
  slides.forEach(s=>s.classList.remove("active"));
  slideIndex = (i + slides.length) % slides.length;
  slides[slideIndex].classList.add("active");
}
function nextSlide(){ showSlide(slideIndex+1); }
function prevSlide(){ showSlide(slideIndex-1); }
function startCarousel(){
  showSlide(0);
  setInterval(nextSlide, 5000);
}
function renderCart(){
  const cart = getCart();
  const list = $("#cartItems");
  const subEl = $("#cartSubtotal");
  if(!list || !subEl) return;

  if(cart.length===0){
    list.innerHTML = `<p>Your Amazon Cart is empty.</p>`;
    subEl.textContent = `Subtotal (0 items): ₹0`;
    return;
  }

  let html = "";
  let totalQty = 0;
  let subtotal = 0;

  cart.forEach((it, i)=>{
    const line = it.qty * it.price;
    subtotal += line;
    totalQty += it.qty;
    html += `
      <div class="cart-item">
        <img src="${it.img}" alt="${it.name}"/>
        <div class="cart-info">
          <div><b>${it.name}</b></div>
          <div class="muted">Category: ${it.category}</div>
          <div class="stars">${"★".repeat(it.rating)}${"☆".repeat(5-it.rating)}</div>
          <div class="qty">
            <button onclick="changeQty(${i}, -1)">−</button>
            <span>${it.qty}</span>
            <button onclick="changeQty(${i}, 1)">+</button>
          </div>
          <button class="btn ghost" onclick="removeItem(${i})">Remove</button>
        </div>
        <div class="line-total">₹${line.toLocaleString("en-IN")}</div>
      </div>
    `;
  });

  list.innerHTML = html;
  subEl.textContent = `Subtotal (${totalQty} items): ₹${subtotal.toLocaleString("en-IN")}`;
}
function renderProducts(){
  let container = document.getElementById("productList");
  if(!container) return;

  container.innerHTML = products.map((p,idx)=>`
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">₹${p.price}</p>
      <div class="stars">${"★".repeat(p.rating)}${"☆".repeat(5-p.rating)}</div>
      <a href="product.html?id=${idx}" class="btn small">View Product</a>
    </div>
  `).join("");
}
function loadProductPage(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if(id===null) return;

  const p = products[id];
  if(!p) return;

  // Set main info
  $("#prodName").textContent = p.name;
  $("#prodDesc").textContent = p.description;
  $("#prodPrice").textContent = "₹" + p.price;

  // Main image
  $("#prodImg").src = p.images[0];

  // Thumbnails
  let thumbs = p.images.map(img =>
    `<img src="${img}" onclick="changeMainImage('${img}')" class="thumb">`
  ).join("");
  $("#prodThumbs").innerHTML = thumbs;

  // Colors
  $("#colorOptions").innerHTML = (p.colors || []).map(c=>
    `<button class="color-btn" onclick="selectColor('${c}')">${c}</button>`
  ).join("");

  localStorage.setItem("currentProduct", id);
}




