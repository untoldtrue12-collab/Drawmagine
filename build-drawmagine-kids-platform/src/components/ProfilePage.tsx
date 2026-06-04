import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Award, Flame, User, Palette, Sparkles, BookOpen, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

const BADGE_INFO: Record<string, { emoji: string; color: string }> = {
  'First Post':          { emoji: '🖼️', color: 'bg-teal-100 border-teal-400' },
  'Course Graduate':     { emoji: '🎓', color: 'bg-orange-100 border-orange-400' },
  'Challenge Contender': { emoji: '🏆', color: 'bg-yellow-100 border-yellow-400' },
  'Course Starter':      { emoji: '📚', color: 'bg-blue-100 border-blue-400' },
  'Top Creator':         { emoji: '⭐', color: 'bg-purple-100 border-purple-400' },
};

export const ProfilePage: React.FC = () => {
  const { children, activeChildId, posts, courses, pointHistory } = useAppContext();
  const child = children.find(c => c.id === activeChildId);
  const myPosts = posts.filter(p => p.childId === activeChildId);
  const myHistory = pointHistory.filter(t => t.childId === activeChildId).slice(0, 15);

  const enrolledCourses = courses.filter(c => child?.enrolledCourses.includes(c.id));
  const completedLessons = child?.completedLessons.length ?? 0;
  const totalLessons = enrolledCourses.reduce((s, c) => s + c.lessons.length, 0);
  const levelProgress = child ? (child.points % 200) : 0;

  if (!child) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center">
        <User size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-[#2C3E50]">No Profile Selected</h2>
        <p className="text-gray-500 mt-1">Pick an Artist from the profile switcher above.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-teal-400 to-teal-600 rounded-3xl p-1 shadow-2xl mb-8">
        <div className="bg-[#FFFDF0] rounded-[22px] p-6 flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Avatar */}
          <div className={`text-7xl p-4 bg-white rounded-full border-4 ${child.profileBorder} shadow-xl shrink-0`}>
            {child.avatar}
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className={`text-3xl font-black ${child.usernameColor}`}>{child.name}</h1>
            <p className="text-gray-500 font-medium mt-0.5">Age {child.age} • {child.experienceLevel} • {child.drawingStyle} drawer</p>

            <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
              {child.interests.map(i => (
                <span key={i} className="bg-teal-100 text-teal-700 text-xs font-bold px-2.5 py-1 rounded-full border border-teal-200">{i}</span>
              ))}
            </div>

            {/* Level progress bar */}
            <div className="mt-4 max-w-sm mx-auto md:mx-0">
              <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                <span>Level {child.level}</span>
                <span>{levelProgress}/200 pts → Level {child.level + 1}</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full"
                  initial={{ width: 0 }} animate={{ width: `${(levelProgress / 200) * 100}%` }} transition={{ duration: 0.8 }} />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            {[
              { label: 'Points', value: child.points, icon: Sparkles, color: 'text-yellow-500' },
              { label: 'Streak', value: `${child.streak}🔥`, icon: Flame, color: 'text-orange-500' },
              { label: 'Lessons', value: `${completedLessons}/${totalLessons}`, icon: BookOpen, color: 'text-teal-500' },
              { label: 'Badges', value: child.badges.length, icon: Award, color: 'text-purple-500' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-white border-2 border-gray-200 rounded-2xl p-3 text-center shadow-sm min-w-[90px]">
                  <Icon className={`mx-auto ${stat.color} mb-1`} size={20} />
                  <p className="text-xl font-black text-[#2C3E50]">{stat.value}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Badges + Points Log */}
        <div className="space-y-6">
          <div className="bg-white border-4 border-yellow-300 rounded-3xl p-5 shadow-md">
            <h3 className="font-black text-[#2C3E50] text-lg mb-4 flex items-center gap-2">
              <Award className="text-yellow-500" /> Badge Showcase
            </h3>
            {child.badges.length === 0 ? (
              <p className="text-gray-400 text-sm font-medium text-center py-4">No badges yet — keep creating!</p>
            ) : (
              <div className="space-y-2">
                {child.badges.map(badge => {
                  const info = BADGE_INFO[badge] ?? { emoji: '🏅', color: 'bg-gray-100 border-gray-300' };
                  return (
                    <div key={badge} className={`flex items-center gap-3 p-3 rounded-2xl border-2 ${info.color}`}>
                      <span className="text-2xl">{info.emoji}</span>
                      <span className="font-bold text-sm text-[#2C3E50]">{badge}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Points history */}
          <div className="bg-white border-4 border-teal-200 rounded-3xl p-5 shadow-md">
            <h3 className="font-black text-[#2C3E50] text-lg mb-4 flex items-center gap-2">
              <Trophy className="text-orange-400" /> Points Log
            </h3>
            {myHistory.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Start earning points!</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {myHistory.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                    <span className="text-gray-600 font-medium text-xs truncate pr-2">{tx.reason}</span>
                    <span className={`font-black text-sm shrink-0 ${tx.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Portfolio + Enrolled Courses */}
        <div className="md:col-span-2 space-y-8">
          <div>
            <h3 className="font-black text-[#2C3E50] text-xl mb-4 flex items-center gap-2">
              <Palette className="text-teal-500" /> My Artwork Portfolio
            </h3>
            {myPosts.length === 0 ? (
              <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-12 text-center">
                <span className="text-4xl block mb-2">🖍️</span>
                <p className="text-gray-400 font-bold">Post your first drawing to start your portfolio!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {myPosts.map(post => (
                  <motion.div whileHover={{ scale: 1.03 }} key={post.id} className="bg-white border-4 border-teal-300 rounded-2xl overflow-hidden shadow-md">
                    <img src={post.image} alt={post.title} className="aspect-square object-cover w-full" />
                    <div className="p-2 bg-teal-50">
                      <p className="font-bold text-xs text-[#2C3E50] truncate">{post.title}</p>
                      {post.isChallenge && <span className="text-[10px] bg-orange-400 text-white font-bold px-1.5 py-0.5 rounded">Challenge</span>}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-black text-[#2C3E50] text-xl mb-4 flex items-center gap-2">
              <BookOpen className="text-orange-500" /> My Enrolled Courses
            </h3>
            {enrolledCourses.length === 0 ? (
              <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-12 text-center">
                <p className="text-gray-400 font-bold">No courses yet — head to Learning Studio!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {enrolledCourses.map(course => {
                  const done = course.lessons.filter(l => child.completedLessons.includes(l.id)).length;
                  const pct = course.lessons.length > 0 ? Math.round((done / course.lessons.length) * 100) : 0;
                  return (
                    <div key={course.id} className="bg-white border-2 border-gray-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                      <img src={course.thumbnail} alt={course.title} className="w-16 h-12 object-cover rounded-xl border-2 border-gray-100 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[#2C3E50] truncate text-sm">{course.title}</p>
                        <p className="text-xs text-gray-400">{course.instructorName} · {done}/{course.lessons.length} lessons</p>
                        <div className="h-2 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-teal-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <span className={`text-sm font-black shrink-0 ${pct === 100 ? 'text-green-600' : 'text-teal-600'}`}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
