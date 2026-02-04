# Fake Data Population Script

## 📋 Overview

This script populates the SmartShop database with realistic fake data for testing and development purposes. It creates both clients and products using the backend API endpoints.

## 🚀 Quick Start

### Prerequisites

1. **Backend must be running** on `http://localhost:8080`
2. **Admin account must exist** with credentials
3. **Node.js** must be installed

### Basic Usage

```bash
# Default: Creates 30 clients and 60 products
npm run fake-data

# Small dataset: 10 clients and 20 products
npm run fake-data:small

# Large dataset: 50 clients and 100 products
npm run fake-data:large

# Custom counts: npm run fake-data [clients] [products]
npm run fake-data 25 75
```

## ⚙️ Configuration

Edit `scripts/populate-fake-data.js` to customize:

```javascript
const API_BASE_URL = 'http://localhost:8080';
const ADMIN_USERNAME = 'admin';      // Change to your admin username
const ADMIN_PASSWORD = 'admin123';   // Change to your admin password
```

## 📊 Generated Data

### Clients (30 default)

**Fields:**
- `nom`: Full name (e.g., "James Smith", "Mary Johnson")
- `email`: Generated email (e.g., "james.smith123@gmail.com")
- `password`: "password123" (all test clients use same password)

**Features:**
- Realistic first and last names from pool of 48 each
- Email domains: gmail.com, yahoo.com, hotmail.com, outlook.com, example.com
- Unique email addresses with random numbers
- Duplicate emails are automatically skipped

### Products (60 default)

**Categories (6 total):**
1. **Electronics** (10 products)
   - Wireless Bluetooth Headphones, Smart Watch Pro, USB-C Fast Charger, etc.
   - Price range: €15 - €299

2. **Clothing** (10 products)
   - Cotton T-Shirt, Denim Jeans, Leather Jacket, Running Shoes, etc.
   - Price range: €10 - €150

3. **Home** (10 products)
   - Memory Foam Pillow, LED Desk Lamp, Coffee Maker, Vacuum Cleaner, etc.
   - Price range: €8 - €199

4. **Sports** (10 products)
   - Yoga Mat, Dumbbell Set, Resistance Bands, Exercise Ball, etc.
   - Price range: €12 - €120

5. **Books** (10 products)
   - Programming Guide, Cooking Recipes, Travel Guide, Mystery Novel, etc.
   - Price range: €9 - €35

6. **Beauty** (10 products)
   - Face Moisturizer, Shampoo, Lipstick, Nail Polish Set, etc.
   - Price range: €5 - €89

**Stock Distribution:**
- **75%** In Stock (11-500 units)
- **15%** Low Stock (1-10 units)
- **10%** Out of Stock (0 units)

This distribution ensures realistic testing of stock status features!

## 📈 Output Example

```
╔════════════════════════════════════════════════════════════╗
║       SmartShop Fake Data Population Script               ║
╚════════════════════════════════════════════════════════════╝

🔐 Logging in as admin...
✅ Login successful!

📋 Configuration:
   Clients to create: 30
   Products to create: 60
   API Base URL: http://localhost:8080

👥 Creating 30 clients...
✅ Created: 28 | ⏭️  Skipped: 2

📦 Creating 60 products...
✅ Created: 60/60

============================================================
📊 DATABASE STATISTICS
============================================================

👥 CLIENTS:
   Total Clients: 28

📦 PRODUCTS:
   Total Products: 60
   In Stock: 45
   Low Stock: 9
   Out of Stock: 6
   Total Inventory Value: €45,823.50
   Average Price: €52.35

============================================================

✅ Fake data population completed successfully!

💡 Tips:
   - Default client password: password123
   - You can now test the UI with realistic data
   - Refresh the browser to see the new data
```

## 🎯 Use Cases

### 1. Initial Development Setup
```bash
npm run fake-data:small
# Quick setup with minimal data
```

### 2. UI Testing
```bash
npm run fake-data
# Default dataset for comprehensive UI testing
```

### 3. Performance Testing
```bash
npm run fake-data:large
# Large dataset to test pagination, filtering, etc.
```

### 4. Demo Preparation
```bash
npm run fake-data 40 80
# Custom dataset for client demos
```

## 🔧 Advanced Usage

### Custom Script Execution

```bash
# Run with custom Node.js options
node --max-old-space-size=4096 scripts/populate-fake-data.js 100 200

# Run with environment variables
API_URL=http://api.example.com node scripts/populate-fake-data.js
```

### Programmatic Usage

```javascript
const { main } = require('./scripts/populate-fake-data.js');

// Use in your own scripts
await main(50, 100); // 50 clients, 100 products
```

## 🛠️ Troubleshooting

### Error: Login Failed

**Problem:** Script cannot authenticate with backend

**Solutions:**
1. Check if backend is running: `curl http://localhost:8080/api/products`
2. Verify admin credentials in script
3. Ensure admin account exists in database
4. Check backend logs for authentication errors

### Error: Connection Refused

**Problem:** Cannot connect to backend API

**Solutions:**
1. Start backend: `cd smartShop && mvn spring-boot:run`
2. Check backend port (default: 8080)
3. Verify API_BASE_URL in script
4. Check firewall/network settings

### Error: 409 Conflict (Duplicate Emails)

**Behavior:** Script automatically skips duplicate emails

**Notes:**
- This is normal behavior
- "Skipped" counter will increment
- No action needed

### Error: 500 Internal Server Error

**Problem:** Backend validation or database error

**Solutions:**
1. Check backend console for stack traces
2. Verify database is running and accessible
3. Check database constraints
4. Ensure all required fields are provided

### Low Success Rate

**Problem:** Many products/clients fail to create

**Solutions:**
1. Check backend validation rules
2. Review backend logs for specific errors
3. Verify database schema matches DTOs
4. Check for unique constraints

## 📝 Script Details

### Features

- ✅ Automatic admin authentication
- ✅ Progress tracking during creation
- ✅ Duplicate email handling
- ✅ Rate limiting (100ms delay between requests)
- ✅ Comprehensive error handling
- ✅ Detailed statistics after completion
- ✅ Realistic data generation

### Data Quality

**Clients:**
- Realistic name combinations (2,304 possible combinations)
- Valid email formats
- Unique emails per run

**Products:**
- 60 unique product names across 6 categories
- Category-appropriate pricing
- Realistic stock distributions
- Price precision to 2 decimal places

### Performance

**Timing:**
- Small dataset (~10 clients, 20 products): ~3 seconds
- Default dataset (~30 clients, 60 products): ~9 seconds
- Large dataset (~50 clients, 100 products): ~15 seconds

**Rate Limiting:**
- 100ms delay between requests to avoid overwhelming server
- Configurable in script if needed

## 🔄 Re-running the Script

The script can be run multiple times:

- **Clients:** Duplicate emails will be skipped (409 Conflict)
- **Products:** New products will be added (no uniqueness constraint)

To **reset database:**
1. Drop and recreate database tables, or
2. Manually delete test data through API, or
3. Restart with fresh database

## 🎨 Customization

### Adding More Product Categories

Edit `productCategories` object in script:

```javascript
const productCategories = {
  YourCategory: [
    'Product Name 1',
    'Product Name 2',
    // ... more products
  ],
  // ... more categories
};
```

### Changing Price Ranges

Edit `priceRanges` in `generateProduct()` function:

```javascript
const priceRanges = {
  YourCategory: { min: 10, max: 100 },
  // ... more ranges
};
```

### Adjusting Stock Distribution

Edit stock generation logic in `generateProduct()`:

```javascript
let stock;
const stockType = Math.random();
if (stockType < 0.20) {  // 20% out of stock
  stock = 0;
} else if (stockType < 0.40) {  // 20% low stock
  stock = getRandomNumber(1, 10);
} else {  // 60% good stock
  stock = getRandomNumber(11, 300);
}
```

## 📚 Related Documentation

- `../README_FRONTEND.md` - Frontend overview
- `../CLIENT_MANAGEMENT_README.md` - Client management docs
- `../PRODUCTS_UI_SUMMARY.md` - Product management docs
- `../../smartShop/README.md` - Backend documentation

## 🔐 Security Notes

⚠️ **Important:**
- This script is for **development/testing only**
- Do **NOT** use in production
- All test clients have the **same password** (password123)
- Admin credentials are stored in **plain text** in the script
- Consider using environment variables for credentials

## 💡 Tips & Best Practices

1. **Start Small:** Use `fake-data:small` first to verify everything works
2. **Check Backend Logs:** Monitor backend console during population
3. **Database Backup:** Backup database before running large datasets
4. **Network Throttling:** Add delays if server is overwhelmed
5. **Browser Cache:** Hard refresh (Ctrl+Shift+R) after population
6. **Admin Account:** Ensure admin account exists before running

## 🐛 Known Issues

1. **Duplicate Products:** Products may have similar names (by design)
2. **Email Collisions:** After many runs, email collisions increase
3. **Rate Limiting:** Server may throttle rapid requests
4. **Session Timeout:** Long-running scripts may need re-authentication

## 🚀 Future Enhancements

- [ ] Add order generation
- [ ] Add payment records
- [ ] Add promo codes
- [ ] Support CSV import
- [ ] Add data reset/cleanup command
- [ ] Add progress bar visualization
- [ ] Add concurrent request batching
- [ ] Add data validation before submission

## 📞 Support

If you encounter issues:

1. Check this README first
2. Review backend console logs
3. Verify database connection
4. Check API endpoints manually (Postman/curl)
5. Consult main project documentation

---

**Version:** 1.0.0  
**Last Updated:** January 27, 2026  
**Author:** SmartShop Development Team