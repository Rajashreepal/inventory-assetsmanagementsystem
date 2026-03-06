# API Integration Guide

## Backend Status
✅ ASP.NET Core 8.0 Web API is running on **http://localhost:5086**
✅ Database created and seeded on Azure SQL Server
✅ CORS enabled for Angular frontend (http://localhost:4200)

## Frontend Status
✅ Angular app is running on **http://localhost:4200**

## API Base URL
```
http://localhost:5086/api
```

## Authentication Endpoints

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@inventrack.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "u1",
    "name": "Admin User",
    "email": "admin@inventrack.com",
    "role": "admin"
  }
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "New User",
  "email": "user@example.com",
  "password": "password123",
  "role": "staff"
}

Response:
{
  "success": true,
  "message": "Registration successful. Please login."
}
```

## Inventory Endpoints

### Get All Items
```http
GET /api/inventory
Authorization: Bearer {token}
```

### Get Item by ID
```http
GET /api/inventory/{id}
Authorization: Bearer {token}
```

### Create Item
```http
POST /api/inventory
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Laptop Dell XPS 15",
  "sku": "ELEC-001",
  "category": "Electronics",
  "quantity": 25,
  "unit": "pcs",
  "unitPrice": 1200,
  "lowStockThreshold": 5,
  "supplier": "Dell Inc.",
  "location": "Warehouse A",
  "description": "High-performance laptop",
  "createdBy": "u1"
}
```

### Update Item
```http
PUT /api/inventory/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Name",
  "sku": "ELEC-001",
  "category": "Electronics",
  "quantity": 30,
  "unit": "pcs",
  "unitPrice": 1200,
  "lowStockThreshold": 5,
  "supplier": "Dell Inc.",
  "location": "Warehouse A",
  "description": "Updated description",
  "createdBy": "u1"
}
```

### Delete Item
```http
DELETE /api/inventory/{id}
Authorization: Bearer {token}
```

### Update Stock (Stock In/Out)
```http
POST /api/inventory/stock
Authorization: Bearer {token}
Content-Type: application/json

{
  "itemId": "i1",
  "type": "stock_in",  // or "stock_out"
  "quantity": 10,
  "reason": "New shipment arrived",
  "performedBy": "u1"
}

Response:
{
  "success": true,
  "message": "Stock added successfully."
}
```

### Get Dashboard Statistics
```http
GET /api/inventory/dashboard
Authorization: Bearer {token}

Response:
{
  "totalItems": 6,
  "totalValue": 45000.00,
  "lowStockCount": 2,
  "outOfStockCount": 1,
  "recentTransactions": [...],
  "categoryBreakdown": {
    "Electronics": 2,
    "Furniture": 2,
    "Office Supplies": 1,
    "Consumables": 1
  },
  "items": [...]
}
```

## Alert Endpoints

### Get All Alerts
```http
GET /api/alerts
Authorization: Bearer {token}
```

### Acknowledge Alert
```http
PUT /api/alerts/{id}/acknowledge
Authorization: Bearer {token}
```

### Acknowledge All Alerts
```http
PUT /api/alerts/acknowledge-all
Authorization: Bearer {token}
```

### Get Unacknowledged Count
```http
GET /api/alerts/unacknowledged-count
Authorization: Bearer {token}
```

## Transaction Endpoints

### Get All Transactions
```http
GET /api/transactions
Authorization: Bearer {token}
```

### Get Transaction by ID
```http
GET /api/transactions/{id}
Authorization: Bearer {token}
```

## Default Test Users

| Email | Password | Role |
|-------|----------|------|
| admin@inventrack.com | admin123 | admin |
| manager@inventrack.com | manager123 | manager |
| staff@inventrack.com | staff123 | staff |

## Next Steps to Connect Frontend

1. Update Angular environment files with API URL
2. Modify auth.service.ts to call real API endpoints
3. Modify inventory.service.ts to call real API endpoints
4. Add HTTP interceptor for JWT token
5. Remove localStorage mock data logic

## Testing the API

You can test the API using:
- Swagger UI: http://localhost:5086/swagger
- Postman
- cURL commands
- Browser DevTools

## Example cURL Test

```bash
# Login
curl -X POST http://localhost:5086/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@inventrack.com","password":"admin123"}'

# Get all items (replace TOKEN with actual token from login)
curl -X GET http://localhost:5086/api/inventory \
  -H "Authorization: Bearer TOKEN"
```
