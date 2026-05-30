# Mini POS

A lightweight, open-source Point of Sale system built with React 19, Express 5, and SQLite3. Designed for small businesses — no cloud dependency, runs entirely on-premise.

![Dashboard](https://placehold.co/900x500/1e293b/fff?text=Mini+POS+Dashboard)

## Features

- **Authentication** — JWT-based login with protected routes
- **Products** — Full CRUD with category, price, and stock management; low-stock indicator
- **Clients** — Customer registry with search
- **Reports** — Sales summary (today / week / month / year) and top-selling products

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express 5 |
| Database | SQLite3 (via better-sqlite3) |
| Auth | JWT + bcrypt |
| Security | Helmet, CORS |

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/mini-pos.git
cd mini-pos

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### Configuration

```bash
# backend/.env
cp backend/.env.example backend/.env
```

Edit `backend/.env` and set your own `JWT_SECRET`.

### Run in development

```bash
# Terminal 1 — Backend (port 3000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

**Default credentials:**
```
Email:    admin@minipos.com
Password: admin123
```

## API Documentation

Base URL: `http://localhost:3000/api`

All endpoints except `/auth/login` require the header:
```
Authorization: Bearer <token>
```

---

### Auth

#### `POST /auth/login`

Authenticate a user and receive a JWT token.

**Request body:**
```json
{
  "email": "admin@minipos.com",
  "password": "admin123"
}
```

**Response `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@minipos.com"
  }
}
```

**Error `401`:**
```json
{ "error": "Credenciales incorrectas" }
```

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@minipos.com","password":"admin123"}'
```

---

#### `GET /auth/me`

Returns the authenticated user's profile.

**Response `200`:**
```json
{
  "id": 1,
  "name": "Admin",
  "email": "admin@minipos.com"
}
```

```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <token>"
```

---

### Products

#### `GET /products`

Returns all products. Supports search by name or category.

**Query params:**

| Param | Type | Description |
|---|---|---|
| `search` | string | Filter by name or category |

**Response `200`:**
```json
[
  {
    "id": 1,
    "name": "Laptop",
    "category": "Electronics",
    "price": 1200.00,
    "stock": 15,
    "created_at": "2025-01-10 09:00:00"
  }
]
```

```bash
curl "http://localhost:3000/api/products?search=laptop" \
  -H "Authorization: Bearer <token>"
```

---

#### `GET /products/:id`

Returns a single product by ID.

**Response `200`:** Product object  
**Error `404`:** `{ "error": "Producto no encontrado" }`

```bash
curl http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>"
```

---

#### `POST /products`

Creates a new product.

**Request body:**
```json
{
  "name": "Laptop",
  "category": "Electronics",
  "price": 1200.00,
  "stock": 15
}
```

**Response `201`:** Created product object

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","category":"Electronics","price":1200,"stock":15}'
```

---

#### `PUT /products/:id`

Updates an existing product.

**Request body:** Same as POST  
**Response `200`:** Updated product object  
**Error `404`:** Product not found

```bash
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop Pro","category":"Electronics","price":1500,"stock":10}'
```

---

#### `DELETE /products/:id`

Deletes a product.

**Response `204`:** No content  
**Error `404`:** Product not found

```bash
curl -X DELETE http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>"
```

---

### Clients

#### `GET /clients`

Returns all clients. Supports search by name or email.

**Query params:**

| Param | Type | Description |
|---|---|---|
| `search` | string | Filter by name or email |

**Response `200`:**
```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1 555 0100",
    "created_at": "2025-01-10 09:00:00"
  }
]
```

```bash
curl "http://localhost:3000/api/clients?search=john" \
  -H "Authorization: Bearer <token>"
```

---

#### `POST /clients`

Creates a new client.

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1 555 0100"
}
```

**Response `201`:** Created client object  
**Error `409`:** Email already registered

```bash
curl -X POST http://localhost:3000/api/clients \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"+1 555 0100"}'
```

---

#### `PUT /clients/:id`

Updates an existing client.

**Request body:** Same as POST  
**Response `200`:** Updated client object

```bash
curl -X PUT http://localhost:3000/api/clients/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"+1 555 9999"}'
```

---

#### `DELETE /clients/:id`

Deletes a client.

**Response `204`:** No content

```bash
curl -X DELETE http://localhost:3000/api/clients/1 \
  -H "Authorization: Bearer <token>"
```

---

### Reports

#### `GET /reports/summary`

Returns sales summary and totals.

**Query params:**

| Param | Type | Values | Default |
|---|---|---|---|
| `period` | string | `today`, `week`, `month`, `year` | `month` |

**Response `200`:**
```json
{
  "salesToday": 3500.00,
  "salesMonth": 48200.00,
  "totalProducts": 24,
  "totalClients": 87
}
```

```bash
curl "http://localhost:3000/api/reports/summary?period=month" \
  -H "Authorization: Bearer <token>"
```

---

#### `GET /reports/top-products`

Returns best-selling products for the given period.

**Query params:**

| Param | Type | Default | Description |
|---|---|---|---|
| `period` | string | `month` | Time period |
| `limit` | number | `5` | Max results |

**Response `200`:**
```json
[
  {
    "id": 3,
    "name": "Laptop",
    "units": 42,
    "total": 50400.00
  }
]
```

```bash
curl "http://localhost:3000/api/reports/top-products?period=month&limit=5" \
  -H "Authorization: Bearer <token>"
```

---

### Sales

#### `GET /sales`

Returns the last 50 sales with client name.

**Response `200`:**
```json
[
  {
    "id": 1,
    "total": 2400.00,
    "client_name": "John Doe",
    "created_at": "2025-01-10 14:32:00"
  }
]
```

```bash
curl http://localhost:3000/api/sales \
  -H "Authorization: Bearer <token>"
```

---

#### `GET /sales/:id`

Returns a sale with its line items.

**Response `200`:**
```json
{
  "id": 1,
  "total": 2400.00,
  "client_name": "John Doe",
  "client_email": "john@example.com",
  "created_at": "2025-01-10 14:32:00",
  "items": [
    {
      "product_name": "Laptop",
      "quantity": 2,
      "unit_price": 1200.00
    }
  ]
}
```

```bash
curl http://localhost:3000/api/sales/1 \
  -H "Authorization: Bearer <token>"
```

---

#### `POST /sales`

Creates a sale, decrements stock for each item, and runs atomically inside a transaction.

**Request body:**
```json
{
  "client_id": 1,
  "items": [
    { "product_id": 3, "quantity": 2, "unit_price": 1200.00 }
  ]
}
```

> `client_id` is optional. `items` must have at least one entry.

**Response `201`:** Created sale object  
**Error `400`:** Insufficient stock or product not found

```bash
curl -X POST http://localhost:3000/api/sales \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"client_id":1,"items":[{"product_id":3,"quantity":2,"unit_price":1200}]}'
```

---

## Project Structure

```
mini-pos/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── database.js      # SQLite setup + seed
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── products.js
│   │   │   ├── clients.js
│   │   │   ├── reports.js
│   │   │   └── sales.js
│   │   └── index.js             # Express app entry
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Sales.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Clients.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## License

MIT
