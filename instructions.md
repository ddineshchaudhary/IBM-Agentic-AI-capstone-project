# BUILD THE E-BOOKSTORE CAPSTONE FROM SCRATCH

You are the developer responsible for building this entire capstone project.

I am starting a **fresh project from scratch**.

Your job is to **build the complete working application**, not just create a partial prototype.

## 1. IMPORTANT RULES

* Work directly on the project files.
* Do NOT spend unnecessary time explaining things to me.
* Do NOT ask me to manually implement code that you can implement yourself.
* Do NOT create unnecessary features.
* Do NOT add complicated architecture or technologies that are not required.
* Do NOT change the required project scope.
* Keep the implementation simple and easy to understand.
* Prioritize a working end-to-end application over advanced/over-engineered implementation.
* If something can be implemented simply, implement it simply.
* Do not stop after creating only the UI.
* Do not stop after creating only the backend.
* Connect frontend + backend + PostgreSQL and make the complete flow work.

The ultimate goal is:

**A simple, functional, presentable e-bookstore capstone application that can be run locally and demonstrated end-to-end.**

---

# 2. FIRST READ THE RESOURCES

There is a `resource` folder in the project.

Before writing the application:

1. Read ALL relevant files in the `resource` folder.
2. Read the provided architecture.
3. Read the provided wireframes/screens.
4. Read the capstone requirements.
5. Identify the required pages, entities and user flows.
6. Use the provided architecture and wireframes as the source of truth.

Do not invent a completely different application.

The wireframes should guide the frontend design.

The architecture should guide the application structure.

If something is not explicitly required, choose the **simplest reasonable implementation**.

Do not spend excessive time discussing your interpretation.

After understanding the resources, start building.

---

# 3. TECHNOLOGY STACK

Use this stack unless the provided resources explicitly require otherwise:

### Frontend

* React
* JavaScript
* Vite
* Bootstrap
* React Router
* Axios

Do NOT use TypeScript.

### Backend

* Java
* Spring Boot
* Maven
* Spring Web
* Spring Data JPA
* Spring Security
* JWT authentication
* PostgreSQL
* Lombok if useful

### Database

PostgreSQL.

Keep the database design simple and based on the entities/features identified from the resources.

---

# 4. APPLICATION

Build an e-bookstore where a user can:

1. Open the landing/home page.
2. Browse available books.
3. Login/register.
4. Browse the catalogue.
5. Filter/select categories.
6. Browse books.
7. View book details.
8. See related books.
9. Add books to cart.
10. View/update cart.
11. Proceed to checkout.
12. Select delivery address.
13. Select a payment option.
14. Redeem available gift points if applicable.
15. Complete a simple payment flow.
16. See payment/purchase confirmation.
17. View order history.
18. Buy an earlier book again.
19. Cancel an order when it is within the allowed cancellation period.
20. See simple recommendations based on previous orders where required.

Implement the actual functionality.

Buttons should perform real actions.

Navigation should work.

Forms should work.

Frontend should communicate with backend APIs.

Backend should communicate with PostgreSQL.

Data should persist in PostgreSQL.

---

# 5. FRONTEND

Create the React application according to the provided wireframes.

At minimum, implement the required screens/flows found in the resources, including the appropriate:

* Home/Landing page
* Login
* Registration if required
* Catalogue
* Category browsing
* Product/book details
* Related products
* Cart
* Checkout
* Address selection
* Payment
* Purchase confirmation
* Order history
* Buy Again
* Order cancellation where required

Use Bootstrap for styling.

Keep the UI clean and close to the provided wireframes.

Do not waste time creating unnecessary animations or advanced visual effects.

Make the application easy to navigate.

The user should always know where they are and how to move to the next step.

---

# 6. BACKEND

Create a clean but simple Spring Boot backend.

Use the normal structure:

* Controller
* Service
* Repository
* Entity
* DTO where actually useful
* Configuration

Create REST APIs required by the frontend.

Implement the required functionality rather than creating dummy endpoints.

Examples include:

* Authentication
* Users
* Books/products
* Categories
* Cart
* Orders
* Addresses
* Payments
* Order history
* Recommendations if required

Use PostgreSQL for persistent data.

---

# 7. DATABASE

Create the PostgreSQL database structure based on the architecture and wireframes.

Use only the entities actually required.

Make sure relationships work correctly.

Provide an easy database setup.

Provide sample/seed data for books and categories so the application is immediately demonstrable.

The application should not open with an empty catalogue.

---

# 8. AUTHENTICATION

Implement simple working authentication.

Required behavior:

* User can register if registration is part of the provided requirements.
* User can login.
* Successful login takes the user into the application.
* Invalid login shows an appropriate error.
* Protected functionality requires authentication where appropriate.
* Logout works.

Do not build unnecessarily complicated role/permission systems unless required by the resources.

---

# 9. SHOPPING FLOW

The most important flow is:

**Home → Catalogue → Book Details → Add to Cart → Cart → Checkout → Address → Payment → Confirmation → Order History**

Make sure this complete flow actually works.

Do not leave placeholder buttons.

Do not leave "TODO" functionality.

---

# 10. PAYMENT

For this capstone, keep payment simple.

Do NOT integrate a real banking/payment provider unless the resources specifically require one.

Create a simple simulated payment flow where the user:

1. Selects a payment method.
2. Enters the required basic information.
3. Confirms payment.
4. Payment is recorded.
5. Order is created.
6. User sees purchase confirmation.

The purpose is to demonstrate the complete e-commerce workflow.

---

# 11. ORDER HISTORY

Implement:

* View previous orders.
* View order details.
* Buy Again.
* Cancel order when allowed by the requirements.

Make sure order data comes from PostgreSQL.

---

# 12. RECOMMENDATIONS

If recommendations are required by the resources, keep them simple.

Use the user's previous order/category information to show relevant books.

Do NOT build a complicated machine-learning recommendation system.

A simple rule-based implementation is enough unless the provided resources explicitly require something else.

---

# 13. ERROR HANDLING

Implement basic useful error handling.

Examples:

* Invalid login
* Book not found
* Empty cart
* Invalid checkout
* Invalid payment
* Database/API errors

Show understandable messages to the user.

Do not expose unnecessary technical stack traces in the UI.

---

# 14. API + FRONTEND INTEGRATION

Make sure the React frontend actually calls the Spring Boot backend.

Do not hardcode data in React when the data should come from the backend.

The flow should be:

React → REST API → Spring Boot → PostgreSQL

and responses should return to:

PostgreSQL → Spring Boot → REST API → React

---

# 15. TESTING

After implementation:

1. Build the backend.
2. Start the backend.
3. Start the frontend.
4. Check database connectivity.
5. Test the main user journey.
6. Test authentication.
7. Test catalogue.
8. Test book details.
9. Test cart.
10. Test checkout.
11. Test payment.
12. Test confirmation.
13. Test order history.
14. Test Buy Again.
15. Test cancellation.
16. Fix errors you find.

Do not simply tell me that testing is complete.

Actually run the application/build/tests where possible and fix issues.

---

# 16. DO NOT STOP AT PARTIAL IMPLEMENTATION

This is extremely important.

Do NOT give me:

* "UI partially implemented"
* "Backend partially implemented"
* "Payment can be implemented later"
* "Integration can be done later"
* "Some screens are placeholders"
* "TODO"
* "Future enhancement"

The goal is a **complete working capstone implementation** within the defined scope.

If a feature is required, implement it.

If a feature is not required, do not waste time adding it.

---

# 17. KEEP IT SIMPLE

I am a beginner and need to explain this project during my capstone presentation.

Therefore:

* Keep the folder structure understandable.
* Keep classes understandable.
* Avoid unnecessary design patterns.
* Avoid microservices.
* Avoid unnecessary external services.
* Avoid unnecessary AI/ML.
* Avoid unnecessary libraries.
* Avoid unnecessary infrastructure.
* Avoid over-engineering.

This should be a **simple monolithic full-stack application**.

---

# 18. PROJECT DOCUMENTATION

After the application is completely implemented, create/update a simple README containing:

## Project Overview

What the application does.

## Technology Stack

Frontend, backend and database.

## How the Application Works

Simple explanation of:

React → Spring Boot → PostgreSQL.

## How to Run

Give exact simple commands for:

1. PostgreSQL setup
2. Backend
3. Frontend

## Main Features

List the implemented features.

## Main User Flow

Explain:

Login → Browse → Select Book → Cart → Checkout → Payment → Confirmation → Orders.

## Important Backend Components

Explain controllers, services, repositories and entities in simple language.

## Important Frontend Components

Explain pages/components and routing in simple language.

## API Overview

Give a simple list of the important APIs.

## Database Overview

Explain the important tables/entities.

---

# 19. FINAL PRESENTATION GUIDE

After everything is finished, create a separate simple document:

`PRESENTATION_GUIDE.md`

This must explain the project in beginner-friendly language.

Include:

### 1. What is this project?

### 2. What can the user do?

### 3. Complete user journey

### 4. What happens in the frontend?

### 5. What happens in the backend?

### 6. How does PostgreSQL fit in?

### 7. How does React communicate with Spring Boot?

### 8. What are the important entities?

### 9. What are the important APIs?

### 10. How does login work?

### 11. How does cart work?

### 12. How does checkout work?

### 13. How does payment work?

### 14. How does order history work?

### 15. Simple explanation I can use during the presentation

Keep this explanation very simple.

Assume I am explaining the project to someone who understands basic software development but does not know the internal implementation of this specific project.

---

# 20. FINAL REQUIREMENT

Do everything from:

**PROJECT CREATION → FRONTEND → BACKEND → DATABASE → API INTEGRATION → AUTHENTICATION → E-COMMERCE FLOW → TESTING → FIXING → DOCUMENTATION**

Use the files in the `resource` folder as the source of truth for architecture and wireframes.

Do not deviate from the capstone requirements.

Do not over-engineer.

Do not waste tokens explaining every implementation step to me.

**Spend your effort on actually building the project.**

When the implementation is finished, give me only a concise final report containing:

1. What was built.
2. How to run it.
3. What was tested.
4. Any remaining issue, if there genuinely is one.
5. Where the presentation guide is located.

Start by reading the resources and then immediately begin implementation.
