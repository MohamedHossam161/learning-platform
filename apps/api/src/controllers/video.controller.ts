import { Request, Response } from 'express';
import { prisma } from '../server';

export const getAllVideos = async (req: Request, res: Response) => {
  try {
    const videos = await prisma.video.findMany({
      include: {
        technology: true,
        learningPath: true
      }
    });
    res.json(videos);
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
};

export const getVideosByTechnology = async (req: Request, res: Response) => {
  try {
    const { technologyId } = req.params;
    
    const videos = await prisma.video.findMany({
      where: { technologyId },
      include: {
        learningPath: true
      }
    });
    
    res.json(videos);
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
};

export const createVideo = async (req: Request, res: Response) => {
  try {
    const { youtubeId, title, description, duration, thumbnail, url, technologyId, learningPathId } = req.body;
    
    const video = await prisma.video.create({
      data: {
        youtubeId,
        title,
        description,
        duration,
        thumbnail,
        url,
        technologyId,
        learningPathId,
      }
    });
    
    res.status(201).json(video);
  } catch (error) {
    console.error('Error creating video:', error);
    res.status(500).json({ error: 'Failed to create video' });
  }
};