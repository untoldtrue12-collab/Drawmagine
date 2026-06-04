import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Instructor } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, PlusCircle, Users, Star, BookOpen, ShieldCheck, Upload, BarChart2, Sparkles, Edit3, Plus, Trash2 } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Auth (login / sign-up)
// ─────────────────────────────────────────────────────────────────────────────
const Auth: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const { instructors, addInstructor, setActiveInstructorId, setUserMode } = useAppContext();
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [loginName, setLoginName] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [speciality, setSpeciality] = useState('');
  const [avatar, setAvatar] = useState('👩‍🎨');
  const AVATARS = ['👩‍🎨', '🧑‍🎨', '🎨', '✏️', '🖌️', '📐', '🎭', '🧑‍💻'];

  const handleLogin = () => {
    const found = instructors.find(i => i.name.toLowerCase() === loginName.toLowerCase().trim());
    if (!found) { setLoginErr('Instructor not found — check spelling or sign up!'); return; }
    setActiveInstructorId(found.id);
    setUserMode('instructor');
    onSuccess();
  };

  const handleSignup = () => {
    if (!name.trim() || !email.trim() || !bio.trim() || !speciality.trim()) { alert('Please fill all fields!'); return; }
    addInstructor({ name: name.trim(), email: email.trim(), bio: bio.trim(), speciality: speciality.trim(), avatar, verified: false });
    setUserMode('instructor');
    onSuccess();
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <span className="text-7xl block mb-3">🎨</span>
        <h1 className="text-4xl font-black text-[#2C3E50]">Instructor Portal</h1>
        <p className="text-gray-500 font-medium mt-1">Upload lessons · Build a student community · Earn from your art</p>
      </div>
      <div className="flex bg-gray-100 p-1 rounded-2xl mb-6 border-2 border-gray-200">
        {(['login', 'signup'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2.5 rounded-xl font-bold transition ${tab === t ? (t === 'login' ? 'bg-teal-500 text-white shadow' : 'bg-orange-500 text-white shadow') : 'text-gray-500'}`}>
            {t === 'login' ? 'I have an account' : 'Join as Instructor'}
          </button>
        ))}
      </div>
      <div className="bg-white border-4 border-teal-400 rounded-3xl p-7 shadow-xl">
        {tab === 'login' ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-[#2C3E50]">Welcome back! 👋</h2>
            <p className="text-xs text-gray-400 font-medium">Demo: Teacher Sarah, Mr. Pixel Pete, Art Monster Alex</p>
            <input value={loginName} onChange={e => { setLoginName(e.target.value); setLoginErr(''); }}
              placeholder="Your instructor name..."
              className="w-full px-4 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-base transition" />
            {loginErr && <p className="text-red-500 font-bold text-sm">{loginErr}</p>}
            <button onClick={handleLogin} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3.5 rounded-2xl shadow transition">
              Enter Studio
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-[#2C3E50]">Create Instructor Profile</h2>
            <div>
              <label className="text-xs font-bold text-gray-500 block mb-1.5">Choose Avatar</label>
              <div className="grid grid-cols-8 gap-2">
                {AVATARS.map(a => (
                  <button key={a} onClick={() => setAvatar(a)} type="button"
                    className={`text-3xl p-2 rounded-xl transition ${avatar === a ? 'bg-orange-100 border-2 border-orange-500 scale-110' : 'bg-gray-50 border-2 border-transparent hover:bg-orange-50'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            {[
              { label: 'Full Name', val: name, set: setName, ph: 'e.g. "Teacher Sarah"' },
              { label: 'Email', val: email, set: setEmail, ph: 'you@example.com' },
              { label: 'Speciality', val: speciality, set: setSpeciality, ph: 'e.g. "Cartoons & Anime"' },
            ].map(f => (
              <div key={f.label}>
                <label className="text-xs font-bold text-gray-500 block mb-1">{f.label}</label>
                <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph}
                  className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-base transition" />
              </div>
            ))}
            <div>
              <label className="text-xs font-bold text-gray-500 block mb-1">Short Bio</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell kids about yourself..." rows={2}
                className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-sm transition resize-none" />
            </div>
            <button onClick={handleSignup} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-2xl shadow transition">
              Create Account 🚀
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Upload / Edit Course modal
// ─────────────────────────────────────────────────────────────────────────────
const CourseBuilder: React.FC<{ instructor: Instructor; onClose: () => void }> = ({ instructor, onClose }) => {
  const { addCourse, addLesson, publishCourse } = useAppContext();

  // Course meta
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [longDesc, setLongDesc] = useState('');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [category, setCategory] = useState('Cartoons');
  const [price, setPrice] = useState('0');
  const [thumbnail, setThumbnail] = useState('');
  const [tags, setTags] = useState('');

  // Lessons
  const [lessons, setLessons] = useState<{ title: string; description: string; videoUrl: string; duration: string; order: number; points: number }[]>([
    { title: '', description: '', videoUrl: '', duration: '', order: 1, points: 25 }
  ]);

  const [step, setStep] = useState<'meta' | 'lessons' | 'preview'>('meta');
  const [metaErr, setMetaErr] = useState('');

  const CATEGORIES = ['Animals', 'Cartoons', 'Characters', 'Fantasy', 'Nature', 'Scenes', 'Superheroes'];
  const LEVELS: Array<'Beginner' | 'Intermediate' | 'Advanced'> = ['Beginner', 'Intermediate', 'Advanced'];

  const toEmbed = (url: string) => {
    try {
      const u = new URL(url);
      let id = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v') ?? '';
      return id ? `https://www.youtube.com/embed/${id}` : url;
    } catch { return url; }
  };

  const addLessonRow = () => setLessons(prev => [...prev, { title: '', description: '', videoUrl: '', duration: '', order: prev.length + 1, points: 25 }]);
  const removeLesson = (i: number) => setLessons(prev => prev.filter((_, idx) => idx !== i).map((l, idx) => ({ ...l, order: idx + 1 })));
  const updateLesson = (i: number, field: string, val: string | number) => setLessons(prev => prev.map((l, idx) => idx === i ? { ...l, [field]: val } : l));

  const handlePublish = () => {
    const validLessons = lessons.filter(l => l.title && l.videoUrl);
    if (validLessons.length === 0) { alert('Add at least one lesson!'); return; }
    const courseId = addCourse({
      instructorId: instructor.id,
      instructorName: instructor.name,
      instructorAvatar: instructor.avatar,
      title, description, longDescription: longDesc,
      level, category,
      price: parseFloat(price) || 0,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1605722243979-fe0be8cbb4b9?auto=format&fit=crop&q=80&w=700',
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      lessons: [],
    });
    validLessons.forEach(l => addLesson(courseId, { ...l, videoUrl: toEmbed(l.videoUrl) }));
    publishCourse(courseId);
    alert(`🎉 "${title}" is now live on the marketplace!`);
    onClose();
  };

  const metaOk = title && description && longDesc;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.88, opacity: 0 }}
        className="bg-[#FFFDF0] border-4 border-orange-400 rounded-3xl shadow-2xl w-full max-w-3xl my-4">

        {/* Header */}
        <div className="bg-orange-500 text-white px-7 py-5 rounded-t-[22px] flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black flex items-center gap-2"><Video size={22} /> Create New Course</h2>
            <p className="text-sm opacity-80 mt-0.5">Build a full video series or a single lesson</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center transition font-bold text-lg">✕</button>
        </div>

        {/* Step tabs */}
        <div className="flex border-b-4 border-orange-200 bg-orange-50">
          {(['meta', 'lessons', 'preview'] as const).map((s, i) => (
            <button key={s} onClick={() => { if (s !== 'meta' || metaOk) setStep(s); if (s === 'lessons' && !metaOk) setMetaErr('Fill all required fields first!'); }}
              className={`flex-1 py-3 font-bold text-sm transition ${step === s ? 'bg-white border-b-4 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}>
              {i + 1}. {s === 'meta' ? 'Course Details' : s === 'lessons' ? 'Add Lessons' : 'Preview & Publish'}
            </button>
          ))}
        </div>

        <div className="p-7 space-y-5">

          {/* STEP 1 — Meta */}
          {step === 'meta' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-600 block mb-1">Course Title *</label>
                  <input value={title} onChange={e => setTitle(e.target.value)} placeholder='e.g. "Drawing Cute Animals for Beginners"'
                    className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-base transition" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Short Description *</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="One or two sentences about the course..."
                    className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-sm transition resize-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Full Description *</label>
                  <textarea value={longDesc} onChange={e => setLongDesc(e.target.value)} rows={2} placeholder="Detailed description shown to parents and kids..."
                    className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium text-sm transition resize-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Level</label>
                  <select value={level} onChange={e => setLevel(e.target.value as any)}
                    className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium bg-white transition">
                    {LEVELS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none font-medium bg-white transition">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Price (USD) — enter 0 for FREE</label>
                  <input type="number" min={0} step={0.01} value={price} onChange={e => setPrice(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-base transition" />
                  {parseFloat(price) > 0 && <p className="text-xs text-orange-500 font-medium mt-1">💳 Kids will need parent approval to purchase.</p>}
                  {parseFloat(price) === 0 && <p className="text-xs text-green-600 font-medium mt-1">🆓 Kids can enroll instantly for free!</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Thumbnail URL (optional)</label>
                  <input value={thumbnail} onChange={e => setThumbnail(e.target.value)} placeholder="https://..."
                    className="w-full px-4 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-base transition" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-600 block mb-1">Tags (comma-separated)</label>
                  <input value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. animals, beginner, cute"
                    className="w-full px-4 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-base transition" />
                </div>
              </div>
              {metaErr && <p className="text-red-500 font-bold text-sm">{metaErr}</p>}
              <button onClick={() => { if (!metaOk) { setMetaErr('Please fill all required (*) fields!'); return; } setMetaErr(''); setStep('lessons'); }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-2xl shadow transition">
                Next → Add Lessons
              </button>
            </div>
          )}

          {/* STEP 2 — Lessons */}
          {step === 'lessons' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-[#2C3E50] text-lg">Lessons</h3>
                <button onClick={addLessonRow} className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition text-sm shadow">
                  <Plus size={15} /> Add Lesson
                </button>
              </div>

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                {lessons.map((lesson, i) => (
                  <div key={i} className="bg-white border-2 border-gray-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-teal-600 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full text-sm">Lesson {lesson.order}</span>
                      {lessons.length > 1 && (
                        <button onClick={() => removeLesson(i)} className="text-red-400 hover:text-red-600 transition"><Trash2 size={16} /></button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input value={lesson.title} onChange={e => updateLesson(i, 'title', e.target.value)} placeholder="Lesson title *"
                        className="px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
                      <input value={lesson.videoUrl} onChange={e => updateLesson(i, 'videoUrl', e.target.value)} placeholder="YouTube URL *"
                        className="px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
                      <input value={lesson.duration} onChange={e => updateLesson(i, 'duration', e.target.value)} placeholder='Duration, e.g. "14 mins"'
                        className="px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
                      <input type="number" value={lesson.points} onChange={e => updateLesson(i, 'points', parseInt(e.target.value) || 0)} min={5} max={200}
                        placeholder="Points reward" className="px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
                      <input value={lesson.description} onChange={e => updateLesson(i, 'description', e.target.value)} placeholder="Short lesson description"
                        className="md:col-span-2 px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep('meta')} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-2xl transition">← Back</button>
                <button onClick={() => setStep('preview')} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-2xl shadow transition">Next → Preview</button>
              </div>
            </div>
          )}

          {/* STEP 3 — Preview */}
          {step === 'preview' && (
            <div className="space-y-5">
              <div className="bg-white border-2 border-gray-200 rounded-2xl overflow-hidden">
                {thumbnail && <img src={thumbnail} alt="thumbnail" className="w-full aspect-video object-cover" />}
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${level === 'Beginner' ? 'bg-green-100 text-green-700 border-green-300' : level === 'Intermediate' ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-purple-100 text-purple-700 border-purple-300'}`}>{level}</span>
                    <span className="text-xs font-bold text-gray-400">{category}</span>
                    <span className={`ml-auto font-black text-lg ${parseFloat(price) === 0 ? 'text-green-600' : 'text-orange-600'}`}>{parseFloat(price) === 0 ? 'FREE' : `$${parseFloat(price).toFixed(2)}`}</span>
                  </div>
                  <h3 className="font-black text-[#2C3E50] text-xl">{title || 'Your Course Title'}</h3>
                  <p className="text-gray-500 text-sm mt-1 font-medium">{description}</p>
                  <p className="text-xs text-gray-400 mt-3 font-medium">{instructor.avatar} {instructor.name} · {lessons.filter(l => l.title).length} lessons · {lessons.reduce((s, l) => s + (parseInt(l.duration) || 0), 0)} min total</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep('lessons')} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-2xl transition">← Edit Lessons</button>
                <button onClick={handlePublish} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-black py-3 rounded-2xl shadow-lg flex items-center justify-center gap-2 transition">
                  <Upload size={18} /> Publish Course!
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard (for logged-in instructors)
// ─────────────────────────────────────────────────────────────────────────────
const Dashboard: React.FC<{ instructor: Instructor }> = ({ instructor }) => {
  const { courses } = useAppContext();
  const [tab, setTab] = useState<'overview' | 'courses' | 'profile'>('overview');
  const [showBuilder, setShowBuilder] = useState(false);

  const mine = courses.filter(c => c.instructorId === instructor.id);
  const totalStudents = mine.reduce((s, c) => s + c.totalStudents, 0);
  const totalLessons = mine.reduce((s, c) => s + c.lessons.length, 0);
  const totalPts = mine.reduce((s, c) => s + c.lessons.reduce((ls, l) => ls + l.points, 0), 0);
  const avgRating = mine.length && mine.some(c => c.ratingCount > 0)
    ? (mine.reduce((s, c) => s + c.rating * c.ratingCount, 0) / mine.reduce((s, c) => s + c.ratingCount, 0)).toFixed(1)
    : '—';

  const LEVEL_STYLE: Record<string, string> = { Beginner: 'bg-green-100 text-green-700 border-green-300', Intermediate: 'bg-orange-100 text-orange-700 border-orange-300', Advanced: 'bg-purple-100 text-purple-700 border-purple-300' };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Instructor hero */}
      <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white rounded-3xl p-8 mb-8 shadow-2xl flex flex-col md:flex-row items-center gap-6">
        <div className="text-7xl bg-white/20 p-4 rounded-2xl border-2 border-white/30 shrink-0">{instructor.avatar}</div>
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
            <h1 className="text-3xl font-black">{instructor.name}</h1>
            {instructor.verified && <ShieldCheck className="text-yellow-300" size={22} />}
          </div>
          <p className="opacity-75 text-sm font-medium">{instructor.speciality}</p>
          <p className="opacity-60 text-sm font-medium mt-1 max-w-xl">{instructor.bio}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
          {[
            { label: 'Courses', value: mine.length, icon: '📚' },
            { label: 'Students', value: totalStudents, icon: '🎒' },
            { label: 'Lessons', value: totalLessons, icon: '🎬' },
            { label: 'Avg ⭐', value: avgRating, icon: '⭐' },
          ].map(s => (
            <div key={s.label} className="bg-white/20 border border-white/30 p-3 rounded-2xl text-center min-w-[75px]">
              <span className="block text-2xl">{s.icon}</span>
              <span className="block font-black text-xl">{s.value}</span>
              <span className="text-xs opacity-70 font-bold">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {([
          { id: 'overview', label: '📊 Overview' },
          { id: 'courses', label: '📚 My Courses' },
          { id: 'profile', label: '👤 Profile' },
        ] as const).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 rounded-full font-bold transition text-sm
              ${tab === t.id ? 'bg-[#2C3E50] text-white shadow' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-gray-400'}`}>
            {t.label}
          </button>
        ))}
        <button onClick={() => setShowBuilder(true)}
          className="ml-auto bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-full shadow-md flex items-center gap-2 transition text-sm">
          <PlusCircle size={16} /> Create Course
        </button>
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { label: 'Total Revenue', value: `$${mine.filter(c => c.price > 0).reduce((s, c) => s + c.price * c.totalStudents, 0).toFixed(2)}`, icon: '💵', color: 'border-green-300 bg-green-50' },
              { label: 'Total Students', value: totalStudents, icon: '👩‍🎨', color: 'border-teal-300 bg-teal-50' },
              { label: 'Total Lessons', value: totalLessons, icon: '🎬', color: 'border-orange-300 bg-orange-50' },
              { label: 'Pts Awarded', value: `+${totalPts}`, icon: '⭐', color: 'border-yellow-300 bg-yellow-50' },
            ].map(s => (
              <div key={s.label} className={`bg-white border-4 ${s.color} rounded-3xl p-5 shadow-md`}>
                <span className="text-4xl block mb-2">{s.icon}</span>
                <p className="text-2xl font-black text-[#2C3E50]">{s.value}</p>
                <p className="text-xs font-bold text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {mine.length === 0 ? (
            <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-16 text-center flex flex-col items-center gap-4">
              <Video size={52} className="text-gray-200" />
              <p className="font-bold text-gray-400 text-lg">No courses yet! Create your first one.</p>
              <button onClick={() => setShowBuilder(true)} className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-2xl shadow transition flex items-center gap-2">
                <PlusCircle size={16} /> Create First Course
              </button>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold text-[#2C3E50] mb-4 flex items-center gap-2"><BarChart2 className="text-teal-500" /> Course Performance</h2>
              <div className="space-y-3">
                {mine.map(c => (
                  <div key={c.id} className="bg-white border-2 border-gray-200 hover:border-teal-400 rounded-2xl p-4 flex items-center gap-4 transition shadow-sm">
                    <img src={c.thumbnail} alt={c.title} className="w-20 h-14 object-cover rounded-xl border-2 border-gray-100 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#2C3E50] truncate">{c.title}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${LEVEL_STYLE[c.level]}`}>{c.level}</span>
                        <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{c.lessons.length} lessons</span>
                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{c.price === 0 ? 'Free' : `$${c.price.toFixed(2)}`}</span>
                      </div>
                    </div>
                    <div className="flex gap-6 text-right shrink-0">
                      <div><p className="font-black text-[#2C3E50]">{c.totalStudents}</p><p className="text-[10px] text-gray-400 font-bold">Students</p></div>
                      <div><p className="font-black text-yellow-500 flex items-center gap-0.5">{c.rating > 0 ? c.rating.toFixed(1) : '—'}{c.rating > 0 && <Star size={12} fill="currentColor" />}</p><p className="text-[10px] text-gray-400 font-bold">Rating</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Courses */}
      {tab === 'courses' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#2C3E50]">My Courses <span className="text-gray-400 font-normal">({mine.length})</span></h2>
            <button onClick={() => setShowBuilder(true)} className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-full shadow flex items-center gap-2 transition text-sm">
              <PlusCircle size={15} /> New Course
            </button>
          </div>
          {mine.length === 0 ? (
            <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-16 text-center">
              <p className="text-gray-400 font-bold text-lg">No courses yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mine.map(c => (
                <motion.div key={c.id} whileHover={{ y: -4 }} className="bg-white border-4 border-teal-300 rounded-3xl overflow-hidden shadow-md flex flex-col">
                  <div className="relative aspect-video overflow-hidden">
                    <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 font-black text-sm px-2.5 py-1 rounded-full shadow text-white bg-orange-500">{c.price === 0 ? 'FREE' : `$${c.price.toFixed(2)}`}</div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-[#2C3E50] leading-snug mb-2">{c.title}</h3>
                      <p className="text-xs text-gray-400 line-clamp-2">{c.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t-2 border-gray-100 flex items-center justify-between text-sm font-bold">
                      <span className="flex items-center gap-1 text-gray-400"><Users size={13} /> {c.totalStudents}</span>
                      <span className="flex items-center gap-1 text-yellow-500"><Star size={13} fill="currentColor" />{c.rating > 0 ? c.rating.toFixed(1) : 'New'}</span>
                      <span className="flex items-center gap-1 text-teal-600"><BookOpen size={13} /> {c.lessons.length}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border-4 border-teal-400 rounded-3xl p-7 shadow-md">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-5 flex items-center gap-2"><Edit3 className="text-teal-500" /> Public Profile</h2>
            <div className="flex flex-col gap-4">
              <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-4 flex items-center gap-4">
                <span className="text-5xl">{instructor.avatar}</span>
                <div>
                  <p className="font-black text-xl text-[#2C3E50]">{instructor.name}</p>
                  <p className="text-sm text-gray-500">{instructor.speciality}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{instructor.email}</p>
                </div>
              </div>
              <div className="bg-gray-50 border-2 border-gray-200 rounded-2xl p-4">
                <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Bio</p>
                <p className="text-sm text-gray-700 font-medium">{instructor.bio}</p>
              </div>
              {instructor.verified ? (
                <div className="bg-teal-50 border-2 border-teal-300 p-3 rounded-2xl flex items-center gap-2 text-teal-700 font-bold text-sm">
                  <ShieldCheck size={18} /> ✅ Verified Instructor
                </div>
              ) : (
                <div className="bg-yellow-50 border-2 border-yellow-300 p-3 rounded-2xl text-yellow-700 font-bold text-sm">
                  ⏳ Pending verification — we'll review your first course.
                </div>
              )}
            </div>
          </div>
          <div className="bg-white border-4 border-orange-400 rounded-3xl p-7 shadow-md">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-5 flex items-center gap-2"><Sparkles className="text-orange-500" /> Tips for Success</h2>
            <ul className="space-y-3 text-sm font-medium text-gray-600">
              {['🎥 Keep lessons under 25 mins — kids have short attention spans!', '🔊 Clear audio matters more than perfect video quality.', '✏️ Draw slowly and narrate every single step.', '🌈 Use bright colours and exciting language.', '📸 Tell kids to snap photos and post on the Art Wall!', '⭐ 5-star ratings get you to the Featured section!', '💡 Series of 3–5 lessons perform better than single videos.'].map(tip => (
                <li key={tip} className="bg-orange-50 border border-orange-100 rounded-xl p-3">{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showBuilder && <CourseBuilder instructor={instructor} onClose={() => setShowBuilder(false)} />}
      </AnimatePresence>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Entry
// ─────────────────────────────────────────────────────────────────────────────
export const InstructorDashboard: React.FC = () => {
  const { instructors, activeInstructorId, userMode } = useAppContext();
  const [authed, setAuthed] = useState(userMode === 'instructor' && !!activeInstructorId);
  const instructor = instructors.find(i => i.id === activeInstructorId);
  if (!authed || !instructor) return <Auth onSuccess={() => setAuthed(true)} />;
  return <Dashboard instructor={instructor} />;
};
