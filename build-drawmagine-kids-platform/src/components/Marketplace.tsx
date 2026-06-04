import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Course } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShieldCheck, Sparkles, BookOpen, Clock, Users, Trophy, ChevronRight } from 'lucide-react';

const LEVEL_STYLE: Record<string, string> = {
  Beginner:     'bg-green-100 text-green-700 border-green-300',
  Intermediate: 'bg-orange-100 text-orange-700 border-orange-300',
  Advanced:     'bg-purple-100 text-purple-700 border-purple-300',
};

import { Send, AlertCircle } from 'lucide-react';

export const Marketplace: React.FC = () => {
  const { courses, instructors, children, activeChildId, requestEnroll, pendingPurchases } = useAppContext();
  const [filter, setFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [category, setCategory] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [requestSent, setRequestSent] = useState<string | null>(null); // courseId of last request

  const child = children.find(c => c.id === activeChildId);
  const CATEGORIES = ['All', ...Array.from(new Set(courses.map(c => c.category)))];

  const published = courses.filter(c => c.published);
  const filtered = published.filter(c => {
    const matchFilter = filter === 'all' ? true : filter === 'free' ? c.price === 0 : c.price > 0;
    const matchCat = category === 'All' || c.category === category;
    return matchFilter && matchCat;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl p-8 text-white mb-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-4 right-8 text-6xl opacity-10 font-black rotate-12">🎨</div>
        <div className="absolute bottom-4 left-8 text-5xl opacity-10 rotate-[-12deg]">✏️</div>
        <div className="relative z-10">
          <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full inline-block mb-4">🛍️ Course Marketplace</span>
          <h1 className="text-4xl font-black mb-2">Learn from Real Artists</h1>
          <p className="text-white/80 font-medium text-lg max-w-2xl">Browse video courses made by verified drawing instructors. Free courses start instantly — paid ones need a parent tap! ✅</p>
          {child && (
            <div className="mt-5 inline-flex items-center gap-2 bg-white/20 border border-white/30 px-4 py-2 rounded-2xl font-bold">
              <Sparkles size={18} className="text-yellow-300" /> {child.name}'s Points: <span className="text-yellow-300 text-xl">{child.points}</span>
            </div>
          )}
        </div>
      </div>

      {/* How purchasing works */}
      <div className="bg-orange-50 border-4 border-orange-200 rounded-3xl p-5 mb-8 flex flex-col md:flex-row items-start md:items-center gap-4">
        <span className="text-4xl shrink-0">🔒</span>
        <div className="flex-1">
          <h3 className="font-black text-[#2C3E50] text-base">How Buying a Course Works</h3>
          <div className="flex flex-col sm:flex-row gap-3 mt-2 text-sm font-medium text-gray-600">
            <span className="flex items-center gap-1.5"><span className="bg-orange-200 text-orange-800 font-black w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span> You tap "Send Request"</span>
            <span className="flex items-center gap-1.5"><span className="bg-orange-200 text-orange-800 font-black w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span> Parent gets a notification</span>
            <span className="flex items-center gap-1.5"><span className="bg-orange-200 text-orange-800 font-black w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span> Parent pays & approves</span>
            <span className="flex items-center gap-1.5"><span className="bg-green-200 text-green-800 font-black w-6 h-6 rounded-full flex items-center justify-center text-xs">✓</span> You start learning!</span>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {[
          { icon: '🆓', title: 'Free Courses', desc: 'Enroll instantly — no payment or approval needed!', color: 'border-green-300 bg-green-50' },
          { icon: '📨', title: 'Paid Courses', desc: 'Send a request to your parent. They review and pay on their dashboard.', color: 'border-orange-300 bg-orange-50' },
          { icon: '🏆', title: 'Earn Points', desc: 'Complete lessons to earn points and unlock badges!', color: 'border-yellow-300 bg-yellow-50' },
        ].map(item => (
          <div key={item.title} className={`border-2 ${item.color} rounded-2xl p-4 flex items-start gap-3`}>
            <span className="text-3xl">{item.icon}</span>
            <div>
              <h4 className="font-bold text-[#2C3E50]">{item.title}</h4>
              <p className="text-sm text-gray-500 font-medium mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {(['all', 'free', 'paid'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full font-bold text-sm transition capitalize
                ${filter === f ? (f === 'free' ? 'bg-green-500 text-white' : f === 'paid' ? 'bg-orange-500 text-white' : 'bg-[#2C3E50] text-white') : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-gray-400'}`}>
              {f === 'all' ? '🖼️ All Courses' : f === 'free' ? '🆓 Free Only' : '💳 Paid Courses'}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full font-bold text-xs transition
                ${category === cat ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-teal-50 hover:text-teal-700'}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-20 text-center">
          <p className="text-5xl mb-3">🎨</p>
          <p className="text-xl font-bold text-gray-400">No courses match this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(course => {
            const instructor = instructors.find(i => i.id === course.instructorId);
            const isEnrolled = child?.enrolledCourses.includes(course.id);
            const isPending = pendingPurchases.some(p => p.courseId === course.id && p.childId === activeChildId);
            const totalPts = course.lessons.reduce((s, l) => s + l.points, 0);
            const totalMins = course.lessons.reduce((s, l) => s + parseInt(l.duration || '0'), 0);

            return (
              <motion.div key={course.id} whileHover={{ y: -5 }} layout
                className="bg-white border-4 border-gray-200 hover:border-orange-400 rounded-3xl overflow-hidden shadow-md flex flex-col cursor-pointer transition-colors"
                onClick={() => setSelectedCourse(course)}>

                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                  {/* Price badge */}
                  <div className={`absolute top-3 right-3 font-black text-sm px-3 py-1 rounded-full shadow ${course.price === 0 ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'}`}>
                    {course.price === 0 ? 'FREE' : `$${course.price.toFixed(2)}`}
                  </div>

                  {isEnrolled && (
                    <div className="absolute top-3 left-3 bg-teal-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">✓ Enrolled</div>
                  )}

                  {/* Instructor */}
                  <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold border border-gray-200">
                    {instructor?.verified && <ShieldCheck size={12} className="text-teal-500" />}
                    <span>{course.instructorAvatar} {course.instructorName}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${LEVEL_STYLE[course.level]}`}>{course.level}</span>
                      <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold">
                        <Star size={12} fill="currentColor" />
                        {course.rating > 0 ? course.rating.toFixed(1) : 'New'}
                        <span className="text-gray-400">({course.ratingCount})</span>
                      </div>
                    </div>
                    <h3 className="font-bold text-[#2C3E50] leading-snug mb-1 text-base">{course.title}</h3>
                    <p className="text-gray-400 text-xs font-medium line-clamp-2">{course.description}</p>
                  </div>

                  <div className="mt-3 pt-3 border-t-2 border-gray-100">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-400 mb-3">
                      <span className="flex items-center gap-1"><BookOpen size={12} /> {course.lessons.length} lessons</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {totalMins} min</span>
                      <span className="flex items-center gap-1"><Users size={12} /> {course.totalStudents}</span>
                      <span className="flex items-center gap-1 text-orange-500"><Trophy size={12} /> +{totalPts}pts</span>
                    </div>

                    {isEnrolled ? (
                      <div className="w-full bg-teal-50 border-2 border-teal-300 text-teal-700 font-bold py-2 rounded-xl text-center text-sm flex items-center justify-center gap-1">
                        ✓ Continue Learning <ChevronRight size={14} />
                      </div>
                    ) : isPending || requestSent === course.id ? (
                      <div className="w-full bg-yellow-50 border-2 border-yellow-300 rounded-xl p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-yellow-700 font-bold text-sm animate-pulse">
                          <AlertCircle size={14} /> Request Sent to Parent!
                        </div>
                        <p className="text-[10px] text-yellow-600 font-medium mt-1">Ask a grown-up to check their dashboard 🔒</p>
                      </div>
                    ) : (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          if (!activeChildId) { alert('Select a child profile first!'); return; }
                          requestEnroll(course.id);
                          if (course.price > 0) setRequestSent(course.id);
                        }}
                        className={`w-full font-bold py-2.5 rounded-xl text-white text-sm shadow transition flex items-center justify-center gap-2
                          ${course.price === 0 ? 'bg-green-500 hover:bg-green-600' : 'bg-orange-500 hover:bg-orange-600'}`}>
                        {course.price === 0
                          ? <><Sparkles size={14} /> Enroll Free</>
                          : <><Send size={14} /> Send Request to Parent</>}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Course detail side panel */}
      <AnimatePresence>
        {selectedCourse && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-end md:justify-center p-0 md:p-4">
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30 }}
              className="bg-white h-full md:h-auto md:max-h-[90vh] w-full md:w-[480px] md:rounded-3xl border-4 border-teal-400 shadow-2xl overflow-y-auto flex flex-col">
              <div className="p-5 border-b-2 border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="font-black text-[#2C3E50] text-lg truncate pr-4">{selectedCourse.title}</h3>
                <button onClick={() => setSelectedCourse(null)} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-500 shrink-0 transition">✕</button>
              </div>
              <div className="p-5 flex-1 space-y-4">
                <img src={selectedCourse.thumbnail} alt={selectedCourse.title} className="w-full aspect-video object-cover rounded-2xl border-2 border-gray-100" />
                <p className="text-gray-600 font-medium text-sm leading-relaxed">{selectedCourse.longDescription}</p>
                <div>
                  <h4 className="font-bold text-[#2C3E50] mb-3">Lessons in this Course</h4>
                  <div className="space-y-2">
                    {selectedCourse.lessons.map((l, i) => (
                      <div key={l.id} className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
                        <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                        <span className="text-sm font-medium text-[#2C3E50] flex-1 truncate">{l.title}</span>
                        <span className="text-xs text-gray-400 font-bold shrink-0">{l.duration}</span>
                        <span className="text-xs text-orange-500 font-bold shrink-0">+{l.points}pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
