'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Users, Share2, Heart, UserPlus, Loader2 } from 'lucide-react';
import { getDiscussions, type Discussion } from '@/lib/api';

export default function CommunityPage() {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDiscussions = async () => {
      try {
        setLoading(true);
        const data = await getDiscussions();
        setDiscussions(data);
        setError(null);
      } catch (err) {
        setError('فشل في تحميل النقاشات. جاري عرض بيانات تجريبية.');
      } finally {
        setLoading(false);
      }
    };
    fetchDiscussions();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-color)' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل النقاشات...</p>
        </div>
      </div>
    );
  }

  return (
  return (
    <div className="min-h-screen py-16" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="container mx-auto px-6 max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <Users className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium">مجتمع المتعلمين</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">المجتمع</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            تواصل مع آلاف المتعلمين، شارك خبراتك، واسأل عن أي شيء
          </p>
          <button className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-full hover:shadow-lg transition">
            <UserPlus className="w-4 h-4" />
            انضم إلى المجتمع
          </button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card p-4 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
            <div className="text-2xl font-bold">15,234</div>
            <div className="text-sm text-gray-500">عضو نشط</div>
          </div>
          <div className="card p-4 text-center">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">2,847</div>
            <div className="text-sm text-gray-500">نقاش اليوم</div>
          </div>
          <div className="card p-4 text-center">
            <Share2 className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold">12.5K</div>
            <div className="text-sm text-gray-500">مشاركة أسبوعية</div>
          </div>
        </div>

        {/* Discussions */}
        <h2 className="text-2xl font-bold mb-6">أحدث النقاشات</h2>
        <div className="space-y-4">
          {discussions.map((disc, index) => (
            <motion.div
              key={disc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-5 hover:border-indigo-500/50 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                      {disc.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold mb-1 hover:text-indigo-600 transition">
                    {disc.title}
                  </h3>
                  <p className="text-sm text-gray-500">بواسطة {disc.author}</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{disc.replies}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    <span>{disc.likes}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button className="text-indigo-600 hover:text-indigo-700 font-medium">
            عرض جميع النقاشات ←
          </button>
        </div>
      </div>
    </div>
  );
}