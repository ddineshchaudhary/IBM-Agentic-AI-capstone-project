# BookWorm: Live Demo Script

About 15 minutes. Each scene has **Do** (what to click), **Say** (what to tell the audience) and **Expect** (what should appear, so you can spot a problem early).

---

## 0. Before you start (10 minutes ahead)

### Start everything
| What | Command | Check |
|---|---|---|
| PostgreSQL | already running as a Windows service | port 5432 |
| Backend | `cd backend` then `mvn spring-boot:run` | wait for "Started BookwormApplication" |
| Frontend | `cd frontend` then `npm run dev` | open http://localhost:5173 |

### Accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@bookworm.com` | `admin123` |
| Customer | **you register a new one live** (Scene 3) | pick one, e.g. `demo1234` |

### Clean the demo data
Run in pgAdmin's Query Tool (database `bookworm`) so the dashboard starts empty and every book has stock. Do this before every rehearsal and before the real demo.

```sql
BEGIN;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM cart_items;
DELETE FROM wishlists;
DELETE FROM reviews;
DELETE FROM addresses;
DELETE FROM users WHERE role IS DISTINCT FROM 'ADMIN';
UPDATE books SET stock = 50, active = true;
COMMIT;
```
Optional, makes the first order number #1: `ALTER SEQUENCE orders_id_seq RESTART WITH 1;`

### Quick checks
- [ ] Log out of the browser, then **hard refresh** (Ctrl+Shift+R).
- [ ] Open a **second browser window** (or a private window) and log in as the admin there. You will switch between the two windows during the demo.
- [ ] Browser zoom at 100%, bookmarks bar hidden, notifications off.
- [ ] Have `resources/Architecture.png` open in a tab for Scene 1.
- [ ] The "Test Book" by "Tester" is still in the catalogue. Remove it first: **Admin → Books & Stock**, search "Test Book", click the bin icon.
- [ ] **Books to use:** *The Art of Focus*, *The Art of Learning*, *Mindful Living*, *The Path to Success*. Their descriptions display correctly. Some other books, such as *Atomic Habits for Beginners*, show `â€”` instead of a dash, so don't open those.

---

## Timeline

| # | Scene | Time |
|---|---|---|
| 1 | Introduction and architecture | 1:30 |
| 2 | Browsing as a guest | 1:30 |
| 3 | Register | 0:45 |
| 4 | Book page: wishlist, review | 1:30 |
| 5 | Cart and checkout | 2:00 |
| 6 | Payment and confirmation | 1:30 |
| 7 | My Orders: buy again, cancel | 1:30 |
| 8 | Light mode, authors | 1:00 |
| 9 | Admin panel | 4:00 |
| 10 | Close | 0:45 |

---

## Scene 1: Introduction and architecture (1:30)

**Do:** Show `Architecture.png`.

**Say:**
> "This is BookWorm, a full-stack online bookstore. A customer can browse, search, add books to a cart, pay and track orders. There is also an admin panel for the store owner to manage books, stock and orders."
>
> "The frontend is React with Vite. It talks over REST to a Spring Boot backend, which uses Spring Data JPA to store everything in PostgreSQL. Login uses JWT tokens, and passwords are hashed with BCrypt."

**Expect:** Nothing to click. Keep it short.

---

## Scene 2: Browsing as a guest (1:30)

**Do:** Go to http://localhost:5173 while logged out.
1. Scroll the home page: **Recommended**, **Bestsellers this Month**, **New Launches**.
2. Click a category in the left sidebar (e.g. **Mystery**).
3. Type `focus` in the search box.
4. Change a filter (Format: Hardcover, or Price Range).

**Say:**
> "Without logging in, anyone can browse. The catalogue has about 70 books in 20 categories. Search, category, format, language and price filters all go to the backend, which queries PostgreSQL."

**Then:** Click **Add to Cart** on any book.

**Expect:** You are sent to the login page.
> "Buying needs an account, so the app sends guests to login."

---

## Scene 3: Register (0:45)

**Do:** Click **Register** and fill in Full Name `Demo User`, Email `demo@bookworm.com`, Password `demo1234`, and the same again in **Confirm Password**.

**Say:**
> "The password is hashed with BCrypt before it is saved, and the server returns a JWT token. The browser sends that token with every request."

**Expect:** You land on the home page, logged in. The navbar now shows **My Orders / My Wishlist / My Writers**, a gift-points counter (0 pts) and the cart icon.

---

## Scene 4: Book page, wishlist, review (1:30)

**Do:**
1. On the home page, click the **heart** on *The Art of Learning*. It fills in.
2. Click the title of *The Art of Focus* to open its page.
3. Point out the description, author bio, rating, **Related Reads** on the right, and the stock line.
4. Click **Add to Wishlist**, then click it again (it toggles).
5. Click **Add to Cart**. The button says **Added!** and the cart badge shows 1.
6. Scroll to **Reviews**, give 5 stars, write "Very practical, loved it", click **Submit**.

**Say:**
> "Wishlist, cart and reviews are saved per user in the database. The heart icon is the same on every page, because the wishlist state is shared across the app."

**Expect:** The review appears at the top of the list at once.

---

## Scene 5: Cart and checkout (2:00)

**Do:**
1. Open **My Wishlist**. Click **Add to Cart** on *The Art of Learning*. You land on the cart with 2 books.
2. Click **+** on one book, then **−**. The total updates.
3. Click **Pay Now** with the address empty. It is blocked.
4. Fill in the address (any details; email and phone are required).
5. **After** the name and address are filled in, tick **Save this address for future orders**. (It only saves if the name is already typed when you tick it.)
6. Type `SAVE10` in the coupon box and click **Apply**.
7. Point at the summary: price, **12% tax**, **free delivery**, **10% discount**, total.
8. Click **Pay Now**.

**Say:**
> "The cart is stored in the database, so it follows the user across devices. Tax is 12%, and the coupon `SAVE10` takes 10% off. The server recalculates the real total at checkout, so the browser can't change the price."

---

## Scene 6: Payment and confirmation (1:30)

**Do:**
1. Click **Pay Now** with empty card fields. An error appears.
2. Click through the tabs **Credit Card / Debit Card / UPI / Wallet**.
3. Go back to **Credit Card**, click **Autofill**, then **Pay Now**.

**Say:**
> "Payment is simulated for this project, since there is no real gateway. It validates the form and then places the order. In a production version this is where Razorpay or Stripe would be added."

**Expect:** A short spinner, then the confirmation screen with the purchased books, order number and total paid.

**Then:** Click **View Orders**.

---

## Scene 7: My Orders, buy again, cancel (1:30)

**Do:**
1. Show the order: status **CONFIRMED**, books, total, est. delivery.
2. Click **Buy Again**. The books go back into the cart and you land on the cart page.
3. Choose **Use Saved Address** and tick the saved one, apply `SAVE10`, **Pay Now → Autofill → Pay Now**. This is order #2.
4. Back in **My Orders**, the new order is on top and the older one below it.
5. On order #2, click **Cancel Order** and confirm. Its status turns **CANCELLED**.
6. Click the **Cancelled** filter chip, then **All**.

**Say:**
> "Orders are sorted newest first. Customers can cancel within 24 hours. Cancelling puts the books back in stock and refunds any gift points used. For every ₹100 spent the customer earns 10 gift points, and they can redeem them on a later checkout."

**Expect:** The gift-points counter in the navbar has gone up after the purchases.

---

## Scene 8: Light mode and authors (1:00)

**Do:**
1. Click the **sun / moon** icon in the navbar. The whole app switches theme. Reload to show it is remembered.
2. Open **My Writers**: a grid of authors with search, an **A–Z** filter and pages.
3. Click an author to see their profile and books.
4. Switch back to the theme you prefer.

**Say:**
> "The whole interface runs on theme variables, so light and dark mode apply everywhere, including the admin panel."

---

## Scene 9: Admin panel (4:00)

Use the **second window**, logged in as `admin@bookworm.com`. Admin login goes straight to the panel. Admins see the **Admin Panel** link in the navbar, and customers don't.

> "The store owner has a separate panel. The server only allows admin accounts to use it. A normal customer who tries those URLs gets a 403."

### 9a. Dashboard (0:45)
Refresh the page. Point out: **revenue**, **total orders**, **orders to fulfil**, the **7-day revenue chart**, **orders by status** (one confirmed, one cancelled), **top selling books** and **recent orders**.
> "This is the order we just placed as a customer. It is live data from PostgreSQL."

### 9b. Books and stock (1:30)
1. Open **Books & Stock**. Find *The Art of Focus*.
   > "It was 50 and is now 49. The sale reduced it, and the cancelled order put its books back."
2. Click **+1** and **−1**, then type `3` in the stock box and click **Set**. The badge turns amber: **Low · 3**.
3. Set *Mindful Living* to `0`. The badge turns red: **Out of stock**.
4. Switch to the customer window, reload, and open *Mindful Living*. The button reads **Out of stock** and is disabled.
5. Back in admin, click **Add new book**. Enter a title, an author, price `199`, stock `10`, a category, and **Add book**.
6. Search the new book. Click the **eye** icon to hide it from the store, and the eye again to show it.
7. Use the stock filter: **Low stock**, **Out of stock**.

> "A customer can't buy more copies than exist. Checkout checks stock again at payment time, so two customers can't buy the last copy."

### 9c. Orders (1:00)
1. Open **Orders**. Click **Details** on the confirmed order: items, totals, ship-to address.
2. Change its status to **SHIPPED** using the dropdown.
3. Customer window: reload **My Orders**. The status shows **SHIPPED**, and **Cancel Order** is gone.
4. Back in admin, set it to **DELIVERED**.
5. Show the status filter buttons with counts, and the search box.

> "The owner moves each order through Confirmed, Shipped and Delivered. The customer sees the change immediately. Once shipped, it can no longer be cancelled."

### 9d. Categories, users, reviews (0:45)
- **Categories:** cards with book counts. Add a category, rename it with the pencil, and show that categories with books have the bin disabled.
- **Users:** customers with order count and total spent. **Make admin** is available for others, but not for yourself.
- **Reviews:** the review from Scene 4 is here, with a delete button.

---

## Scene 10: Close (0:45)

**Say:**
> "To summarise: a complete store with browsing, wishlist, cart, checkout with coupons and gift points, simulated payment and order tracking. The owner gets a dashboard, stock control, order management and user management."
>
> "On the technical side, it is React and Vite on the front, Spring Boot with JWT security and JPA in the middle, and PostgreSQL behind it, with role-based access."
>
> "Next steps would be a real payment gateway, email notifications, and image uploads for book covers."

---

## Questions you may be asked

| Question | Answer |
|---|---|
| Is payment real? | No, it is simulated. The form is validated and the order is saved. A real gateway such as Razorpay or Stripe would be added in production. |
| How is the password stored? | Hashed with BCrypt. The app never stores or shows the real password. |
| How does login work? | The server returns a JWT. The browser sends it in the `Authorization` header and a filter validates it on each request. |
| How is the admin protected? | Every `/api/admin/**` URL needs the ADMIN role on the server. Hiding the link in the UI is only cosmetic. |
| How do you stop overselling? | Stock is checked when adding to the cart and again at checkout. Checkout reduces it. Cancelling restores it. |
| What if a book has been ordered and the admin deletes it? | The book is hidden from the store instead of deleted, so order history stays intact. |
| What does Spring Data JPA do? | It maps Java entity classes to PostgreSQL tables, and Hibernate creates and updates the tables automatically. |
| What would you improve? | A real payment gateway, email notifications, pagination on the catalogue, and automated tests. |

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Page is blank or "Network Error" | The backend isn't running. Start it with `mvn spring-boot:run` in `backend` and wait for "Started". |
| Login says "Invalid email or password" | You may have cleaned the data. Register the demo user again. The admin always exists. |
| Admin Panel link is missing | You are logged in as a customer. Log out and use the admin account. |
| Old data shows after cleaning the DB | Log out, hard refresh (Ctrl+Shift+R), log in again. |
| A book has no stock | Admin → Books & Stock → set stock. |
| You lose your place | Use the navbar and the admin sidebar. Every scene can start from a fresh page. |
| Redo the whole demo | Run the clean-up SQL in Section 0, then log out. |
