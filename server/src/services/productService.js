
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { kStatusCodes } from '../utils/constants.js';
import {
    fetchAllShopifyProducts,
    updateShopifyVariantPrice,
} from './shopifyService.js';

export const getAllProductsService = async ({ page, limit, search }) => {
    const skip = (page - 1) * limit;

    const query = {};

    if (search) {
        const regex = new RegExp(search.trim(), "i");

        query.$or = [
            { title: regex },
            { shopifyProductId: regex },
            { variantId: regex },
        ];
    }

    const [products, total] = await Promise.all([
        Product.find(query)
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Product.countDocuments(query),
    ]);

    return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        count: products.length,
        products,
    };
};

export const getProductStatsService = async () => {
    const result = await Product.aggregate([
        {
            $group: {
                _id: "$syncStatus",
                count: { $sum: 1 },
            },
        },
    ]);

    const stats = {
        total: 0,
        synced: 0,
        outdated: 0,
        conflict: 0,
    };

    for (const item of result) {
        const key = item._id?.toLowerCase();
        if (key && stats.hasOwnProperty(key)) {
            stats[key] = item.count;
            stats.total += item.count;
        }
    }

    return stats;
};

export const syncProductsService = async () => {
    const shopifyProducts = await fetchAllShopifyProducts();

    if (!Array.isArray(shopifyProducts) || shopifyProducts.length === 0) {
        return { upserted: 0, modified: 0 };
    }

    const operations = [];

    for (const sp of shopifyProducts) {
        if (!sp?.id) continue;

        const variant = sp.variants?.[0];
        if (!variant?.id) continue;

        const price = parseFloat(variant.price);
        if (isNaN(price) || price < 0) continue;

        const image = sp.image?.src || sp.images?.[0]?.src || null;

        operations.push({
            updateOne: {
                filter: { shopifyProductId: String(sp.id) },
                update: [
                    {
                        $set: {
                            shopifyProductId: String(sp.id),
                            variantId: String(variant.id),
                            title: sp.title || '',
                            image,
                            lastSyncedAt: new Date(),
                            shopifyPrice: price,
                            price: {
                                $cond: [
                                    { $in: ['$syncStatus', ['OUTDATED', 'CONFLICT']] },
                                    '$price',
                                    price
                                ]
                            },
                            syncStatus: {
                                $cond: [
                                    { $eq: ['$syncStatus', 'OUTDATED'] },
                                    'CONFLICT',
                                    {
                                        $cond: [
                                            { $eq: ['$syncStatus', 'CONFLICT'] },
                                            'CONFLICT',
                                            'SYNCED'
                                        ]
                                    }
                                ]
                            },
                        }
                    }
                ],
                upsert: true,
            },
        });
    }

    if (operations.length === 0) {
        return { upserted: 0, modified: 0 };
    }

    const result = await Product.bulkWrite(operations, { ordered: false });

    return {
        upserted: result.upsertedCount,
        modified: result.modifiedCount,
    };
};

export const updateLocalPriceService = async (id, price) => {

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError('Invalid product id', kStatusCodes.BAD_REQUEST);
    }

    if (typeof price !== 'number' || price < 0) {
        throw new AppError('Invalid price', kStatusCodes.BAD_REQUEST);
    }

    const product = await Product.findByIdAndUpdate(
        id,
        {
            $set: {
                localPrice: price,
                syncStatus: 'OUTDATED',
            },
        },
        {
            returnDocument: 'after',
            lean: true,
        }
    );

    if (!product) {
        throw new AppError('Product not found', kStatusCodes.NOT_FOUND);
    }

    return product;
};

export const pushToShopifyService = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError('Invalid product id', kStatusCodes.BAD_REQUEST);
    }

    const product = await Product.findById(id)
        .select('price localPrice variantId')
        .lean();

    if (!product) {
        throw new AppError('Product not found', kStatusCodes.NOT_FOUND);
    }

    if (!product.variantId) {
        throw new AppError('Missing Shopify variantId', kStatusCodes.BAD_REQUEST);
    }

    const priceToPush = product.localPrice ?? product.price;

    if (!Number.isFinite(priceToPush) || priceToPush < 0) {
        throw new AppError('Invalid price', kStatusCodes.BAD_REQUEST);
    }

    await updateShopifyVariantPrice(product.variantId, priceToPush);

    const updated = await Product.findByIdAndUpdate(
        id,
        {
            $set: {
                price: priceToPush,
                shopifyPrice: priceToPush,
                localPrice: null,
                syncStatus: 'SYNCED',
                lastSyncedAt: new Date(),
            },
        },
        {
            returnDocument: 'after',
            runValidators: true,
            lean: true,
        }
    );

    return updated;
};

export const acceptShopifyPriceService = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError('Invalid product id', kStatusCodes.BAD_REQUEST);
    }

    const product = await Product.findById(id);

    if (!product) {
        throw new AppError('Product not found', kStatusCodes.NOT_FOUND);
    }

    const shopifyPrice = product.shopifyPrice;

    if (!Number.isFinite(shopifyPrice)) {
        throw new AppError('Invalid Shopify price', kStatusCodes.BAD_REQUEST);
    }

    product.set({
        price: shopifyPrice,
        localPrice: null,
        syncStatus: 'SYNCED',
        lastSyncedAt: new Date(),
    });

    await product.save();

    return product;
};

export const overwriteShopifyService = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError('Invalid product id', kStatusCodes.BAD_REQUEST);
    }

    const product = await Product.findById(id);
    if (!product) {
        throw new AppError('Product not found', kStatusCodes.NOT_FOUND);
    }

    if (!product.variantId) {
        throw new AppError('Missing Shopify variantId', kStatusCodes.BAD_REQUEST);
    }

    const priceToPush = product.localPrice ?? product.price;

    if (!Number.isFinite(priceToPush)) {
        throw new AppError('Invalid price', kStatusCodes.BAD_REQUEST);
    }

    await updateShopifyVariantPrice(product.variantId, priceToPush);

    product.set({
        price: priceToPush,
        shopifyPrice: priceToPush,
        localPrice: null,
        syncStatus: 'SYNCED',
        lastSyncedAt: new Date(),
    });

    await product.save();

    return product;
};