
import express from "express";
import productRoutes from './routes/productRoutes.js';

const apiRouter = express.Router();

apiRouter.use("/api/products", productRoutes);

export default apiRouter;
