// Antigravity Meats - Main Application Logic

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});

const App = {
  activeView: "home",
  activeProductId: null,
  currentTestimonialIndex: 0,
  testimonialInterval: null,
  trackingInterval: null,

  init() {
    // Scroll event for header
    window.addEventListener("scroll", () => {
      const header = document.querySelector("header");
      if (window.scrollY > 50) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    });

    // Load dynamic state updates hook
    window.updateUI = () => this.updateHeaderStats();

    this.registerEventListeners();
    this.updateHeaderStats();
    
    // Hash routing initial check
    this.handleRouting();
    window.addEventListener("hashchange", () => this.handleRouting());

    // Initialize widgets
    this.initLiveChat();
    this.initNewsletter();
  },

  // --- CORE ROUTING SYSTEM ---
  handleRouting() {
    const hash = window.location.hash || "#home";
    const parts = hash.split("/");
    const view = parts[0].substring(1);
    
    if (view === "shop") {
      const category = parts[1] || "all";
      this.navigate("shop", { categoryFilter: category });
    } else if (view === "product" && parts[1]) {
      this.navigate("product-detail", { productId: parts[1] });
    } else {
      this.navigate(view);
    }
  },

  navigate(viewId, payload = {}) {
    const targetSection = document.getElementById(viewId);
    if (!targetSection) {
      this.navigate("home");
      return;
    }

    // Update state
    this.activeView = viewId;

    // Switch active view in DOM
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active-view");
    });
    targetSection.classList.add("active-view");

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Update active nav-link highlighting
    document.querySelectorAll(".nav-link").forEach(link => {
      link.classList.remove("active");
      const linkHash = link.getAttribute("href");
      if (linkHash === `#${viewId}` || (viewId === "shop" && linkHash === "#shop")) {
        link.classList.add("active");
      }
    });

    // View-specific initializations
    if (viewId === "home") {
      this.renderHomepage();
    } else if (viewId === "shop") {
      this.renderShopPage(payload.categoryFilter || "all");
    } else if (viewId === "product-detail") {
      this.renderProductDetailPage(payload.productId);
    } else if (viewId === "cart-checkout") {
      this.renderCheckoutPage();
    } else if (viewId === "faqs") {
      this.initFaqAccordion();
    } else if (viewId === "delivery-areas") {
      this.renderDeliveryAreas();
    } else if (viewId === "blog-recipes") {
      this.renderBlogRecipes();
    }
  },

  // --- UI UPDATERS & RENDERERS ---
  updateHeaderStats() {
    const cartCount = CART_STATE.getCartCount();
    const wishCount = CART_STATE.wishlist.length;

    // Update counters
    document.querySelectorAll(".cart-count-badge").forEach(b => {
      b.textContent = cartCount;
      b.style.display = cartCount > 0 ? "flex" : "none";
    });
    
    document.querySelectorAll(".wishlist-count-badge").forEach(b => {
      b.textContent = wishCount;
      b.style.display = wishCount > 0 ? "flex" : "none";
    });

    // If currently on checkout page, re-render it
    if (this.activeView === "cart-checkout") {
      this.renderCheckoutPage();
    }

    // Refresh dynamic lists inside active drawers
    this.renderCartDrawerItems();
  },

  // RENDER HOMEPAGE CONTENT
  renderHomepage() {
    // Best Sellers List
    const bestSellers = PRODUCTS.filter(p => p.bestSeller);
    const grid = document.querySelector("#best-sellers-grid");
    if (grid) {
      grid.innerHTML = bestSellers.map(p => this.createProductCardHtml(p)).join("");
      this.attachProductCardEvents(grid);
    }

    // Testimonials Carousel
    this.initTestimonialsCarousel();
  },

  // RENDER ADVANCED SHOP CATALOG
  renderShopPage(selectedCategory = "all") {
    const shopContainer = document.querySelector("#shop-catalog");
    if (!shopContainer) return;

    // Build categories sidebar & top controls if needed
    shopContainer.innerHTML = `
      <div class="shop-layout">
        <aside class="shop-sidebar glass-card">
          <div class="filter-group">
            <h3 class="filter-title">Meat Categories</h3>
            <ul class="category-list" id="shop-category-list"></ul>
          </div>
          <div class="filter-group">
            <h3 class="filter-title">Price Range</h3>
            <div class="price-range-inputs">
              <input type="number" id="price-min" class="price-input" placeholder="Min" value="0">
              <input type="number" id="price-max" class="price-input" placeholder="Max" value="4000">
            </div>
            <button class="btn-outline-gold" id="btn-apply-price" style="margin-top: 15px; width:100%; padding: 10px 0; font-size:11px;">Apply Filter</button>
          </div>
          <div class="filter-group" style="border:none;">
            <button class="btn-premium" id="btn-clear-all-filters" style="width:100%; padding:10px 0; font-size:11px;">Reset Filters</button>
          </div>
        </aside>
        
        <div class="shop-content-area">
          <div class="shop-controls">
            <div class="search-wrap">
              <i class="fas fa-search search-icon"></i>
              <input type="text" id="shop-search" class="search-field" placeholder="Search fresh mutton, chicken, salmon, steaks...">
            </div>
            <select id="shop-sort" class="sort-select">
              <option value="default">Sort: Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Rating: Highest first</option>
            </select>
          </div>
          
          <div class="product-grid" id="shop-products-grid"></div>
        </div>
      </div>
    `;

    // Render Sidebar Categories
    const catList = document.querySelector("#shop-category-list");
    catList.innerHTML = CATEGORIES.map(cat => `
      <li>
        <button class="category-filter-btn ${cat.id === selectedCategory ? 'active-filter' : ''}" data-category="${cat.id}">
          <span>${cat.name}</span>
          <span class="category-filter-count">${cat.count}</span>
        </button>
      </li>
    `).join("");

    // Set filter states
    let categoryFilter = selectedCategory;
    let minPrice = 0;
    let maxPrice = 4000;
    let searchQuery = "";
    let sortOption = "default";

    // Filtering handler
    const filterAndRenderProducts = () => {
      let filtered = PRODUCTS.filter(p => {
        const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
        const matchesPrice = p.pricePerUnit >= minPrice && p.pricePerUnit <= maxPrice;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              p.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesPrice && matchesSearch;
      });

      // Sorting
      if (sortOption === "price-low") {
        filtered.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
      } else if (sortOption === "price-high") {
        filtered.sort((a, b) => b.pricePerUnit - a.pricePerUnit);
      } else if (sortOption === "rating") {
        filtered.sort((a, b) => b.rating - a.rating);
      }

      const grid = document.querySelector("#shop-products-grid");
      if (filtered.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1/-1; text-align:center; padding: 60px 0; color:var(--text-muted);">
            <i class="fas fa-box-open" style="font-size:48px; margin-bottom: 20px;"></i>
            <h3>No fresh stock matches your query</h3>
            <p style="margin-top: 10px;">Try adjusting your filters or search terms.</p>
          </div>
        `;
      } else {
        grid.innerHTML = filtered.map(p => this.createProductCardHtml(p)).join("");
        this.attachProductCardEvents(grid);
      }
    };

    // Category button events
    document.querySelectorAll(".category-filter-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".category-filter-btn").forEach(b => b.classList.remove("active-filter"));
        const target = e.currentTarget;
        target.classList.add("active-filter");
        categoryFilter = target.getAttribute("data-category");
        filterAndRenderProducts();
      });
    });

    // Search events
    const searchField = document.querySelector("#shop-search");
    searchField.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      filterAndRenderProducts();
    });

    // Price filters
    const btnApplyPrice = document.querySelector("#btn-apply-price");
    btnApplyPrice.addEventListener("click", () => {
      minPrice = parseInt(document.querySelector("#price-min").value) || 0;
      maxPrice = parseInt(document.querySelector("#price-max").value) || 4000;
      filterAndRenderProducts();
    });

    // Reset filters
    const btnReset = document.querySelector("#btn-clear-all-filters");
    btnReset.addEventListener("click", () => {
      document.querySelectorAll(".category-filter-btn").forEach(b => b.classList.remove("active-filter"));
      document.querySelector("[data-category='all']").classList.add("active-filter");
      categoryFilter = "all";
      searchField.value = "";
      searchQuery = "";
      document.querySelector("#price-min").value = "0";
      document.querySelector("#price-max").value = "4000";
      minPrice = 0;
      maxPrice = 4000;
      document.querySelector("#shop-sort").value = "default";
      sortOption = "default";
      filterAndRenderProducts();
    });

    // Sorting event
    const sortSelect = document.querySelector("#shop-sort");
    sortSelect.addEventListener("change", (e) => {
      sortOption = e.target.value;
      filterAndRenderProducts();
    });

    // Initial render
    filterAndRenderProducts();
  },

  // RENDER DYNAMIC PRODUCT DETAIL VIEW
  renderProductDetailPage(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) {
      this.navigate("shop");
      return;
    }

    this.activeProductId = productId;
    const detailContainer = document.querySelector("#product-detail-content");
    if (!detailContainer) return;

    // Render detailed view template
    detailContainer.innerHTML = `
      <div class="product-details-wrap">
        <div class="detail-grid">
          <!-- Gallery -->
          <div class="detail-gallery">
            <div class="gallery-main">
              <img src="${product.image}" alt="${product.name}" id="main-detail-img">
            </div>
            <div class="gallery-thumbs">
              <div class="gallery-thumb active-thumb" data-img="${product.image}">
                <img src="${product.image}" alt="Thumb 1">
              </div>
              <div class="gallery-thumb" data-img="${product.image}">
                <img src="${product.image}" alt="Thumb 2" style="filter: hue-rotate(15deg);">
              </div>
              <div class="gallery-thumb" data-img="${product.image}">
                <img src="${product.image}" alt="Thumb 3" style="filter: brightness(1.2);">
              </div>
              <div class="gallery-thumb" data-img="${product.image}">
                <img src="${product.image}" alt="Thumb 4" style="filter: saturate(1.3);">
              </div>
            </div>
          </div>
          
          <!-- Detailed info -->
          <div class="detail-info">
            <span class="badge-premium detail-badge">${product.badge}</span>
            <h1 class="detail-title">${product.name}</h1>
            
            <div class="detail-meta">
              <div class="product-rating">
                <i class="fas fa-star"></i>
                <span>${product.rating}</span>
                <span class="product-reviews-num">(${product.reviewsCount} reviews)</span>
              </div>
              <span>•</span>
              <span class="text-gold"><i class="fas fa-truck"></i> ${product.deliveryTime}</span>
              <span>•</span>
              <span class="text-secondary"><i class="fas fa-users"></i> ${product.serving}</span>
            </div>
            
            <div class="detail-price-box">
              <div class="detail-price-label">Price for selected weight</div>
              <div class="detail-price-val" id="detail-dynamic-price">₹${product.pricePerUnit}</div>
            </div>
            
            <div class="detail-weight-picker">
              <h4 style="margin-bottom: 15px; font-size:13px; text-transform:uppercase;">Select Weight Option</h4>
              <div class="weight-buttons-wrap" id="detail-weight-options"></div>
            </div>

            <!-- Delivery Slot countdown -->
            <div class="delivery-estimate-bar">
              <i class="fas fa-hourglass-half text-red" style="font-size:20px;"></i>
              <div>
                <strong>Order in next <span class="delivery-clock" id="delivery-countdown-timer">59:59</span></strong>
                <p style="font-size:11px; margin-top:2px;">To guarantee same-day fresh hand-cut dispatch!</p>
              </div>
            </div>
            
            <div class="detail-actions-wrap">
              <div class="quantity-picker">
                <button class="qty-btn" id="btn-detail-qty-minus">-</button>
                <div class="qty-val" id="detail-qty-display">1</div>
                <button class="qty-btn" id="btn-detail-qty-plus">+</button>
              </div>
              <button class="btn-premium detail-cta" id="btn-detail-add-cart">
                <i class="fas fa-shopping-cart" style="margin-right:10px;"></i> Add To Cart
              </button>
              <button class="wishlist-toggle ${CART_STATE.inWishlist(product.id) ? 'active-wish' : ''}" id="btn-detail-wishlist" style="position:static; width:44px; height:44px; flex-shrink:0;">
                <i class="fas fa-heart"></i>
              </button>
            </div>

            <div style="margin-top:20px; border-top:1px solid var(--border-color); padding-top:20px;">
              <h4 style="font-size:13px; text-transform:uppercase; margin-bottom:12px;">Antigravity Assurance</h4>
              <ul style="font-size:12px; display:grid; grid-template-columns:1fr 1fr; gap:10px; color:var(--text-secondary);">
                ${product.features.map(f => `<li><i class="fas fa-check text-gold" style="margin-right:8px;"></i>${f}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>

        <!-- Description and Nutrition Tabs -->
        <div class="detail-tabs-wrap glass-card">
          <div class="detail-tabs-header">
            <button class="detail-tab-btn active-tab" data-tab="desc">Description</button>
            <button class="detail-tab-btn" data-tab="nutri">Nutritional Info</button>
            <button class="detail-tab-btn" data-tab="rev">Reviews (${product.reviews.length})</button>
          </div>
          
          <div class="detail-tabs-body" style="padding: 30px;">
            <div class="tab-pane active-pane" id="tab-desc">
              <h3 style="margin-bottom: 15px; font-size: 18px;">Product Description</h3>
              <p>${product.description}</p>
            </div>
            
            <div class="tab-pane" id="tab-nutri">
              <h3 style="margin-bottom: 20px; font-size: 18px;">Nutritional Information (Per 100g)</h3>
              <div class="nutrition-grid">
                <div class="nutrition-item">
                  <div class="nutrition-val">${product.nutrition.calories}</div>
                  <div class="nutrition-label">Energy</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-val">${product.nutrition.protein}</div>
                  <div class="nutrition-label">Protein</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-val">${product.nutrition.fat}</div>
                  <div class="nutrition-label">Fat</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-val">${product.nutrition.carbs}</div>
                  <div class="nutrition-label">Carbs</div>
                </div>
              </div>
            </div>
            
            <div class="tab-pane" id="tab-rev">
              <h3 style="margin-bottom: 20px; font-size: 18px;">Customer Feedback</h3>
              <div style="display:flex; flex-direction:column; gap:20px;">
                ${product.reviews.map(r => `
                  <div style="border-bottom:1px solid var(--border-color); padding-bottom:15px;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                      <strong>${r.user}</strong>
                      <span style="font-size:11px; color:var(--text-muted);">${r.date}</span>
                    </div>
                    <div class="product-rating" style="margin-bottom:8px;">
                      ${Array.from({length: r.rating}).map(() => `<i class="fas fa-star"></i>`).join("")}
                    </div>
                    <p style="font-size:13px;">${r.comment}</p>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>

        <!-- Related products -->
        <div style="margin-top: 80px;">
          <h2 class="section-title" style="margin-bottom: 40px; font-size:24px;">Recommended Pairings</h2>
          <div class="product-grid" id="related-products-grid"></div>
        </div>
      </div>
    `;

    // Render weight options
    const weightOptContainer = document.querySelector("#detail-weight-options");
    weightOptContainer.innerHTML = product.weights.map((w, index) => `
      <button class="weight-option-btn ${index === 0 ? 'active-opt' : ''}" data-label="${w.label}" data-multiplier="${w.multiplier}">
        ${w.label}
      </button>
    `).join("");

    let selectedWeight = product.weights[0].label;
    let selectedMultiplier = product.weights[0].multiplier;
    let quantity = 1;

    // Weight update handler
    const updateDynamicPrice = () => {
      const price = Math.round(product.pricePerUnit * selectedMultiplier) * quantity;
      document.querySelector("#detail-dynamic-price").textContent = `₹${price}`;
    };

    document.querySelectorAll(".weight-option-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".weight-option-btn").forEach(b => b.classList.remove("active-opt"));
        const target = e.currentTarget;
        target.classList.add("active-opt");
        selectedWeight = target.getAttribute("data-label");
        selectedMultiplier = parseFloat(target.getAttribute("data-multiplier"));
        updateDynamicPrice();
      });
    });

    // Quantity buttons
    const qtyDisplay = document.querySelector("#detail-qty-display");
    document.querySelector("#btn-detail-qty-minus").addEventListener("click", () => {
      if (quantity > 1) {
        quantity--;
        qtyDisplay.textContent = quantity;
        updateDynamicPrice();
      }
    });

    document.querySelector("#btn-detail-qty-plus").addEventListener("click", () => {
      quantity++;
      qtyDisplay.textContent = quantity;
      updateDynamicPrice();
    });

    // Add to cart detail CTA
    document.querySelector("#btn-detail-add-cart").addEventListener("click", () => {
      CART_STATE.addToCart(product, selectedWeight, quantity);
      this.openCartDrawer();
    });

    // Wishlist details toggle
    const detailWishBtn = document.querySelector("#btn-detail-wishlist");
    detailWishBtn.addEventListener("click", () => {
      const active = CART_STATE.toggleWishlist(product.id);
      detailWishBtn.classList.toggle("active-wish", active);
    });

    // Gallery Thumbs Switcher
    document.querySelectorAll(".gallery-thumb").forEach(thumb => {
      thumb.addEventListener("click", (e) => {
        document.querySelectorAll(".gallery-thumb").forEach(t => t.classList.remove("active-thumb"));
        const target = e.currentTarget;
        target.classList.add("active-thumb");
        document.querySelector("#main-detail-img").src = target.getAttribute("data-img");
        document.querySelector("#main-detail-img").style.filter = target.querySelector("img").style.filter;
      });
    });

    // Tabs Switcher
    document.querySelectorAll(".detail-tab-btn").forEach(tabBtn => {
      tabBtn.addEventListener("click", (e) => {
        document.querySelectorAll(".detail-tab-btn").forEach(b => b.classList.remove("active-tab"));
        document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active-pane"));
        
        const target = e.currentTarget;
        target.classList.add("active-tab");
        const tabId = target.getAttribute("data-tab");
        document.getElementById(`tab-${tabId}`).classList.add("active-pane");
      });
    });

    // Start delivery countdown timer (simulated 1 hour)
    this.startCountdownTimer();

    // Render related products
    const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3);
    const relatedGrid = document.querySelector("#related-products-grid");
    if (related.length === 0) {
      relatedGrid.innerHTML = PRODUCTS.filter(p => p.bestSeller && p.id !== product.id).slice(0, 3).map(p => this.createProductCardHtml(p)).join("");
    } else {
      relatedGrid.innerHTML = related.map(p => this.createProductCardHtml(p)).join("");
    }
    this.attachProductCardEvents(relatedGrid);
  },

  startCountdownTimer() {
    let timeLeft = 3600; // 60 mins in seconds
    const timerDisplay = document.querySelector("#delivery-countdown-timer");
    
    if (this.countdownInterval) clearInterval(this.countdownInterval);

    this.countdownInterval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        timeLeft = 3600; // reset
      }

      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      
      if (timerDisplay) {
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  },

  // RENDER CART / CHECKOUT ONE-PAGE PANEL
  renderCheckoutPage() {
    const checkContainer = document.querySelector("#checkout-container");
    if (!checkContainer) return;

    if (CART_STATE.items.length === 0) {
      checkContainer.innerHTML = `
        <div style="text-align:center; padding:80px 0;">
          <i class="fas fa-shopping-basket" style="font-size:64px; color:var(--text-muted); margin-bottom: 20px;"></i>
          <h2>Your checkout basket is empty</h2>
          <p style="margin: 15px 0 30px;">Add delicious premium cuts to your cart and proceed to checkout.</p>
          <a href="#shop" class="btn-premium">Explore Catalog</a>
        </div>
      `;
      return;
    }

    const subtotal = CART_STATE.getSubtotal();
    const discount = CART_STATE.getDiscount();
    const shipping = CART_STATE.getShipping();
    const grandTotal = CART_STATE.getGrandTotal();

    checkContainer.innerHTML = `
      <div class="checkout-layout">
        <!-- Forms area -->
        <div class="checkout-steps">
          <!-- Step 1: Customer Details -->
          <div class="checkout-section-block glass-card">
            <h3 class="checkout-block-title"><span>1</span> Delivery Information</h3>
            <form id="checkout-details-form" class="checkout-form-grid">
              <div class="form-group">
                <label for="c-name">Full Name</label>
                <input type="text" id="c-name" class="form-input" required placeholder="John Doe">
              </div>
              <div class="form-group">
                <label for="c-phone">Phone Number</label>
                <input type="tel" id="c-phone" class="form-input" required placeholder="9473630937" value="9473630937">
              </div>
              <div class="form-group col-full">
                <label for="c-address">Street Address</label>
                <input type="text" id="c-address" class="form-input" required placeholder="Apartment, building, street, locality">
              </div>
              <div class="form-group">
                <label for="c-city">City</label>
                <input type="text" id="c-city" class="form-input" required placeholder="Delhi/NCR" value="Delhi/NCR">
              </div>
              <div class="form-group">
                <label for="c-pin">Pincode</label>
                <input type="text" id="c-pin" class="form-input" required placeholder="110001">
              </div>
            </form>
          </div>

          <!-- Step 2: Delivery Slot -->
          <div class="checkout-section-block glass-card">
            <h3 class="checkout-block-title"><span>2</span> Preferred Delivery Slot</h3>
            <p style="font-size:12px; color:var(--text-secondary); margin-bottom: 15px;">All meats are fresh carved to order and delivered in cold-chain logistics.</p>
            <div class="delivery-slots-grid">
              <label class="slot-option">
                <input type="radio" name="delivery-slot" class="slot-input" checked value="Express (Today 90 Mins)">
                <div class="slot-box">
                  <div class="slot-day">Today</div>
                  <div class="slot-time">Express (90 Mins)</div>
                </div>
              </label>
              <label class="slot-option">
                <input type="radio" name="delivery-slot" class="slot-input" value="Today Evening (5 PM - 8 PM)">
                <div class="slot-box">
                  <div class="slot-day">Today</div>
                  <div class="slot-time">5 PM - 8 PM</div>
                </div>
              </label>
              <label class="slot-option">
                <input type="radio" name="delivery-slot" class="slot-input" value="Tomorrow Morning (7 AM - 10 AM)">
                <div class="slot-box">
                  <div class="slot-day">Tomorrow</div>
                  <div class="slot-time">7 AM - 10 AM</div>
                </div>
              </label>
              <label class="slot-option">
                <input type="radio" name="delivery-slot" class="slot-input" value="Tomorrow Noon (11 AM - 2 PM)">
                <div class="slot-box">
                  <div class="slot-day">Tomorrow</div>
                  <div class="slot-time">11 AM - 2 PM</div>
                </div>
              </label>
            </div>
          </div>

          <!-- Step 3: Payment Method -->
          <div class="checkout-section-block glass-card">
            <h3 class="checkout-block-title"><span>3</span> Payment Method</h3>
            <div class="payment-methods">
              <label class="slot-option">
                <input type="radio" name="payment-method" class="slot-input" checked value="cod">
                <div class="pay-box">
                  <i class="fas fa-hand-holding-usd pay-icon"></i>
                  <div class="pay-name">Cash on Delivery</div>
                </div>
              </label>
              <label class="slot-option">
                <input type="radio" name="payment-method" class="slot-input" value="whatsapp">
                <div class="pay-box">
                  <i class="fab fa-whatsapp pay-icon" style="color:#25d366;"></i>
                  <div class="pay-name">WhatsApp Pay</div>
                </div>
              </label>
              <label class="slot-option">
                <input type="radio" name="payment-method" class="slot-input" value="online">
                <div class="pay-box">
                  <i class="fas fa-credit-card pay-icon"></i>
                  <div class="pay-name">Cards / UPI</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        <!-- Sidebar Summary -->
        <aside class="summary-sidebar glass-card">
          <div class="checkout-summary-wrap">
            <h3 class="summary-title">Order Summary</h3>
            
            <div class="summary-items-list">
              ${CART_STATE.items.map(item => `
                <div class="summary-item-row">
                  <div>
                    <span class="summary-item-name">${item.name}</span>
                    <div style="font-size:10px; color:var(--text-muted);">${item.weightLabel}</div>
                  </div>
                  <div class="summary-item-qty">x${item.qty}</div>
                  <div style="font-weight:700;">₹${item.price * item.qty}</div>
                </div>
              `).join("")}
            </div>

            <!-- Coupon discount -->
            <div class="coupon-section">
              <input type="text" id="checkout-coupon-code" class="coupon-field" placeholder="Enter MEATGOLD20, FRESH100" value="${CART_STATE.activeCoupon ? CART_STATE.activeCoupon.code : ''}">
              <button class="coupon-btn" id="btn-apply-coupon">${CART_STATE.activeCoupon ? 'Remove' : 'Apply'}</button>
            </div>
            <div id="coupon-message" style="font-size:11px; margin-top:-20px; margin-bottom:20px; display:none;"></div>

            <div class="summary-pricing">
              <div class="summary-row">
                <span>Subtotal</span>
                <span>₹${subtotal}</span>
              </div>
              ${discount > 0 ? `
                <div class="summary-row" style="color:var(--accent-gold);">
                  <span>Promo Coupon Discount</span>
                  <span>- ₹${discount}</span>
                </div>
              ` : ''}
              <div class="summary-row">
                <span>Delivery Charges</span>
                <span>${shipping === 0 ? '<span style="color:#25d366; font-weight:700;">FREE</span>' : `₹${shipping}`}</span>
              </div>
              <div class="summary-row total-row">
                <span>Total Amount</span>
                <span class="text-gold">₹${grandTotal}</span>
              </div>
            </div>

            <button class="btn-premium btn-place-order" id="btn-submit-checkout">
              Place Order & Track <i class="fas fa-arrow-right" style="margin-left:10px;"></i>
            </button>
          </div>
        </aside>
      </div>
    `;

    // Handle Coupons Click
    const couponInput = document.querySelector("#checkout-coupon-code");
    const couponBtn = document.querySelector("#btn-apply-coupon");
    const couponMsg = document.querySelector("#coupon-message");

    couponBtn.addEventListener("click", () => {
      if (CART_STATE.activeCoupon) {
        CART_STATE.removeCoupon();
        this.updateHeaderStats();
      } else {
        const code = couponInput.value;
        if (!code) return;
        const res = CART_STATE.applyCoupon(code);
        
        couponMsg.textContent = res.message;
        couponMsg.style.display = "block";
        couponMsg.style.color = res.success ? "#25d366" : "#ff3333";
        
        if (res.success) {
          setTimeout(() => {
            this.updateHeaderStats();
          }, 1000);
        }
      }
    });

    // Handle checkout placing submit
    document.querySelector("#btn-submit-checkout").addEventListener("click", () => {
      const detailsForm = document.querySelector("#checkout-details-form");
      if (!detailsForm.checkValidity()) {
        detailsForm.reportValidity();
        return;
      }

      // Collect data
      const formData = {
        name: document.querySelector("#c-name").value,
        phone: document.querySelector("#c-phone").value,
        address: document.querySelector("#c-address").value,
        city: document.querySelector("#c-city").value,
        pin: document.querySelector("#c-pin").value
      };

      const selectedSlot = document.querySelector("input[name='delivery-slot']:checked").value;
      const paymentMethod = document.querySelector("input[name='payment-method']:checked").value;

      CART_STATE.selectedSlot = selectedSlot;
      CART_STATE.paymentMethod = paymentMethod;

      const orderRes = CART_STATE.submitOrder(formData);

      if (orderRes.success) {
        // Open tracking immediately!
        this.updateHeaderStats();
        this.openOrderTracking(orderRes.order);
      } else {
        alert(orderRes.message);
      }
    });
  },

  // RENDER BLOG RECIPES PAGE
  renderBlogRecipes() {
    const container = document.querySelector("#blog-recipes-grid");
    if (!container) return;

    container.innerHTML = BLOG_POSTS.map(post => `
      <article class="blog-card">
        <div class="blog-img-wrap">
          <img src="${post.image}" alt="${post.title}" class="blog-card-img">
        </div>
        <div class="blog-card-content">
          <div class="blog-meta">
            <span>By ${post.author}</span>
            <span>•</span>
            <span>${post.date}</span>
          </div>
          <h3 class="blog-title">${post.title}</h3>
          <p class="blog-summary">${post.summary}</p>
          <a href="#blog-recipes" class="blog-link">
            Read Recipe Secrets <i class="fas fa-chevron-right"></i>
          </a>
        </div>
      </article>
    `).join("");
  },

  // RENDER FAQs ACCORDION ACCORDINGLY
  initFaqAccordion() {
    document.querySelectorAll(".faq-question-btn").forEach(btn => {
      btn.replaceWith(btn.cloneNode(true)); // remove existing listeners to avoid multiple triggers
    });

    document.querySelectorAll(".faq-question-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const item = e.currentTarget.parentElement;
        const isOpen = item.classList.contains("faq-open");

        document.querySelectorAll(".faq-item").forEach(i => i.classList.remove("faq-open"));

        if (!isOpen) {
          item.classList.add("faq-open");
        }
      });
    });
  },

  // RENDER DELIVERY AREAS
  renderDeliveryAreas() {
    const areas = [
      "Connaught Place", "Saket", "Vasant Kunj", "Dwarka", "Mayur Vihar", 
      "Rajouri Garden", "Noida Sector 62", "Indirapuram", "DLF Phase 3", 
      "Sohna Road", "Rohini", "Karol Bagh", "Greater Kailash", "GK-2",
      "Green Park", "Chanakyapuri", "Defense Colony", "Preet Vihar"
    ];
    const grid = document.querySelector("#delivery-areas-grid");
    if (grid) {
      grid.innerHTML = areas.map(area => `
        <div class="area-card">
          <i class="fas fa-map-marker-alt text-red" style="font-size:20px; margin-bottom:10px; display:inline-block;"></i>
          <div class="area-name">${area}</div>
          <div class="area-status">Active Delivery</div>
        </div>
      `).join("");
    }
  },

  // --- MOCK PRODUCT CARD GENERATION ---
  createProductCardHtml(p) {
    const isWish = CART_STATE.inWishlist(p.id);
    const weightInfo = p.weights[0];
    const firstWeightLabel = weightInfo.label;
    const basePrice = Math.round(p.pricePerUnit * weightInfo.multiplier);

    return `
      <div class="product-card" data-id="${p.id}">
        <div class="product-img-wrapper">
          <span class="badge-premium product-badge">${p.badge}</span>
          <button class="wishlist-toggle ${isWish ? 'active-wish' : ''}" data-product-id="${p.id}">
            <i class="fas fa-heart"></i>
          </button>
          <a href="#product/${p.id}">
            <img src="${p.image}" alt="${p.name}" class="product-card-img">
          </a>
        </div>
        
        <div class="product-card-content">
          <div class="product-rating">
            <i class="fas fa-star"></i>
            <span>${p.rating}</span>
            <span class="product-reviews-num">(${p.reviewsCount})</span>
          </div>
          
          <h3 class="product-card-title">
            <a href="#product/${p.id}">${p.name}</a>
          </h3>
          
          <div class="product-card-details">
            <span><i class="fas fa-truck"></i> ${p.deliveryTime}</span>
            <span><i class="fas fa-pizza-slice"></i> ${p.serving}</span>
          </div>
          
          <div class="weight-selector-wrap">
            <select class="custom-select card-weight-select" data-product-id="${p.id}">
              ${p.weights.map(w => `<option value="${w.label}" data-multiplier="${w.multiplier}">${w.label}</option>`).join("")}
            </select>
          </div>
          
          <div class="product-price-action">
            <div class="price-tag">
              <span class="price-currency">MRP</span>
              <span class="price-num card-dynamic-price">₹${basePrice}</span>
            </div>
            <button class="btn-add-cart btn-card-add" data-product-id="${p.id}">
              Add <i class="fas fa-plus" style="margin-left:5px;"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  attachProductCardEvents(gridElement) {
    if (!gridElement) return;

    // Weight Selector Change event
    gridElement.querySelectorAll(".card-weight-select").forEach(select => {
      select.addEventListener("change", (e) => {
        const prodId = e.target.getAttribute("data-product-id");
        const prod = PRODUCTS.find(p => p.id === prodId);
        if (!prod) return;

        const opt = e.target.options[e.target.selectedIndex];
        const mult = parseFloat(opt.getAttribute("data-multiplier"));
        const card = e.target.closest(".product-card");
        const priceLabel = card.querySelector(".card-dynamic-price");
        
        priceLabel.textContent = `₹${Math.round(prod.pricePerUnit * mult)}`;
      });
    });

    // Add to Cart Button Click
    gridElement.querySelectorAll(".btn-card-add").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const prodId = e.currentTarget.getAttribute("data-product-id");
        const prod = PRODUCTS.find(p => p.id === prodId);
        if (!prod) return;

        const card = e.currentTarget.closest(".product-card");
        const selectedWeight = card.querySelector(".card-weight-select").value;

        CART_STATE.addToCart(prod, selectedWeight, 1);
        this.openCartDrawer();
      });
    });

    // Wishlist Toggle Button Click
    gridElement.querySelectorAll(".wishlist-toggle").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const prodId = e.currentTarget.getAttribute("data-product-id");
        const active = CART_STATE.toggleWishlist(prodId);
        e.currentTarget.classList.toggle("active-wish", active);
      });
    });
  },

  // --- CART DRAWER DRAW ELEMENT ---
  renderCartDrawerItems() {
    const container = document.querySelector("#cart-drawer-list");
    const subtotalLabel = document.querySelector("#cart-drawer-subtotal");
    const countLabel = document.querySelector("#cart-drawer-count");
    
    if (!container) return;

    if (CART_STATE.items.length === 0) {
      container.innerHTML = `
        <div class="empty-cart-state">
          <i class="fas fa-shopping-cart empty-cart-icon"></i>
          <h4>Your butcher basket is empty</h4>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom: 20px;">Add fresh high-quality chicken, mutton, or seafood cuts to begin.</p>
          <button class="btn-premium" onclick="App.navigate('shop'); App.closeCartDrawer();" style="padding: 10px 20px; font-size:12px;">Shop Fresh Stock</button>
        </div>
      `;
      if (subtotalLabel) subtotalLabel.textContent = "₹0";
      if (countLabel) countLabel.textContent = "(0)";
      return;
    }

    if (countLabel) countLabel.textContent = `(${CART_STATE.getCartCount()})`;
    if (subtotalLabel) subtotalLabel.textContent = `₹${CART_STATE.getSubtotal()}`;

    container.innerHTML = CART_STATE.items.map(item => `
      <div class="cart-item-card">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-weight">${item.weightLabel}</div>
          <div class="cart-item-price-qty">
            <span class="cart-item-price">₹${item.price * item.qty}</span>
            <div style="display:flex; align-items:center; gap:10px;">
              <div class="cart-item-controls">
                <button class="qty-btn cart-qty-btn btn-qty-dec" data-id="${item.cartItemId}">-</button>
                <div class="cart-qty-val">${item.qty}</div>
                <button class="qty-btn cart-qty-btn btn-qty-inc" data-id="${item.cartItemId}">+</button>
              </div>
              <button class="btn-remove-item" data-id="${item.cartItemId}">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join("");

    // Wire up events
    container.querySelectorAll(".btn-qty-dec").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const cid = e.target.getAttribute("data-id");
        CART_STATE.updateQuantity(cid, -1);
      });
    });

    container.querySelectorAll(".btn-qty-inc").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const cid = e.target.getAttribute("data-id");
        CART_STATE.updateQuantity(cid, 1);
      });
    });

    container.querySelectorAll(".btn-remove-item").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const cid = e.currentTarget.getAttribute("data-id");
        CART_STATE.removeItem(cid);
      });
    });
  },

  openCartDrawer() {
    document.querySelector("#cart-drawer-overlay").classList.add("open-overlay");
    document.querySelector("#cart-drawer").classList.add("open-drawer");
    this.renderCartDrawerItems();
  },

  closeCartDrawer() {
    document.querySelector("#cart-drawer-overlay").classList.remove("open-overlay");
    document.querySelector("#cart-drawer").classList.remove("open-drawer");
  },

  // --- FLOATING WHATSAPP BUILDER ---
  triggerWhatsAppOrder() {
    if (CART_STATE.items.length === 0) {
      // General greeting if cart is empty
      const text = encodeURIComponent("Hello Antigravity Meats! I would like to enquire about today's fresh farm stock delivery.");
      window.open(`https://wa.me/919473630937?text=${text}`, "_blank");
      return;
    }

    // Build custom order list
    let message = "🥩 *ANTIGRAVITY MEATS - NEW ORDER REQUEST* 🥩\n\n";
    CART_STATE.items.forEach((item, index) => {
      message += `${index + 1}. *${item.name}*\n`;
      message += `   Weight: ${item.weightLabel}\n`;
      message += `   Qty: ${item.qty} | Price: ₹${item.price * item.qty}\n\n`;
    });

    const subtotal = CART_STATE.getSubtotal();
    const discount = CART_STATE.getDiscount();
    const shipping = CART_STATE.getShipping();
    const total = CART_STATE.getGrandTotal();

    message += `*Subtotal:* ₹${subtotal}\n`;
    if (discount > 0) message += `*Coupon Discount:* -₹${discount}\n`;
    message += `*Delivery Charges:* ₹${shipping}\n`;
    message += `*Grand Total:* ₹${total}\n\n`;
    message += `_Delivery Address details to be filled below:_ \nAddress: ____________________\nPhone: 9473630937\n\nThank you!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/919473630937?text=${encoded}`, "_blank");
  },

  // --- LIVE ORDER TRACKING MODULE ---
  openOrderTracking(order = null) {
    if (!order) {
      order = JSON.parse(localStorage.getItem("meat_active_order"));
    }

    if (!order) {
      alert("No active order found to track! Add items to cart and check out first.");
      return;
    }

    const modal = document.querySelector("#modal-overlay");
    const modalBody = modal.querySelector(".modal-body");
    modal.querySelector(".modal-title").textContent = `Order Tracker: ${order.orderId}`;
    
    modal.classList.add("open-modal");

    // Track stages
    const stages = [
      { name: "Ordered", title: "Order Placed", desc: "Fresh selection order received by store manager." },
      { name: "Butchering", title: "Expert Carving & Trim", desc: "Master butcher custom cutting your meat right now." },
      { name: "Hygiene", title: "Triple-Wash & Pack", desc: "Sani-wash processing and UV freshness sealed." },
      { name: "Dispatch", title: "Cold Chain Transit", desc: "Out for delivery under active 0-4°C thermal insulation." },
      { name: "Delivered", title: "Delivered Hot-Freezer", desc: "Hand-delivered fresh to your kitchen doorstep!" }
    ];

    // Determine current index based on elapsed time or random status
    let currentStageIndex = 0;
    
    const renderPipeline = () => {
      modalBody.innerHTML = `
        <div style="text-align:center; margin-bottom: 25px;">
          <h4 style="color:var(--accent-gold);">EXPECTED ARRIVAL: TODAY IN 60 MINS</h4>
          <p style="font-size:12px; color:var(--text-muted); margin-top:5px;">Your delivery professional will contact you at <strong>${order.customer.phone}</strong></p>
        </div>
        
        <div class="track-pipeline">
          ${stages.map((stg, index) => {
            let statusClass = "";
            let iconCode = "<i class='fas fa-circle'></i>";
            
            if (index < currentStageIndex) {
              statusClass = "step-completed";
              iconCode = "<i class='fas fa-check'></i>";
            } else if (index === currentStageIndex) {
              statusClass = "step-active";
              if (index === 0) iconCode = "<i class='fas fa-receipt'></i>";
              else if (index === 1) iconCode = "<i class='fas fa-cut'></i>";
              else if (index === 2) iconCode = "<i class='fas fa-box-open'></i>";
              else if (index === 3) iconCode = "<i class='fas fa-motorcycle'></i>";
              else iconCode = "<i class='fas fa-home'></i>";
            } else {
              if (index === 1) iconCode = "<i class='fas fa-cut'></i>";
              else if (index === 2) iconCode = "<i class='fas fa-box-open'></i>";
              else if (index === 3) iconCode = "<i class='fas fa-motorcycle'></i>";
              else iconCode = "<i class='fas fa-home'></i>";
            }
            
            return `
              <div class="track-step ${statusClass}">
                <div class="track-icon">${iconCode}</div>
                <div class="track-info">
                  <h4 class="track-title">${stg.title}</h4>
                  <p class="track-desc">${stg.desc}</p>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        
        <div style="margin-top:30px; display:grid; grid-template-columns:1fr 1fr; gap:15px;">
          <button class="btn-outline-gold" onclick="App.triggerWhatsAppOrder()" style="padding:10px 0; font-size:11px;">
            <i class="fab fa-whatsapp"></i> Chat with Delivery
          </button>
          <button class="btn-premium" onclick="document.querySelector('#modal-overlay').classList.remove('open-modal');" style="padding:10px 0; font-size:11px;">
            Close Tracker
          </button>
        </div>
      `;
    };

    renderPipeline();

    // Setup active state progress loop
    if (this.trackingInterval) clearInterval(this.trackingInterval);
    this.trackingInterval = setInterval(() => {
      if (currentStageIndex < stages.length - 1) {
        currentStageIndex++;
        renderPipeline();
      } else {
        clearInterval(this.trackingInterval);
      }
    }, 12000); // Progress stage every 12 seconds for visual high-fidelity simulation!
  },

  closeModal() {
    document.querySelector("#modal-overlay").classList.remove("open-modal");
    if (this.trackingInterval) clearInterval(this.trackingInterval);
  },

  // --- AUTOMATED LIVE CHAT WIDGET ---
  initLiveChat() {
    const trigger = document.querySelector("#chat-trigger");
    const panel = document.querySelector("#chat-panel");
    const closeBtn = document.querySelector("#btn-close-chat");
    const chatInput = document.querySelector("#chat-input");
    const btnSend = document.querySelector("#btn-send-chat");
    const chatBody = document.querySelector("#chat-body");

    trigger.addEventListener("click", () => {
      panel.classList.toggle("open-chat");
    });

    closeBtn.addEventListener("click", () => {
      panel.classList.remove("open-chat");
    });

    const appendChatMessage = (text, sender) => {
      const msg = document.createElement("div");
      msg.className = `chat-msg ${sender === 'bot' ? 'msg-bot' : 'msg-user'}`;
      msg.textContent = text;
      chatBody.appendChild(msg);
      chatBody.scrollTop = chatBody.scrollHeight;
    };

    const processBotReply = (userText) => {
      const q = userText.toLowerCase();
      let reply = "I am the Antigravity Meats butler bot. How can I assist you with your premium meat cravings today?";
      
      if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
        reply = "Hello! Savor the luxury of premium meats today. How can I help you choose?";
      } else if (q.includes("fresh") || q.includes("hygiene") || q.includes("quality")) {
        reply = "Our meats undergo 21 rigorous quality checks, are hand-cut by master butchers, and are dispatched in sanitised temperature-controlled (0-4°C) vans. Guaranteed fresh!";
      } else if (q.includes("delivery") || q.includes("shipping") || q.includes("time")) {
        reply = "We offer same-day express delivery in 90 minutes. Delivery is FREE for orders above ₹1000, and flat ₹50 otherwise.";
      } else if (q.includes("mutton") || q.includes("lamb")) {
        reply = "Our pasture-raised Royal Mutton French Racks and Curry Cuts are extremely tender, lean, and highly recommended for luxury dining.";
      } else if (q.includes("salmon") || q.includes("fish") || q.includes("seafood")) {
        reply = "We stock Sashimi-grade Norwegian Salmon and colossal cleaned Tiger Prawns caught daily and imported under active chilling.";
      } else if (q.includes("coupon") || q.includes("offer") || q.includes("discount")) {
        reply = "Use coupon 'MEATGOLD20' for 20% off your first order! Or 'FRESH100' for free delivery on any order size.";
      }

      setTimeout(() => {
        appendChatMessage(reply, 'bot');
      }, 1000);
    };

    const sendMessage = () => {
      const val = chatInput.value.trim();
      if (!val) return;
      
      appendChatMessage(val, 'user');
      chatInput.value = "";
      
      processBotReply(val);
    };

    btnSend.addEventListener("click", sendMessage);
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") sendMessage();
    });
  },

  // --- NEWSLETTER INTEGRATION ---
  initNewsletter() {
    const form = document.querySelector("#newsletter-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector(".newsletter-input");
      if (!input.value) return;

      alert(`Thank you for subscribing! Exquisite gourmet recipes and member-only gold discounts will be sent to ${input.value} shortly.`);
      input.value = "";
    });
  },

  // --- CAROUSEL SLIDER CONTROLS ---
  initTestimonialsCarousel() {
    const slider = document.querySelector("#testimonial-slider");
    const dotsContainer = document.querySelector("#carousel-dots");
    
    if (!slider || !dotsContainer) return;

    const slides = slider.querySelectorAll(".testimonial-slide");
    dotsContainer.innerHTML = Array.from({ length: slides.length }).map((_, index) => `
      <div class="carousel-dot ${index === 0 ? 'active-dot' : ''}" data-index="${index}"></div>
    `).join("");

    const dots = dotsContainer.querySelectorAll(".carousel-dot");
    
    const showSlide = (index) => {
      slider.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach(d => d.classList.remove("active-dot"));
      dots[index].classList.add("active-dot");
      this.currentTestimonialIndex = index;
    };

    dots.forEach(dot => {
      dot.addEventListener("click", (e) => {
        const idx = parseInt(e.currentTarget.getAttribute("data-index"));
        showSlide(idx);
      });
    });

    if (this.testimonialInterval) clearInterval(this.testimonialInterval);
    this.testimonialInterval = setInterval(() => {
      let next = this.currentTestimonialIndex + 1;
      if (next >= slides.length) next = 0;
      showSlide(next);
    }, 6000);
  },

  // --- REGISTER GLOBAL NAV CLICK EVENTS ---
  registerEventListeners() {
    // Header Links
    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", (e) => {
        const href = e.currentTarget.getAttribute("href");
        if (href.startsWith("#")) {
          e.preventDefault();
          const target = href.substring(1);
          window.location.hash = target;
        }
      });
    });

    // Logo Click
    document.querySelector(".logo").addEventListener("click", (e) => {
      e.preventDefault();
      window.location.hash = "home";
    });

    // Cart Button clicks
    document.querySelector("#btn-nav-cart").addEventListener("click", () => {
      this.openCartDrawer();
    });

    document.querySelector("#cart-drawer-overlay").addEventListener("click", () => {
      this.closeCartDrawer();
    });

    document.querySelector("#btn-close-drawer").addEventListener("click", () => {
      this.closeCartDrawer();
    });

    document.querySelector("#btn-cart-drawer-checkout").addEventListener("click", () => {
      this.closeCartDrawer();
      window.location.hash = "cart-checkout";
    });

    // WhatsApp Floating Button
    document.querySelector("#whatsapp-float-btn").addEventListener("click", () => {
      this.triggerWhatsAppOrder();
    });

    // Modal Close Button
    document.querySelector("#btn-close-modal").addEventListener("click", () => {
      this.closeModal();
    });
    
    document.querySelector("#modal-overlay").addEventListener("click", (e) => {
      if (e.target.id === "modal-overlay") this.closeModal();
    });

    // Tracking Button click
    document.querySelector("#btn-nav-tracking").addEventListener("click", () => {
      this.openOrderTracking();
    });
  }
};
