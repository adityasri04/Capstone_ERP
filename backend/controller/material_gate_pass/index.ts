import { Router } from 'express';
import * as handler from './handler';

const router = Router();

// POST /material-gate-pass - Create a new material gate pass
router.post('/', handler.createMaterialGatePass);

// GET /material-gate-pass - Get all material gate passes
router.get('/', handler.getAllMaterialGatePasses);

// GET /material-gate-pass/search - Search material gate passes
router.get('/search', handler.searchMaterialGatePasses);

// GET /material-gate-pass/status/:status - Get material gate passes by status
router.get('/status/:status', handler.getMaterialGatePassesByStatus);

// GET /material-gate-pass/pass-type/:passType - Get material gate passes by pass type
router.get('/pass-type/:passType', handler.getMaterialGatePassesByPassType);

// GET /material-gate-pass/:id - Get a specific material gate pass by ID
router.get('/:id', handler.getMaterialGatePassById);

// PUT /material-gate-pass/:id - Update a material gate pass
router.put('/:id', handler.updateMaterialGatePass);

// DELETE /material-gate-pass/:id - Delete a material gate pass
router.delete('/:id', handler.deleteMaterialGatePass);

export default router;
