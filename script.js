document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    if (document.querySelector('.home-page')) {
        initHomePage();
    }
    if (document.querySelector('.detail-page')) {
        initProductDetailPage();
    }
    if (document.querySelector('.cart-page')) {
        initCartPage();
    }
});

function initNavigation() {
    updateCartBadge();
    updateWishlistBadge();
    const hamburger = document.querySelector('.hamburger');
    const topbar = document.querySelector('.topbar');
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            topbar.classList.toggle('open');
        });
    }
}

function showLoader() {
    document.querySelectorAll('.loader-overlay').forEach(el => {
        el.classList.remove('hidden');
        el.setAttribute('aria-hidden', 'false');
    });
}

function hideLoader() {
    document.querySelectorAll('.loader-overlay').forEach(el => {
        el.classList.add('hidden');
        el.setAttribute('aria-hidden', 'true');
    });
}

async function initHomePage() {
    const categoryTabs = document.querySelector('.category-list');
    const searchInput = document.querySelector('.search-input');
    const productGrid = document.querySelector('.product-grid');
    const loadMoreBtn = document.querySelector('.load-more');
    const noResults = document.querySelector('.empty-state');

    let products = [];
    let filteredProducts = [];
    let activeCategory = 'all';
    let loadedCount = 0;
    const pageSize = 12;

    try {
        showLoader();
        const [allCategories, allProducts] = await Promise.all([fetchCategories(), fetchProducts()]);
        products = allProducts;
        filteredProducts = [...products];
        renderCategories(allCategories, categoryTabs);
        applyQueryParams();
        renderProductCards();
        setupSearch();
    } catch (error) {
        productGrid.innerHTML = `<div class="error-card">Unable to load products. Please refresh.</div>`;
    } finally {
        hideLoader();
    }

    function applyQueryParams() {
        const params = new URLSearchParams(window.location.search);
        const initialQuery = params.get('q') || '';
        if (initialQuery && searchInput) {
            searchInput.value = initialQuery;
            filterProducts(initialQuery, activeCategory);
        }
    }

    function setupSearch() {
        if (!searchInput) return;
        searchInput.addEventListener('input', (event) => {
            filterProducts(event.target.value, activeCategory);
        });
    }

    function renderCategories(categories, container) {
        const allTab = document.createElement('button');
        allTab.className = 'category-pill active';
        allTab.textContent = 'All';
        allTab.dataset.category = 'all';
        container.appendChild(allTab);

        categories.forEach(category => {
            const categoryName = typeof category === 'string'
                ? category
                : category?.slug || category?.name || String(category);
            const button = document.createElement('button');
            button.className = 'category-pill';
            button.textContent = categoryName;
            button.dataset.category = categoryName;
            container.appendChild(button);
        });

        container.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            if (!button) return;
            activeCategory = button.dataset.category;
            container.querySelectorAll('.category-pill').forEach(pill => pill.classList.remove('active'));
            button.classList.add('active');
            filterProducts(searchInput.value, activeCategory);
        });
    }

    function filterProducts(query = '', category = 'all') {
        const normalizedQuery = query.trim().toLowerCase();
        filteredProducts = products.filter(product => {
            const byCategory = category === 'all' || product.category === category;
            const byQuery = !normalizedQuery || product.title.toLowerCase().includes(normalizedQuery);
            return byCategory && byQuery;
        });
        loadedCount = 0;
        renderProductCards();
        noResults.classList.toggle('visible', filteredProducts.length === 0);
    }

    function renderProductCards() {
        if (!productGrid) return;
        const slice = filteredProducts.slice(0, loadedCount + pageSize);
        productGrid.innerHTML = slice.map(createProductCardHtml).join('');
        loadedCount = slice.length;
        loadMoreBtn.classList.toggle('hidden', loadedCount >= filteredProducts.length);
        addCardListeners();
    }

    function createProductCardHtml(product) {
        return `
            <article class="product-card">
                <a class="card-link" href="product.html?id=${product.id}">
                    <div class="card-image">
                        <img loading="lazy" src="${product.thumbnail}" alt="${product.title}">
                    </div>
                    <div class="card-content">
                        <div class="card-copy">
                            <p class="card-category">${product.category}</p>
                            <h2>${product.title}</h2>
                            <div class="price-row">
                                <strong>${formatPrice(product.price)}</strong>
                                <span class="discount-pill">-${product.discountPercentage.toFixed(0)}%</span>
                            </div>
                        </div>
                    </div>
                </a>
                <div class="card-footer">
                    <div class="card-actions">
                        <span class="rating">★ ${product.rating.toFixed(1)}</span>
                        <button class="icon-button wishlist-toggle" data-id="${product.id}" aria-label="Add to wishlist">
                            ♥
                        </button>
                    </div>
                    <button class="btn btn-small add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            </article>
        `;
    }

    function addCardListeners() {
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', async (event) => {
                event.stopPropagation();
                const productId = Number(event.currentTarget.dataset.id);
                const product = products.find(item => item.id === productId);
                if (product) {
                    addToCartItem(product);
                    event.currentTarget.textContent = 'Added';
                    setTimeout(() => event.currentTarget.textContent = 'Add to Cart', 900);
                }
            });
        });

        document.querySelectorAll('.wishlist-toggle').forEach(button => {
            button.addEventListener('click', async (event) => {
                event.stopPropagation();
                const productId = Number(event.currentTarget.dataset.id);
                const product = products.find(item => item.id === productId);
                if (product) {
                    const active = toggleWishlistItem(product);
                    button.classList.toggle('active', active);
                }
            });
        });
    }

    loadMoreBtn.addEventListener('click', () => {
        renderProductCards();
    });
}

async function initProductDetailPage() {
    const pageId = Number(new URLSearchParams(window.location.search).get('id'));
    const titleEl = document.querySelector('.detail-title');
    const categoryEl = document.querySelector('.detail-category');
    const descriptionEl = document.querySelector('.detail-description');
    const priceEl = document.querySelector('.price');
    const discountEl = document.querySelector('.discount');
    const ratingEl = document.querySelector('.rating');
    const stockEl = document.querySelector('.stock');
    const addCartBtn = document.querySelector('.add-cart');
    const wishlistBtn = document.querySelector('.wishlist-btn');
    const carouselImage = document.querySelector('.carousel-image');
    const thumbnailRow = document.querySelector('.thumbnail-row');
    const prevBtn = document.querySelector('.carousel-button.prev');
    const nextBtn = document.querySelector('.carousel-button.next');

    if (!pageId) {
        document.querySelector('.detail-page').innerHTML = '<p class="error-card">Invalid product. Please return home.</p>';
        return;
    }

    try {
        showLoader();
        const product = await fetchProductById(pageId);
        let currentImageIndex = 0;

        titleEl.textContent = product.title;
        categoryEl.textContent = product.category;
        descriptionEl.textContent = product.description;
        priceEl.textContent = formatPrice(product.price);
        discountEl.textContent = `${product.discountPercentage.toFixed(0)}% off`;
        ratingEl.textContent = `★ ${product.rating.toFixed(1)}`;
        stockEl.textContent = product.stock > 0 ? `${product.stock} in stock` : 'Out of stock';
        renderCarousel(product.images);
        syncWishlistState(product.id);

        addCartBtn.addEventListener('click', () => {
            addToCartItem(product);
            addCartBtn.textContent = 'Added to Cart';
            setTimeout(() => addCartBtn.textContent = 'Add to Cart', 1000);
        });

        wishlistBtn.addEventListener('click', () => {
            const active = toggleWishlistItem(product);
            wishlistBtn.textContent = active ? 'Remove from Wishlist' : 'Add to Wishlist';
        });

        function renderCarousel(images) {
            if (!images || !images.length) return;
            carouselImage.src = images[0];
            carouselImage.alt = product.title;
            thumbnailRow.innerHTML = images.map((src, index) => `
                <button class="thumbnail ${index === 0 ? 'active' : ''}" type="button" data-index="${index}">
                    <img loading="lazy" src="${src}" alt="Thumbnail ${index + 1}">
                </button>
            `).join('');

            thumbnailRow.querySelectorAll('.thumbnail').forEach(button => {
                button.addEventListener('click', () => {
                    currentImageIndex = Number(button.dataset.index);
                    updateCarousel();
                });
            });

            prevBtn.addEventListener('click', () => {
                currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
                updateCarousel();
            });
            nextBtn.addEventListener('click', () => {
                currentImageIndex = (currentImageIndex + 1) % images.length;
                updateCarousel();
            });

            function updateCarousel() {
                carouselImage.src = images[currentImageIndex];
                thumbnailRow.querySelectorAll('.thumbnail').forEach((btn, idx) => {
                    btn.classList.toggle('active', idx === currentImageIndex);
                });
            }
        }
    } catch (error) {
        document.querySelector('.detail-page').innerHTML = '<p class="error-card">Unable to load product details.</p>';
    } finally {
        hideLoader();
    }
}

function syncWishlistState(productId) {
    const wishlistBtn = document.querySelector('.wishlist-btn');
    if (!wishlistBtn) return;
    wishlistBtn.textContent = isInWishlist(productId) ? 'Remove from Wishlist' : 'Add to Wishlist';
}

function initCartPage() {
    const cartList = document.querySelector('.cart-list');
    const summaryItems = document.querySelector('.summary-items');
    const summaryTotal = document.querySelector('.summary-total');
    const checkoutBtn = document.querySelector('.checkout-btn');

    renderCart();

    function renderCart() {
        const cart = getCartData();
        if (!cart.length) {
            cartList.innerHTML = '<div class="empty-card"><p>Your cart is empty.</p><a class="btn btn-secondary" href="index.html">Shop now</a></div>';
            summaryItems.textContent = '0';
            summaryTotal.textContent = '$0.00';
            checkoutBtn.disabled = true;
            return;
        }

        cartList.innerHTML = cart.map(item => `
            <article class="cart-item">
                <img loading="lazy" src="${item.thumbnail}" alt="${item.title}">
                <div class="cart-item-body">
                    <h2>${item.title}</h2>
                    <div class="cart-item-meta">
                        <span>${formatPrice(item.price)} x ${item.quantity}</span>
                        <span>${formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <div class="cart-item-controls">
                        <input type="number" min="1" value="${item.quantity}" data-id="${item.id}" class="qty-input">
                        <button class="remove-item" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            </article>
        `).join('');

        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        summaryItems.textContent = totalItems;
        summaryTotal.textContent = formatPrice(totalPrice);
        checkoutBtn.disabled = false;

        cartList.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', () => {
                const id = Number(button.dataset.id);
                removeCartItem(id);
                renderCart();
            });
        });

        cartList.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', () => {
                const id = Number(input.dataset.id);
                const quantity = Number(input.value);
                updateCartItemQuantity(id, quantity);
                renderCart();
            });
        });
    }
}
