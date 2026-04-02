'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, TrendingUp, Loader2 } from 'lucide-react';
import { getLeaders, type Leader } from '@/lib/api';

const getRankColor = (rank: number) => {
  if (rank === 1) return 'from-yellow-500 to-amber-500';
  if (rank === 2) return 'from-gray-400 to-gray-500';
  if (rank === 3) return 'from-amber-600 to-orange-600';
  return 'from-indigo-500 to-purple-500';
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return null;
};

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        setLoading(true);
        const data = await getLeaders();
        setLeaders(data);
        setError(null);
      } catch (err) {
        setError('فشل في تحميل البيانات. جاري استخدام بيانات تجريبية.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-color)' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
          <p className="text-gray-600 dark:text-gray-400">جاري تحميل الترتيب...</p>
        </div>
      </div>
    );
  }

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);

  return (
    <div className="min-h-screen py-16" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="container mx-auto px-6 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">ترتيب المتعلمين</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">المتصدرين</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            أفضل المتعلمين في منصة LearnPath ({leaders.length} متعلم)
          </p>
          {error && <p className="text-yellow-500 mt-2 text-sm">{error}</p>}
        </motion.div>

        {/* Top 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {top3.map((user, index) => (
            <motion.div
              key={user.rank}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-6 text-center hover:border-indigo-500/50"
            >
              <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${getRankColor(user.rank)} p-0.5`}>
                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center text-2xl font-bold text-white">
                  {user.avatar}
                </div>
              </div>
              <div className="flex items-center justify-center gap-1 mb-2">
                {getRankIcon(user.rank)}
                <span className="text-2xl font-bold">{user.rank}</span>
              </div>
              <h3 className="text-xl font-bold mb-1">{user.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{user.level}</p>
              <div className="flex items-center justify-center gap-1 text-indigo-600">
                <Star className="w-4 h-4" />
                <span className="font-semibold">{user.points.toLocaleString()}</span>
                <span className="text-xs">نقطة</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Ranking List */}
        {leaders.length > 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card overflow-hidden"
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600 dark:text-gray-400">
                <div className="col-span-2 text-center">الترتيب</div>
                <div className="col-span-6">المتعلم</div>
                <div className="col-span-2 text-center">المستوى</div>
                <div className="col-span-2 text-center">النقاط</div>
              </div>
            </div>

            {rest.map((user) => (
              <motion.div
                key={user.rank}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition"
              >
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-2 text-center font-bold text-gray-700 dark:text-gray-300">
                    #{user.rank}
                  </div>
                  <div className="col-span-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                      {user.avatar}
                    </div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      user.level === 'متقدم' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' :
                      user.level === 'متوسط' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                      user.level === 'مبتدئ' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {user.level}
                    </span>
                  </div>
                  <div className="col-span-2 text-center font-semibold text-indigo-600">
                    {user.points.toLocaleString()}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty state */}
        {leaders.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Trophy className="w-20 h-20 mx-auto text-gray-400 mb-6" />
            <h2 className="text-2xl font-bold mb-4 text-gray-700 dark:text-gray-300">لا يوجد متصدرون بعد</h2>
            <p className="text-gray-500 mb-8">كن الأول! ابدأ رحلتك التعليمية الآن</p>
            <a href="/roadmaps" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-full hover:shadow-lg transition">
              ابدأ التعلم
              <Star className="w-4 h-4" />
            </a>
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="card p-4 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">+45%</div>
            <div className="text-sm text-gray-500">نمو المتعلمين</div>
          </div>
          <div className="card p-4 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <div className="text-2xl font-bold">{leaders.length}</div>
            <div className="text-sm text-gray-500">إجمالي المتعلمين</div>
          </div>
          <div className="card p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold">{leaders.reduce((sum, l) => sum + l.points, 0).toLocaleString()}</div>
            <div className="text-sm text-gray-500">إجمالي النقاط</div>
          </div>
        </div>
      </div>
    </div>
  );
}
    <div className="min-h-screen py-16" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="container mx-auto px-6 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">ترتيب المتعلمين</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">المتصدرين</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            أفضل المتعلمين في منصة LearnPath
          </p>
        </motion.div>

        {/* Top 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {leaders.slice(0, 3).map((user, index) => (
            <motion.div
              key={user.rank}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-6 text-center hover:border-indigo-500/50"
            >
              <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${getRankColor(user.rank)} p-0.5`}>
                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center text-2xl font-bold text-white">
                  {user.avatar}
                </div>
              </div>
              <div className="flex items-center justify-center gap-1 mb-2">
                {getRankIcon(user.rank)}
                <span className="text-2xl font-bold">{user.rank}</span>
              </div>
              <h3 className="text-xl font-bold mb-1">{user.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{user.level}</p>
              <div className="flex items-center justify-center gap-1 text-indigo-600">
                <Star className="w-4 h-4" />
                <span className="font-semibold">{user.points}</span>
                <span className="text-xs">نقطة</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Ranking List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card overflow-hidden"
        >
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600 dark:text-gray-400">
              <div className="col-span-2 text-center">الترتيب</div>
              <div className="col-span-6">المتعلم</div>
              <div className="col-span-2 text-center">المستوى</div>
              <div className="col-span-2 text-center">النقاط</div>
            </div>
          </div>

          {leaders.slice(3).map((user, index) => (
            <motion.div
              key={user.rank}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition"
            >
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-2 text-center font-bold text-gray-700 dark:text-gray-300">
                  #{user.rank}
                </div>
                <div className="col-span-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {user.avatar}
                  </div>
                  <span className="font-medium">{user.name}</span>
                </div>
                <div className="col-span-2 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    user.level === 'متقدم' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' :
                    user.level === 'متوسط' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                    'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                  }`}>
                    {user.level}
                  </span>
                </div>
                <div className="col-span-2 text-center font-semibold text-indigo-600">
                  {user.points}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="card p-4 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">+45%</div>
            <div className="text-sm text-gray-500">نمو المتعلمين</div>
          </div>
          <div className="card p-4 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
            <div className="text-2xl font-bold">1,284</div>
            <div className="text-sm text-gray-500">إنجاز مكتمل</div>
          </div>
          <div className="card p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold">50K+</div>
            <div className="text-sm text-gray-500">ساعات تعلم</div>
          </div>
        </div>
      </div>
    </div>
  );
}