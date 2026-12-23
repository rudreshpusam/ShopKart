# Shopkart — e-commerce store (Spring Boot + React)

An online store with a customer storefront, a seller dashboard and an admin panel.
The backend is a Spring Boot REST API secured with JWT; the frontend is a React (Vite) single-page app.
Placed orders are published to Kafka, where consumers send the confirmation email and watch stock.

## Features

**Customers**
- Browse the catalogue: categories and sub-categories, search with suggestions, filters (category, brand, price, rating), sorting, deals, featured, top-rated and new products
- Product page with images, specifications, stock status, reviews (write, edit, delete, mark helpful) and similar products
- Wishlist (move to cart), cart with quantity changes and coupons
- Checkout in four steps: address, delivery option (standard / express / same day, gift wrap, notes), payment (UPI, card, net banking, cash on delivery), review
- Orders: list with filters, order details with tracking timeline, cancel, return within 7 days, invoice download, retry a failed payment
- Track an order by number, payment history
- Profile: edit details, address book, change password, my reviews, delete account; forgot / reset password by email

**Sellers**
- Seller dashboard at `/seller`: add, edit, restock, deactivate and reactivate **their own** products (a seller can't change anyone else's)

**Admins** (`/admin`; admin accounts don't shop)
- Dashboard: totals, revenue by week / month / year, orders by status, top products and sellers, recent orders
- Products (all sellers), orders (forward-only status changes, tracking numbers, invoices), users (roles, enable / disable, details, email one user)
- Categories (with sub-categories), payments and refunds, coupons, email all users

## Architecture

```
React (Vite, Redux Toolkit, Tailwind)  ──/api──►  Spring Boot REST API  ──►  MySQL
                                                      │  JWT filter → controllers → services → JPA repositories
                                                      │
                                                      └─ after the order commits ──► Kafka topic "order-placed"
                                                                                       ├─ order-email-group → confirmation email
                                                                                       └─ inventory-group   → stock log / low-stock warning
```

- **Layers:** `controller` (REST, validation) → `service` (business rules, transactions) → `repository` (Spring Data JPA) → `model` (entities). DTOs in `dto/request` and `dto/response`; errors are turned into JSON by `GlobalExceptionHandler`.
- **Security:** stateless JWT. `JwtAuthenticationFilter` reads the `Authorization: Bearer …` header. Roles: `ROLE_CUSTOMER`, `ROLE_SELLER`, `ROLE_ADMIN`. URL rules live in `SecurityConfig` (admins are blocked from shopping endpoints); method rules use `@PreAuthorize`.
- **Orders and stock:** stock is taken once, inside the order's own database transaction, with a conditional `UPDATE … WHERE stock >= qty` (two orders can't oversell the last unit). Cancel / return / status changes lock the order row, so stock is given back at most once.
- **Kafka:** `OrderEventProducer` publishes `OrderPlacedEvent` only after the order transaction commits, on a background thread, so the app keeps working when Kafka is down. Kafka delivers at least once, so each consumer records handled events in the `processed_events` table (unique on consumer + order number) and skips repeats — no duplicate emails.
- **Frontend:** React 18 + React Router 6, Redux Toolkit slices (auth, cart, wishlist, products, orders, categories), axios services in `frontend/src/services`. In development Vite proxies `/api` to the backend.

## Tech stack

Java 17 · Spring Boot 3.2 (Web, Data JPA, Security, Validation, Mail, Actuator) · Spring Kafka · MySQL 8 (H2 for tests) · JJWT · springdoc-openapi · Lombok
React 18 · Vite 5 · Redux Toolkit · React Router 6 · Tailwind CSS 3 · axios
Docker / Docker Compose · Apache Kafka 3.8 (KRaft) · JUnit 5, Mockito, MockMvc

## Configuration (environment variables)

No secrets are stored in tracked files. The backend reads them from environment variables, or for local runs from a git-ignored `.env` file in the project root (copy `.env.example` to `.env`).

| Variable | Required | What it is |
|---|---|---|
| `DB_URL` | no | JDBC URL (default: local MySQL `flipkart_db`) |
| `DB_USERNAME` | no | MySQL user (default `root`) |
| `DB_PASSWORD` | yes | MySQL password |
| `JWT_SECRET` | yes | Long random string used to sign tokens (64+ characters) |
| `ADMIN_EMAIL` | no | Admin account created on first start (default `admin@flipkart.local`) |
| `ADMIN_PASSWORD` | yes | Password for that admin account (only used when it is first created) |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | no | Gmail address and a Google **app password** for sending email; leave empty to skip email |
| `FRONTEND_URL` | no | Used in password-reset links (default `http://localhost:3000`) |
| `DEMO_ENABLED` | no | Create the demo customer / seller / admin accounts (default `true`) |
| `KAFKA_BOOTSTRAP_SERVERS` | no | Default `localhost:9092`; the app runs without Kafka, it just won't send emails |

Setting them on Windows instead of using `.env`:

```powershell
# current PowerShell window only
$env:JWT_SECRET = "..."; $env:DB_PASSWORD = "..."
# permanently for your user (open a new terminal afterwards)
setx JWT_SECRET "..."
```

In IntelliJ: *Run → Edit Configurations → your Spring Boot app → Environment variables*.

## Running locally

1. Start MySQL (any local MySQL 8) and, optionally, Kafka: `docker compose up -d kafka kafka-ui` (Kafka UI at http://localhost:8090).
2. Create `.env` from `.env.example` and fill in your values.
3. Start the backend from the project root: `.\mvnw.cmd spring-boot:run` (or run `FlipkartCloneApplication` in your IDE). It listens on http://localhost:8080. On first start it creates the roles, the admin account, 11 categories, 20 demo products and 3 coupons.
4. Start the frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:3000. Vite forwards `/api` to `BACKEND_URL` (default `http://localhost:8080`).

### With Docker Compose (whole stack)

```powershell
docker compose up -d --build
```

This starts MySQL (port 3307 on your machine), Kafka, the backend (8080) and the frontend served by nginx (http://localhost:3000). It reads `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` and the mail settings from `.env`.

## Trying it out

- **One-click demo logins:** the login page has *Login as Customer / Seller / Admin* buttons. They use demo accounts created on startup (password `Demo@123`, demo-only):

  | Role | Email | Lands on |
  |---|---|---|
  | Customer | `customer@demo.shopkart` | home page |
  | Seller | `seller@demo.shopkart` | `/seller` (owns 4 demo products) |
  | Admin | `admin@demo.shopkart` | `/admin` |

  For a real deployment turn them off: `DEMO_ENABLED=false` (backend, stops creating the accounts — delete any that already exist) and `VITE_DEMO_LOGIN=false` in `frontend/.env` (hides the buttons).
- **Admin:** log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. You land on `/admin`.
- **Seller:** register a normal account, then in the admin panel *Users* change its role to *Seller*. It gets a *Seller Dashboard* link.
- **Coupons:** `SAVE10` (10% off up to ₹500), `FLAT500` (₹500 off orders over ₹2,999), `FREESHIP`.
- **Payments are simulated:** a card number ending in `0000`, or a UPI ID starting with `fail` (e.g. `fail@okbank`), is declined so you can see the retry flow. Everything else succeeds. Cash-on-delivery orders are marked paid when delivered.

## API documentation

Swagger UI: http://localhost:8080/swagger-ui.html (OpenAPI JSON at `/v3/api-docs`). Main groups:

| Path | Who |
|---|---|
| `/api/auth/**` | public: register, login, refresh, forgot / reset password |
| `GET /api/products/**`, `/api/categories/**`, `/api/home/**`, `/api/coupons` | public catalogue |
| `/api/cart/**`, `/api/wishlist/**`, `/api/orders/**`, `/api/payments/**`, `/api/users/addresses/**`, reviews | customers and sellers (not admins) |
| `/api/users/profile`, `/api/users/change-password` | any logged-in user |
| `POST/PUT/DELETE /api/products/**`, `/api/products/mine` | sellers (own products) and admins |
| `/api/admin/**` | admins |

## Tests

```powershell
.\mvnw.cmd test
```

Uses the `test` profile (`application-test.properties`): in-memory H2, no Kafka broker, no real email. Covers services (Mockito), repositories (`@DataJpaTest`), the REST API through the full security chain (MockMvc), stock-taking / cancellation rules and Kafka re-delivery.
