import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
});

export const getProducts = (params = {}) => api.get("/api/products", { params });
export const getProductStats = () => api.get("/api/products/stats");
export const syncProducts = () => api.post("/api/products/sync");
export const updateLocalPrice = (id, price) => api.patch(`/api/products/${id}/price`, { price });
export const pushToShopify = (id) => api.post(`/api/products/${id}/push`);
export const acceptShopifyPrice = (id) => api.post(`/api/products/${id}/accept-shopify`);
export const overwriteShopify = (id) => api.post(`/api/products/${id}/overwrite-shopify`);