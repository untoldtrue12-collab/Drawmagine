import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Course, Lesson } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlayCircle, Trophy, Clock, Users, Star,
  CheckCircle2, Sparkles, BookOpen,
  ChevronRight, Camera, ImagePlus, Send, X, Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';

/* ─────────────────────────────────────────────────────────────────────────────
   Constants
───────────────────────────────────────────────────────────────────────────── */
const LEVEL_STYLE: Record<string, string> = {
  Beginner:     'bg-green-100 text-green-700 border-green-300',
  Intermediate: 'bg-orange-100 text-orange-700 border-orange-300',
  Advanced:     'bg-purple-100 text-purple-700 border-purple-300',
};
const CAT_EMOJI: Record<string, string> = {
  Cartoons: '🤪', Animals: '🐾', Fantasy: '🪄',
  Superheroes: '⚡', Nature: '🌿', Scenes: '🏙️', Characters: '🦸',
};

/* ─────────────────────────────────────────────────────────────────────────────
   ShareArtworkModal
   Shown after a lesson is completed OR after the full course is finished.
   Lets the child snap / pick a photo of their drawing and post it to the wall.
───────────────────────────────────────────────────────────────────────────── */
interface ShareArtworkModalProps {
  lessonTitle: string;
  courseTitle: string;
  isCourseComplete: boolean;
  pointsJustEarned: number;
  onPost: (title: string, caption: string, image: string, isChallenge: boolean) => void;
  onSkip: () => void;
}

const ShareArtworkModal: React.FC<ShareArtworkModalProps> = ({
  lessonTitle, courseTitle, isCourseComplete, pointsJustEarned, onPost, onSkip,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState(
    isCourseComplete
      ? `I finished "${courseTitle}"! 🎓`
      : `I drew from "${lessonTitle}" 🎨`
  );
  const [caption, setCaption] = useState('');
  const [postToChallenge, setPostToChallenge] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErr('Pick an image file!'); return; }
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setErr('');
  };

  const handleSubmit = () => {
    if (!preview) { setErr('Take or pick a photo of your drawing first! 📸'); return; }
    if (!title.trim()) { setErr('Give it a cool title!'); return; }
    onPost(title.trim(), caption.trim(), preview, postToChallenge);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[70] flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 40 }}
        className="bg-[#FFFDF0] border-4 border-teal-400 rounded-3xl shadow-2xl w-full max-w-lg my-4 overflow-hidden"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className={`px-7 py-6 text-white ${isCourseComplete
          ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
          : 'bg-gradient-to-r from-teal-500 to-teal-600'}`}>

          {isCourseComplete ? (
            <div className="text-center">
              <div className="text-6xl mb-2">🎓</div>
              <h2 className="text-2xl font-black">Course Complete!</h2>
              <p className="text-white/80 font-medium mt-1 text-sm">
                You finished <strong>"{courseTitle}"</strong> — amazing work!
              </p>
              <div className="mt-3 inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full font-black text-lg">
                <Sparkles size={18} className="text-yellow-200" /> +{pointsJustEarned} pts earned!
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="text-5xl">✅</div>
              <div>
                <h2 className="text-xl font-black">Lesson Done!</h2>
                <p className="text-white/80 text-sm font-medium">"{lessonTitle}"</p>
                <p className="mt-1 bg-white/20 px-3 py-1 rounded-full text-sm font-black inline-block">
                  +{pointsJustEarned} pts 🎉
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <div className="p-6 space-y-4">

          {/* Prompt */}
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 flex items-start gap-3">
            <span className="text-3xl shrink-0">📸</span>
            <div>
              <p className="font-black text-[#2C3E50] text-base leading-snug">
                {isCourseComplete
                  ? 'Show the world what you made! Take a photo of your best drawing from this course.'
                  : 'Did you draw along? Snap a photo of your paper and share it on the Art Wall!'}
              </p>
              <p className="text-xs text-gray-500 font-medium mt-1">
                Other kids will cheer you on with reactions 🔥❤️🪄
              </p>
            </div>
          </div>

          {/* Photo picker */}
          <div
            onClick={() => fileRef.current?.click()}
            className={`relative aspect-video rounded-2xl border-4 border-dashed cursor-pointer flex flex-col items-center justify-center gap-3 transition overflow-hidden
              ${preview
                ? 'border-teal-400 bg-teal-50'
                : 'border-orange-300 bg-orange-50 hover:border-orange-500 hover:bg-orange-100'}`}
          >
            {preview ? (
              <>
                <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
                <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm text-xs font-bold px-2 py-1 rounded-lg border border-teal-200 flex items-center gap-1 shadow">
                  <ImagePlus size={12} /> Tap to change
                </div>
              </>
            ) : (
              <>
                <Camera size={44} className="text-orange-400" />
                <p className="font-bold text-orange-600 text-center px-4 text-sm leading-snug">
                  Tap to take a photo or pick from your camera roll
                </p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFile}
            />
          </div>

          {/* Title */}
          <div>
            <label className="block font-bold text-sm text-[#2C3E50] mb-1">Title for your post ✨</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={60}
              className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-base transition"
            />
          </div>

          {/* Caption */}
          <div>
            <label className="block font-bold text-sm text-[#2C3E50] mb-1">Say something about it! <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              rows={2}
              maxLength={150}
              placeholder='e.g. "I learned how to draw fur texture today!"'
              className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none text-sm font-medium transition resize-none"
            />
          </div>

          {/* Also submit as challenge entry */}
          <label
            onClick={() => setPostToChallenge(v => !v)}
            className="flex items-center gap-3 p-3 bg-orange-50 border-2 border-orange-200 rounded-2xl cursor-pointer hover:bg-orange-100 transition"
          >
            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition ${postToChallenge ? 'bg-orange-500 border-orange-600' : 'bg-white border-gray-300'}`}>
              {postToChallenge && <span className="text-white text-xs font-black">✓</span>}
            </div>
            <span className="font-bold text-sm text-[#2C3E50]">Also submit as this week's challenge entry 🏆</span>
          </label>

          {err && (
            <p className="bg-red-50 border-2 border-red-200 text-red-600 font-bold text-sm rounded-xl px-4 py-2">{err}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={onSkip}
              className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold rounded-2xl transition text-sm"
            >
              Maybe later
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 py-3.5 bg-teal-500 hover:bg-teal-600 text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-2 transition text-sm"
            >
              <Send size={16} /> Post to Art Wall!
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   LessonRow
───────────────────────────────────────────────────────────────────────────── */
const LessonRow: React.FC<{
  lesson: Lesson;
  index: number;
  isCompleted: boolean;
  isLocked: boolean;
  onPlay: (l: Lesson) => void;
}> = ({ lesson, index, isCompleted, isLocked, onPlay }) => (
  <div className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition
    ${isCompleted
      ? 'bg-green-50 border-green-300'
      : isLocked
        ? 'bg-gray-50 border-gray-200 opacity-60'
        : 'bg-white border-teal-200 hover:border-teal-400 hover:shadow-md'}`}>
    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 shrink-0
      ${isCompleted
        ? 'bg-green-500 border-green-600 text-white'
        : isLocked
          ? 'bg-gray-200 border-gray-300 text-gray-400'
          : 'bg-teal-400 border-teal-500 text-white'}`}>
      {isCompleted ? '✓' : isLocked ? '🔒' : index + 1}
    </div>
    <div className="flex-1 min-w-0">
      <p className={`font-bold truncate ${isLocked ? 'text-gray-400' : 'text-[#2C3E50]'}`}>{lesson.title}</p>
      <p className="text-xs text-gray-400 font-medium mt-0.5 truncate">{lesson.description}</p>
    </div>
    <div className="flex items-center gap-3 shrink-0">
      <span className="hidden sm:flex items-center gap-1 text-xs text-gray-400 font-semibold">
        <Clock size={12} />{lesson.duration}
      </span>
      <span className="text-xs font-bold text-orange-500 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg">
        +{lesson.points}pts
      </span>
      {!isLocked && (
        <button
          onClick={() => onPlay(lesson)}
          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1
            ${isCompleted
              ? 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              : 'bg-teal-500 hover:bg-teal-600 text-white shadow-sm'}`}
        >
          <PlayCircle size={13} /> {isCompleted ? 'Rewatch' : 'Play'}
        </button>
      )}
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────────
   CourseModal — the main lesson viewer
───────────────────────────────────────────────────────────────────────────── */
const CourseModal: React.FC<{ course: Course; onClose: () => void }> = ({ course, onClose }) => {
  const { children, activeChildId, requestEnroll, completeLesson, rateCourse, pendingPurchases, addPost } = useAppContext();
  const child = children.find(c => c.id === activeChildId);
  const enrolled     = child?.enrolledCourses.includes(course.id) ?? false;
  const isPending    = pendingPurchases.some(p => p.courseId === course.id && p.childId === activeChildId);
  const completedIds = child?.completedLessons ?? [];
  const completedCount   = course.lessons.filter(l => completedIds.includes(l.id)).length;
  const progress         = course.lessons.length > 0 ? Math.round((completedCount / course.lessons.length) * 100) : 0;
  const totalLessonsPoints = course.lessons.reduce((s, l) => s + l.points, 0);

  const [activeLesson, setActiveLesson]           = useState<Lesson | null>(null);
  const [shareState, setShareState]               = useState<'idle' | 'lesson' | 'course'>('idle');
  const [justCompletedLesson, setJustCompleted]   = useState<Lesson | null>(null);
  const [myRating, setMyRating]                   = useState(0);
  const [hovStar, setHovStar]                     = useState(0);
  const [rated, setRated]                         = useState(false);

  const handleRate = (stars: number) => {
    if (rated) return;
    rateCourse(course.id, stars);
    setMyRating(stars);
    setRated(true);
  };

  // Called when child clicks "Done!" in the video player
  const handleComplete = () => {
    if (!activeLesson) return;
    completeLesson(activeLesson.id, course.id);

    // Was this the LAST lesson?
    const willBeCompleted = [...completedIds, activeLesson.id];
    const allDone = course.lessons.every(l => willBeCompleted.includes(l.id));

    setJustCompleted(activeLesson);
    setActiveLesson(null);

    if (allDone) {
      // Burst confetti for course completion
      confetti({ particleCount: 220, spread: 100, origin: { y: 0.5 } });
      setTimeout(() => confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, angle: 60 }), 300);
      setTimeout(() => confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, angle: 120 }), 500);
      setShareState('course');
    } else {
      setShareState('lesson');
    }
  };

  // Called when the child posts (or skips) the ShareArtworkModal
  const handlePost = (title: string, caption: string, image: string, isChallenge: boolean) => {
    addPost(title, caption, image, isChallenge);
    setShareState('idle');
    setJustCompleted(null);
  };

  const handleSkip = () => {
    setShareState('idle');
    setJustCompleted(null);
  };

  // Re-open share prompt manually from the "Share my work" button on a done lesson
  const openShareForLesson = (lesson: Lesson) => {
    setJustCompleted(lesson);
    setShareState('lesson');
  };

  return (
    <>
      {/* ── Course info panel ─────────────────────────────────────────── */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.88, opacity: 0 }}
          className="bg-white rounded-3xl overflow-hidden border-4 border-orange-400 max-w-3xl w-full my-4 shadow-2xl"
        >
          {/* Hero thumbnail */}
          <div className="relative aspect-video bg-black overflow-hidden">
            <img src={course.thumbnail} alt={course.title} className="absolute inset-0 w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
              <div className="flex flex-wrap gap-2 mb-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${LEVEL_STYLE[course.level]}`}>{course.level}</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 border border-yellow-300">
                  {course.category} {CAT_EMOJI[course.category]}
                </span>
              </div>
              <h2 className="text-2xl font-black text-white leading-snug">{course.title}</h2>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="text-white/80 text-sm font-medium">{course.instructorAvatar} {course.instructorName}</span>
                <span className="text-white/60">·</span>
                <span className="text-white/80 text-sm font-medium flex items-center gap-1"><Users size={13} />{course.totalStudents.toLocaleString()}</span>
                <span className="text-white/60">·</span>
                <span className="text-yellow-300 text-sm font-bold flex items-center gap-1">
                  <Star size={13} fill="currentColor" />{course.rating > 0 ? course.rating.toFixed(1) : 'New'}
                </span>
              </div>
            </div>
            <button onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white font-bold text-lg transition">
              ✕
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 text-center">
                <BookOpen className="mx-auto text-teal-500 mb-1" size={20} />
                <p className="font-black text-lg text-[#2C3E50]">{course.lessons.length}</p>
                <p className="text-xs text-gray-500 font-bold">Lessons</p>
              </div>
              <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-3 text-center">
                <Trophy className="mx-auto text-orange-500 mb-1" size={20} />
                <p className="font-black text-lg text-[#2C3E50]">+{totalLessonsPoints}</p>
                <p className="text-xs text-gray-500 font-bold">Total Points</p>
              </div>
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-3 text-center">
                <Clock className="mx-auto text-yellow-500 mb-1" size={20} />
                <p className="font-black text-lg text-[#2C3E50]">
                  {course.lessons.reduce((s, l) => s + parseInt(l.duration || '0'), 0)} min
                </p>
                <p className="text-xs text-gray-500 font-bold">Total Time</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-600 font-medium leading-relaxed">{course.longDescription}</p>

            {/* Progress bar */}
            {enrolled && (
              <div>
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-2">
                  <span>Your Progress</span>
                  <span className="text-teal-600">{completedCount}/{course.lessons.length} lessons · {progress}%</span>
                </div>
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden border-2 border-gray-200">
                  <motion.div
                    className="h-full bg-gradient-to-r from-teal-400 to-teal-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
                {progress === 100 && (
                  <div className="flex items-center gap-2 mt-3 bg-green-50 border-2 border-green-300 rounded-2xl p-3 text-green-700 font-bold text-sm">
                    <CheckCircle2 size={20} /> 🎉 Course Complete! Every lesson done — incredible!
                  </div>
                )}
              </div>
            )}

            {/* Lesson list */}
            {enrolled && (
              <div>
                <h3 className="font-black text-[#2C3E50] text-lg mb-3">Course Lessons</h3>
                <div className="space-y-2">
                  {course.lessons.map((lesson, idx) => {
                    const isCompleted = completedIds.includes(lesson.id);
                    const isLocked    = idx > 0 && !completedIds.includes(course.lessons[idx - 1].id);
                    return (
                      <div key={lesson.id}>
                        <LessonRow
                          lesson={lesson} index={idx}
                          isCompleted={isCompleted} isLocked={isLocked}
                          onPlay={() => setActiveLesson(lesson)}
                        />
                        {/* "Share your work" nudge under completed lessons */}
                        {isCompleted && (
                          <motion.button
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            onClick={() => openShareForLesson(lesson)}
                            className="w-full mt-1 mb-2 flex items-center justify-center gap-2 text-xs font-bold text-teal-600 bg-teal-50 border border-teal-200 hover:bg-teal-100 py-2 px-4 rounded-xl transition"
                          >
                            <Share2 size={13} /> Share what you drew for this lesson →
                          </motion.button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Enroll CTA */}
            {!enrolled && !isPending && (
              <div className={`rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2
                ${course.price === 0
                  ? 'bg-gradient-to-r from-green-50 to-teal-50 border-green-200'
                  : 'bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200'}`}>
                <div>
                  <p className="font-black text-3xl text-[#2C3E50]">
                    {course.price === 0 ? <span className="text-green-600">FREE</span> : `$${course.price.toFixed(2)}`}
                  </p>
                  {course.price > 0
                    ? <p className="text-xs text-gray-500 font-medium mt-1">📨 Send a request — your parent reviews & pays on their dashboard</p>
                    : <p className="text-xs text-gray-500 font-medium mt-1">Instant access — no payment needed!</p>}
                </div>
                <button
                  onClick={() => requestEnroll(course.id)}
                  disabled={!activeChildId}
                  className={`w-full sm:w-auto font-black text-lg px-8 py-3.5 rounded-2xl shadow-xl transition flex items-center justify-center gap-2 transform hover:scale-105
                    ${course.price === 0
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'}
                    disabled:bg-gray-300 disabled:cursor-not-allowed`}
                >
                  {course.price === 0
                    ? <><Sparkles size={18} /> Enroll Free</>
                    : <><Send size={18} /> Send Request to Parent</>}
                </button>
              </div>
            )}

            {isPending && (
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-5 flex items-center gap-4">
                <span className="text-4xl shrink-0">📨</span>
                <div>
                  <p className="font-bold text-yellow-800 text-base">Request Sent to Your Parent!</p>
                  <p className="text-sm text-yellow-600 font-medium mt-0.5">They'll review and pay for this course on their dashboard. Once approved, you can start learning right away! 🎉</p>
                </div>
              </div>
            )}

            {/* Rating */}
            {enrolled && !rated && (
              <div className="flex items-center gap-3 bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 flex-wrap">
                <span className="font-bold text-[#2C3E50] text-sm">Rate this course:</span>
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    onMouseEnter={() => setHovStar(s)}
                    onMouseLeave={() => setHovStar(0)}
                    onClick={() => handleRate(s)}
                    className="text-2xl transition-transform hover:scale-125"
                  >
                    {s <= (hovStar || myRating) ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* ── Video Player modal ─────────────────────────────────────────── */}
      <AnimatePresence>
        {activeLesson && (
          <div className="fixed inset-0 bg-black/85 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl overflow-hidden border-4 border-teal-400 max-w-2xl w-full shadow-2xl"
            >
              {/* Top bar */}
              <div className="bg-teal-500 text-white px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs opacity-75 font-bold uppercase tracking-wider">{course.title}</p>
                  <h4 className="font-black">{activeLesson.title}</h4>
                </div>
                <button
                  onClick={() => setActiveLesson(null)}
                  className="w-8 h-8 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center font-bold transition"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Video */}
              <div className="aspect-video bg-black">
                <iframe
                  src={activeLesson.videoUrl + '?autoplay=1&rel=0'}
                  title={activeLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>

              {/* Footer */}
              <div className="p-5 bg-gradient-to-r from-teal-50 to-green-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-[#2C3E50] text-sm">{activeLesson.description}</p>
                  <p className="text-sm text-orange-500 font-bold mt-1 flex items-center gap-1">
                    <Sparkles size={14} /> +{activeLesson.points} pts when you mark it done!
                  </p>
                </div>
                <button
                  onClick={handleComplete}
                  className="shrink-0 bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg flex items-center gap-2 transition transform hover:scale-105"
                >
                  <CheckCircle2 size={18} /> Done — Share my drawing!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Share Artwork modal ────────────────────────────────────────── */}
      <AnimatePresence>
        {shareState !== 'idle' && justCompletedLesson && (
          <ShareArtworkModal
            lessonTitle={justCompletedLesson.title}
            courseTitle={course.title}
            isCourseComplete={shareState === 'course'}
            pointsJustEarned={justCompletedLesson.points}
            onPost={handlePost}
            onSkip={handleSkip}
          />
        )}
      </AnimatePresence>
    </>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   CourseCard
───────────────────────────────────────────────────────────────────────────── */
const CourseCard: React.FC<{
  course: Course;
  onOpen: (c: Course) => void;
  isEnrolled: boolean;
}> = ({ course, onOpen, isEnrolled }) => {
  const totalPts  = course.lessons.reduce((s, l) => s + l.points, 0);
  const totalMins = course.lessons.reduce((s, l) => s + parseInt(l.duration || '0'), 0);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={() => onOpen(course)}
      className="bg-white border-4 border-teal-300 hover:border-orange-400 rounded-3xl overflow-hidden shadow-md flex flex-col cursor-pointer transition-colors"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transition duration-500 hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {isEnrolled
          ? <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">✓ Enrolled</div>
          : course.price === 0
            ? <div className="absolute top-2 right-2 bg-teal-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">FREE</div>
            : <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">${course.price.toFixed(2)}</div>
        }
        <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold border border-gray-200">
          <span>{course.instructorAvatar}</span><span className="text-[#2C3E50]">{course.instructorName}</span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${LEVEL_STYLE[course.level]}`}>{course.level}</span>
            <span className="text-xs font-bold text-gray-400">{CAT_EMOJI[course.category]} {course.category}</span>
          </div>
          <h3 className="font-bold text-[#2C3E50] leading-snug mb-1">{course.title}</h3>
          <p className="text-gray-400 text-xs font-medium line-clamp-2">{course.description}</p>
        </div>
        <div className="mt-3 pt-3 border-t-2 border-gray-100 flex items-center justify-between text-xs font-bold text-gray-400">
          <span className="flex items-center gap-1"><BookOpen size={12} /> {course.lessons.length}</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {totalMins} min</span>
          <span className="flex items-center gap-1 text-orange-500"><Trophy size={12} /> +{totalPts}pts</span>
          <span className="flex items-center gap-1 text-yellow-500"><Star size={12} fill="currentColor" />{course.rating > 0 ? course.rating.toFixed(1) : 'New'}</span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-teal-600 font-bold text-sm">
          <span>{isEnrolled ? 'Continue Learning' : 'View Course'}</span>
          <ChevronRight size={16} />
        </div>
      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   LearningPage — main export
───────────────────────────────────────────────────────────────────────────── */
export const LearningPage: React.FC = () => {
  const { courses, children, activeChildId } = useAppContext();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [tab, setTab] = useState<'forMe' | 'all' | 'enrolled'>('forMe');

  const child          = children.find(c => c.id === activeChildId);
  const enrolled       = child?.enrolledCourses ?? [];
  const published      = courses.filter(c => c.published);
  const forMe          = child?.interests.length ? published.filter(c => child.interests.includes(c.category)) : published;
  const enrolledList   = published.filter(c => enrolled.includes(c.id));
  const display        = tab === 'forMe' ? forMe : tab === 'enrolled' ? enrolledList : published;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-[#2C3E50] mb-2">🎨 Learning Studio</h1>
        <p className="text-gray-500 font-medium text-lg max-w-xl mx-auto">
          Watch instructor videos, complete lessons, then snap a photo of your drawing and share it!
        </p>
      </div>

      {/* Points badge */}
      {child && (
        <div className="mb-8 flex items-center justify-center gap-3 bg-yellow-50 border-2 border-yellow-200 rounded-2xl px-6 py-3 w-max mx-auto shadow-sm">
          <Sparkles className="text-yellow-500" size={20} />
          <span className="font-bold text-[#2C3E50]">{child.name}'s Balance:</span>
          <span className="text-2xl font-black text-teal-600">{child.points} pts</span>
        </div>
      )}

      {/* How it works strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          { icon: '▶️', step: '1', label: 'Watch the Lesson', desc: 'Follow along with the instructor on paper.' },
          { icon: '✅', step: '2', label: 'Mark It Done',      desc: 'Tap "Done" to earn your points.' },
          { icon: '📸', step: '3', label: 'Snap & Share',      desc: 'Photo your drawing and post to the Art Wall!' },
        ].map(s => (
          <div key={s.step} className="flex items-start gap-3 bg-white border-2 border-gray-200 rounded-2xl p-4 shadow-sm">
            <span className="text-3xl shrink-0">{s.icon}</span>
            <div>
              <p className="font-black text-[#2C3E50] text-sm">{s.label}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 justify-center flex-wrap">
        {([
          { id: 'forMe'    as const, label: `✨ For ${child?.name ?? 'You'}` },
          { id: 'all'      as const, label: '📚 All Courses' },
          { id: 'enrolled' as const, label: `🎓 My Courses (${enrolledList.length})` },
        ]).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 rounded-full font-bold transition text-sm
              ${tab === t.id ? 'bg-orange-500 text-white shadow-md' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-orange-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {display.length === 0 ? (
        <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-20 text-center">
          <p className="text-5xl mb-4">🎨</p>
          <p className="text-xl font-bold text-gray-400">
            {tab === 'enrolled' ? "You haven't enrolled in any courses yet!" : 'No courses here yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {display.map(course => (
            <CourseCard key={course.id} course={course} onOpen={setSelectedCourse} isEnrolled={enrolled.includes(course.id)} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedCourse && (
          <CourseModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};
