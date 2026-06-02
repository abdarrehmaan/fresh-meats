// Antigravity Meats - Premium E-Commerce Product Database

const PRODUCTS = [
  // --- MUTTON ---
  {
    id: "mutton-french-rack",
    name: "Premium Lamb French Racks",
    category: "mutton",
    image: "assets/images/fresh_mutton.png",
    pricePerUnit: 1249,
    rating: 4.9,
    reviewsCount: 184,
    badge: "Chef's Choice",
    bestSeller: true,
    description: "Extra tender and juicy French-cut mutton ribs, bone-in and expertly trimmed of excess fat by our master butchers. Sourced from organic pastures, vacuum sealed for peak freshness. Ideal for premium roasting or pan-searing with butter, garlic, and rosemary.",
    features: ["Grass-fed lamb", "Antibiotic & hormone free", "Hygienically hand-cut", "Vacuum packed"],
    weights: [
      { label: "400g (4-5 ribs)", value: 400, multiplier: 1.0 },
      { label: "800g (8-10 ribs)", value: 800, multiplier: 1.9 }
    ],
    nutrition: {
      protein: "21g",
      fat: "14g",
      carbs: "0g",
      calories: "210 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 2-3",
    stock: 8,
    reviews: [
      { user: "Rajesh K.", rating: 5, date: "May 28, 2026", comment: "Absolutely phenomenal quality! Tastes like a 5-star restaurant meal. Perfectly cut and extremely fresh." },
      { user: "Sarah M.", rating: 5, date: "May 25, 2026", comment: "So soft and tender. The butchering is top notch, no excess fat, just pure clean rack. Highly recommended!" }
    ]
  },
  {
    id: "mutton-curry-cut",
    name: "Royal Mutton Curry Cut (Bone-in)",
    category: "mutton",
    image: "assets/images/fresh_mutton.png",
    pricePerUnit: 589,
    rating: 4.8,
    reviewsCount: 412,
    badge: "Best Seller",
    bestSeller: true,
    description: "Perfect bite-sized pieces of premium mutton (combination of neck, shoulder, and ribs) ideal for slow-cooked traditional curries, biryanis, and stews. Extremely juicy, absorbing spices perfectly.",
    features: ["Premium pasture-raised mutton", "Juicy bone-in cuts", "Strict quality check", "Never frozen"],
    weights: [
      { label: "500g", value: 500, multiplier: 1.0 },
      { label: "1kg", value: 1000, multiplier: 1.95 }
    ],
    nutrition: {
      protein: "19g",
      fat: "11g",
      carbs: "0g",
      calories: "175 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 3-4",
    stock: 25,
    reviews: [
      { user: "Amit S.", rating: 5, date: "May 29, 2026", comment: "Excellent cut! Very little wastage, very clean and cooked up tender in my slow cooker." }
    ]
  },
  {
    id: "mutton-boneless-shoulder",
    name: "Tender Mutton Boneless - Shoulder Cut",
    category: "mutton",
    image: "assets/images/fresh_mutton.png",
    pricePerUnit: 849,
    rating: 4.7,
    reviewsCount: 156,
    badge: "Premium Quality",
    bestSeller: false,
    description: "Premium boneless cuts taken from the shoulder region. Very lean, finely marbled, and incredibly tender. Perfect for skewers, tikka, or rich, velvety gravies.",
    features: ["100% boneless shoulder", "Extremely lean", "Freshness sealed", "Zero antibiotics"],
    weights: [
      { label: "500g", value: 500, multiplier: 1.0 },
      { label: "1kg", value: 1000, multiplier: 1.9 }
    ],
    nutrition: {
      protein: "22g",
      fat: "9g",
      carbs: "0g",
      calories: "168 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 3",
    stock: 12,
    reviews: [
      { user: "Vikram R.", rating: 5, date: "May 20, 2026", comment: "Extremely clean boneless meat. Very soft and juicy after making kababs." }
    ]
  },

  // --- CHICKEN ---
  {
    id: "chicken-breast-boneless",
    name: "Organic Chicken Breast - Boneless",
    category: "chicken",
    image: "assets/images/fresh_chicken.png",
    pricePerUnit: 289,
    rating: 4.9,
    reviewsCount: 789,
    badge: "Gym Special",
    bestSeller: true,
    description: "Super lean, high-protein chicken breast fillets. Skinless and completely boneless, trimmed perfectly. Perfect for fitness enthusiasts, meal-prep, grilling, or salad toppings.",
    features: ["100% organic feed", "Antibiotic residue free", "Zero moisture retention", "Lean & high protein"],
    weights: [
      { label: "500g (3-4 fillets)", value: 500, multiplier: 1.0 },
      { label: "1kg (7-8 fillets)", value: 1000, multiplier: 1.9 }
    ],
    nutrition: {
      protein: "31g",
      fat: "3.6g",
      carbs: "0g",
      calories: "165 kcal"
    },
    deliveryTime: "Today in 60 Mins",
    serving: "Serves 2-3",
    stock: 50,
    reviews: [
      { user: "Divya N.", rating: 5, date: "May 30, 2026", comment: "So fresh! No chemical smell like supermarket chicken. Super tender when grilled." },
      { user: "Anil P.", rating: 5, date: "May 29, 2026", comment: "Excellent product, high protein, clean cuts. Ordered daily." }
    ]
  },
  {
    id: "chicken-drumsticks",
    name: "Tender Chicken Drumsticks (Skinless)",
    category: "chicken",
    image: "assets/images/fresh_chicken.png",
    pricePerUnit: 249,
    rating: 4.8,
    reviewsCount: 320,
    badge: "Party Favourite",
    bestSeller: false,
    description: "Juicy, fleshy drumsticks cut from the lower leg. Cleaned, deskinned, and ready to be loaded with spices. Highly succulent and ideal for roasting, tandoori baking, or curries.",
    features: ["Antibiotic residue-free", "Succulent dark meat", "Precision skinned", "Clean room packed"],
    weights: [
      { label: "500g (5-6 pcs)", value: 500, multiplier: 1.0 },
      { label: "1kg (10-12 pcs)", value: 1000, multiplier: 1.95 }
    ],
    nutrition: {
      protein: "24g",
      fat: "8.2g",
      carbs: "0g",
      calories: "172 kcal"
    },
    deliveryTime: "Today in 60 Mins",
    serving: "Serves 2-3",
    stock: 35,
    reviews: [
      { user: "Meera R.", rating: 5, date: "May 27, 2026", comment: "Perfect size and very clean. My family loved the tandoori drumsticks I made." }
    ]
  },
  {
    id: "chicken-whole",
    name: "Premium Whole Chicken (With Skin)",
    category: "chicken",
    image: "assets/images/fresh_chicken.png",
    pricePerUnit: 349,
    rating: 4.7,
    reviewsCount: 112,
    badge: "Weekend Roast",
    bestSeller: false,
    description: "Fully dressed whole chicken with skin, retaining natural moisture and fat. The perfect option for Sunday family roasts, rotisserie, or baking with aromatic spices.",
    features: ["Dressed whole bird", "Crispy skin when roasted", "Farm-fresh daily", "Hygienic processing"],
    weights: [
      { label: "1.1kg - 1.3kg", value: 1200, multiplier: 1.0 }
    ],
    nutrition: {
      protein: "20g",
      fat: "11g",
      carbs: "0g",
      calories: "190 kcal"
    },
    deliveryTime: "Today in 60 Mins",
    serving: "Serves 4-5",
    stock: 15,
    reviews: [
      { user: "Sanjay D.", rating: 5, date: "May 22, 2026", comment: "A perfect roast chicken! Kept skin crispy, meat inside was amazingly juicy." }
    ]
  },

  // --- FISH ---
  {
    id: "salmon-fillet-premium",
    name: "Norwegian Salmon Fillet (Skin-On)",
    category: "fish",
    image: "assets/images/fresh_fish.png",
    pricePerUnit: 1499,
    rating: 4.9,
    reviewsCount: 215,
    badge: "Imported Luxury",
    bestSeller: true,
    description: "Premium sashimi-grade Norwegian Atlantic Salmon fillet. Rich in Omega-3 fatty acids, vibrant pink-orange color, with gorgeous marbling. Skin-on to help lock in juices during pan-searing.",
    features: ["Sashimi Grade", "High Omega-3 fats", "Cold-chain imported", "Boneless clean fillet"],
    weights: [
      { label: "250g (1 pack)", value: 250, multiplier: 1.0 },
      { label: "500g (2 packs)", value: 500, multiplier: 1.95 }
    ],
    nutrition: {
      protein: "22g",
      fat: "13g",
      carbs: "0g",
      calories: "208 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 1-2",
    stock: 10,
    reviews: [
      { user: "Nikhil T.", rating: 5, date: "May 31, 2026", comment: "Unbelievable quality, fresh as if caught today. Melts in the mouth when seared." },
      { user: "Preeti V.", rating: 5, date: "May 29, 2026", comment: "Stunning color, absolutely fresh, and zero fishy smell. The gold standard for salmon." }
    ]
  },
  {
    id: "seabass-fillet",
    name: "Fresh Seabass (Basa) Fillet - Boneless",
    category: "fish",
    image: "assets/images/fresh_fish.png",
    pricePerUnit: 449,
    rating: 4.6,
    reviewsCount: 198,
    badge: "Daily Catch",
    bestSeller: false,
    description: "Extremely delicate, white-fleshed fresh Seabass fillets. Mild sweet flavor with a firm texture, cleaned and boneless. Perfect for pan-frying, steaming, or light fish curries.",
    features: ["Daily fresh catch", "Hand-filleted carefully", "Extremely clean", "No preservatives"],
    weights: [
      { label: "400g", value: 400, multiplier: 1.0 }
    ],
    nutrition: {
      protein: "19g",
      fat: "2.5g",
      carbs: "0g",
      calories: "98 kcal"
    },
    deliveryTime: "Today in 90 Mins",
    serving: "Serves 2",
    stock: 20,
    reviews: [
      { user: "Karan G.", rating: 5, date: "May 26, 2026", comment: "Super fresh, perfectly cut, and clean. No mud taste at all. Very soft fish." }
    ]
  },

  // --- SEAFOOD ---
  {
    id: "jumbo-tiger-prawns",
    name: "Premium Jumbo Tiger Prawns (Cleaned)",
    category: "seafood",
    image: "assets/images/fresh_fish.png",
    pricePerUnit: 799,
    rating: 4.8,
    reviewsCount: 286,
    badge: "Exotic Fresh",
    bestSeller: true,
    description: "Colossal, juicy Tiger Prawns. Fully deshelled, deveined, with tail-on for elegant presentation. Crunchy texture and sweet taste. Ideal for garlic butter grills, prawn tempura, or rich malai curries.",
    features: ["Deveined & deshelled", "Jumbo sized", "Chemical-free catch", "Tail-on for presentation"],
    weights: [
      { label: "300g (12-15 pcs)", value: 300, multiplier: 1.0 },
      { label: "600g (24-30 pcs)", value: 600, multiplier: 1.9 }
    ],
    nutrition: {
      protein: "24g",
      fat: "1.2g",
      carbs: "0.2g",
      calories: "99 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 2-3",
    stock: 14,
    reviews: [
      { user: "Aishwarya S.", rating: 5, date: "May 30, 2026", comment: "So sweet and crunchy! Cleaned exceptionally well. Zero grit, will buy again." }
    ]
  },

  // --- READY TO COOK ---
  {
    id: "mutton-seekh-kebab",
    name: "Gourmet Mutton Seekh Kebabs",
    category: "ready-to-cook",
    image: "assets/images/fresh_mutton.png",
    pricePerUnit: 399,
    rating: 4.8,
    reviewsCount: 310,
    badge: "Quick Cook",
    bestSeller: true,
    description: "Finely minced premium mutton blended with fresh green chillies, coriander, and royal Awadhi spices. Ready to be pan-fried or grilled in just 8 minutes. Incredibly moist and aromatic.",
    features: ["Ready in 8 minutes", "No artificial colors", "Authentic Awadhi recipe", "Melt-in-mouth texture"],
    weights: [
      { label: "4 pieces (250g)", value: 250, multiplier: 1.0 },
      { label: "8 pieces (500g)", value: 500, multiplier: 1.9 }
    ],
    nutrition: {
      protein: "18g",
      fat: "16g",
      carbs: "2g",
      calories: "220 kcal"
    },
    deliveryTime: "Today in 60 Mins",
    serving: "Serves 2",
    stock: 40,
    reviews: [
      { user: "Rohan M.", rating: 5, date: "May 28, 2026", comment: "Better than my local kebab joint. Super quick to pan fry. Golden exterior, soft interior." }
    ]
  },
  {
    id: "peri-peri-wings",
    name: "Marinated Peri-Peri Chicken Wings",
    category: "ready-to-cook",
    image: "assets/images/fresh_chicken.png",
    pricePerUnit: 229,
    rating: 4.6,
    reviewsCount: 178,
    badge: "Spicy & Hot",
    bestSeller: false,
    description: "Juicy chicken wings marinated in a fiery, tangy peri-peri pepper sauce with citrus tones. Bake, air-fry, or grill them to get an ultra-crispy, spicy finger-licking snack.",
    features: ["Pre-marinated perfectly", "Fiery spice level", "Ready in 15 mins (Air Fry)", "No MSG"],
    weights: [
      { label: "350g (8-10 wings)", value: 350, multiplier: 1.0 }
    ],
    nutrition: {
      protein: "18g",
      fat: "12g",
      carbs: "1.5g",
      calories: "186 kcal"
    },
    deliveryTime: "Today in 60 Mins",
    serving: "Serves 2",
    stock: 30,
    reviews: [
      { user: "Deepak J.", rating: 4, date: "May 24, 2026", comment: "Great kick of heat! Loved them in the air fryer. Super crispy and juicy." }
    ]
  },

  // --- PREMIUM CUTS ---
  {
    id: "dry-aged-ribeye",
    name: "Dry-Aged Wagyu Ribeye Steak",
    category: "premium-cuts",
    image: "assets/images/hero_meats.png",
    pricePerUnit: 3499,
    rating: 5.0,
    reviewsCount: 94,
    badge: "Rare Selection",
    bestSeller: true,
    description: "The absolute crown jewel of steaks. A5 Wagyu ribeye steak, dry-aged for 28 days to concentrate its beefy umami flavor and tenderize the muscle fibers. Intensely marbled with a buttery, melt-in-mouth texture that is second to none.",
    features: ["A5 Wagyu Grading", "28-day dry aged", "Maximum marbling score", "Unmatched buttery taste"],
    weights: [
      { label: "350g (1 Steak)", value: 350, multiplier: 1.0 }
    ],
    nutrition: {
      protein: "24g",
      fat: "28g",
      carbs: "0g",
      calories: "348 kcal"
    },
    deliveryTime: "90 Mins Delivery",
    serving: "Serves 1-2",
    stock: 5,
    reviews: [
      { user: "Dr. Aditya", rating: 5, date: "June 01, 2026", comment: "Magnificent. The marbling is art. It cooked like butter on my cast iron. A gourmet experience at home!" },
      { user: "Tina R.", rating: 5, date: "May 28, 2026", comment: "Expensive but absolutely worth every single rupee. A heavenly culinary highlight!" }
    ]
  }
];

// Helper database categories
const CATEGORIES = [
  { id: "all", name: "All Products", count: PRODUCTS.length },
  { id: "mutton", name: "Fresh Mutton", count: PRODUCTS.filter(p => p.category === "mutton").length },
  { id: "chicken", name: "Chicken", count: PRODUCTS.filter(p => p.category === "chicken").length },
  { id: "fish", name: "Fresh Fish", count: PRODUCTS.filter(p => p.category === "fish").length },
  { id: "seafood", name: "Seafood", count: PRODUCTS.filter(p => p.category === "seafood").length },
  { id: "ready-to-cook", name: "Ready-to-Cook", count: PRODUCTS.filter(p => p.category === "ready-to-cook").length },
  { id: "premium-cuts", name: "Premium Cuts", count: PRODUCTS.filter(p => p.category === "premium-cuts").length }
];

// Mock blog data
const BLOG_POSTS = [
  {
    id: "wagyu-searing-guide",
    title: "How to Cook the Perfect Ribeye Steak at Home",
    summary: "Learn the secrets of restaurant-style pan searing, butter basting, and achieving the ultimate crust on your premium dry-aged Wagyu ribeye.",
    image: "assets/images/hero_meats.png",
    author: "Chef Antoine",
    readTime: "5 min read",
    date: "May 25, 2026"
  },
  {
    id: "mutton-biryani-secrets",
    title: "Secrets to Incredibly Tender Mutton in Biryani",
    summary: "From marination techniques to controlling heat, our butchery experts explain how to ensure your Royal Mutton cuts melt in the mouth.",
    image: "assets/images/fresh_mutton.png",
    author: "Butcher Master Salim",
    readTime: "7 min read",
    date: "May 18, 2026"
  },
  {
    id: "crispy-salmon-skin",
    title: "How to Get Crispy Salmon Skin Every Single Time",
    summary: "Avoid soggy fish skin with this simple moisture-drawing chef technique. Perfect for our skin-on Norwegian salmon fillets.",
    image: "assets/images/fresh_fish.png",
    author: "Chef Antoine",
    readTime: "4 min read",
    date: "May 10, 2026"
  }
];
