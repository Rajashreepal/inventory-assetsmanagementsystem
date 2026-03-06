# Inventory Management API

ASP.NET Core 8.0 Web API for Inventory Management System

## Features

- JWT Authentication
- User Management (Admin, Manager, Staff roles)
- Inventory CRUD operations
- Stock In/Out transactions
- Low stock and out-of-stock alerts
- Dashboard statistics
- SQL Server database with Entity Framework Core

## Database Connection

Connected to Azure SQL Server:
- Server: allinone-db-server.database.windows.net
- Database: Assets-db

## Default Users

| Email | Password | Role |
|-------|----------|------|
| admin@inventrack.com | admin123 | admin |
| manager@inventrack.com | manager123 | manager |
| staff@inventrack.com | staff123 | staff |

## API Endpoints

### Authentication
- POST `/api/auth/login` - User login
- POST `/api/auth/register` - User registration

### Inventory
- GET `/api/inventory` - Get all items
- GET `/api/inventory/{id}` - Get item by ID
- POST `/api/inventory` - Create new item
- PUT `/api/inventory/{id}` - Update item
- DELETE `/api/inventory/{id}` - Delete item
- POST `/api/inventory/stock` - Update stock (in/out)
- GET `/api/inventory/dashboard` - Get dashboard statistics

### Alerts
- GET `/api/alerts` - Get all alerts
- PUT `/api/alerts/{id}/acknowledge` - Acknowledge alert
- PUT `/api/alerts/acknowledge-all` - Acknowledge all alerts
- GET `/api/alerts/unacknowledged-count` - Get unacknowledged count

### Transactions
- GET `/api/transactions` - Get all transactions
- GET `/api/transactions/{id}` - Get transaction by ID

## Running the API

```bash
dotnet run
```

The API will be available at:
- HTTPS: https://localhost:5001
- HTTP: http://localhost:5000
- Swagger UI: https://localhost:5001/swagger

## CORS Configuration

The API is configured to accept requests from:
- http://localhost:4200 (Angular frontend)
