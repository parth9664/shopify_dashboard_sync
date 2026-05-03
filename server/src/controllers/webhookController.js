import Product from '../models/Product.js';
import { kStatusCodes } from '../utils/constants.js';

export const handleProductUpdate = async (req, res) => {
  res.status(kStatusCodes.OK).json({ success: true });

  try {
    const shopifyProduct = req.body;
    const shopifyProductId = String(shopifyProduct.id);

    const variant = shopifyProduct.variants?.[0];
    const newShopifyPrice = parseFloat(variant?.price || '0');
    const newTitle = shopifyProduct.title;
    const newImage = shopifyProduct.image?.src || shopifyProduct.images?.[0]?.src || null;

    const product = await Product.findOne({ shopifyProductId });
    if (!product) {
      return;
    }

    if (product.syncStatus === 'OUTDATED') {
      product.shopifyPrice = newShopifyPrice;
      product.title = newTitle;
      if (newImage) product.image = newImage;
      product.syncStatus = 'CONFLICT';
    } else {
      product.price = newShopifyPrice;
      product.shopifyPrice = newShopifyPrice;
      product.title = newTitle;
      if (newImage) product.image = newImage;
      product.syncStatus = 'SYNCED';
      product.lastSyncedAt = new Date();
    }

    await product.save();
    console.log(`Webhook: product ${shopifyProductId} updated (status: ${product.syncStatus})`);
  } catch (error) {
    console.error(`Webhook handler error: ${error.message}`);
  }
};