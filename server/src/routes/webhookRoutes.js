import express from 'express';
import validateWebhook from '../middleware/validateWebhook.js';
import { handleProductUpdate } from '../controllers/webhookController.js';

const router = express.Router();

router.post('/product-update', validateWebhook, handleProductUpdate);

export default router;