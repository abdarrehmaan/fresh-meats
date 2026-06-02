// Antigravity Meats - Cart & Checkout State Management

const CART_STATE = {
  items: JSON.parse(localStorage.getItem('meat_cart')) || [],
  wishlist: JSON.parse(localStorage.getItem('meat_wishlist')) || [],
  activeCoupon: null,
  deliveryCharge: 50,
  selectedSlot: null,
  paymentMethod: "cod",
  
  // COUPONS DATABASE
  coupons: {
    "MEATGOLD20": { type: "percent", value: 20, description: "20% Off your total order" },
    "FRESH100": { type: "free_delivery", value: 50, description: "Free Delivery on your order" },
    "FIRSTORDER": { type: "flat", value: 150, description: "Flat ₹150 Off on orders above ₹800", minSubtotal: 800 }
  },

  save() {
    localStorage.setItem('meat_cart', JSON.stringify(this.items));
    localStorage.setItem('meat_wishlist', JSON.stringify(this.wishlist));
    // Trigger dynamic updates
    if (window.updateUI) {
      window.updateUI();
    }
  },

  // --- WISHLIST MANAGEMENT ---
  toggleWishlist(productId) {
    const index = this.wishlist.indexOf(productId);
    if (index === -1) {
      this.wishlist.push(productId);
    } else {
      this.wishlist.splice(index, 1);
    }
    this.save();
    return this.wishlist.includes(productId);
  },

  inWishlist(productId) {
    return this.wishlist.includes(productId);
  },

  // --- CART MANAGEMENT ---
  addToCart(product, weightLabel, qty = 1) {
    // Find weight info
    const weightInfo = product.weights.find(w => w.label === weightLabel) || product.weights[0];
    const price = Math.round(product.pricePerUnit * weightInfo.multiplier);
    
    // Unique identifier for item + weight combination
    const cartItemId = `${product.id}-${weightLabel}`;
    
    const existingItem = this.items.find(item => item.cartItemId === cartItemId);
    
    if (existingItem) {
      existingItem.qty += qty;
    } else {
      this.items.push({
        cartItemId: cartItemId,
        id: product.id,
        name: product.name,
        category: product.category,
        image: product.image,
        weightLabel: weightLabel,
        price: price,
        qty: qty
      });
    }
    this.save();
  },

  updateQuantity(cartItemId, delta) {
    const item = this.items.find(item => item.cartItemId === cartItemId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        this.items = this.items.filter(i => i.cartItemId !== cartItemId);
      }
      this.save();
    }
  },

  removeItem(cartItemId) {
    this.items = this.items.filter(i => i.cartItemId !== cartItemId);
    this.save();
  },

  // --- COUPON ACTIONS ---
  applyCoupon(code) {
    const cleanCode = code.trim().toUpperCase();
    const coupon = this.coupons[cleanCode];
    
    if (!coupon) {
      return { success: false, message: "Invalid coupon code!" };
    }
    
    const subtotal = this.getSubtotal();
    if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
      return { success: false, message: `Minimum subtotal for this coupon is ₹${coupon.minSubtotal}` };
    }
    
    this.activeCoupon = {
      code: cleanCode,
      ...coupon
    };
    
    this.save();
    return { success: true, message: `Coupon '${cleanCode}' applied successfully!` };
  },

  removeCoupon() {
    this.activeCoupon = null;
    this.save();
  },

  // --- CALCULATION HELPER ---
  getSubtotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  },

  getDiscount() {
    if (!this.activeCoupon) return 0;
    const subtotal = this.getSubtotal();
    
    if (this.activeCoupon.type === "percent") {
      return Math.round(subtotal * (this.activeCoupon.value / 100));
    } else if (this.activeCoupon.type === "free_delivery") {
      return 0; // free delivery handled in shipping charge
    } else if (this.activeCoupon.type === "flat") {
      return this.activeCoupon.value;
    }
    return 0;
  },

  getShipping() {
    if (this.items.length === 0) return 0;
    if (this.activeCoupon && this.activeCoupon.type === "free_delivery") return 0;
    const subtotal = this.getSubtotal();
    if (subtotal >= 1000) return 0; // Free delivery for orders >= ₹1000
    return this.deliveryCharge;
  },

  getGrandTotal() {
    const subtotal = this.getSubtotal();
    const discount = this.getDiscount();
    const shipping = this.getShipping();
    return Math.max(0, subtotal - discount + shipping);
  },

  getCartCount() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  },

  // --- CHECKOUT SUBMISSION ---
  submitOrder(formData) {
    if (this.items.length === 0) {
      return { success: false, message: "Your cart is empty!" };
    }
    
    const subtotal = this.getSubtotal();
    const discount = this.getDiscount();
    const shipping = this.getShipping();
    const total = this.getGrandTotal();
    
    const orderId = "AGM-" + Math.floor(100000 + Math.random() * 900000);
    
    const orderDetails = {
      orderId: orderId,
      items: [...this.items],
      subtotal: subtotal,
      discount: discount,
      shipping: shipping,
      total: total,
      coupon: this.activeCoupon ? this.activeCoupon.code : null,
      deliverySlot: this.selectedSlot || "Immediate Delivery",
      paymentMethod: this.paymentMethod,
      customer: formData,
      timestamp: new Date().toISOString(),
      status: "Ordered"
    };

    // Store in active tracking order
    localStorage.setItem("meat_active_order", JSON.stringify(orderDetails));
    
    // Archive order list
    const orderHistory = JSON.parse(localStorage.getItem("meat_order_history")) || [];
    orderHistory.push(orderDetails);
    localStorage.setItem("meat_order_history", JSON.stringify(orderHistory));

    // Clear cart
    this.items = [];
    this.activeCoupon = null;
    this.selectedSlot = null;
    this.save();
    
    return { success: true, orderId: orderId, order: orderDetails };
  }
};
