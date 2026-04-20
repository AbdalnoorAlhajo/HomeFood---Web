# Goal Description

Create a responsive web application for a homemade food marketplace where home cooks can sell meals and customers can browse, order, and review them. The app will be built using Vanilla HTML, CSS, and JavaScript, without any frameworks, and use `localStorage` as a fake database.

## Proposed Architecture

To fulfill the requirement of having `index.html`, `style.css`, and `script.js` while maintaining distinct "pages," we will build a **Single Page Application (SPA)**. Different sections of the application will be contained within `<section>` tags in `index.html` and toggled visible/invisible using JavaScript based on the user's navigation.

## Proposed Changes

### Core Files

#### [NEW] [index.html](file:///f:/university/year%204/semester2/SWE402/Project%20-%20home%20food%20-%20v2/index.html)
- Main entry point.
- Global Navigation bar (dynamic links based on user role).
- Sections for each view:
  - `home-view`: List of meals.
  - `login-register-view`: Forms for Auth.
  - `dashboard-view`: Seller meal management.
  - `meal-details-view`: Detailed view of a meal with reviews.
  - `cart-view`: List of added items.
  - `orders-view`: Placed orders and tracking state.

#### [NEW] [style.css](file:///f:/university/year%204/semester2/SWE402/Project%20-%20home%20food%20-%20v2/style.css)
- Clean, modern, "food delivery" aesthetic (vibrant accent colors, lots of white space, subtle shadows).
- CSS Variables for color palette, spacing, and typography.
- Fully responsive styling using Flexbox and Grid.
- Styling for Cards, Navigation, Forms, Buttons.

#### [NEW] [script.js](file:///f:/university/year%204/semester2/SWE402/Project%20-%20home%20food%20-%20v2/script.js)
- **Data Initialization:** Pre-load sample users (a seller and a customer) and meals into `localStorage` if not present.
- **State Management:** Keep track of the currently logged-in user, cart contents, and current view.
- **Routing:** A function to handle showing/hiding DOM sections (e.g., `navigate('home')`).
- **Auth Logic:** Register, login, logout.
- **Data Logic:** CRUD operations for meals, placing orders, adding reviews.
- **UI Rendering:** Functions to dynamically generate DOM elements (e.g., `renderMeals()`, `renderCart()`).

## Data Structure (localStorage)

The app will simulate a backend database by storing JSON objects in `localStorage`:
- `users`: Array of `{id, name, email, password, role ('seller' | 'customer')}`
- `meals`: Array of `{id, sellerId, sellerName, name, price, description, image, rating}`
- `orders`: Array of `{id, customerId, meals (array), total, status ('Pending', 'Preparing', 'Delivered'), date}`
- `reviews`: Array of `{id, mealId, customerName, rating, comment}`

## Verification Plan
### Manual Verification
1. I will provide instructions on how to open `index.html` in the browser.
2. We verify logging in as both a Customer and a Seller.
3. Test placing an order as a Customer.
4. Test managing (adding/editing) a meal as a Seller.
5. Verify responsive layout across Desktop and Mobile screen widths.
