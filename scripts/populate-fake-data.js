const axios = require("axios");
const wrapper = require("axios-cookiejar-support").wrapper;
const { CookieJar } = require("tough-cookie");

// Configuration
const API_BASE_URL = "http://localhost:8080";
const ADMIN_USERNAME = "xejecem"; // Change this to your admin username
const ADMIN_PASSWORD = "Pa$$w0rd!"; // Change this to your admin password

// Create cookie jar for session management
const jar = new CookieJar();

// Axios instance with cookie support
const api = wrapper(
  axios.create({
    baseURL: API_BASE_URL,
    jar: jar,
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
    },
  }),
);

// Fake data generators
const firstNames = [
  "James",
  "Mary",
  "John",
  "Patricia",
  "Robert",
  "Jennifer",
  "Michael",
  "Linda",
  "William",
  "Barbara",
  "David",
  "Elizabeth",
  "Richard",
  "Susan",
  "Joseph",
  "Jessica",
  "Thomas",
  "Sarah",
  "Charles",
  "Karen",
  "Christopher",
  "Nancy",
  "Daniel",
  "Lisa",
  "Matthew",
  "Betty",
  "Anthony",
  "Margaret",
  "Mark",
  "Sandra",
  "Donald",
  "Ashley",
  "Steven",
  "Kimberly",
  "Paul",
  "Emily",
  "Andrew",
  "Donna",
  "Joshua",
  "Michelle",
  "Kenneth",
  "Dorothy",
  "Kevin",
  "Carol",
  "Brian",
  "Amanda",
  "George",
  "Melissa",
];

const lastNames = [
  "Smith",
  "Johnson",
  "Williams",
  "Brown",
  "Jones",
  "Garcia",
  "Miller",
  "Davis",
  "Rodriguez",
  "Martinez",
  "Hernandez",
  "Lopez",
  "Gonzalez",
  "Wilson",
  "Anderson",
  "Thomas",
  "Taylor",
  "Moore",
  "Jackson",
  "Martin",
  "Lee",
  "Perez",
  "Thompson",
  "White",
  "Harris",
  "Sanchez",
  "Clark",
  "Ramirez",
  "Lewis",
  "Robinson",
  "Walker",
  "Young",
  "Allen",
  "King",
  "Wright",
  "Scott",
  "Torres",
  "Nguyen",
  "Hill",
  "Flores",
  "Green",
  "Adams",
  "Nelson",
  "Baker",
  "Hall",
  "Rivera",
  "Campbell",
  "Mitchell",
];

const productCategories = {
  Electronics: [
    "Wireless Bluetooth Headphones",
    "Smart Watch Pro",
    "USB-C Fast Charger",
    "Portable Power Bank 20000mAh",
    "Wireless Gaming Mouse",
    "Mechanical Keyboard RGB",
    "HD Webcam 1080p",
    "4K HDMI Cable 2m",
    "Laptop Cooling Pad",
    "Phone Stand Adjustable",
  ],
  Clothing: [
    "Cotton T-Shirt Classic",
    "Denim Jeans Slim Fit",
    "Leather Jacket Premium",
    "Running Shoes Athletic",
    "Winter Coat Warm",
    "Sports Hoodie",
    "Casual Sneakers",
    "Formal Dress Shirt",
    "Yoga Pants Stretchy",
    "Baseball Cap Embroidered",
  ],
  Home: [
    "Memory Foam Pillow",
    "LED Desk Lamp",
    "Stainless Steel Water Bottle",
    "Non-Stick Frying Pan",
    "Coffee Maker Automatic",
    "Bath Towel Set",
    "Wall Clock Modern",
    "Storage Basket Woven",
    "Aroma Diffuser Essential Oil",
    "Vacuum Cleaner Handheld",
  ],
  Sports: [
    "Yoga Mat Extra Thick",
    "Dumbbell Set 20kg",
    "Resistance Bands Set",
    "Jump Rope Speed",
    "Exercise Ball 65cm",
    "Foam Roller Massage",
    "Gym Bag Large",
    "Water Bottle Sports 1L",
    "Fitness Tracker Band",
    "Protein Shaker Bottle",
  ],
  Books: [
    "Programming Guide Advanced",
    "Cooking Recipes Healthy",
    "Travel Guide Europe",
    "Mystery Novel Bestseller",
    "Self-Help Motivation",
    "History World War II",
    "Science Fiction Anthology",
    "Business Strategy Modern",
    "Art Design Principles",
    "Language Learning Spanish",
  ],
  Beauty: [
    "Face Moisturizer Hydrating",
    "Shampoo Natural Organic",
    "Lipstick Matte Long-lasting",
    "Nail Polish Set 12 Colors",
    "Face Mask Sheet Pack",
    "Hair Dryer Professional",
    "Makeup Brush Set",
    "Perfume Eau de Parfum",
    "Body Lotion Silk",
    "Sunscreen SPF 50",
  ],
};

// Helper functions
function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomPrice(min, max) {
  return (Math.random() * (max - min) + min).toFixed(2);
}

function generateEmail(firstName, lastName) {
  const domains = [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "example.com",
  ];
  const domain = getRandomElement(domains);
  const random = getRandomNumber(1, 999);
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${random}@${domain}`;
}

function generateClient() {
  const firstName = getRandomElement(firstNames);
  const lastName = getRandomElement(lastNames);
  const fullName = `${firstName} ${lastName}`;

  return {
    nom: fullName,
    email: generateEmail(firstName, lastName),
    password: "password123", // Default password for all test clients
  };
}

function generateProduct() {
  const category = getRandomElement(Object.keys(productCategories));
  const productName = getRandomElement(productCategories[category]);

  // Price ranges based on category
  const priceRanges = {
    Electronics: { min: 15, max: 299 },
    Clothing: { min: 10, max: 150 },
    Home: { min: 8, max: 199 },
    Sports: { min: 12, max: 120 },
    Books: { min: 9, max: 35 },
    Beauty: { min: 5, max: 89 },
  };

  const range = priceRanges[category];
  const price = parseFloat(getRandomPrice(range.min, range.max));

  // Stock quantity - some products should have low or no stock
  let stock;
  const stockType = Math.random();
  if (stockType < 0.1) {
    // 10% out of stock
    stock = 0;
  } else if (stockType < 0.25) {
    // 15% low stock (1-10)
    stock = getRandomNumber(1, 10);
  } else {
    // 75% good stock (11-500)
    stock = getRandomNumber(11, 500);
  }

  return {
    nom: productName,
    prixUnit: price,
    stockQuantitie: stock,
  };
}

// API functions
async function login() {
  try {
    console.log("🔐 Logging in as admin...");
    const response = await api.post("/auth/login", {
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    });

    console.log("✅ Login successful!");
    return response.data;
  } catch (error) {
    console.error(
      "❌ Login failed:",
      error.response?.data?.message || error.message,
    );
    throw error;
  }
}

async function createClient(clientData) {
  try {
    const response = await api.post("/api/clients", clientData);
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      // Email already exists, skip
      return null;
    }
    throw error;
  }
}

async function createProduct(productData) {
  try {
    const response = await api.post("/api/products", productData);
    return response.data;
  } catch (error) {
    console.error(
      "Error creating product:",
      error.response?.data?.message || error.message,
    );
    return null;
  }
}

async function populateClients(count) {
  console.log(`\n👥 Creating ${count} clients...`);
  const clients = [];
  let created = 0;
  let skipped = 0;

  for (let i = 0; i < count; i++) {
    const clientData = generateClient();
    const result = await createClient(clientData);

    if (result) {
      clients.push(result);
      created++;
      process.stdout.write(
        `\r✅ Created: ${created} | ⏭️  Skipped: ${skipped}`,
      );
    } else {
      skipped++;
      process.stdout.write(
        `\r✅ Created: ${created} | ⏭️  Skipped: ${skipped}`,
      );
    }

    // Small delay to avoid overwhelming the server
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  console.log(
    `\n✅ Client creation complete! Created: ${created}, Skipped: ${skipped}`,
  );
  return clients;
}

async function populateProducts(count) {
  console.log(`\n📦 Creating ${count} products...`);
  const products = [];
  let created = 0;

  for (let i = 0; i < count; i++) {
    const productData = generateProduct();
    const result = await createProduct(productData);

    if (result) {
      products.push(result);
      created++;
      process.stdout.write(`\r✅ Created: ${created}/${count}`);
    }

    // Small delay to avoid overwhelming the server
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  console.log(`\n✅ Product creation complete! Created: ${created}`);
  return products;
}

async function displayStatistics(clients, products) {
  console.log("\n" + "=".repeat(60));
  console.log("📊 DATABASE STATISTICS");
  console.log("=".repeat(60));

  // Client statistics
  console.log("\n👥 CLIENTS:");
  console.log(`   Total Clients: ${clients.length}`);

  // Product statistics
  console.log("\n📦 PRODUCTS:");
  console.log(`   Total Products: ${products.length}`);

  if (products.length > 0) {
    const inStock = products.filter((p) => p.stockQuantitie > 10).length;
    const lowStock = products.filter(
      (p) => p.stockQuantitie > 0 && p.stockQuantitie <= 10,
    ).length;
    const outOfStock = products.filter((p) => p.stockQuantitie === 0).length;

    const totalValue = products.reduce(
      (sum, p) => sum + p.prixUnit * p.stockQuantitie,
      0,
    );
    const avgPrice =
      products.reduce((sum, p) => sum + p.prixUnit, 0) / products.length;

    console.log(`   In Stock: ${inStock}`);
    console.log(`   Low Stock: ${lowStock}`);
    console.log(`   Out of Stock: ${outOfStock}`);
    console.log(`   Total Inventory Value: €${totalValue.toFixed(2)}`);
    console.log(`   Average Price: €${avgPrice.toFixed(2)}`);
  }

  console.log("\n" + "=".repeat(60));
}

// Main execution
async function main() {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║       SmartShop Fake Data Population Script               ║");
  console.log("╚════════════════════════════════════════════════════════════╝");

  try {
    // Login first
    await login();

    // Get counts from command line or use defaults
    const clientCount = parseInt(process.argv[2]) || 30;
    const productCount = parseInt(process.argv[3]) || 60;

    console.log(`\n📋 Configuration:`);
    console.log(`   Clients to create: ${clientCount}`);
    console.log(`   Products to create: ${productCount}`);
    console.log(`   API Base URL: ${API_BASE_URL}`);

    // Populate data
    const clients = await populateClients(clientCount);
    const products = await populateProducts(productCount);

    // Display statistics
    await displayStatistics(clients, products);

    console.log("\n✅ Fake data population completed successfully!");
    console.log("\n💡 Tips:");
    console.log("   - Default client password: password123");
    console.log("   - You can now test the UI with realistic data");
    console.log("   - Refresh the browser to see the new data");
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    console.error("\n💡 Make sure:");
    console.error("   1. Backend is running on http://localhost:8080");
    console.error(
      "   2. Admin credentials are correct (edit script if needed)",
    );
    console.error("   3. Database is accessible");
    process.exit(1);
  }
}

// Run the script
main();
