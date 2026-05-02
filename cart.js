function getCartData() {
    return JSON.parse(localStorage.getItem('eshop-cart') || '[]');
}

function saveCartData(cart) {
    localStorage.setItem('eshop-cart', JSON.stringify(cart));
}

function getWishlistData() {
    return JSON.parse(localStorage.getItem('eshop-wishlist') || '[]');
}

function saveWishlistData(wishlist) {
    localStorage.setItem('eshop-wishlist', JSON.stringify(wishlist));
}

function getCartCount() {
    return getCartData().reduce((sum, item) => sum + item.quantity, 0);
}

function getWishlistCount() {
    return getWishlistData().length;
}

function addToCartItem(product, quantity = 1) {
    const cart = getCartData();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail || product.images?.[0] || '',
            quantity,
            discountPercentage: product.discountPercentage || 0
        });
    }
    saveCartData(cart);
    updateCartBadge();
}

function removeCartItem(productId) {
    const cart = getCartData().filter(item => item.id !== productId);
    saveCartData(cart);
    updateCartBadge();
    return cart;
}

function updateCartItemQuantity(productId, quantity) {
    const cart = getCartData();
    const item = cart.find(item => item.id === productId);
    if (!item) return cart;
    item.quantity = Math.max(1, quantity);
    saveCartData(cart);
    updateCartBadge();
    return cart;
}

function toggleWishlistItem(product) {
    const wishlist = getWishlistData();
    const exists = wishlist.find(item => item.id === product.id);
    if (exists) {
        const updated = wishlist.filter(item => item.id !== product.id);
        saveWishlistData(updated);
        updateWishlistBadge();
        return false;
    }
    wishlist.push({ id: product.id, title: product.title, thumbnail: product.thumbnail || product.images?.[0] || '', price: product.price });
    saveWishlistData(wishlist);
    updateWishlistBadge();
    return true;
}

function isInWishlist(productId) {
    return getWishlistData().some(item => item.id === productId);
}

function updateCartBadge() {
    document.querySelectorAll('.cart-badge').forEach((badge) => {
        badge.textContent = getCartCount();
    });
}

function updateWishlistBadge() {
    document.querySelectorAll('.wishlist-badge').forEach((badge) => {
        badge.textContent = getWishlistCount();
    });
}

function formatPrice(value) {
    return `$${value.toFixed(2)}`;
}
