import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    shopifyProductId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    variantId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    localPrice: {
      type: Number,
      default: null,
    },
    shopifyPrice: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      default: null,
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
    syncStatus: {
      type: String,
      enum: ['SYNCED', 'OUTDATED', 'CONFLICT'],
      default: 'SYNCED',
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;