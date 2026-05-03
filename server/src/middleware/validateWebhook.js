import crypto from 'crypto';
import { kStatusCodes } from '../utils/constants.js';

const validateWebhook = (req, res, next) => {
  const hmacHeader = req.headers['x-shopify-hmac-sha256'];

  if (!hmacHeader) {
    return res.status(kStatusCodes.UNAUTHORIZED).json({ success: false, message: 'Missing HMAC header' });
  }

  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  const body = req.body;

  const generatedHmac = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('base64');

  const isValid = crypto.timingSafeEqual(
    Buffer.from(generatedHmac, 'base64'),
    Buffer.from(hmacHeader, 'base64')
  );

  if (!isValid) {
    return res.status(kStatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid webhook signature' });
  }


  try {
    req.body = JSON.parse(body.toString('utf8'));
  } catch {
    return res.status(kStatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid JSON payload' });
  }

  next();
};

export default validateWebhook;