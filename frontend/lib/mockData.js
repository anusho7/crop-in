// lib/mockData.js
export const farmers = [
  { id: "f1", name: "Raju Reddy", farm: "Raju's Farm", village: "Shamirpet", phone: "9876500001" },
  { id: "f2", name: "Lakshmi Devi", farm: "Lakshmi Farms", village: "Chevella", phone: "9876500002" },
  { id: "f3", name: "Suresh Goud", farm: "Goud Dairy", village: "Moinabad", phone: "9876500003" },
];

export const products = [
  // Vegetables (13)
  { id: "p1", name: "Tomatoes", category: "Vegetables", price: 38, mrp: 48, unit: "kg", weight: "1 kg", farmerId: "f1", image: "/images/tomatoes.jpg", stockKg: 240 },
  { id: "p2", name: "Onions", category: "Vegetables", price: 32, mrp: 42, unit: "kg", weight: "1 kg", farmerId: "f1", image: "/images/onions.jpg", stockKg: 500 },
  { id: "p8", name: "Potatoes", category: "Vegetables", price: 30, mrp: 40, unit: "kg", weight: "1 kg", farmerId: "f1", image: "/images/potatoes.jpg", stockKg: 420 },
  { id: "p9", name: "Fresh Carrots", category: "Vegetables", price: 34, mrp: 44, unit: "kg", weight: "500 g", farmerId: "f1", image: "/images/carrots.jpg", stockKg: 140 },
  { id: "p10", name: "Cucumber", category: "Vegetables", price: 24, mrp: 32, unit: "kg", weight: "500 g", farmerId: "f1", image: "/images/cucumber.jpg", stockKg: 110 },
  { id: "p11", name: "Capsicum", category: "Vegetables", price: 42, mrp: 56, unit: "kg", weight: "500 g", farmerId: "f1", image: "/images/capsicum.jpg", stockKg: 85 },
  { id: "p12", name: "Cauliflower", category: "Vegetables", price: 38, mrp: 50, unit: "pc", weight: "1 pc (600 g)", farmerId: "f1", image: "/images/cauliflower.jpg", stockKg: 70 },
  { id: "p13", name: "Broccoli", category: "Vegetables", price: 58, mrp: 75, unit: "pc", weight: "250 g", farmerId: "f2", image: "/images/broccoli.jpg", stockKg: 55 },
  { id: "p14", name: "Garlic", category: "Vegetables", price: 48, mrp: 62, unit: "kg", weight: "250 g", farmerId: "f1", image: "/images/garlic.jpg", stockKg: 95 },
  { id: "p15", name: "Fresh Ginger", category: "Vegetables", price: 36, mrp: 48, unit: "kg", weight: "250 g", farmerId: "f1", image: "/images/ginger.jpg", stockKg: 80 },
  { id: "p16", name: "Green Chillies", category: "Vegetables", price: 16, mrp: 22, unit: "kg", weight: "100 g", farmerId: "f1", image: "/images/chillies.jpg", stockKg: 60 },
  { id: "p17", name: "Brinjal (Eggplant)", category: "Vegetables", price: 28, mrp: 38, unit: "kg", weight: "500 g", farmerId: "f1", image: "/images/brinjal.jpg", stockKg: 105 },
  { id: "p35", name: "Fresh Lemon", category: "Vegetables", price: 22, mrp: 30, unit: "pack", weight: "4 pcs", farmerId: "f2", image: "/images/lemon.jpg", stockKg: 90 },

  // Fruits (8)
  { id: "p5", name: "Mangoes", category: "Fruits", price: 140, mrp: 180, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/mangoes.jpg", stockKg: 180 },
  { id: "p6", name: "Bananas", category: "Fruits", price: 55, mrp: 70, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/bananas.jpg", stockKg: 150 },
  { id: "p18", name: "Red Apples", category: "Fruits", price: 129, mrp: 165, unit: "pack", weight: "4 pcs (~600 g)", farmerId: "f2", image: "/images/apples.jpg", stockKg: 110 },
  { id: "p19", name: "Sweet Oranges", category: "Fruits", price: 88, mrp: 115, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/oranges.jpg", stockKg: 130 },
  { id: "p20", name: "Green Grapes", category: "Fruits", price: 68, mrp: 90, unit: "kg", weight: "500 g", farmerId: "f2", image: "/images/grapes.jpg", stockKg: 95 },
  { id: "p21", name: "Watermelon", category: "Fruits", price: 65, mrp: 88, unit: "pc", weight: "1 pc (~2.5 kg)", farmerId: "f2", image: "/images/watermelon.jpg", stockKg: 160 },
  { id: "p22", name: "Fresh Papaya", category: "Fruits", price: 52, mrp: 68, unit: "pc", weight: "1 pc (~1 kg)", farmerId: "f2", image: "/images/papaya.jpg", stockKg: 90 },
  { id: "p23", name: "Pomegranate", category: "Fruits", price: 94, mrp: 125, unit: "kg", weight: "500 g", farmerId: "f2", image: "/images/pomegranate.jpg", stockKg: 75 },

  // Leafy Greens (4)
  { id: "p3", name: "Spinach", category: "Leafy Greens", price: 24, mrp: 32, unit: "bunch", weight: "250 g", farmerId: "f2", image: "/images/spinach.jpg", stockKg: 45 },
  { id: "p24", name: "Fresh Coriander", category: "Leafy Greens", price: 14, mrp: 20, unit: "bunch", weight: "100 g", farmerId: "f2", image: "/images/coriander.jpg", stockKg: 40 },
  { id: "p25", name: "Fresh Mint Leaves", category: "Leafy Greens", price: 15, mrp: 22, unit: "bunch", weight: "100 g", farmerId: "f2", image: "/images/mint.jpg", stockKg: 35 },
  { id: "p26", name: "Green Cabbage", category: "Leafy Greens", price: 30, mrp: 40, unit: "pc", weight: "1 pc (~700 g)", farmerId: "f2", image: "/images/cabbage.jpg", stockKg: 95 },

  // Dairy & Eggs (5)
  { id: "p4", name: "Farm Milk", category: "Dairy", price: 68, mrp: 82, unit: "L", weight: "1 L", farmerId: "f3", image: "/images/milk.jpg", stockKg: 120 },
  { id: "p27", name: "Fresh Curd (Dahi)", category: "Dairy", price: 42, mrp: 52, unit: "pack", weight: "500 g", farmerId: "f3", image: "/images/curd.jpg", stockKg: 85 },
  { id: "p28", name: "Malai Paneer", category: "Dairy", price: 92, mrp: 115, unit: "pack", weight: "200 g", farmerId: "f3", image: "/images/paneer.jpg", stockKg: 60 },
  { id: "p29", name: "Farm Fresh Eggs", category: "Dairy", price: 48, mrp: 60, unit: "pack", weight: "6 pcs", farmerId: "f3", image: "/images/eggs.jpg", stockKg: 100 },
  { id: "p30", name: "Fresh Butter", category: "Dairy", price: 58, mrp: 70, unit: "pack", weight: "100 g", farmerId: "f3", image: "/images/butter.jpg", stockKg: 50 },

  // Grains & Staples (5)
  { id: "p7", name: "Sona Masoori Rice", category: "Grains", price: 62, mrp: 78, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/rice.jpg", stockKg: 800 },
  { id: "p31", name: "Whole Wheat Atta", category: "Grains", price: 54, mrp: 68, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/atta.jpg", stockKg: 450 },
  { id: "p32", name: "Toor Dal", category: "Grains", price: 84, mrp: 108, unit: "pack", weight: "500 g", farmerId: "f2", image: "/images/toordal.jpg", stockKg: 260 },
  { id: "p33", name: "Basmati Rice", category: "Grains", price: 115, mrp: 145, unit: "kg", weight: "1 kg", farmerId: "f2", image: "/images/basmati.jpg", stockKg: 320 },
  { id: "p34", name: "Raw Peanuts", category: "Grains", price: 72, mrp: 92, unit: "pack", weight: "500 g", farmerId: "f1", image: "/images/peanuts.jpg", stockKg: 180 },
];

export const truckRoute = {
  id: "TS-09-TR-4421",
  driver: "Imran Khan",
  vehicle: "TS 09 TR 4421",
  stops: [
    { id: "s1", farmerId: "f1", eta: "05:30", distanceKm: 6.2, weightKg: 50, amount: 1780, otp: "4829", status: "pending",
      demand: [{ name: "Tomatoes", oneTimeKg: 20, weeklyKg: 10 }, { name: "Onions", oneTimeKg: 15, weeklyKg: 5 }] },
    { id: "s2", farmerId: "f2", eta: "06:15", distanceKm: 11.5, weightKg: 45, amount: 4425, otp: "7316", status: "pending",
      demand: [{ name: "Spinach", oneTimeKg: 5, weeklyKg: 5 }, { name: "Mangoes", oneTimeKg: 15, weeklyKg: 5 }, { name: "Bananas", oneTimeKg: 10, weeklyKg: 5 }] },
    { id: "s3", farmerId: "f3", eta: "07:00", distanceKm: 8.4, weightKg: 25, amount: 1700, otp: "1594", status: "pending",
      demand: [{ name: "Farm Milk", oneTimeKg: 10, weeklyKg: 15 }] },
  ],
};

export const subscriptions = [
  { id: "w1", productId: "p4", qty: 1, days: ["Mon", "Wed", "Fri"], active: true },
  { id: "w2", productId: "p3", qty: 1, days: ["Sun"], active: true },
];

export const deliveryTasks = [
  { id: "D101", type: "weekly", customer: "Priya S.", phone: "+919000000101", address: "Flat 302, Kondapur", items: ["p1", "p4"], payout: 45, distanceKm: 2.1, etaMin: 12, otp: "2468", status: "assigned" },
  { id: "D102", type: "one-time", customer: "Arjun M.", phone: "+919000000102", address: "Plot 18, Madhapur", items: ["p5", "p6"], payout: 55, distanceKm: 3.4, etaMin: 18, otp: "1357", status: "assigned" },
  { id: "D103", type: "weekly", customer: "Neha K.", phone: "+919000000103", address: "Villa 7, Gachibowli", items: ["p3", "p4", "p2"], payout: 60, distanceKm: 4.0, etaMin: 22, otp: "8642", status: "assigned" },
  { id: "D099", type: "one-time", customer: "Kiran R.", phone: "+919000000099", address: "Flat 11, Miyapur", items: ["p2"], payout: 40, distanceKm: 1.8, etaMin: 10, otp: "9753", status: "delivered", deliveredAt: new Date().toISOString() },
];

export const payouts = [
  { id: "PAY-002", farmerId: "f1", amount: 2150, status: "processing", date: new Date().toISOString() },
  { id: "PAY-001", farmerId: "f1", amount: 4200, status: "paid", date: "2026-12-25T06:12:00+05:30" },
];
