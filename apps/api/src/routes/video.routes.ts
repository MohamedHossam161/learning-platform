import { Router } from 'express';
import {
  getAllVideos,
  getVideosByTechnology,
  createVideo
} from '../controllers/video.controller';

const router = Router();

router.get('/', getAllVideos);
router.get('/technology/:technologyId', getVideosByTechnology);
router.post('/', createVideo);

export default router;