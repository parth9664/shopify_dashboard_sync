import axios from 'axios';

const getShopifyClient = () => {
  const baseURL = `https://${process.env.SHOPIFY_SHOP_NAME}/admin/api/${process.env.SHOPIFY_API_VERSION}`;

  return axios.create({
    baseURL,
    headers: {
      'X-Shopify-Access-Token': process.env.SHOPIFY_ACCESS_TOKEN,
      'Content-Type': 'application/json',
    },
  });
};

// retry for rate limit handling
const withRetry = async (fn, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const status = error.response?.status;
      const retryAfter = error.response?.headers?.['retry-after'];

      if (status === 429 && attempt < retries) {
        const delay = retryAfter ? parseFloat(retryAfter) * 1000 : 1000 * attempt;
        console.warn(`Shopify rate limit hit. Retrying in ${delay}ms...`);
        await new Promise((res) => setTimeout(res, delay));
        continue;
      }
      throw error;
    }
  }
};

// get all products with pagination 
export const fetchAllShopifyProducts = async () => {
  const client = getShopifyClient();
  let allProducts = [];
  let url = `/products.json?limit=250`;

  while (url) {
    const response = await withRetry(() => client.get(url));
    allProducts = allProducts.concat(response.data.products);

    const linkHeader = response.headers['link'];
    if (linkHeader && linkHeader.includes('rel="next"')) {
      const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
      if (match) {
        const nextUrl = new URL(match[1]);
        url = `${nextUrl.pathname.replace(`/admin/api/${process.env.SHOPIFY_API_VERSION}`, '')}${nextUrl.search}`;
      } else {
        url = null;
      }
    } else {
      url = null;
    }
  }

  return allProducts;
};

// get single product by Shopify product ID
export const fetchShopifyProduct = async (shopifyProductId) => {
  const client = getShopifyClient();
  const response = await withRetry(() =>
    client.get(`/products/${shopifyProductId}.json`)
  );
  return response.data.product;
};

// update variant price on Shopify
export const updateShopifyVariantPrice = async (variantId, price) => {
  const client = getShopifyClient();
  const response = await withRetry(() =>
    client.put(`/variants/${variantId}.json`, {
      variant: {
        id: variantId,
        price: price.toFixed(2),
      },
    })
  );
  return response.data.variant;
};
