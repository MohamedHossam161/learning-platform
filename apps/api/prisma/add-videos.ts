// prisma/add-videos.ts
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

const YOUTUBE_API_KEY = 'AIzaSyDy0tXAJbHn0yNnj23QmW0nFFuHKqrR96Q';

// فيديوهات حقيقية لكل تقنية
const videosData: Record<string, Array<{ title: string; youtubeId: string; duration: number; description: string }>> = {
  'JavaScript': [
    { title: 'JavaScript Full Course for Beginners', youtubeId: 'PkZNo7MFNFg', duration: 3600, description: 'كورس كامل لتعلم JavaScript من الصفر' },
    { title: 'JavaScript DOM Manipulation', youtubeId: 'SBmSRK3feww', duration: 2700, description: 'تعلم كيفية التعامل مع DOM' },
    { title: 'Async JavaScript Tutorial', youtubeId: 'ZcQyJ-kxhg8', duration: 1800, description: 'شرح Async/Await و Promises' },
    { title: 'JavaScript ES6+ Features', youtubeId: 'ncHtDq0K9_g', duration: 1200, description: 'تعلم الميزات الحديثة في JavaScript' },
  ],
  'Python': [
    { title: 'Python Full Course for Beginners', youtubeId: 'rfscVS0vtbw', duration: 3600, description: 'كورس كامل لتعلم Python' },
    { title: 'Python OOP Tutorial', youtubeId: 'Ej_02ICOIgs', duration: 1800, description: 'البرمجة الكائنية في Python' },
    { title: 'Python Data Science with Pandas', youtubeId: 'vmEHCJofslg', duration: 2400, description: 'تحليل البيانات باستخدام Pandas' },
    { title: 'Flask Web Development', youtubeId: 'Z1RJmhOqeBc', duration: 2700, description: 'بناء تطبيقات ويب باستخدام Flask' },
  ],
  'React': [
    { title: 'React Full Course for Beginners', youtubeId: 'bMknfKXIFA8', duration: 4800, description: 'كورس كامل لتعلم React' },
    { title: 'React Hooks Tutorial', youtubeId: 'TNhaISOUy6Q', duration: 1800, description: 'شرح جميع React Hooks' },
    { title: 'React Router Complete Guide', youtubeId: 'Ul3y1LXxzdU', duration: 1500, description: 'تعلم React Router' },
    { title: 'React Redux Tutorial', youtubeId: '9jULHSe41ls', duration: 2100, description: 'إدارة الحالة باستخدام Redux' },
  ],
  'Next.js': [
    { title: 'Next.js Full Course', youtubeId: 'mTz0GXj8LqY', duration: 5400, description: 'كورس كامل لتعلم Next.js' },
    { title: 'Next.js 14 App Router', youtubeId: 'jG0M8nI6p0Y', duration: 2700, description: 'شرح نظام App Router الجديد' },
    { title: 'Next.js API Routes', youtubeId: 'n9T0NqTpQkQ', duration: 1200, description: 'بناء APIs في Next.js' },
  ],
  'TypeScript': [
    { title: 'TypeScript Full Course', youtubeId: '30LWjhZzg50', duration: 3600, description: 'كورس كامل لتعلم TypeScript' },
    { title: 'TypeScript Advanced Types', youtubeId: 'FjL0bVqFxzY', duration: 1500, description: 'الأنواع المتقدمة في TypeScript' },
  ],
  'Node.js': [
    { title: 'Node.js Full Course', youtubeId: 'Oe421EPjeBE', duration: 4200, description: 'كورس كامل لتعلم Node.js' },
    { title: 'Express.js Crash Course', youtubeId: 'L72fhGm1tfE', duration: 1800, description: 'شرح Express.js' },
    { title: 'Node.js REST API', youtubeId: 'l8WPWK9mS5M', duration: 2400, description: 'بناء REST API مع Node.js' },
  ],
  'Docker': [
    { title: 'Docker Full Course', youtubeId: '3c-iBn73dDE', duration: 3600, description: 'كورس كامل لتعلم Docker' },
    { title: 'Docker Compose Tutorial', youtubeId: 'Qw9zlE3t8dY', duration: 1200, description: 'شرح Docker Compose' },
  ],
  'Kubernetes': [
    { title: 'Kubernetes Full Course', youtubeId: 'd6WC5n9G_sM', duration: 5400, description: 'كورس كامل لتعلم Kubernetes' },
  ],
  'MongoDB': [
    { title: 'MongoDB Full Course', youtubeId: 'c2M-rlkkT5o', duration: 3600, description: 'كورس كامل لتعلم MongoDB' },
    { title: 'MongoDB Aggregation', youtubeId: 'dA0HrHrA6D0', duration: 1800, description: 'تعلم Aggregation Pipeline' },
  ],
  'PostgreSQL': [
    { title: 'PostgreSQL Full Course', youtubeId: 'qw--VYLpxG4', duration: 3600, description: 'كورس كامل لتعلم PostgreSQL' },
  ],
  'Django': [
    { title: 'Django Full Course', youtubeId: 'F5mRW0jo-U4', duration: 5400, description: 'كورس كامل لتعلم Django' },
  ],
  'Flask': [
    { title: 'Flask Full Course', youtubeId: 'Z1RJmhOqeBc', duration: 3600, description: 'كورس كامل لتعلم Flask' },
  ],
  'Vue.js': [
    { title: 'Vue.js Full Course', youtubeId: 'FXpIoQ_rT_c', duration: 3600, description: 'كورس كامل لتعلم Vue.js' },
  ],
  'Angular': [
    { title: 'Angular Full Course', youtubeId: '3qBXWUpoPHo', duration: 5400, description: 'كورس كامل لتعلم Angular' },
  ],
  'React Native': [
    { title: 'React Native Full Course', youtubeId: '0-S5a0eXPoc', duration: 4800, description: 'كورس كامل لتعلم React Native' },
  ],
  'Flutter': [
    { title: 'Flutter Full Course', youtubeId: 'CD1Y2DmL5JM', duration: 5400, description: 'كورس كامل لتعلم Flutter' },
  ],
};

async function main() {
  console.log('🎬 بدء إضافة الفيديوهات...');

  const technologies = await prisma.technology.findMany();
  
  for (const tech of technologies) {
    const techVideos = videosData[tech.name] || [];
    if (techVideos.length === 0) continue;
    
    const learningPaths = await prisma.learningPath.findMany({
      where: { technologyId: tech.id },
      orderBy: { step: 'asc' }
    });
    
    // توزيع الفيديوهات على خطوات المسار
    for (let i = 0; i < learningPaths.length && i < techVideos.length; i++) {
      const path = learningPaths[i];
      const video = techVideos[i];
      
      await prisma.video.upsert({
        where: { youtubeId: video.youtubeId },
        update: {},
        create: {
          youtubeId: video.youtubeId,
          title: video.title,
          description: video.description,
          duration: video.duration,
          thumbnail: `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`,
          url: `https://youtube.com/watch?v=${video.youtubeId}`,
          views: Math.floor(Math.random() * 1000000),
          technologyId: tech.id,
          learningPathId: path.id,
        }
      });
      console.log(`✅ تم إضافة فيديو: ${video.title} لـ ${tech.name}`);
    }
  }
  
  console.log('🎉 تم إضافة جميع الفيديوهات بنجاح!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());