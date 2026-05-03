import * as productService from "../services/productService.js";
import { kStatusCodes } from "../utils/constants.js";

export const getAllProducts = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, search = '' } = req.query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);

    if (!Number.isInteger(page) || page < 1) page = 1;
    if (!Number.isInteger(limit) || limit < 1) limit = 10;
    if (limit > 100) limit = 100;

    const result = await productService.getAllProductsService({
      page,
      limit,
      search: typeof search === 'string' ? search.trim() : '',
    });

    res.status(kStatusCodes.OK).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getProductStats = async (req, res, next) => {
  try {
    const stats = await productService.getProductStatsService();

    res.status(kStatusCodes.OK).json({
      success: true,
      ...stats,
    });
  } catch (err) {
    next(err);
  }
};

export const syncProducts = async (req, res, next) => {
  try {
    const result = await productService.syncProductsService();

    res.status(kStatusCodes.OK).json({
      success: true,
      message: `Sync complete. ${result.upserted} new, ${result.modified} updated.`,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const updateLocalPrice = async (req, res, next) => {
  try {
    const price = Number(req.body.price);

    const product = await productService.updateLocalPriceService(
      req.params.id,
      price,
    );

    return res.status(kStatusCodes.OK).json({
      success: true,
      product,
    });
  } catch (err) {
    next(err);
  }
};

export const pushToShopify = async (req, res, next) => {
  try {
    const product = await productService.pushToShopifyService(req.params.id);

    return res.status(kStatusCodes.OK).json({
      success: true,
      product,
    });
  } catch (err) {
    next(err);
  }
};

export const acceptShopifyPrice = async (req, res, next) => {
  try {
    const product = await productService.acceptShopifyPriceService(
      req.params.id,
    );

    return res.status(kStatusCodes.OK).json({
      success: true,
      product,
    });
  } catch (err) {
    next(err);
  }
};

export const overwriteShopify = async (req, res, next) => {
  try {
    const product = await productService.overwriteShopifyService(req.params.id);

    return res.status(kStatusCodes.OK).json({
      success: true,
      product,
    });
  } catch (err) {
    next(err);
  }
};
