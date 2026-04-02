// apps/web/lib/api.ts
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Technology {
  id: string;
  name: string;
  category: 'FRONTEND' | 'BACKEND' | 'MOBILE' | 'DEVOPS' | 'AI_ML' | 'GAME_DEV' | 'DATABASE' | 'CLOUD';
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  description: string | null;
  image: string | null;
  order: number;
  learningPaths?: LearningPath[];
}

export interface LearningPath {
  id: string;
  technologyId: string;
  step: number;
  title: string;
  description: string | null;
  duration: number | null;
  videos?: Video[];
}

export interface Video {
  id: string;
  youtubeId: string;
  title: string;
  description: string | null;
  duration: number;
  thumbnail: string | null;
  url: string;
  views: number;
}

export const getTechnologies = async (): Promise<Technology[]> => {
  try {
    const response = await api.get('/api/technologies');
    // تأكد إن response.data مصفوفة
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching technologies:', error);
    return [];
  }
};

export const getTechnologyById = async (id: string): Promise<Technology | null> => {
  try {
    const response = await api.get(`/api/technologies/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching technology:', error);
    return null;
  }
};

export const getLearningPath = async (technologyId: string): Promise<LearningPath[]> => {
  try {
    const response = await api.get(`/api/technologies/${technologyId}/learning-path`);
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching learning path:', error);
    return [];
  }
};

export const getVideos = async (): Promise<Video[]> => {
  try {
    const response = await api.get('/api/videos');
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching videos:', error);
    return [];
  }
};

// Leader interface
export interface Leader {
  rank: number;
  name: string;
  points: number;
  level: 'مبتدئ' | 'متوسط' | 'متقدم' | 'خبير';
  avatar: string;
}

// Discussion interface
export interface Discussion {
  id: string;
  title: string;
  author: string;
  replies: number;
  likes: number;
  category: string;
}

export const getLeaders = async (): Promise<Leader[]> => {
  try {
    const response = await api.get('/api/leaders');
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((leader: any, index: number) => ({
        ...leader,
        rank: index + 1
      }));
    }
    // Mock data fallback
    return [
      { rank: 1, name: 'أحمد محمد', points: 2840, level: 'خبير', avatar: 'A' },
      { rank: 2, name: 'سارة أحمد', points: 2560, level: 'متقدم', avatar: 'S' },
      { rank: 3, name: 'محمد علي', points: 2320, level: 'متقدم', avatar: 'M' },
      { rank: 4, name: 'فاطمة حسن', points: 2180, level: 'متوسط', avatar: 'F' },
      { rank: 5, name: 'عمر خالد', points: 2050, level: 'متوسط', avatar: 'O' },
      { rank: 6, name: 'نور إبراهيم', points: 1890, level: 'متوسط', avatar: 'N' },
      { rank: 7, name: 'ليلى سعيد', points: 1720, level: 'مبتدئ', avatar: 'L' },
      { rank: 8, name: 'يوسف عبدالله', points: 1580, level: 'مبتدئ', avatar: 'Y' },
    ];
  } catch (error) {
    console.error('Error fetching leaders:', error);
  // Mock fallback
    return [
      { rank: 1, name: 'أحمد محمد', points: 2840, level: 'خبير' as const, avatar: 'A' },
      { rank: 2, name: 'سارة أحمد', points: 2560, level: 'متقدم' as const, avatar: 'S' },
      { rank: 3, name: 'محمد علي', points: 2320, level: 'متقدم' as const, avatar: 'M' },
      { rank: 4, name: 'فاطمة حسن', points: 2180, level: 'متوسط' as const, avatar: 'F' },
      { rank: 5, name: 'عمر خالد', points: 2050, level: 'متوسط' as const, avatar: 'O' },
      { rank: 6, name: 'نور إبراهيم', points: 1890, level: 'متوسط' as const, avatar: 'N' },
      { rank: 7, name: 'ليلى سعيد', points: 1720, level: 'مبتدئ' as const, avatar: 'L' },
      { rank: 8, name: 'يوسف عبدالله', points: 1580, level: 'مبتدئ' as const, avatar: 'Y' },
    ];
  }
};

export const getDiscussions = async (): Promise<Discussion[]> => {
  try {
    const response = await api.get('/api/discussions');
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    // Mock data fallback
    return [
      { id: '1', title: 'أفضل طريقة لتعلم React?', author: 'أحمد', replies: 23, likes: 45, category: 'Frontend' },
      { id: '2', title: 'نصائح لمقابلات العمل', author: 'سارة', replies: 17, likes: 89, category: 'عام' },
      { id: '3', title: 'مشكلة في Python OOP', author: 'محمد', replies: 8, likes: 12, category: 'Python' },
      { id: '4', title: 'أدوات مفيدة للمطورين', author: 'فاطمة', replies: 31, likes: 67, category: 'أدوات' },
    ];
  } catch (error) {
    console.error('Error fetching discussions:', error);
    // Mock fallback
    return [
      { id: '1', title: 'أفضل طريقة لتعلم React?', author: 'أحمد', replies: 23, likes: 45, category: 'Frontend' },
      { id: '2', title: 'نصائح لمقابلات العمل', author: 'سارة', replies: 17, likes: 89, category: 'عام' },
    ];
  }
};
