/* ----------------------------------------------------
   NOVÉRA - Static SPA Logic
---------------------------------------------------- */

let currentViewedProduct = null;
// PRIORITY 1: Initialize cart from localStorage
let cartItems = JSON.parse(localStorage.getItem('novera_cart')) || [];
// Clean up any corrupt items that might be trapped in localStorage from previous bugs
cartItems = cartItems.filter(item => item && item.product && item.product.id && item.product.title);

document.addEventListener('DOMContentLoaded', () => {

    // Helper to completely save and re-render the cart
    function updateAndSaveCart() {
        localStorage.setItem('novera_cart', JSON.stringify(cartItems));
        renderCart();
    }
    
    // Render Shop Grid Based on Category (DOM Filtering)
    window.renderShop = function(category = 'all') {
        const grid = document.getElementById('shop-product-grid');
        if(!grid) return;
        const titleElement = document.getElementById('shop-category-title');
        
        const cards = grid.querySelectorAll('.product-card');

        cards.forEach(card => {
            const cat = card.getAttribute('data-category');
            const type = card.getAttribute('data-type');
            const origPrice = card.getAttribute('data-orig-price');

            let match = false;
            if (category === 'all') match = true;
            else if (category === 'men' && cat === 'men') match = true;
            else if (category === 'women' && cat === 'women') match = true;
            else if (category === 'apparel' && type === 'apparel') match = true;
            else if (category === 'sale' && origPrice) match = true;

            card.style.display = match ? 'block' : 'none';
        });
        
        if(category === 'men') {
            if(titleElement) titleElement.textContent = "Men's Collection";
        } else if (category === 'women') {
            if(titleElement) titleElement.textContent = "Women's Collection";
        } else if (category === 'apparel') {
            if(titleElement) titleElement.textContent = "Apparel Collection";
        } else if (category === 'sale') {
            if(titleElement) titleElement.textContent = "Sale Items";
        } else {
            if(titleElement) titleElement.textContent = "All Products";
        }
    }

    // Toggle Category Radio Buttons in Sidebar
    const catRadios = document.querySelectorAll('input[name="catFilter"]');
    catRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            renderShop(e.target.value);
        });
    });

    // SPA Navigation Logic
    let historyStack = ['home'];

    window.goBack = function() {
        if(historyStack.length > 1) {
            historyStack.pop();
            let prev = historyStack[historyStack.length - 1];
            navigateTo(prev, 'all', true);
        } else {
            navigateTo('home', 'all', true);
        }
    }

    const navLinks = document.querySelectorAll('a[data-target]');
    const sections = document.querySelectorAll('.view-section');

    window.navigateTo = function(targetId, category = 'all', skipHistory = false) {
        if(!skipHistory) {
            if(historyStack[historyStack.length - 1] !== targetId) {
                historyStack.push(targetId);
            }
        }
        
        sections.forEach(s => s.classList.remove('active'));
        const targetSection = document.getElementById(targetId);
        if (targetSection) targetSection.classList.add('active');

        navLinks.forEach(link => {
            if(link.getAttribute('data-target') === targetId && link.getAttribute('data-category') === category) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        if (targetId === 'home') {
            navLinks.forEach(link => link.classList.remove('active'));
        }

        if (targetId === 'shop') {
            const matchingRadio = Array.from(catRadios).find(r => r.value === category);
            if(matchingRadio) matchingRadio.checked = true;
            renderShop(category);
        }

        const navMenu = document.getElementById('nav-menu');
        if(navMenu) navMenu.classList.remove('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navLinks.forEach(link => {
        link.onclick = (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            const cat = link.getAttribute('data-category') || 'all';
            navigateTo(target, cat);
        }
    });

    window.openShopCategory = function(cat) {
        navigateTo('shop', cat);
    }

    // Open Product function - Reads from DOM dataset
    window.openProduct = function(cardElement) {
        const title = cardElement.getAttribute('data-title');
        const price = parseFloat(cardElement.getAttribute('data-price'));
        const origPrice = cardElement.getAttribute('data-orig-price');
        const badge = cardElement.getAttribute('data-badge');
        const desc = cardElement.getAttribute('data-desc');
        const mainImage = cardElement.getAttribute('data-img');
        const sizesStr = cardElement.getAttribute('data-sizes');
        const cat = cardElement.getAttribute('data-category');
        const id = cardElement.getAttribute('data-id');

        currentViewedProduct = {
            id, title, price, mainImage, 
            sizes: sizesStr ? sizesStr.split(',') : ['M']
        };

        document.getElementById('product-title').textContent = title;
        document.getElementById('current-price').textContent = '$' + price.toFixed(2);
        
        const originalElem = document.getElementById('original-price');
        const badgeElem = document.getElementById('save-badge');
        
        if(origPrice) {
            originalElem.textContent = '$' + parseFloat(origPrice).toFixed(2);
            if(badgeElem) {
                badgeElem.textContent = badge || "Sale";
                badgeElem.style.display = 'inline-block';
            }
        } else {
            originalElem.textContent = '';
            if(badgeElem) badgeElem.style.display = 'none';
        }

        document.getElementById('product-description').textContent = desc || "Premium quality item.";
        document.getElementById('product-breadcrumb').textContent = `Home / Shop / ${cat === 'men' ? 'Mens' : 'Womens'} / ${title}`;

        // Images
        document.getElementById('current-main-img').src = mainImage;
        const thumbsContainer = document.getElementById('thumbnail-container');
        if(thumbsContainer) {
            thumbsContainer.innerHTML = '';
            // Use mainImage as primary thumb
            const img = document.createElement('img');
            img.src = mainImage;
            img.className = 'thumb active';
            img.loading = 'lazy';
            thumbsContainer.appendChild(img);
        }

        // Sizes
        const sizeContainer = document.getElementById('product-size-options');
        if(sizeContainer) {
            sizeContainer.innerHTML = '';
            currentViewedProduct.sizes.forEach((size, i) => {
                const btn = document.createElement('button');
                btn.className = 'size-btn' + (i === 0 ? ' active' : '');
                btn.textContent = size;
                btn.addEventListener('click', () => {
                    sizeContainer.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
                sizeContainer.appendChild(btn);
            });
        }

        const qtyInput = document.getElementById('qty-input');
        if(qtyInput) qtyInput.value = "1";
        
        navigateTo('product');
    }

    // Quick add to Cart (reads dataset)
    window.quickAddToCart = function(element) {
        // element could be the card or the button inside it
        const cardElement = element.classList.contains('product-card') ? element : element.closest('.product-card');
        if(!cardElement) return;

        const title = cardElement.getAttribute('data-title');
        const price = parseFloat(cardElement.getAttribute('data-price'));
        const mainImage = cardElement.getAttribute('data-img');
        const sizesStr = cardElement.getAttribute('data-sizes');
        const id = cardElement.getAttribute('data-id');

        let sizes = sizesStr ? sizesStr.split(',') : ['M'];

        // Check if item already exists to increase quantity instead of duplicate
        const existingItemIndex = cartItems.findIndex(i => i.product.id === id && i.size === sizes[0]);
        if(existingItemIndex > -1) {
             cartItems[existingItemIndex].qty += 1;
        } else {
             cartItems.push({
                 product: { id, title, price, mainImage },
                 qty: 1,
                 size: sizes[0]
             });
        }
        
        updateAndSaveCart();
        alert('Item added to cart!');
    }

    // Quantity Handlers (Product Page)
    const qtyInput = document.getElementById('qty-input');
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if(!qtyInput) return;
            let val = parseInt(qtyInput.value) || 1;
            if(btn.textContent === '+') qtyInput.value = val + 1;
            else if(val > 1) qtyInput.value = val - 1;
        });
    });

    // Main Add To Cart Button (Product Page)
    const addToCartMain = document.getElementById('add-to-cart-main');
    if(addToCartMain) {
        addToCartMain.addEventListener('click', () => {
            if(!currentViewedProduct) return;
            let qty = 1;
            if(qtyInput) qty = parseInt(qtyInput.value) || 1;
            let sizeNode = document.querySelector('.size-options .size-btn.active');
            let size = sizeNode ? sizeNode.textContent : "M";

            // Check if item with same size already exists in cart to simply increase quantity
            const existingItemIndex = cartItems.findIndex(i => i.product.id === currentViewedProduct.id && i.size === size);
            
            if(existingItemIndex > -1) {
                cartItems[existingItemIndex].qty += qty;
            } else {
                cartItems.push({ product: currentViewedProduct, qty, size });
            }
            
            const note = document.getElementById('cart-notification');
            if(note) {
                note.classList.remove('hidden');
                setTimeout(() => note.classList.add('hidden'), 3000);
            }
            updateAndSaveCart();
        });
    }

    // Cart Logic
    const badgeCounters = document.querySelectorAll('.cart-badge');
    
    function renderCart() {
        const emptyState = document.getElementById('cart-empty-state');
        const filledState = document.getElementById('cart-filled-state');
        const cartList = document.getElementById('dynamic-cart-list');
        const subtotalEl = document.getElementById('cart-subtotal');
        const totalEl = document.getElementById('cart-total-price');

        let totalItems = cartItems.reduce((acc, i) => acc + i.qty, 0);
        badgeCounters.forEach(b => b.textContent = totalItems);

        if(cartItems.length === 0) {
            if(emptyState) emptyState.classList.remove('hidden');
            if(filledState) filledState.classList.add('hidden');
            if(subtotalEl) subtotalEl.textContent = "$0.00";
            if(totalEl) totalEl.textContent = "$0.00";
            return;
        }

        if(emptyState) emptyState.classList.add('hidden');
        if(filledState) filledState.classList.remove('hidden');
        if(cartList) cartList.innerHTML = '';
        
        let sum = 0;
        cartItems.forEach((item, index) => {
            let itemTotal = item.qty * item.product.price;
            sum += itemTotal;
            
            if(cartList) {
                cartList.insertAdjacentHTML('beforeend', `
                    <div class="cart-item-row" style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--clr-border, #333); padding: 1rem 0; flex-wrap: wrap;">
                        <img src="${item.product.mainImage}" alt="${item.product.title}" loading="lazy" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
                        <div class="cart-item-info" style="flex: 1; min-width: 150px;">
                            <h4 style="margin: 0; font-family: var(--font-body); font-weight: 500;">${item.product.title}</h4>
                            <p style="margin: 0.2rem 0; color: #888; font-size: 0.9rem;">Size: ${item.size}</p>
                            <button class="remove-btn" onclick="removeFromCart(${index})" style="background: none; border: none; color: #e74c3c; cursor: pointer; padding: 0; text-decoration: underline; font-size: 0.85rem;"><i class="fas fa-trash-alt"></i> Remove</button>
                        </div>
                        <div class="cart-item-qty" style="display: flex; align-items: center; border: 1px solid var(--clr-border, #444); border-radius: 4px; padding: 0.2rem;">
                            <!-- PRIORITY 1: Cart Quantity Buttons -->
                            <button onclick="updateCartQty(${index}, -1)" style="background: transparent; border: none; padding: 0.5rem; color: inherit; cursor: pointer; font-size: 1.1rem; width: 30px;">-</button>
                            <input type="text" value="${item.qty}" readonly style="width: 30px; text-align: center; border: none; background: transparent; color: inherit; font-family: var(--font-body);">
                            <button onclick="updateCartQty(${index}, 1)" style="background: transparent; border: none; padding: 0.5rem; color: inherit; cursor: pointer; font-size: 1.1rem; width: 30px;">+</button>
                        </div>
                        <div class="cart-item-price" style="font-weight: bold; min-width: 60px; text-align: right;">
                            $${itemTotal.toFixed(2)}
                        </div>
                    </div>
                `);
            }
        });

        // Add "Clear Cart" button at the bottom of the list
        if(cartList) {
            cartList.insertAdjacentHTML('beforeend', `
                <div style="text-align: right; margin-top: 1rem;">
                    <button class="btn-secondary" onclick="clearCart()" style="padding: 0.6rem 1.2rem; font-size: 0.9rem; border: 1px solid #555; background: transparent; color: inherit; cursor: pointer; border-radius: 4px;"><i class="fas fa-trash"></i> Clear Cart</button>
                </div>
            `);
        }

        if(subtotalEl) subtotalEl.textContent = `$${sum.toFixed(2)}`;
        if(totalEl) totalEl.textContent = `$${sum.toFixed(2)}`;
    }

    // PRIORITY 1: Cart actions
    window.removeFromCart = function(idx) {
        cartItems.splice(idx, 1);
        updateAndSaveCart();
    }

    window.updateCartQty = function(idx, change) {
        cartItems[idx].qty += change;
        if(cartItems[idx].qty < 1) {
            cartItems.splice(idx, 1); // remove if drops below 1
        }
        updateAndSaveCart();
    }

    window.clearCart = function() {
        if(confirm("Are you sure you want to clear your cart?")) {
            cartItems = [];
            updateAndSaveCart();
        }
    }

    // Accordion Logic
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', () => {
            const parent = header.parentElement;
            const content = parent.querySelector('.accordion-content');
            const icon = header.querySelector('.accordion-icon');
            if (parent.classList.contains('active')) {
                parent.classList.remove('active');
                if(content) content.classList.add('hidden');
                if(icon) icon.className = 'fas fa-plus accordion-icon';
            } else {
                parent.classList.add('active');
                if(content) content.classList.remove('hidden');
                if(icon) icon.className = 'fas fa-minus accordion-icon';
            }
        });
    });

    // Intersection Observers for simple animations
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if(e.isIntersecting) e.target.classList.add('visible');
        });
    }, { rootMargin: '0px 0px -50px 0px', threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // Mobile Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const headerCenter = document.querySelector('.header-center');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            if (!headerCenter) return;
            if (headerCenter.style.display === 'flex') {
                headerCenter.style.display = 'none';
            } else {
                headerCenter.style.display = 'flex';
                headerCenter.style.flexDirection = 'column';
                headerCenter.style.position = 'absolute';
                headerCenter.style.top = '100%';
                headerCenter.style.left = '0';
                headerCenter.style.width = '100%';
                headerCenter.style.background = 'var(--clr-bg, #111)';
                headerCenter.style.padding = '1rem';
                headerCenter.style.borderBottom = '1px solid var(--clr-border, #333)';
                headerCenter.style.zIndex = '1000';
            }
        });
    }

    // Footer
    const yr = document.getElementById('current-year');
    if(yr) yr.textContent = new Date().getFullYear();
    
    // PRIORITY 1: Render cart on initial load to restore from localStorage
    renderCart();

    // Initial Render of Shop
    renderShop('all');
});
