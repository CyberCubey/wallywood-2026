import { Router } from 'express';
import {
  createRecord,
  deleteRecord,
  getRecord,
  getRecords,
  updateRecord,
} from '../controllers/genrePosterRelController.js';

const router = Router();
//#region genre-poster routes
router.get('/', getRecords);
router.get('/:genreId/:posterId', getRecord);
router.post('/', createRecord);
router.put('/:genreId/:posterId', updateRecord);
router.delete('/:genreId/:posterId', deleteRecord);
//#endregion

export { router as genrePosterRelRoutes };
