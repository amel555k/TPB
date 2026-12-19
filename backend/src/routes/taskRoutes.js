import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/taskController.js';

// mergeParams exposes :projectId from the parent /api/projects/:projectId router.
const router = Router({ mergeParams: true });

router.get('/', listTasks);
router.post('/', createTask);
router.get('/:taskId', getTask);
router.put('/:taskId', updateTask);
router.delete('/:taskId', deleteTask);

export default router;
