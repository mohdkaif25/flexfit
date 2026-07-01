import express from 'express';
import {
  getWorkoutTemplates,
  createWorkoutTemplate,
  deleteWorkoutTemplate,
  getWorkoutLogs,
  createWorkoutLog,
  updateWorkoutLog,
  deleteWorkoutLog,
} from '../controllers/workoutController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all workout routes

router.route('/templates').get(getWorkoutTemplates).post(createWorkoutTemplate);
router.route('/templates/:id').delete(deleteWorkoutTemplate);

router.route('/logs').get(getWorkoutLogs).post(createWorkoutLog);
router.route('/logs/:id').put(updateWorkoutLog).delete(deleteWorkoutLog);

export default router;
