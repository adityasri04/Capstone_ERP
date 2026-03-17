import { Request, Response, NextFunction } from 'express';
import { getCreated, getSuccess } from '../../utils/httpResponses';
import { 
  createLeaveService, 
  listLeavesService, 
  getLeaveByIdService, 
  updateLeaveService, 
  deleteLeaveService,
  updateLeaveStatusService,
  initializeLeaveModule,
} from './service';

// Ensure table exists on module load
initializeLeaveModule().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('Failed to initialize leave module:', e);
});

export async function createLeave(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await createLeaveService(req.body);
    res.status(201).json(getCreated(data, 'Leave created'));
  } catch (err) {
    next(err);
  }
}

export async function getLeaves(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, employeeName, from, to } = req.query as Record<string, string>;
    const data = await listLeavesService({ status, employeeName, from, to });
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getLeaveById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await getLeaveByIdService(id);
    if (!data) return res.status(404).json({ message: 'Leave not found' });
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function updateLeave(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await updateLeaveService(id, req.body);
    if (!data) return res.status(404).json({ message: 'Leave not found' });
    res.json(getSuccess(data, 'Leave updated'));
  } catch (err) {
    next(err);
  }
}

export async function updateLeaveStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await updateLeaveStatusService(id, req.body);
    if (!data) return res.status(404).json({ message: 'Leave not found' });
    res.json(getSuccess(data, 'Leave status updated'));
  } catch (err) {
    next(err);
  }
}

export async function deleteLeave(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await deleteLeaveService(id);
    res.json(getSuccess('Leave deleted'));
  } catch (err) {
    next(err);
  }
}


