# BookWorm - E-Bookstore Capstone Project

## Project Overview

BookWorm is a full-stack e-bookstore application where users can browse books, add them to a cart, and complete a full purchase flow including address entry, payment, and order history management.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Bootstrap 5, React Router 6, Axios |
| Backend | Java 17, Spring Boot 3.2, Spring Security, JWT |
| Database | PostgreSQL |

## How the Application Works

```
React (localhost:5173) → REST API → Spring Boot (localhost:8080) → PostgreSQL (localhost:5432/bookworm)
```

1. React sends HTTP requests via Axios to the Spring Boot backend
2. Spring Boot processes the request, queries PostgreSQL via Spring Data JPA
3. Data is returned as JSON back to React and displayed to the user

## How to Run

### Step 1 — PostgreSQL Setup

```sql
-- Run in psql or pgAdmin
CREATE DATABASE bookworm;
```

Update credentials in `backend/src/main/resources/application.properties` if needed:
```properties
spring.datasource.username=postgres
spring.datasource.password=password
```

### Step 2 — Run the Backend

```bash
cd backend
mvn spring-boot:run
```

The backend starts at `http://localhost:8080`. Sample data (25 books, 20 categories) is loaded automatically on first run.

### Step 3 — Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Main Features

- **Browse Catalogue**: Category sidebar, search bar, format/language/price filters
- **Book Details**: Full book info, author bio, reviews, related books
- **User Authentication**: Register, login, logout with JWT
- **Shopping Cart**: Add/remove books, update quantities
- **Checkout**: Address form with saved address support, coupon code (SAVE10)
- **Gift Points**: Earn 10 pts per ₹100 spent; redeem at checkout
- **Payment**: Credit Card, Debit Card, UPI, Wallet simulation
- **Order Confirmation**: Post-payment confirmation screen
- **Order History**: View all past orders with status badges
- **Buy Again**: Re-add order items to cart in one click
- **Order Cancellation**: Cancel within 24 hours of placing
- **Wishlist**: Save books to wishlist, add to cart from there
- **Recommendations**: Based on past purchase categories
- **Authors Page**: Browse all authors and their books

## Admin Panel

A default admin account is created automatically on first start:

| | |
|---|---|
| Email | `admin@bookworm.com` |
| Password | `admin123` |

(Change them with `admin.email` / `admin.password` in `application.properties` before the first run, or make another user an admin from **Admin → Users**.)

Log in with that account and you are taken to `/admin`:

- **Dashboard**: revenue, orders, customers, 7-day revenue chart, top sellers, low-stock list, recent orders
- **Books & Stock**: add, edit, hide or delete books, set stock (+/−/exact), filter by stock level
- **Orders**: all customer orders, filter/search, move through CONFIRMED → SHIPPED → DELIVERED, or cancel (stock is restored)
- **Categories**: add, rename, delete
- **Users**: customers with order counts and spend, grant or remove admin
- **Reviews**: remove inappropriate reviews

Stock is enforced in the store: customers cannot add more copies than exist, checkout reduces stock, and cancelling an order puts it back.

## Main User Flow

```
Register/Login → Browse Catalogue → Click Book → Book Detail Page
→ Add to Cart → Cart Page (address form + order summary)
→ Pay Now → Payment Page → Confirm Payment
→ Confirmation Page → View Orders / Continue Shopping
```

## Backend Components

| Component | Description |
|-----------|-------------|
| `AuthController` | Login/register endpoints |
| `BookController` | Book listing, filtering, search, recommendations |
| `CartController` | Add/update/remove cart items |
| `OrderController` | Checkout, order history, cancel, buy again |
| `AddressController` | Save/manage shipping addresses |
| `WishlistController` | Wishlist management |
| `ReviewController` | Book reviews |
| `UserController` | User profile |
| `AuthService` | JWT generation, password encoding |
| `OrderService` | Checkout logic, gift points, cancellation |
| `DataInitializer` | Seeds 25 books + 20 categories on first run |

## Frontend Components

| Component/Page | Description |
|---------------|-------------|
| `CataloguePage` | Main browse page with sidebar + filter bar |
| `BookDetailPage` | Book details, reviews, related books |
| `CartPage` | Shopping cart + address form + order summary |
| `PaymentPage` | Payment method selection and form |
| `ConfirmationPage` | Post-payment success screen |
| `OrdersPage` | Order history with cancel + buy again |
| `WishlistPage` | Saved wishlist |
| `AuthorsPage` | Browse by author |
| `AuthContext` | Global auth state (user, token) |
| `CartContext` | Global cart state + API calls |

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/books` | List books with filters |
| GET | `/api/books/{id}` | Book detail |
| GET | `/api/books/recommended` | Personalized recommendations |
| GET | `/api/books/bestsellers` | Bestseller list |
| GET | `/api/books/new-launches` | New launches |
| GET | `/api/categories` | All categories |
| GET | `/api/cart` | Get cart |
| POST | `/api/cart/add` | Add to cart |
| PUT | `/api/cart/update/{id}` | Update quantity |
| DELETE | `/api/cart/remove/{id}` | Remove from cart |
| POST | `/api/orders/checkout` | Place order |
| GET | `/api/orders` | Order history |
| PUT | `/api/orders/{id}/cancel` | Cancel order |
| POST | `/api/orders/{id}/buy-again` | Buy again |
| GET | `/api/wishlist` | Get wishlist |
| POST | `/api/wishlist/add/{bookId}` | Add to wishlist |
| GET | `/api/reviews/book/{id}` | Book reviews |
| POST | `/api/reviews` | Submit review |

## Database Overview

| Table | Key Columns |
|-------|-------------|
| `users` | id, username, email, password, gift_points |
| `categories` | id, name |
| `books` | id, title, author, price, format, category_id, is_featured, is_bestseller, is_new_launch |
| `cart_items` | id, user_id, book_id, quantity |
| `orders` | id, user_id, status, total_amount, payment_method, ship_* fields |
| `order_items` | id, order_id, book_id, quantity, price |
| `addresses` | id, user_id, first_name, last_name, address, city, state, country, pin |
| `wishlists` | id, user_id, book_id |
| `reviews` | id, book_id, user_id, rating, comment |
