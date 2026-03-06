# Quick Start Guide

## Current Status ✅

Both applications are currently running:
- **Backend API**: http://localhost:5086
- **Frontend App**: http://localhost:4200
- **Swagger UI**: http://localhost:5086/swagger

## Access the Application

1. Open your browser and navigate to: **http://localhost:4200**

2. Login with any of these test accounts:

   | Role | Email | Password |
   |------|-------|----------|
   | Admin | admin@inventrack.com | admin123 |
   | Manager | manager@inventrack.com | manager123 |
   | Staff | staff@inventrack.com | staff123 |

3. You'll be redirected to the dashboard after successful login

## Features Available

### Dashboard
- View total items, total value, low stock, and out of stock counts
- See recent transactions
- View category breakdown
- Monitor items needing attention

### Inventory Management
- View all inventory items
- Add new items (Admin/Manager only)
- Edit existing items (Admin/Manager only)
- Delete items (Admin/Manager only)
- Update stock (Stock In/Out)
- Search and filter items

### Alerts
- View low stock alerts
- View out of stock alerts
- Acknowledge individual alerts
- Acknowledge all alerts at once

### User Roles
- **Admin**: Full access to all features
- **Manager**: Can manage inventory (add, edit, delete, stock operations)
- **Staff**: Can view inventory and perform stock operations only

## API Documentation

Access Swagger UI for complete API documentation:
**http://localhost:5086/swagger**

## Stopping the Applications

### Stop Frontend
```bash
# In the terminal running npm start
Ctrl + C
```

### Stop Backend
```bash
# In the terminal running dotnet run
Ctrl + C
```

## Restarting the Applications

### Start Backend
```bash
cd InventoryAPI
dotnet run
```

### Start Frontend
```bash
cd inventory-app
npm start
```

## Database

The application is connected to Azure SQL Server:
- Server: allinone-db-server.database.windows.net
- Database: Assets-db
- Tables: Users, InventoryItems, StockTransactions, Alerts

## Troubleshooting

### Frontend won't load
- Check if Angular dev server is running on port 4200
- Check browser console for errors
- Try clearing browser cache and localStorage

### API calls failing
- Verify backend is running on port 5086
- Check if you're logged in (token in localStorage)
- Check browser Network tab for error details

### Login not working
- Verify backend is running
- Check browser console for errors
- Try using exact credentials from the table above

### CORS errors
- Ensure backend is running on port 5086
- Ensure frontend is running on port 4200
- Restart both applications if needed

## Next Steps

1. Test all features with different user roles
2. Add sample inventory items
3. Perform stock operations
4. Monitor alerts
5. Explore the API via Swagger UI

Enjoy using InvenTrack! 🚀
