const app = {
    // Current application state
    state: {
        currentUser: null,
        cart: [],
        currentMealOpen: null,
        searchQuery: ''
    },

    // ---------------------------------------------------------
    // Initialization & Data
    // ---------------------------------------------------------
    init() {
        this.seedData();
        this.loadState();
        this.setupEventListeners();
        
        // Render initial view based on login state
        this.renderNavbar();
        this.navigate('home');
    },

    seedData() {
        // Sample Users
        if (!localStorage.getItem('hf_users')) {
            const users = [
                { id: 'u1', name: 'Alice Kitchen', email: 'seller@test.com', password: 'password', role: 'seller' },
                { id: 'u2', name: 'Bob Hungry', email: 'customer@test.com', password: 'password', role: 'customer' }
            ];
            localStorage.setItem('hf_users', JSON.stringify(users));
        }

        // Sample Meals
        if (!localStorage.getItem('hf_meals')) {
            const meals = [
                { 
                    id: 'm1', sellerId: 'u1', sellerName: 'Alice Kitchen', 
                    name: 'Homemade Classic Lasagna', price: 14.99, 
                    description: 'Rich, meaty, and extremely cheesy classic lasagna made with fresh ingredients.', 
                    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                    rating: 4.8
                },
                { 
                    id: 'm2', sellerId: 'u1', sellerName: 'Alice Kitchen', 
                    name: 'Spicy Chicken Curry', price: 12.50, 
                    description: 'Authentic Indian style spicy chicken curry served with steamed basmati rice.', 
                    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                    rating: 4.5
                },
                { 
                    id: 'm3', sellerId: 'u1', sellerName: 'Alice Kitchen', 
                    name: 'Fresh Garden Salad', price: 8.99, 
                    description: 'Healthy mix of organic greens, cherry tomatoes, cucumbers with balsamic vinaigrette.', 
                    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                    rating: 4.2
                }
            ];
            localStorage.setItem('hf_meals', JSON.stringify(meals));
        }

        if (!localStorage.getItem('hf_orders')) localStorage.setItem('hf_orders', JSON.stringify([]));
        
        if (!localStorage.getItem('hf_reviews')) {
            const reviews = [
                { id: 'r1', mealId: 'm1', customerName: 'Bob Hungry', rating: 5, comment: 'Absolutely delicious! Tastes just like my grandma used to make.' }
            ];
            localStorage.setItem('hf_reviews', JSON.stringify(reviews));
        }
    },

    loadState() {
        const storedUser = localStorage.getItem('hf_currentUser');
        if (storedUser) {
            this.state.currentUser = JSON.parse(storedUser);
        }
        
        const storedCart = localStorage.getItem('hf_cart');
        if (storedCart) {
            this.state.cart = JSON.parse(storedCart);
        }
    },

    saveCart() {
        localStorage.setItem('hf_cart', JSON.stringify(this.state.cart));
    },

    setupEventListeners() {
        // Hamburger menu
        document.getElementById('hamburger').addEventListener('click', () => {
            document.getElementById('nav-links').classList.toggle('show');
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('meal-modal');
            if (e.target === modal) {
                this.closeMealModal();
            }
        });
    },

    // ---------------------------------------------------------
    // Routing & UI
    // ---------------------------------------------------------
    navigate(view) {
        // Hide all views
        document.querySelectorAll('.view').forEach(el => el.classList.remove('section-active'));
        
        // Close mobile nav if open
        document.getElementById('nav-links').classList.remove('show');

        // Authentication guards
        if ((view === 'cart' || view === 'orders') && (!this.state.currentUser || this.state.currentUser.role !== 'customer')) {
            this.showToast('Please login as a customer first.');
            view = 'auth';
        }
        if (view === 'dashboard' && (!this.state.currentUser || this.state.currentUser.role !== 'seller')) {
            this.showToast('Seller access only.');
            view = 'auth';
        }

        // Show requested view
        document.getElementById(`view-${view}`).classList.add('section-active');

        // View specific initializations
        window.scrollTo(0, 0);
        switch(view) {
            case 'home':
                this.renderMeals();
                break;
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'cart':
                this.renderCart();
                break;
            case 'orders':
                this.renderOrders();
                break;
        }
    },

    renderNavbar() {
        const navLinks = document.getElementById('nav-links');
        const user = this.state.currentUser;
        
        let linksHTML = `<li><a href="#" onclick="app.navigate('home')">Home</a></li>`;

        if (user) {
            if (user.role === 'customer') {
                const cartCount = this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
                linksHTML += `
                    <li><a href="#" onclick="app.navigate('orders')">Orders</a></li>
                    <li>
                        <a href="#" onclick="app.navigate('cart')" class="cart-icon-container">
                            <i class="fa-solid fa-cart-shopping"></i> Cart
                            ${cartCount > 0 ? `<span class="cart-count" id="nav-cart-count">${cartCount}</span>` : ''}
                        </a>
                    </li>
                `;
            } else if (user.role === 'seller') {
                linksHTML += `<li><a href="#" onclick="app.navigate('dashboard')">Dashboard</a></li>`;
            }
            linksHTML += `
                <li><span style="color:var(--gray-dark); margin-right:10px;">Hi, ${user.name.split(' ')[0]}</span></li>
                <li><a href="#" onclick="app.handleLogout()" class="nav-btn">Logout</a></li>
            `;
        } else {
            linksHTML += `<li><a href="#" onclick="app.navigate('auth')" class="nav-btn">Login / Register</a></li>`;
        }

        navLinks.innerHTML = linksHTML;
    },

    showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.className = "toast show";
        setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
    },

    generateId() {
        return Math.random().toString(36).substr(2, 9);
    },

    // ---------------------------------------------------------
    // Authentication
    // ---------------------------------------------------------
    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
        
        if(tab === 'login') {
            document.querySelector('.auth-tab:first-child').classList.add('active');
            document.getElementById('login-form').classList.add('active');
        } else {
            document.querySelector('.auth-tab:last-child').classList.add('active');
            document.getElementById('register-form').classList.add('active');
        }
    },

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        const errorEl = document.getElementById('login-error');

        const users = JSON.parse(localStorage.getItem('hf_users'));
        const user = users.find(u => u.email === email && u.password === pass);

        if (user) {
            this.state.currentUser = user;
            localStorage.setItem('hf_currentUser', JSON.stringify(user));
            errorEl.textContent = '';
            document.getElementById('login-form').reset();
            this.renderNavbar();
            this.navigate(user.role === 'seller' ? 'dashboard' : 'home');
            this.showToast('Logged in successfully!');
        } else {
            errorEl.textContent = 'Invalid email or password.';
        }
    },

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const pass = document.getElementById('register-password').value;
        const role = document.getElementById('register-role').value;
        const errorEl = document.getElementById('register-error');

        const users = JSON.parse(localStorage.getItem('hf_users'));
        if (users.find(u => u.email === email)) {
            errorEl.textContent = 'Email already exists.';
            return;
        }

        const newUser = { id: 'u' + this.generateId(), name, email, password: pass, role };
        users.push(newUser);
        localStorage.setItem('hf_users', JSON.stringify(users));
        
        this.state.currentUser = newUser;
        localStorage.setItem('hf_currentUser', JSON.stringify(newUser));
        errorEl.textContent = '';
        document.getElementById('register-form').reset();
        
        this.renderNavbar();
        this.navigate(role === 'seller' ? 'dashboard' : 'home');
        this.showToast('Registration successful!');
    },

    handleLogout() {
        this.state.currentUser = null;
        localStorage.removeItem('hf_currentUser');
        this.renderNavbar();
        this.navigate('home');
        this.showToast('Logged out.');
    },

    // ---------------------------------------------------------
    // Home & Meals Interaction
    // ---------------------------------------------------------
    filterMeals() {
        this.state.searchQuery = document.getElementById('searchInput').value.toLowerCase();
        this.renderMeals();
    },

    renderMeals() {
        const container = document.getElementById('meals-container');
        const meals = JSON.parse(localStorage.getItem('hf_meals'));
        
        const filtered = meals.filter(m => 
            m.name.toLowerCase().includes(this.state.searchQuery) ||
            m.description.toLowerCase().includes(this.state.searchQuery)
        );

        container.innerHTML = '';
        if (filtered.length === 0) {
            container.innerHTML = `<div class="empty-state"><p>No meals found.</p></div>`;
            return;
        }

        filtered.forEach(meal => {
            const reviewsUrl = JSON.parse(localStorage.getItem('hf_reviews')).filter(r => r.mealId === meal.id);
            const avgRating = reviewsUrl.length > 0 ? (reviewsUrl.reduce((s,r)=>s+r.rating,0)/reviewsUrl.length).toFixed(1) : 'New';

            const card = document.createElement('div');
            card.className = 'meal-card';
            card.onclick = () => this.viewMealDetails(meal.id);
            card.innerHTML = `
                <img src="${meal.image}" alt="${meal.name}" class="meal-img">
                <div class="meal-content">
                    <div class="meal-header">
                        <h3 class="meal-title">${meal.name}</h3>
                        <span class="meal-price">$${meal.price.toFixed(2)}</span>
                    </div>
                    <div class="meal-seller"><i class="fa-solid fa-kitchen-set"></i> ${meal.sellerName}</div>
                    <div class="meal-rating"><i class="fa-solid fa-star"></i> ${avgRating} ${reviewsUrl.length > 0 ? `(${reviewsUrl.length})` : ''}</div>
                    <p class="meal-desc">${meal.description}</p>
                    <button class="btn btn-primary btn-block" onclick="event.stopPropagation(); app.addToCart('${meal.id}')">Add to Cart</button>
                </div>
            `;
            container.appendChild(card);
        });
    },

    viewMealDetails(mealId) {
        const meals = JSON.parse(localStorage.getItem('hf_meals'));
        const meal = meals.find(m => m.id === mealId);
        if (!meal) return;

        this.state.currentMealOpen = mealId;
        const container = document.getElementById('meal-details-container');
        
        container.innerHTML = `
            <div class="meal-detail-grid">
                <img src="${meal.image}" alt="${meal.name}" class="meal-detail-img">
                <div class="meal-detail-info">
                    <h2>${meal.name}</h2>
                    <div class="meta-info">
                        <span><i class="fa-solid fa-kitchen-set"></i> By ${meal.sellerName}</span>
                    </div>
                    <div class="meal-detail-price">$${meal.price.toFixed(2)}</div>
                    <p class="meal-detail-desc">${meal.description}</p>
                    <button class="btn btn-primary" onclick="app.addToCart('${meal.id}')" style="width: 200px;">
                        <i class="fa-solid fa-cart-shopping"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;

        this.renderReviews(mealId);

        // Show/hide review form based on user auth
        const reviewFormContainer = document.getElementById('add-review-container');
        if (this.state.currentUser && this.state.currentUser.role === 'customer') {
            reviewFormContainer.style.display = 'block';
            document.getElementById('review-meal-id').value = mealId;
        } else {
            reviewFormContainer.style.display = 'none';
        }

        this.navigate('meal-details');
    },

    // ---------------------------------------------------------
    // Cart Functionality
    // ---------------------------------------------------------
    addToCart(mealId) {
        if (!this.state.currentUser || this.state.currentUser.role !== 'customer') {
            this.showToast('Please login as a customer to order.');
            this.navigate('auth');
            return;
        }

        const meals = JSON.parse(localStorage.getItem('hf_meals'));
        const meal = meals.find(m => m.id === mealId);
        
        const existingItem = this.state.cart.find(c => c.mealId === mealId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.state.cart.push({
                mealId: meal.id,
                name: meal.name,
                price: meal.price,
                image: meal.image,
                sellerName: meal.sellerName,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.renderNavbar();
        this.showToast('Added to cart!');
    },

    updateCartQuantity(mealId, change) {
        const item = this.state.cart.find(c => c.mealId === mealId);
        if (!item) return;

        item.quantity += change;
        if (item.quantity <= 0) {
            this.state.cart = this.state.cart.filter(c => c.mealId !== mealId);
        }
        
        this.saveCart();
        this.renderNavbar();
        this.renderCart();
    },

    renderCart() {
        const container = document.getElementById('cart-container');
        const summary = document.getElementById('cart-summary-container');
        
        if (this.state.cart.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-basket-shopping"></i>
                    <h3>Your cart is empty</h3>
                    <p style="margin-top:10px;">Looks like you haven't added any meals yet.</p>
                    <button class="btn btn-primary" style="margin-top:20px;" onclick="app.navigate('home')">Browse Meals</button>
                </div>`;
            summary.innerHTML = '';
            document.querySelector('.cart-layout').style.gridTemplateColumns = '1fr';
            return;
        }

        document.querySelector('.cart-layout').style.gridTemplateColumns = window.innerWidth > 768 ? '2fr 1fr' : '1fr';

        container.innerHTML = '';
        let subtotal = 0;

        this.state.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            container.innerHTML += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div style="font-size:0.9rem; color:var(--gray-dark); margin-bottom:0.5rem">${item.sellerName}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="btn btn-secondary btn-sm" onclick="app.updateCartQuantity('${item.mealId}', -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn btn-secondary btn-sm" onclick="app.updateCartQuantity('${item.mealId}', 1)">+</button>
                    </div>
                </div>
            `;
        });

        const tax = subtotal * 0.05; // 5% tax
        const total = subtotal + tax;

        summary.innerHTML = `
            <h3>Order Summary</h3>
            <div style="margin-top:1.5rem;">
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Taxes & Fees (5%)</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                <div class="summary-total">
                    <span>Total</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <button class="btn btn-primary btn-block" onclick="app.placeOrder(${total})">Place Order</button>
            </div>
        `;
    },

    placeOrder(totalAmount) {
        if (this.state.cart.length === 0) return;

        const orders = JSON.parse(localStorage.getItem('hf_orders'));
        const newOrder = {
            id: 'ord_' + this.generateId(),
            customerId: this.state.currentUser.id,
            customerName: this.state.currentUser.name,
            items: [...this.state.cart],
            total: totalAmount,
            status: 'Pending',
            date: new Date().toISOString()
        };

        orders.push(newOrder);
        localStorage.setItem('hf_orders', JSON.stringify(orders));

        this.state.cart = [];
        this.saveCart();
        this.renderNavbar();
        this.showToast('Order placed successfully!');
        this.navigate('orders');
    },

    // ---------------------------------------------------------
    // Orders View (Customer)
    // ---------------------------------------------------------
    renderOrders() {
        const container = document.getElementById('orders-container');
        const orders = JSON.parse(localStorage.getItem('hf_orders')).filter(o => o.customerId === this.state.currentUser.id);
        
        // Sort by newest
        orders.sort((a,b) => new Date(b.date) - new Date(a.date));

        if (orders.length === 0) {
            container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-receipt"></i><p>You have no orders yet.</p></div>`;
            return;
        }

        let html = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        orders.forEach(o => {
            const dateStr = new Date(o.date).toLocaleDateString();
            const itemsStr = o.items.map(i => `${i.quantity}x ${i.name}`).join(', ');
            html += `
                <tr>
                    <td>#${o.id.substring(4, 9).toUpperCase()}</td>
                    <td>${dateStr}</td>
                    <td>${itemsStr}</td>
                    <td><b>$${o.total.toFixed(2)}</b></td>
                    <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                </tr>
            `;
        });

        html += `</tbody></table></div>`;
        container.innerHTML = html;
    },

    // ---------------------------------------------------------
    // Seller Dashboard
    // ---------------------------------------------------------
    renderDashboard() {
        const sellerId = this.state.currentUser.id;
        const meals = JSON.parse(localStorage.getItem('hf_meals')).filter(m => m.sellerId === sellerId);
        
        // Find orders containing this seller's meals (simplified logic)
        // A robust system would split order amounts per seller. Here we just show the whole order if any of the items belong to this seller's name.
        const allOrders = JSON.parse(localStorage.getItem('hf_orders'));
        const sellerOrders = allOrders.filter(o => 
            o.items.some(item => item.sellerName === this.state.currentUser.name)
        );

        // Update stats
        document.getElementById('stat-meals-count').textContent = meals.length;
        document.getElementById('stat-orders-count').textContent = sellerOrders.length;

        this.renderSellerMealsTable(meals);
        this.renderSellerOrdersTable(sellerOrders);
    },

    renderSellerMealsTable(meals) {
        const container = document.getElementById('dashboard-meals-container');
        if (meals.length === 0) {
            container.innerHTML = `<div style="padding: 1rem; color: var(--gray-dark);">You haven't added any meals yet.</div>`;
            return;
        }

        let html = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        meals.forEach(m => {
            html += `
                <tr>
                    <td><img src="${m.image}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
                    <td><b>${m.name}</b></td>
                    <td>$${m.price.toFixed(2)}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="app.openMealModal('${m.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger btn-sm" onclick="app.deleteMeal('${m.id}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
        html += `</tbody></table></div>`;
        container.innerHTML = html;
    },

    renderSellerOrdersTable(orders) {
        const container = document.getElementById('dashboard-orders-container');
        if (orders.length === 0) {
            container.innerHTML = `<div style="padding: 1rem; color: var(--gray-dark);">No recent orders.</div>`;
            return;
        }

        orders.sort((a,b) => new Date(b.date) - new Date(a.date));

        let html = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Current Status</th>
                            <th>Update Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        orders.forEach(o => {
            // Filter items just to show what belongs to this seller, strictly speaking.
            const sellerItemsStr = o.items.filter(i => i.sellerName === this.state.currentUser.name)
                                          .map(i => `${i.quantity}x ${i.name}`).join(', ');
                                          
            html += `
                <tr>
                    <td>#${o.id.substring(4, 9).toUpperCase()}</td>
                    <td>${o.customerName}</td>
                    <td>${sellerItemsStr}</td>
                    <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                    <td>
                        <select onchange="app.updateOrderStatus('${o.id}', this.value)" style="padding:4px; border-radius:4px;">
                            <option value="Pending" ${o.status==='Pending'?'selected':''}>Pending</option>
                            <option value="Preparing" ${o.status==='Preparing'?'selected':''}>Preparing</option>
                            <option value="Delivered" ${o.status==='Delivered'?'selected':''}>Delivered</option>
                        </select>
                    </td>
                </tr>
            `;
        });
        html += `</tbody></table></div>`;
        container.innerHTML = html;
    },

    openMealModal(mealId = null) {
        const form = document.getElementById('meal-form');
        form.reset();
        document.getElementById('meal-form-id').value = '';

        if (mealId) {
            document.getElementById('meal-modal-title').textContent = 'Edit Meal';
            const meals = JSON.parse(localStorage.getItem('hf_meals'));
            const meal = meals.find(m => m.id === mealId);
            if (meal) {
                document.getElementById('meal-form-id').value = meal.id;
                document.getElementById('meal-form-name').value = meal.name;
                document.getElementById('meal-form-price').value = meal.price;
                document.getElementById('meal-form-image').value = meal.image;
                document.getElementById('meal-form-desc').value = meal.description;
            }
        } else {
            document.getElementById('meal-modal-title').textContent = 'Add New Meal';
        }
        
        document.getElementById('meal-modal').classList.add('active');
    },

    closeMealModal() {
        document.getElementById('meal-modal').classList.remove('active');
    },

    handleSaveMeal(e) {
        e.preventDefault();
        const id = document.getElementById('meal-form-id').value;
        const name = document.getElementById('meal-form-name').value;
        const price = parseFloat(document.getElementById('meal-form-price').value);
        const image = document.getElementById('meal-form-image').value;
        const desc = document.getElementById('meal-form-desc').value;

        const meals = JSON.parse(localStorage.getItem('hf_meals'));

        if (id) {
            // Edit
            const index = meals.findIndex(m => m.id === id);
            if (index !== -1) {
                meals[index] = { ...meals[index], name, price, image, description: desc };
                this.showToast('Meal updated!');
            }
        } else {
            // Add
            const newMeal = {
                id: 'm_' + this.generateId(),
                sellerId: this.state.currentUser.id,
                sellerName: this.state.currentUser.name,
                name,
                price,
                description: desc,
                image,
                rating: 0
            };
            meals.push(newMeal);
            this.showToast('Meal added successfully!');
        }

        localStorage.setItem('hf_meals', JSON.stringify(meals));
        this.closeMealModal();
        this.renderDashboard();
    },

    deleteMeal(mealId) {
        if (confirm('Are you sure you want to delete this meal?')) {
            let meals = JSON.parse(localStorage.getItem('hf_meals'));
            meals = meals.filter(m => m.id !== mealId);
            localStorage.setItem('hf_meals', JSON.stringify(meals));
            this.showToast('Meal deleted.');
            this.renderDashboard();
        }
    },

    updateOrderStatus(orderId, newStatus) {
        const orders = JSON.parse(localStorage.getItem('hf_orders'));
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex !== -1) {
            orders[orderIndex].status = newStatus;
            localStorage.setItem('hf_orders', JSON.stringify(orders));
            this.showToast('Order status updated!');
            this.renderDashboard(); // Re-render to show updated badge
        }
    },

    // ---------------------------------------------------------
    // Reviews
    // ---------------------------------------------------------
    renderReviews(mealId) {
        const container = document.getElementById('reviews-list');
        const reviews = JSON.parse(localStorage.getItem('hf_reviews')).filter(r => r.mealId === mealId);

        if (reviews.length === 0) {
            container.innerHTML = `<p style="color:var(--gray-dark)">No reviews yet. Be the first to review!</p>`;
            return;
        }

        container.innerHTML = '';
        reviews.forEach(r => {
            container.innerHTML += `
                <div class="review-card">
                    <div class="review-header">
                        <span class="reviewer-name">${r.customerName}</span>
                        <span style="color:#f1c40f;">${'⭐'.repeat(r.rating)}</span>
                    </div>
                    <p class="review-comment">${r.comment}</p>
                </div>
            `;
        });
    },

    handleAddReview(e) {
        e.preventDefault();
        const mealId = document.getElementById('review-meal-id').value;
        const rating = parseInt(document.getElementById('review-rating').value);
        const comment = document.getElementById('review-comment').value;

        const reviews = JSON.parse(localStorage.getItem('hf_reviews'));
        
        // Prevent duplicate reviews from same user for simplicity
        if (reviews.find(r => r.mealId === mealId && r.customerName === this.state.currentUser.name)) {
            this.showToast('You have already reviewed this meal.');
            return;
        }

        reviews.push({
            id: 'r_' + this.generateId(),
            mealId,
            customerName: this.state.currentUser.name,
            rating,
            comment
        });

        localStorage.setItem('hf_reviews', JSON.stringify(reviews));
        
        document.getElementById('review-form').reset();
        this.renderReviews(mealId);
        this.showToast('Review submitted!');
        
        // Update avg rating in meal UI implicitly when we go back but ideally we re-render
    }
};

// Start application
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
