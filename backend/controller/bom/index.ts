import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// BOM routes
router.get("/", asyncHandler(handler.getAllBoms));
router.post("/", asyncHandler(handler.createBom));
router.get("/:id", asyncHandler(handler.getBomById));
router.put("/:id", asyncHandler(handler.updateBom));
router.delete("/:id", asyncHandler(handler.deleteBom));
router.get("/:id/detailed", asyncHandler(handler.getDetailedBom));

// BOM Products routes
router.get("/products/bom/:bomId", asyncHandler(handler.getBomProductsByBomId));
router.post("/products", asyncHandler(handler.createBomProduct));
router.get("/products/:id", asyncHandler(handler.getBomProductById));
router.put("/products/:id", asyncHandler(handler.updateBomProduct));
router.delete("/products/:id", asyncHandler(handler.deleteBomProduct));

// BOM Product Items routes
router.get("/product-items", asyncHandler(handler.getAllBomProductItems));
router.post("/product-items", asyncHandler(handler.createBomProductItem));
router.get("/product-items/:id", asyncHandler(handler.getBomProductItemById));
router.put("/product-items/:id", asyncHandler(handler.updateBomProductItem));
router.delete("/product-items/:id", asyncHandler(handler.deleteBomProductItem));
router.get('/product-items/product/:productId', asyncHandler(handler.getBomProductItemsByProductId));

// Utility and Search routes
router.get("/search/sales-orders", asyncHandler(handler.searchSalesOrders));
router.get("/search/sales-order-items/:salesOrderId", asyncHandler(handler.getSalesOrderItems));
router.get("/search/raw-materials", asyncHandler(handler.getRawMaterialsForProduct));
router.get("/search/product-items/:productId", asyncHandler(handler.getProductItemsByProductId));
router.get("/check/sales-order/:salesOrderId", asyncHandler(handler.checkBomExistsForSalesOrder));
router.get("/search/item-master-products", asyncHandler(handler.getItemMasterProducts));

// BOM Item Parameters routes
router.get("/item-parameters/item/:itemId", asyncHandler(handler.getBomItemParametersByItemId));
router.post("/item-parameters", asyncHandler(handler.createBomItemParameter));
router.put("/item-parameters/:id", asyncHandler(handler.updateBomItemParameter));
router.delete("/item-parameters/:id", asyncHandler(handler.deleteBomItemParameter));

// Combined API for product items with parameters
router.get("/product-items/:id/with-parameters", asyncHandler(handler.getBomProductItemWithParameters));
router.post("/product-items/with-parameters", asyncHandler(handler.saveBomProductItemWithParameters));

export default router;