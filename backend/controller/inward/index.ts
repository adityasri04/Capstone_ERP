import { Router } from "express";
import asyncHandler from "express-async-handler";
import { createInwardRawMaterial, getAllInwardStock, createInwardPackingMaterial, getAllInwardPackingMaterial, createInwardFinishedGoods, getAllInwardFinishedGoods, createInwardInternalConsumables, getAllInwardInternalConsumables, getRawMaterialInward, getRawMaterialInwardById, getBatchNumbersByItemCode, getUniqueRawMaterialsFromInventory } from "./handler";

const router = Router();

router.post("/raw_materials", asyncHandler(createInwardRawMaterial));
router.get("/raw_materials", asyncHandler(getAllInwardStock));
router.get("/raw_materials/inward", asyncHandler(getRawMaterialInward));
router.get("/raw_materials/inward/:id", asyncHandler(getRawMaterialInwardById));
router.get("/raw_materials/:item_code/batch_numbers", asyncHandler(getBatchNumbersByItemCode));
router.post("/packing_materials", asyncHandler(createInwardPackingMaterial));
router.get("/packing_materials", asyncHandler(getAllInwardPackingMaterial));
router.post("/finished_goods", asyncHandler(createInwardFinishedGoods));
router.get("/finished_goods", asyncHandler(getAllInwardFinishedGoods));
router.post("/internal_consumables", asyncHandler(createInwardInternalConsumables));
router.get("/internal_consumables", asyncHandler(getAllInwardInternalConsumables));
router.get("/raw_materials/inventory", asyncHandler(getUniqueRawMaterialsFromInventory));

export default router; 

