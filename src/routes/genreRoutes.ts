import { Router } from 'express';
import { createRecord, deleteRecord, getRecord, getRecords, updateRecord } from '../controllers/genreController.js';

const router = Router();
//#region genre routes
router.get('/', getRecords);
router.get('/:slug', getRecord);
router.post('/', createRecord);
router.put('/:id', updateRecord);
router.delete('/:id', deleteRecord);
//#endregion

export { router as genreRoutes };
