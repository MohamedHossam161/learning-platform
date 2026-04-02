import axios from 'axios';

export class YouTubeService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY || '';
  }

  async searchVideos(query: string, maxResults: number = 10) {
    // إذا مفيش API Key، نرجع بيانات تجريبية
    if (!this.apiKey || this.apiKey === '') {
      console.log('⚠️ No YouTube API Key, returning mock data');
      return this.getMockVideos(query);
    }

    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: `${query} programming tutorial`,
          maxResults,
          type: 'video',
          key: this.apiKey,
        },
      });

      return response.data.items.map((item: any) => ({
        youtubeId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.high.url,
        url: `https://youtube.com/watch?v=${item.id.videoId}`,
        duration: 0,
        views: 0,
      }));
    } catch (error) {
      console.error('YouTube API Error:', error);
      return this.getMockVideos(query);
    }
  }

  private getMockVideos(query: string) {
    return [
      {
        youtubeId: 'dQw4w9WgXcQ',
        title: `${query} Tutorial for Beginners - Complete Course`,
        description: `تعلم ${query} من الصفر مع هذا الكورس الشامل`,
        thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
        url: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
        duration: 120,
        views: 1000000,
      },
      {
        youtubeId: '2Gg6Seob5Mg',
        title: `${query} Advanced Concepts - Master ${query}`,
        description: `تقدم في ${query} وتعلم المفاهيم المتقدمة`,
        thumbnail: 'https://img.youtube.com/vi/2Gg6Seob5Mg/hqdefault.jpg',
        url: 'https://youtube.com/watch?v=2Gg6Seob5Mg',
        duration: 85,
        views: 450000,
      },
    ];
  }
}