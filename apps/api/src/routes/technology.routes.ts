import { Router } from 'express';
import {
  getAllTechnologies,
  getTechnologyById,
  createTechnology,
  getLearningPath
} from '../controllers/technology.controller';

const router = Router();

router.get('/', getAllTechnologies);
router.get('/:id', getTechnologyById);
router.post('/', createTechnology);
router.get('/:technologyId/learning-path', getLearningPath);

export default router;