import express from 'express';
import {
  getProgressLogs,
  createProgressLog,
  deleteProgressLog,
} from '../controllers/progressController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all progress routes

router.route('/').get(getProgressLogs).post(createProgressLog);
router.route('/:id').delete(deleteProgressLog);

export default router;
