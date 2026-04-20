# Home Food Delivery Platform

The home food delivery web application has been successfully implemented using purely HTML, CSS, and Vanilla JavaScript, fulfilling all of your project requirements. 

## Technical Details

The application is built as a Single Page Application (SPA), which provides a fast and seamless user experience without ever needing to reload the browser page. It uses `localStorage` to simulate a robust database that tracks users, meals, cart items, orders, and reviews. 

The codebase is organized into cleanly separated files:
- **`index.html`**: Contains the semantic HTML structure. Different "pages" are encapsulated in `<section>` elements and toggled on and off.
- **`style.css`**: Provides a modern, responsive, "food delivery" aesthetic using CSS Variables, Flexbox, and Grid layouts.
- **`script.js`**: Contains object-oriented JavaScript logic to manage state, authentication, component rendering, routing, and checkout processes.

## Features Implemented

1. **User Authentication:** Simulated login and registration for two distinct roles: Custom and Seller.
2. **Dynamic Dashboard (Seller):** Sellers can view their stats, manage their menu (Add, Edit, Delete meals), and update incoming order statuses.
3. **Shopping Cart:** Customers can add meals to their cart, change quantities, and checkout.
4. **Order Tracking:** A built-in system to monitor placed orders (`Pending` -> `Preparing` -> `Delivered`).
5. **Rating & Reviews:** Customers can read and leave 1-to-5 star reviews on specific meals.

## How to Run The Project

1. Simply open the `index.html` file in any modern web browser.
2. The application will automatically pre-load sample data so you can test it immediately.
3. You can utilize the pre-existing accounts to skip registration:
   - **Customer:** `customer@test.com` (password: `password`)
   - **Seller:** `seller@test.com` (password: `password`)

## Verification

The system gracefully manages transitions between being an anonymous user, a customer, and a seller. Data modifications (like placing an order or adding a meal) trigger an instant UI update, and due to `localStorage`, the state persists even if you refresh the browser page.
