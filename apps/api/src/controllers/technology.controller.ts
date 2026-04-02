import { Request, Response } from 'express';
import { prisma } from '../server';

export const getAllTechnologies = async (req: Request, res: Response) => {
  try {
    const technologies = await prisma.technology.findMany({
      include: {
        learningPaths: {
          orderBy: { step: 'asc' }
        }
      }
    });
    res.json(technologies);
  } catch (error) {
    console.error('Error fetching technologies:', error);
    res.status(500).json({ error: 'Failed to fetch technologies' });
  }
};

export const getTechnologyById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const technology = await prisma.technology.findUnique({
      where: { id },
      include: {
        learningPaths: {
          orderBy: { step: 'asc' },
          include: {
            videos: true
          }
        }
      }
    });
    
    if (!technology) {
      return res.status(404).json({ error: 'Technology not found' });
    }
    
    res.json(technology);
  } catch (error) {
    console.error('Error fetching technology:', error);
    res.status(500).json({ error: 'Failed to fetch technology' });
  }
};

export const createTechnology = async (req: Request, res: Response) => {
  try {
    const { name, category, difficulty, description, image } = req.body;
    
    const technology = await prisma.technology.create({
      data: {
        name,
        category,
        difficulty,
        description,
        image,
      }
    });
    
    res.status(201).json(technology);
  } catch (error) {
    console.error('Error creating technology:', error);
    res.status(500).json({ error: 'Failed to create technology' });
  }
};

export const getLearningPath = async (req: Request, res: Response) => {
  try {
    const { technologyId } = req.params;
    
    const learningPaths = await prisma.learningPath.findMany({
      where: { technologyId },
      orderBy: { step: 'asc' },
      include: {
        videos: true
      }
    });
    
    res.json(learningPaths);
  } catch (error) {
    console.error('Error fetching learning path:', error);
    res.status(500).json({ error: 'Failed to fetch learning path' });
  }
};