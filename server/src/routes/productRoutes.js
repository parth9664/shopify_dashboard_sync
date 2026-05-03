import express from 'express';
import {
  getAllProducts,
  syncProducts,
  updateLocalPrice,
  pushToShopify,
  acceptShopifyPrice,
  overwriteShopify,
  getProductStats,
} from '../controllers/productController.js';

const productRoutes = express.Router();

productRoutes.get('/', getAllProducts);
productRoutes.get('/stats', getProductStats );
productRoutes.post('/sync', syncProducts);
productRoutes.patch('/:id/price', updateLocalPrice);
productRoutes.post('/:id/push', pushToShopify);
productRoutes.post('/:id/accept-shopify', acceptShopifyPrice);
productRoutes.post('/:id/overwrite-shopify', overwriteShopify);

export default productRoutes;