import { Router } from 'express';
import * as handler from './handler';
import asyncHandler from 'express-async-handler';

const router = Router();

// Work Order routes
router.get('/', asyncHandler(handler.getAllWorkOrders));

// Contractor routes for Work Order (Move these BEFORE the /:id route)
router.get('/contractors', asyncHandler(handler.getAllContractors));
router.get('/contractors/:id', asyncHandler(handler.getContractorById));

// Production Plan Step routes related to Work Order (Move these BEFORE the /:id route)
router.get('/available-wo-numbers', asyncHandler(handler.getAvailableWoNumbers));
router.get('/steps/by-wo-number/:number', asyncHandler(handler.getStepByWoNumber));
router.get('/steps/:id/items', asyncHandler(handler.getStepItemsByStepId));
router.get('/steps/:id/parameters', asyncHandler(handler.getStepParametersByStepId));

// Work Order GRN routes that need to come before /:id
router.get('/grn/next-number', asyncHandler(handler.getNextGrnNumber));
router.get('/grn/:id', asyncHandler(handler.getGrnById));

// Now the more generic routes with parameters
router.get('/details/:id', asyncHandler(handler.getWorkOrderFullDetails));
router.get('/:id', asyncHandler(handler.getWorkOrderById));
router.get('/by-number/:number', asyncHandler(handler.getWorkOrderByNumber));

// The rest of your routes remain the same
router.post('/', asyncHandler(handler.createWorkOrder));
router.patch('/:id', asyncHandler(handler.updateWorkOrder));
router.delete('/:id', asyncHandler(handler.deleteWorkOrder));
router.patch('/:id/status', asyncHandler(handler.updateWorkOrderStatus));

// Other routes (that don't conflict with /:id)
router.get('/:id/grn', asyncHandler(handler.getGrnsByWorkOrderId));
router.get('/by-number/:number/grn', asyncHandler(handler.getGrnsByWorkOrderNumber));

// Work Order Services routes
router.get('/services/by-wo-number/:number', asyncHandler(handler.getServicesByWorkOrderNumber));
router.get('/services/:id', asyncHandler(handler.getServiceById));
router.post('/services', asyncHandler(handler.createService));
router.patch('/services/:id', asyncHandler(handler.updateService));
router.delete('/services/:id', asyncHandler(handler.deleteService));

// Work Order GRN routes
router.post('/grn', asyncHandler(handler.createGrn));
router.patch('/grn/:id', asyncHandler(handler.updateGrn));
router.delete('/grn/:id', asyncHandler(handler.deleteGrn));

// GRN Items routes
router.get('/grn/:id/items', asyncHandler(handler.getGrnItemsByGrnId));
router.post('/grn/items', asyncHandler(handler.createGrnItem));
router.patch('/grn/items/:id', asyncHandler(handler.updateGrnItem));
router.delete('/grn/items/:id', asyncHandler(handler.deleteGrnItem));

export default router;