# 🛒 Supermarket Digital Signage System

A complete supermarket management system with **digital signage** displaying products nearing expiry as special offers with automatic discount calculation based on configurable thresholds.

## 🎯 Features

### 1. **Digital Signage Display** (`/signage`)
- Full-screen attractive display showing products expiring soon
- Automatic discount calculation based on days until expiry
- Rotating product display with customizable timing
- Real-time updates via WebSocket
- **Only shows products within configured threshold**
- Beautiful animations and gradients

### 2. **Admin Dashboard** (`/dashboard`)
- **Products Management Tab:**
  - Add, view, filter products (All/Expiring/Expired)
  - CSV Import/Export functionality
  - Real-time stock and expiry tracking
  - Color-coded status indicators
  
- **Threshold Settings Tab:**
  - Configure expiry threshold (default: 30 days)
  - Set discount tiers for different expiry ranges:
    - 3 days or less → 50% OFF
    - 7 days or less → 30% OFF
    - 15 days or less → 20% OFF
    - 30 days or less → 10% OFF
  - Customize signage rotation speed
  - Enable/disable automatic discounts

### 3. **Authentication System**
- Login (`/login`) and Register (`/register`) pages
- Role-based access (Staff/Admin)
- JWT token authentication
- Protected admin routes

### 4. **Real-time Updates**
- Socket.IO integration
- Automatic refresh when products change
- Live synchronization between dashboard and signage

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (running locally or remote)
- **npm** or **yarn**

## 🚀 Installation & Setup

### Step 1: Install MongoDB

**Windows:**
```powershell
# Download from https://www.mongodb.com/try/download/community
# Or use chocolatey:
choco install mongodb

# Start MongoDB service
net start MongoDB
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Step 2: Clone & Install Dependencies

```powershell
# Navigate to project
cd "c:\Users\HP\OneDrive\Desktop\react project\supermarket"

# Install backend dependencies
cd supermarket-backend
npm install

# Install frontend dependencies
cd ../supermarket-frontend
npm install
```

### Step 3: Configure Environment

Backend `.env` file is already configured at:
`supermarket-backend/.env`

**Default Settings:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/supermarket
JWT_SECRET=change_this_to_a_long_secret
```

**⚠️ Important:** Change `JWT_SECRET` to a secure random string in production!

### Step 4: Initialize Default Settings

The system will auto-create default settings, or you can initialize manually:

```powershell
# Start backend first (see Step 5)
# Then make a POST request or use the Settings tab in dashboard
```

### Step 5: Start the Application

**Terminal 1 - Backend Server:**
```powershell
cd supermarket-backend
npm run dev
```

✅ Backend will start on `http://localhost:5000`

**Terminal 2 - Frontend Server:**
```powershell
cd supermarket-frontend
npm start
```

✅ Frontend will start on `http://localhost:3000` (or next available port)

## 📖 Usage Guide

### Initial Setup Workflow

1. **Register Admin Account**
   - Navigate to `http://localhost:3000/register`
   - Create an account with role: **Admin**

2. **Login**
   - Go to `http://localhost:3000/login`
   - Sign in with your credentials

3. **Configure Threshold Settings**
   - Click **"Threshold Settings"** tab in dashboard
   - Set your expiry threshold (e.g., 30 days)
   - Configure discount percentages for each tier
   - Click **"Save Settings"**

4. **Add Products**
   - Click **"Products Management"** tab
   - Click **"Add Product"** button
   - Fill in: Name, Category, Price, Expiry Date, Stock, Barcode
   - Or import CSV file with products

5. **View Digital Signage**
   - Click **"View Signage"** button
   - Or navigate to `http://localhost:3000/signage`
   - Products nearing expiry (within threshold) will display with automatic discounts

### CSV Import Format

Create a CSV file with this format:

```csv
name,category,price,expiryDate,stock,barcode
Milk,Dairy,45,2025-11-15,50,8901234567890
Bread,Bakery,35,2025-11-12,30,8901234567891
Butter,Dairy,150,2025-11-20,25,8901234567892
```

**Sample file included:** `sample-products.csv`

### API Endpoints

#### Products
- `GET /api/products` - Get all products (public)
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product (admin only)
- `POST /api/products/import/csv` - Import CSV
- `GET /api/products/export/csv` - Export CSV
- `GET /api/products/barcode/scan/:code` - Barcode lookup
- `GET /api/products/label/:id` - Generate label PDF

#### Settings
- `GET /api/settings` - Get all settings (public)
- `GET /api/settings/:key` - Get single setting
- `PUT /api/settings/:key` - Update setting (admin)
- `POST /api/settings/init` - Initialize defaults

#### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

## 🎨 How Digital Signage Works

1. **Threshold Filter:**
   - System reads `expiryThresholdDays` from settings (default: 30)
   - Only products expiring within X days are considered

2. **Automatic Discount Calculation:**
   - Days until expiry is calculated: `(expiryDate - today) / days`
   - Discount applied based on tier settings:
     ```
     ≤ 3 days  → discount_3days (50%)
     ≤ 7 days  → discount_7days (30%)
     ≤ 15 days → discount_15days (20%)
     ≤ 30 days → discount_30days (10%)
     ```

3. **Display:**
   - Products rotate every N seconds (configurable)
   - Shows: Original price, discounted price, savings, days left
   - Real-time updates via WebSocket

## 🔧 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED ::1:27017
```
**Solution:**
- Ensure MongoDB is running: `net start MongoDB` (Windows)
- Check connection string in `.env`

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:**
- Kill existing process: `npx kill-port 5000`
- Or change PORT in `.env`

### 401 Unauthorized for Settings
**Solution:**
- Settings endpoints are public for GET requests
- Update operations require admin login

### Frontend Not Loading Data
**Solution:**
- Check backend is running on port 5000
- Verify `REACT_APP_API_URL` in frontend `.env` (if exists)
- Default: `http://localhost:5000/api`

## 📁 Project Structure

```
supermarket/
├── supermarket-backend/
│   ├── server.js              # Main server file
│   ├── .env                   # Environment configuration
│   ├── models/
│   │   ├── Product.js         # Product schema
│   │   ├── User.js            # User schema
│   │   └── Setting.js         # Settings schema
│   ├── routes/
│   │   ├── products.js        # Product CRUD + CSV
│   │   ├── auth.js            # Login/Register
│   │   └── settings.js        # Threshold settings
│   ├── middleware/
│   │   └── auth.js            # JWT authentication
│   ├── utils/
│   │   ├── socketHelper.js    # WebSocket helper
│   │   └── expiryChecker.js   # Background expiry checker
│   └── services/
│       ├── pdfService.js      # PDF generation
│       ├── emailService.js    # Email notifications
│       └── notifyService.js   # Push notifications
│
├── supermarket-frontend/
│   ├── src/
│   │   ├── App.js             # Router configuration
│   │   ├── components/
│   │   │   ├── DigitalSignage.jsx     # Signage display
│   │   │   ├── SupermarketDashboard.jsx # Admin dashboard
│   │   │   ├── Login.jsx              # Login page
│   │   │   ├── Register.jsx           # Registration page
│   │   │   └── Settings.jsx           # Threshold settings UI
│   │   └── services/
│   │       └── api.js         # API service
│   └── public/
│
└── sample-products.csv         # Sample import file
```

## 🎯 Key Configuration Options

### Backend (.env)
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 5000 | Backend server port |
| `MONGODB_URI` | mongodb://localhost:27017/supermarket | MongoDB connection |
| `JWT_SECRET` | (change this) | JWT signing secret |

### Settings (Database)
| Setting | Default | Description |
|---------|---------|-------------|
| `expiryThresholdDays` | 30 | Show products expiring within X days |
| `discount_3days` | 50 | Discount % for ≤3 days |
| `discount_7days` | 30 | Discount % for ≤7 days |
| `discount_15days` | 20 | Discount % for ≤15 days |
| `discount_30days` | 10 | Discount % for ≤30 days |
| `signageRotationSeconds` | 5 | Rotation speed |
| `enableAutoDiscount` | true | Enable automatic discounts |

## 🛡️ Security Notes

**Current Setup (Development Mode):**
- Product GET/POST routes are public for easy testing
- ⚠️ **For Production:** Enable auth on all write operations

**Recommended Production Changes:**
1. Enable authentication on all routes
2. Use strong JWT secret
3. Enable HTTPS
4. Add rate limiting
5. Validate all inputs
6. Use environment variables for secrets

## 📱 Routes

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Redirects to `/signage` | No |
| `/signage` | Digital signage display | No |
| `/login` | Admin login | No |
| `/register` | Create admin account | No |
| `/dashboard` | Product & settings management | Yes |

## 💡 Tips

1. **Testing:** Add products with expiry dates 5-10 days from today to see them on signage
2. **CSV Import:** Use the sample-products.csv as template
3. **Multiple Displays:** Open `/signage` on multiple screens for digital signage
4. **Kiosk Mode:** Press F11 in browser for fullscreen signage display

## 📞 Support

For issues or questions:
1. Check MongoDB is running
2. Verify both backend (5000) and frontend (3000) are running
3. Check browser console for errors
4. Review backend terminal for error logs

## 📄 License

MIT License - Feel free to modify and use for your supermarket!

---

**Built with:** React, Node.js, Express, MongoDB, Socket.IO, Tailwind CSS
