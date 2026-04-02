import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import session from 'express-session';
import passport from './config/passport.config';
import { YouTubeService } from './services/youtube.service';

dotenv.config();

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 5002;

// Initialize YouTube Service
const youtubeService = new YouTubeService();

// ============ Middleware (مرة واحدة فقط) ============

// Session middleware (لـ Passport)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-session-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5000', 'http://localhost:5001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// باقي middleware
app.use(express.json());
app.use(morgan('dev'));

// ============ Health Check ============
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running', 
    timestamp: new Date(),
    database: 'PostgreSQL'
  });
});

// ============ Technologies Routes ============
app.get('/api/technologies', async (req, res) => {
  try {
    const technologies = await prisma.technology.findMany({
      include: { learningPaths: { orderBy: { step: 'asc' } } }
    });
    res.json(technologies);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch technologies' });
  }
});

app.get('/api/technologies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const technology = await prisma.technology.findUnique({
      where: { id },
      include: { learningPaths: { orderBy: { step: 'asc' }, include: { videos: true } } }
    });
    if (!technology) return res.status(404).json({ error: 'Technology not found' });
    res.json(technology);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch technology' });
  }
});

app.get('/api/technologies/:technologyId/learning-path', async (req, res) => {
  try {
    const { technologyId } = req.params;
    const learningPaths = await prisma.learningPath.findMany({
      where: { technologyId },
      orderBy: { step: 'asc' },
      include: { videos: true }
    });
    res.json(learningPaths);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch learning path' });
  }
});

// ============ Learning Paths Routes ============
app.get('/api/learning-paths/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const learningPath = await prisma.learningPath.findUnique({
      where: { id },
      include: { videos: true, technology: true }
    });
    if (!learningPath) return res.status(404).json({ error: 'Learning path not found' });
    res.json(learningPath);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch learning path' });
  }
});

// ============ Videos Routes ============
app.get('/api/videos', async (req, res) => {
  try {
    const videos = await prisma.video.findMany({
      include: { technology: true, learningPath: true }
    });
    res.json(videos);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
});

app.get('/api/videos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const video = await prisma.video.findUnique({
      where: { id },
      include: { technology: true, learningPath: true }
    });
    if (!video) return res.status(404).json({ error: 'Video not found' });
    res.json(video);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
});

app.post('/api/videos', async (req, res) => {
  try {
    const { youtubeId, title, description, duration, thumbnail, url, views, technologyId, learningPathId } = req.body;

    if (!youtubeId) {
      return res.status(400).json({ error: 'youtubeId is required' });
    }
    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }

    const video = await prisma.video.upsert({
      where: { youtubeId },
      update: {
        title: title.substring(0, 200),
        description: description || '',
        duration: Number(duration) || 0,
        thumbnail: thumbnail || '',
        url: url || `https://youtube.com/watch?v=${youtubeId}`,
        views: Number(views) || 0,
        technologyId: technologyId || null,
        learningPathId: learningPathId || null,
      },
      create: {
        youtubeId,
        title: title.substring(0, 200),
        description: description || '',
        duration: Number(duration) || 0,
        thumbnail: thumbnail || '',
        url: url || `https://youtube.com/watch?v=${youtubeId}`,
        views: Number(views) || 0,
        technologyId: technologyId || null,
        learningPathId: learningPathId || null,
      }
    });

    res.status(201).json({ success: true, video });
  } catch (error) {
    console.error('Error creating video:', error);
    res.status(500).json({ error: 'Failed to create video' });
  }
});

// ============ YouTube Routes ============
app.get('/api/youtube/search', async (req, res) => {
  try {
    const { q, maxResults } = req.query;
    if (!q) return res.status(400).json({ error: 'Query parameter is required' });
    const videos = await youtubeService.searchVideos(q as string, maxResults ? parseInt(maxResults as string) : 10);
    res.json(videos);
  } catch (error) {
    console.error('YouTube search error:', error);
    res.status(500).json({ error: 'Failed to search videos' });
  }
});

// ============ Auth Routes ============
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, name, password: hashedPassword } });
    
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, role: true, avatar: true, createdAt: true }
    });
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Google Auth
app.get('/api/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/api/auth/google/callback',
  passport.authenticate('google', { failureRedirect: 'http://localhost:3000/login' }),
  (req, res) => {
    const user = req.user as any;
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
  }
);

// ============ User Progress Routes ============
app.get('/api/progress', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const progress = await prisma.userProgress.findMany({
      where: { userId: decoded.userId },
      include: { video: true }
    });
    res.json(progress);
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

app.post('/api/progress/:videoId/complete', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const { videoId } = req.params;
    
    const progress = await prisma.userProgress.upsert({
      where: { userId_videoId: { userId: decoded.userId, videoId } },
      update: { completed: true, completedAt: new Date() },
      create: { userId: decoded.userId, videoId, completed: true, completedAt: new Date() }
    });
    
    res.json(progress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// ============ Leaderboard Routes ============
app.get('/api/users/leaderboard', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        _count: { select: { progress: { where: { completed: true } } } }
      },
      orderBy: { progress: { _count: 'desc' } }
    });
    res.json(users);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// apps/api/src/server.ts - أضف هذا قبل 404 Handler

// ============ Leaderboard Routes ============

// Get user count
app.get('/api/users/count', async (req, res) => {
  try {
    const count = await prisma.user.count();
    res.json({ count });
  } catch (error) {
    console.error('Error fetching user count:', error);
    res.status(500).json({ error: 'Failed to fetch user count' });
  }
});

// Get progress stats
app.get('/api/progress/stats', async (req, res) => {
  try {
    const totalCompleted = await prisma.userProgress.count({
      where: { completed: true }
    });
    
    const totalDuration = await prisma.video.aggregate({
      _sum: { duration: true }
    });
    
    res.json({ 
      totalCompleted,
      totalDuration: totalDuration._sum.duration || 0
    });
  } catch (error) {
    console.error('Error fetching progress stats:', error);
    res.status(500).json({ error: 'Failed to fetch progress stats' });
  }
});

// Get leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    // Get users with their completed videos count
    const users = await prisma.user.findMany({
      take: parseInt(limit as string),
      orderBy: {
        progress: {
          _count: 'desc'
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        _count: {
          select: { 
            progress: {
              where: { completed: true }
            }
          }
        }
      }
    });
    
    // Add rank and calculate points (10 points per completed video)
    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      completedVideos: user._count.progress,
      points: user._count.progress * 10,
      level: getLevel(user._count.progress)
    }));
    
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Helper function to get level based on completed videos
function getLevel(completedVideos: number): string {
  if (completedVideos >= 100) return 'Expert';
  if (completedVideos >= 50) return 'Advanced';
  if (completedVideos >= 20) return 'Intermediate';
  if (completedVideos >= 5) return 'Beginner';
  return 'Novice';
}

// Get current user's rank
app.get('/api/user/rank', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'غير مصرح' });
    }
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;
    
    // Get all users ordered by completed videos
    const allUsers = await prisma.user.findMany({
      orderBy: {
        progress: {
          _count: 'desc'
        }
      },
      select: {
        id: true,
        _count: {
          select: { 
            progress: {
              where: { completed: true }
            }
          }
        }
      }
    });
    
    const rank = allUsers.findIndex(u => u.id === userId) + 1;
    const userProgress = allUsers.find(u => u.id === userId);
    
    res.json({ 
      rank: rank || allUsers.length + 1,
      totalUsers: allUsers.length,
      completedVideos: userProgress?._count.progress || 0
    });
  } catch (error) {
    console.error('Error fetching user rank:', error);
    res.status(500).json({ error: 'Failed to fetch user rank' });
  }
});

// ============ Dashboard Routes ============
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;
    
    const completedVideos = await prisma.userProgress.count({
      where: { userId, completed: true }
    });
    
    const totalPoints = completedVideos * 10;
    
    let level = 'Beginner';
    if (completedVideos >= 100) level = 'Expert';
    else if (completedVideos >= 50) level = 'Advanced';
    else if (completedVideos >= 20) level = 'Intermediate';
    
    res.json({
      totalVideosWatched: completedVideos,
      totalHours: 0,
      completedCourses: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalPoints,
      rank: 1,
      level,
      nextLevelProgress: 0
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('/api/dashboard/activities', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;
    
    const recentProgress = await prisma.userProgress.findMany({
      where: { userId, completed: true },
      take: 10,
      orderBy: { completedAt: 'desc' },
      include: { video: true }
    });
    
    const activities = recentProgress.map(p => ({
      id: p.id,
      title: p.video?.title || 'Completed a video',
      date: p.completedAt ? new Date(p.completedAt).toLocaleDateString() : 'Recently',
      points: 10,
      type: 'video'
    }));
    
    res.json(activities);
  } catch (error) {
    console.error('Error:', error);
    res.json([]);
  }
});


// apps/api/src/server.ts - أضف هذا قبل 404 Handler

// ============ Community Routes ============

// Get all discussions
app.get('/api/discussions', async (req, res) => {
  try {
    const { category, limit = 20 } = req.query;
    const where = category ? { category: category as string } : {};
    
    const discussions = await prisma.discussion.findMany({
      where,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { id: true, name: true, avatar: true }
        },
        _count: {
          select: { comments: true }
        }
      }
    });
    
    const formatted = discussions.map(d => ({
      id: d.id,
      title: d.title,
      content: d.content,
      category: d.category,
      author: d.author.name,
      authorId: d.author.id,
      authorAvatar: d.author.avatar,
      replies: d._count.comments,
      likes: d.likes,
      createdAt: d.createdAt
    }));
    
    res.json(formatted);
  } catch (error) {
    console.error('Error fetching discussions:', error);
    res.status(500).json({ error: 'Failed to fetch discussions' });
  }
});

// Get single discussion
app.get('/api/discussions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const discussion = await prisma.discussion.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: { id: true, name: true, avatar: true } }
          }
        }
      }
    });
    
    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }
    
    res.json({
      id: discussion.id,
      title: discussion.title,
      content: discussion.content,
      category: discussion.category,
      author: discussion.author.name,
      authorId: discussion.author.id,
      authorAvatar: discussion.author.avatar,
      replies: discussion.comments.length,
      likes: discussion.likes,
      createdAt: discussion.createdAt,
      comments: discussion.comments.map(c => ({
        id: c.id,
        content: c.content,
        author: c.author.name,
        authorId: c.author.id,
        authorAvatar: c.author.avatar,
        likes: c.likes,
        createdAt: c.createdAt
      }))
    });
  } catch (error) {
    console.error('Error fetching discussion:', error);
    res.status(500).json({ error: 'Failed to fetch discussion' });
  }
});

// Create discussion
app.post('/api/discussions', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'غير مصرح' });
    }
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const { title, content, category } = req.body;
    
    const discussion = await prisma.discussion.create({
      data: {
        title,
        content,
        category: category || 'general',
        authorId: decoded.userId,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } }
      }
    });
    
    res.status(201).json({
      id: discussion.id,
      title: discussion.title,
      content: discussion.content,
      category: discussion.category,
      author: discussion.author.name,
      authorId: discussion.author.id,
      authorAvatar: discussion.author.avatar,
      replies: 0,
      likes: 0,
      createdAt: discussion.createdAt
    });
  } catch (error) {
    console.error('Error creating discussion:', error);
    res.status(500).json({ error: 'Failed to create discussion' });
  }
});

// Add comment to discussion
app.post('/api/discussions/:id/comments', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'غير مصرح' });
    }
    
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const { id } = req.params;
    const { content } = req.body;
    
    const comment = await prisma.comment.create({
      data: {
        content,
        discussionId: id,
        authorId: decoded.userId,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } }
      }
    });
    
    // تحديث عدد الردود
    await prisma.discussion.update({
      where: { id },
      data: { replies: { increment: 1 } }
    });
    
    res.status(201).json({
      id: comment.id,
      content: comment.content,
      author: comment.author.name,
      authorId: comment.author.id,
      authorAvatar: comment.author.avatar,
      likes: 0,
      createdAt: comment.createdAt
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Like discussion
app.post('/api/discussions/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const discussion = await prisma.discussion.update({
      where: { id },
      data: { likes: { increment: 1 } }
    });
    res.json({ likes: discussion.likes });
  } catch (error) {
    console.error('Error liking discussion:', error);
    res.status(500).json({ error: 'Failed to like discussion' });
  }
});

// ============ 404 Handler ============
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ============ Error Handler ============
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

// ============ Start Server ============
async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📝 Health check: http://localhost:${PORT}/health`);
      console.log(`🔧 Technologies API: http://localhost:${PORT}/api/technologies`);
      console.log(`📹 Videos API: http://localhost:${PORT}/api/videos`);
      console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
      console.log(`🔑 Google Auth: http://localhost:${PORT}/api/auth/google`);
    });
  } catch (error) {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
  }
}

startServer();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('👋 Database disconnected');
  process.exit(0);
});