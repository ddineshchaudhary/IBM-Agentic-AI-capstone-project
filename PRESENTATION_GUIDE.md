# BookWorm — Presentation Guide

## 1. What is this project?

BookWorm is an online bookstore web application — similar to Amazon for books. Users can browse a catalogue of 25+ books, register/login, add books to a shopping cart, and complete a full purchase including address entry, payment, and confirmation. After purchase, users can view their order history, cancel orders, or buy again.

---

## 2. What can the user do?

- Browse books by category (20 categories: Romance, Mystery, Sci-Fi, etc.)
- Search for books by title or author
- Filter books by format, language, and price range
- View detailed information about any book
- Read and write reviews
- Add books to a wishlist
- Add books to a shopping cart
- Enter a shipping address at checkout
- Apply discount coupons (try: **SAVE10**)
- Use gift points earned from previous purchases
- Pay using Credit Card, Debit Card, UPI, or Wallet
- See a purchase confirmation screen
- View their full order history
- Buy the same books again in one click
- Cancel an order within 24 hours

---

## 3. Complete user journey

1. Open `http://localhost:5173`
2. Browse the catalogue — see Recommended, Bestsellers, New Launches
3. Click a book → see Book Detail page
4. Register/Login (click "Login" in navbar)
5. Add book to cart
6. Go to cart → fill address → click "Pay Now"
7. Choose payment method → fill details → click "Pay Now"
8. See confirmation screen with purchased books
9. Click "View Orders" to see order history
10. Click "Buy Again" to re-add books to cart
11. Cancel an order (within 24 hours)

---

## 4. What happens in the frontend?

The frontend is built with **React** using **Vite** as the build tool.

- **React Router** handles navigation between pages
- **Axios** sends HTTP requests to the backend API
- **Bootstrap** provides responsive styling
- The dark theme is applied through custom CSS variables
- `AuthContext` stores the logged-in user and JWT token globally
- `CartContext` keeps the cart count updated across all pages

---

## 5. What happens in the backend?

The backend is built with **Spring Boot** (Java).

- **Spring Web** handles incoming HTTP requests and routes them to controllers
- **Spring Security** + **JWT** protects routes so only logged-in users can checkout, view orders, etc.
- **Spring Data JPA** talks to the PostgreSQL database using Java entity classes
- Controllers receive requests → pass to Services → Services use Repositories to query the database → response returns as JSON

---

## 6. How does PostgreSQL fit in?

PostgreSQL stores all persistent data:
- User accounts (email, hashed password, gift points)
- The full book catalogue (25 books with categories, prices, descriptions)
- Each user's cart, orders, wishlist, addresses, and reviews
- When the backend starts for the first time, it automatically creates all tables and inserts the sample data

---

## 7. How does React communicate with Spring Boot?

```
User clicks "Add to Cart"
     ↓
React calls: POST /api/cart/add  (with JWT token in header)
     ↓
Vite dev server proxies request to http://localhost:8080
     ↓
Spring Boot CartController receives it
     ↓
CartService saves the item to PostgreSQL
     ↓
Response (JSON) sent back to React
     ↓
React updates the cart icon count
```

---

## 8. What are the important entities?

| Entity | What it represents |
|--------|--------------------|
| `User` | A registered customer (email, password, gift points) |
| `Book` | A book in the store (title, author, price, category) |
| `Category` | A book genre (Romance, Mystery, etc.) |
| `CartItem` | One book in a user's current shopping cart |
| `Order` | A completed purchase (status, total, shipping address) |
| `OrderItem` | One book line within an order |
| `Address` | A saved shipping address |
| `Wishlist` | A book saved by a user for later |
| `Review` | A user's rating and comment on a book |

---

## 9. What are the important APIs?

| API | What it does |
|-----|-------------|
| `POST /api/auth/login` | Verify email/password, return JWT token |
| `POST /api/auth/register` | Create new account |
| `GET /api/books` | Return all books (with optional filters) |
| `GET /api/books/recommended` | Books suggested based on order history |
| `POST /api/cart/add` | Add a book to the user's cart |
| `POST /api/orders/checkout` | Place an order from cart |
| `GET /api/orders` | Get the user's order history |
| `PUT /api/orders/{id}/cancel` | Cancel an order |
| `POST /api/orders/{id}/buy-again` | Re-add order items to cart |

---

## 10. How does login work?

1. User enters email and password on the Login page
2. React sends `POST /api/auth/login` with the credentials
3. Spring Boot finds the user in the database by email
4. It compares the entered password against the **BCrypt-hashed** password stored in the database
5. If correct, Spring Boot generates a **JWT token** (a secure string that proves identity)
6. React stores this token in `localStorage`
7. Every future request includes the token in the `Authorization: Bearer <token>` header
8. Spring Boot's `JwtFilter` validates the token on each request

---

## 11. How does cart work?

1. Each cart item is stored in the `cart_items` table (user_id + book_id + quantity)
2. When user adds a book: if it's already in cart, quantity increases; otherwise a new row is inserted
3. CartContext in React fetches the cart from the API and keeps a running count for the navbar badge
4. Cart is cleared automatically when an order is placed

---

## 12. How does checkout work?

1. User reviews cart items on the Cart page
2. Fills in a shipping address (or selects a saved one)
3. Optionally applies coupon code `SAVE10` (10% discount)
4. Optionally redeems gift points (1 point = ₹1, earned from past purchases)
5. Clicks "Pay Now" → goes to Payment page

---

## 13. How does payment work?

1. User selects payment method: Credit Card, Debit Card, UPI, or Wallet
2. Fills in payment details
3. Clicks "Pay Now"
4. React calls `POST /api/orders/checkout` with address + payment method
5. Backend creates the Order record in PostgreSQL
6. Cart is cleared
7. User earns gift points (10 pts per ₹100 spent)
8. React navigates to the Confirmation page

*Note: This is a simulated payment — no real money is charged.*

---

## 14. How does order history work?

1. `GET /api/orders` returns all orders for the logged-in user, newest first
2. Each order shows its status (CONFIRMED / SHIPPED / DELIVERED / CANCELLED)
3. Each order lists the books purchased with cover colors, titles, and prices
4. **Buy Again**: calls `POST /api/orders/{id}/buy-again`, which re-adds those books to the cart
5. **Cancel Order**: only available within 24 hours of placing; calls `PUT /api/orders/{id}/cancel`

---

## 15. Simple explanation for the presentation

> "BookWorm is a full-stack e-commerce web application for books.
>
> The frontend is built with React and shows the user interface — the book catalogue, cart, and checkout screens. The backend is built with Java Spring Boot and handles all the business logic — checking passwords, saving orders, managing the cart. All data is stored in a PostgreSQL database.
>
> When a user logs in, the backend gives them a JWT security token. Every time they do something that needs to be secure — like placing an order — that token is sent along with the request to prove who they are.
>
> The complete flow is: Browse → Add to Cart → Enter Address → Pay → See Confirmation → View Order History. This covers the entire e-commerce experience from start to finish."

---

## Running the Demo

```
1. Start PostgreSQL (database: bookworm)
2. cd backend && mvn spring-boot:run
3. cd frontend && npm install && npm run dev
4. Open http://localhost:5173
5. Register a new account
6. Browse books, add to cart, checkout with coupon SAVE10
7. View your order in "My Orders"
```
