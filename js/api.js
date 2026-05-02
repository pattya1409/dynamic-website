const API_BASE = 'https://dummyjson.com';

// Optional API key support. Replace the empty string with your permanent key
// only if your API provider requires authentication. Avoid storing real
// secret keys in client-side code for public GitHub Pages deployments.
const API_KEY = '';
const DEFAULT_HEADERS = API_KEY ? { 'X-API-KEY': API_KEY } : {};

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE}/products?limit=100`, { headers: DEFAULT_HEADERS });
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
        const response = await fetch(`${API_BASE}/products/${id}`, { headers: DEFAULT_HEADERS });
        if (!response.ok) throw new Error('Product not found');
        return await response.json();
    } catch (error) {
        console.error(error);
        throw error;
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE}/products/categories`, { headers: DEFAULT_HEADERS });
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
