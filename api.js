const API_BASE = 'https://dummyjson.com';

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE}/products?limit=100`);
        if (!response.ok) throw new Error('Failed to load products');
        const data = await response.json();
        return data.products || [];
    } catch (error) {
        console.error(error);
        throw error;
    }
}

async function fetchProductById(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        if (!response.ok) throw new Error('Product not found');
        return await response.json();
    } catch (error) {
        console.error(error);
        throw error;
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE}/products/categories`);
        if (!response.ok) throw new Error('Failed to load categories');
        const data = await response.json();
        if (!Array.isArray(data)) return [];
        return data.map(item => {
            if (typeof item === 'string') return item;
            return item?.slug || item?.name || String(item);
        });
    } catch (error) {
        console.error(error);
        throw error;
    }
}
