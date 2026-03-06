# Inventory Management System - Complete with Authentication

## 🎉 Project Status: COMPLETE & RUNNING

Both frontend and backend are running with full JWT authentication implemented and tested.

## 🚀 Quick Access

- **Frontend Application:** http://localhost:4200
- **Backend API:** http://localhost:5086
- **API Documentation (Swagger):** http://localhost:5086/swagger

## 🔐 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@inventrack.com | admin123 |
| Manager | manager@inventrack.com | manager123 |
| Staff | staff@inventrack.com | staff123 |

## ✅ What's Implemented

### Backend (ASP.NET Core 8.0)
- ✅ JWT Authentication with 7-day token expiration
- ✅ BCrypt password hashing
- ✅ SQL Server database (Azure)
- ✅ RESTful API with Swagger documentation
- ✅ CORS enabled for Angular frontend
- ✅ All endpoints protected with [Authorize]
- ✅ Database seeder with proper password hashes

### Frontend (Angular 18)
- ✅ HTTP Interceptor for automatic token injection
- ✅ Observable-based services
- ✅ Route guards (auth, guest, role-based)
- ✅ Real-time API integration
- ✅ Modern UI with animations
- ✅ Responsive design

### Features
- ✅ User Authentication (Login/Register/Logout)
- ✅ Dashboard with statistics
- ✅ Inventory Management (CRUD operations)
- ✅ Stock In/Out operations
- ✅ Low stock & out of stock alerts
- ✅ Transaction history
- ✅ Role-based access control
- ✅ Category breakdown
- ✅ Search and filter

## 📁 Project Structure

```
AssetsManagementSystem/
├── InventoryAPI/                    # Backend API
│   ├── Controllers/                 # API Controllers
│   │   ├── AuthController.cs       # Login/Register
│   │   ├── InventoryController.cs  # Inventory CRUD
│   │   ├── AlertsController.cs     # Alerts management
│   │   └── TransactionsController.cs
│   ├── Data/
│   │   ├── ApplicationDbContext.cs # EF Core DbContext
│   │   └── DbSeeder.cs            # Database seeder
│   ├── Models/                     # Data models
│   ├── DTOs/                       # Data transfer objects
│   └── appsettings.json           # Configuration
│
├── inventory-app/                  # Frontend Angular App
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/        # UI Components
│   │   │   ├── services/          # API Services
│   │   │   ├── guards/            # Route Guards
│   │   │   ├── interceptors/      # HTTP Interceptor
│   │   │   ├── models/            # TypeScript models
│   │   │   └── app.config.ts      # App configuration
│   │   └── environments/          # Environment configs
│   └── package.json
│
└── Documentation/
    ├── AUTHENTICATION_WORKING.md   # Auth implementation details
    ├── API_INTEGRATION_GUIDE.md    # API endpoints guide
    └── QUICK_START.md             # Quick start guide
```

## 🔧 Technology Stack

### Backend
- ASP.NET Core 8.0
- Entity Framework Core
- SQL Server (Azure)
- JWT Bearer Authentication
- BCrypt.Net for password hashing
- Swashbuckle (Swagger)

### Frontend
- Angular 18
- TypeScript
- RxJS (Observables)
- Bootstrap 5
- Bootstrap Icons

## 🎯 How to Use

### 1. Access the Application
Open your browser and go to: **http://localhost:4200**

### 2. Login
- Click on any "Quick fill demo" button, or
- Manually enter credentials from the table above
- Click "Sign In"

### 3. Explore Features

**Dashboard:**
- View inventory statistics
- See recent transactions
- Monitor alerts
- Check category breakdown

**Inventory:**
- View all items
- Add new items (Admin/Manager only)
- Edit items (Admin/Manager only)
- Delete items (Admin/Manager only)
- Update stock (Stock In/Out)

**Alerts:**
- View low stock alerts
- View out of stock alerts
- Acknowledge alerts

### 4. Test Different Roles

**Admin:**
- Full access to all features
- Can add, edit, delete items
- Can perform stock operations

**Manager:**
- Can manage inventory
- Can perform stock operations
- Cannot access admin-only features

**Staff:**
- Can view inventory
- Can perform stock operations
- Cannot add, edit, or delete items

## 🧪 Testing Authentication

### Test 1: Login Flow
1. Go to http://localhost:4200
2. Enter: admin@inventrack.com / admin123
3. Click "Sign In"
4. Should redirect to dashboard ✅

### Test 2: Protected Routes
1. Logout from the app
2. Try to access: http://localhost:4200/dashboard
3. Should redirect to login page ✅

### Test 3: Token in Requests
1. Login to the app
2. Open DevTools → Network tab
3. Navigate to inventory page
4. Check API request headers
5. Should see: `Authorization: Bearer eyJ...` ✅

### Test 4: API Direct Access
```powershell
# Login
$body = @{email='admin@inventrack.com';password='admin123'} | ConvertTo-Json
$response = Invoke-WebRequest -Uri 'http://localhost:5086/api/auth/login' -Method POST -Body $body -ContentType 'application/json'
$data = $response.Content | ConvertFrom-Json
$token = $data.token

# Access protected endpoint
$headers = @{Authorization="Bearer $token"}
Invoke-WebRequest -Uri 'http://localhost:5086/api/inventory' -Headers $headers
```

## 📊 Database

**Connection:** Azure SQL Server
- Server: allinone-db-server.database.windows.net
- Database: Assets-db

**Tables:**
- Users (3 seeded users)
- InventoryItems
- StockTransactions
- Alerts

## 🔒 Security Features

- ✅ JWT token-based authentication
- ✅ BCrypt password hashing (work factor 11)
- ✅ Token expiration (7 days)
- ✅ CORS protection
- ✅ Protected API endpoints
- ✅ Route guards on frontend
- ✅ Role-based access control
- ✅ Automatic token injection

## 🛠️ Maintenance

### Stop the Applications
Press `Ctrl + C` in both terminal windows

### Restart Backend
```bash
cd InventoryAPI
dotnet run
```

### Restart Frontend
```bash
cd inventory-app
npm start
```

### Clear User Data
If you need to reset:
1. Open browser DevTools
2. Application → Local Storage
3. Delete 'auth_token' and 'inventory_auth'
4. Refresh page

## 📝 API Endpoints

### Authentication (Public)
- POST `/api/auth/login` - User login
- POST `/api/auth/register` - User registration

### Inventory (Protected)
- GET `/api/inventory` - Get all items
- GET `/api/inventory/{id}` - Get item by ID
- POST `/api/inventory` - Create item
- PUT `/api/inventory/{id}` - Update item
- DELETE `/api/inventory/{id}` - Delete item
- POST `/api/inventory/stock` - Update stock
- GET `/api/inventory/dashboard` - Dashboard stats

### Alerts (Protected)
- GET `/api/alerts` - Get all alerts
- PUT `/api/alerts/{id}/acknowledge` - Acknowledge alert
- PUT `/api/alerts/acknowledge-all` - Acknowledge all
- GET `/api/alerts/unacknowledged-count` - Get count

### Transactions (Protected)
- GET `/api/transactions` - Get all transactions
- GET `/api/transactions/{id}` - Get transaction by ID

## 🎨 Features Showcase

### Dashboard
- Real-time statistics
- Recent transactions list
- Category breakdown chart
- Critical items monitoring
- Stock alerts banner

### Inventory Management
- Searchable data table
- Category filtering
- Stock level indicators
- Quick actions (Edit, Delete, Stock Update)
- Responsive design

### Stock Operations
- Stock In/Out modal
- Quantity validation
- Reason tracking
- Performer logging
- Real-time updates

### Alerts System
- Color-coded alerts (red for out of stock, yellow for low stock)
- Acknowledgement tracking
- Alert statistics
- Bulk acknowledge

## 🚨 Troubleshooting

### Issue: Can't login
**Solution:** 
- Verify backend is running on port 5086
- Check credentials are correct
- Clear browser cache and localStorage

### Issue: 401 Unauthorized errors
**Solution:**
- Token may be expired (7 days)
- Logout and login again
- Check token exists in localStorage

### Issue: CORS errors
**Solution:**
- Verify backend is running on port 5086
- Verify frontend is running on port 4200
- Restart both applications

### Issue: API not responding
**Solution:**
- Check backend console for errors
- Verify database connection
- Check Azure SQL Server firewall rules

## 📚 Documentation Files

- `AUTHENTICATION_WORKING.md` - Detailed authentication implementation
- `API_INTEGRATION_GUIDE.md` - Complete API documentation
- `QUICK_START.md` - Quick start guide
- `AUTHENTICATION_SETUP.md` - Setup instructions

## ✨ Next Steps

The application is fully functional! You can:

1. Add sample inventory items
2. Test stock operations
3. Monitor alerts
4. Explore different user roles
5. Customize the UI
6. Add more features
7. Deploy to production

## 🎉 Success!

Your Inventory Management System is now complete with:
- ✅ Full authentication
- ✅ Real-time API integration
- ✅ Role-based access control
- ✅ Modern responsive UI
- ✅ Complete CRUD operations
- ✅ Stock management
- ✅ Alert system

**Enjoy using InvenTrack!** 🚀
