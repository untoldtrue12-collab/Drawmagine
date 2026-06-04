import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Shield, Eye, EyeOff, ShoppingBag, CheckCircle, XCircle, BarChart2, Plus, Sparkles, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const AVATARS = ['🦁', '🦄', '🦊', '🐼', '🦉', '🦖', '🐝', '🐨', '🐸', '🐯', '🦋', '🐲'];

export const ParentDashboard: React.FC = () => {
  const {
    children, addChild, setActiveChildId,
    safeMode, setSafeMode,
    allowMarketplace, setAllowMarketplace,
    pendingPurchases, approveEnroll, denyEnroll,
    courses, pointHistory,
    parentAccount,
  } = useAppContext();

  const [tab, setTab] = useState<'family' | 'approvals' | 'activity' | 'add'>('family');
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newAvatar, setNewAvatar] = useState('🦁');
  const [addErr, setAddErr] = useState('');
  const [addedSuccess, setAddedSuccess] = useState('');

  const handleAddChild = () => {
    if (!newName.trim()) { setAddErr('Enter a name!'); return; }
    if (!newAge || parseInt(newAge) < 3 || parseInt(newAge) > 17) { setAddErr('Age must be 3–17.'); return; }
    const id = addChild({
      id: 'child_' + Math.random().toString(36).slice(2),
      name: newName.trim(),
      age: parseInt(newAge),
      avatar: newAvatar,
      interests: [],
      drawingStyle: 'Any',
      experienceLevel: 'Just starting',
    });
    setActiveChildId(id);
    setAddedSuccess(`🎉 ${newName} was added to the family! They can complete their interests survey in their profile.`);
    setNewName(''); setNewAge(''); setNewAvatar('🦁'); setAddErr('');
    setTab('family');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="bg-gradient-to-r from-[#2C3E50] to-[#34495e] text-white rounded-3xl p-7 shadow-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2"><Shield size={28} /> Parent Dashboard</h1>
          <p className="opacity-70 font-medium mt-1">Manage your family's Drawmagine experience, {parentAccount?.name ?? 'Parent'}.</p>
        </div>
        <div className="flex items-center gap-3">
          {[
            { label: 'Artists', value: children.length, icon: '👨‍👩‍👧' },
            { label: 'Pending', value: pendingPurchases.length, icon: '⏳' },
          ].map(s => (
            <div key={s.label} className="bg-white/10 border border-white/20 px-5 py-3 rounded-2xl text-center">
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs opacity-70 font-bold">{s.icon} {s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex flex-wrap gap-2 mb-8">
        {([
          { id: 'family', label: '👨‍👩‍👧 Family' },
          { id: 'approvals', label: `⏳ Approvals ${pendingPurchases.length > 0 ? `(${pendingPurchases.length})` : ''}` },
          { id: 'activity', label: '📊 Activity' },
          { id: 'add', label: '➕ Add Child' },
        ] as const).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 rounded-full font-bold text-sm transition
              ${tab === t.id ? 'bg-orange-500 text-white shadow-md' : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-orange-300'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Family Tab ─────────────────────────────────────────────────────── */}
      {tab === 'family' && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border-4 border-teal-300 p-5 rounded-3xl shadow-md">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-[#2C3E50] text-lg flex items-center gap-2">
                  {safeMode ? <EyeOff className="text-red-500" /> : <Eye className="text-teal-500" />} Safe Mode
                </h3>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${safeMode ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                  {safeMode ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium mb-4">Hides all pending/reported posts and limits to fully verified content.</p>
              <button onClick={() => setSafeMode(!safeMode)}
                className={`w-full py-2.5 rounded-xl font-bold text-white transition ${safeMode ? 'bg-red-500 hover:bg-red-600' : 'bg-teal-500 hover:bg-teal-600'}`}>
                {safeMode ? 'Turn Off Safe Mode' : 'Enable Safe Mode'}
              </button>
            </div>
            <div className="bg-white border-4 border-orange-300 p-5 rounded-3xl shadow-md">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-[#2C3E50] text-lg flex items-center gap-2">
                  <ShoppingBag className="text-orange-500" /> Marketplace
                </h3>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${allowMarketplace ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                  {allowMarketplace ? 'Visible' : 'Hidden'}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium mb-4">Paid course purchases always require your approval regardless of this setting.</p>
              <button onClick={() => setAllowMarketplace(!allowMarketplace)}
                className={`w-full py-2.5 rounded-xl font-bold text-white transition ${allowMarketplace ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-400 hover:bg-gray-500'}`}>
                {allowMarketplace ? 'Hide Marketplace' : 'Show Marketplace'}
              </button>
            </div>
          </div>

          {/* Kids list */}
          <div>
            <h2 className="text-xl font-bold text-[#2C3E50] mb-4 flex items-center gap-2">
              <CheckCircle className="text-teal-500" /> Your Little Artists
            </h2>
            {children.length === 0 ? (
              <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-12 text-center">
                <p className="text-gray-400 font-bold text-lg">No kids added yet. Go to "Add Child" to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {children.map(child => {
                  const enrolledCount = child.enrolledCourses.length;
                  const completedLessons = child.completedLessons.length;
                  return (
                    <motion.div whileHover={{ y: -2 }} key={child.id}
                      className="bg-white border-4 border-gray-200 hover:border-teal-400 rounded-3xl p-5 shadow-md transition cursor-pointer"
                      onClick={() => setActiveChildId(child.id)}>
                      <div className="flex items-center gap-4 mb-4">
                        <span className={`text-5xl p-2 rounded-2xl bg-gray-50 border-4 ${child.profileBorder}`}>{child.avatar}</span>
                        <div>
                          <h3 className={`text-xl font-black ${child.usernameColor}`}>{child.name}</h3>
                          <p className="text-xs text-gray-500 font-bold">Age {child.age} • Level {child.level}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {child.interests.slice(0, 3).map(i => (
                              <span key={i} className="text-[10px] bg-teal-100 text-teal-700 font-bold px-1.5 py-0.5 rounded">{i}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-2">
                          <p className="text-lg font-black text-yellow-600">{child.points}</p>
                          <p className="text-[10px] text-gray-500 font-bold">Points</p>
                        </div>
                        <div className="bg-orange-50 border border-orange-200 rounded-xl p-2">
                          <p className="text-lg font-black text-orange-600">{enrolledCount}</p>
                          <p className="text-[10px] text-gray-500 font-bold">Courses</p>
                        </div>
                        <div className="bg-teal-50 border border-teal-200 rounded-xl p-2">
                          <p className="text-lg font-black text-teal-600">{completedLessons}</p>
                          <p className="text-[10px] text-gray-500 font-bold">Lessons</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Approvals Tab ──────────────────────────────────────────────────── */}
      {tab === 'approvals' && (
        <div>
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-2 flex items-center gap-2">
            📨 Course Purchase Requests
          </h2>
          <p className="text-gray-500 font-medium text-sm mb-6">Your children sent these requests. Review the course, then pay & approve to unlock it for them.</p>

          {pendingPurchases.length === 0 ? (
            <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-16 text-center">
              <p className="text-5xl mb-3">✅</p>
              <p className="text-xl font-bold text-gray-400">No pending requests right now!</p>
              <p className="text-sm text-gray-400 font-medium mt-1">When your child requests a paid course, it shows up here.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {pendingPurchases.map(req => {
                const course = courses.find(c => c.id === req.courseId);
                const lessonCount = course?.lessons.length ?? 0;
                const totalMins = course?.lessons.reduce((s, l) => s + parseInt(l.duration || '0'), 0) ?? 0;
                const totalPts = course?.lessons.reduce((s, l) => s + l.points, 0) ?? 0;
                return (
                  <motion.div
                    key={req.courseId + req.childId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border-4 border-orange-300 rounded-3xl shadow-lg overflow-hidden"
                  >
                    {/* Request header */}
                    <div className="bg-orange-50 border-b-2 border-orange-200 px-5 py-3 flex items-center gap-2">
                      <span className="text-xl">📨</span>
                      <span className="font-bold text-orange-700 text-sm">
                        <strong>{req.childName}</strong> wants this course!
                      </span>
                    </div>

                    <div className="p-5 flex flex-col md:flex-row items-start gap-5">
                      {/* Course info */}
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        {course && (
                          <img src={course.thumbnail} alt={course.title} className="w-28 h-20 object-cover rounded-xl border-2 border-gray-200 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <h4 className="font-black text-[#2C3E50] text-lg leading-tight">{req.title}</h4>
                          {course && (
                            <p className="text-xs text-gray-500 font-medium mt-1 line-clamp-2">{course.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {course && <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{course.instructorAvatar} {course.instructorName}</span>}
                            <span className="text-[10px] font-bold bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">{lessonCount} lessons</span>
                            <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{totalMins} min</span>
                            <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">+{totalPts} pts for {req.childName}</span>
                          </div>
                        </div>
                      </div>

                      {/* Price & Actions */}
                      <div className="flex flex-col items-end gap-3 shrink-0 w-full md:w-auto">
                        <div className="text-right">
                          <p className="text-3xl font-black text-[#2C3E50]">${req.price.toFixed(2)}</p>
                          <p className="text-xs text-gray-400 font-medium">one-time payment</p>
                        </div>
                        <div className="flex gap-3 w-full md:w-auto">
                          <button onClick={() => denyEnroll(req.courseId, req.childId)}
                            className="flex-1 md:flex-none px-4 py-3 bg-red-50 hover:bg-red-100 border-2 border-red-300 text-red-600 font-bold rounded-xl flex items-center justify-center gap-1.5 transition text-sm">
                            <XCircle size={16} /> Deny
                          </button>
                          <button onClick={() => approveEnroll(req.courseId, req.childId)}
                            className="flex-1 md:flex-none px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-lg transition text-sm">
                            <CheckCircle size={18} /> Pay & Approve ${req.price.toFixed(2)}
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium text-right">🔒 Secure payment · Instant access for {req.childName}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Activity Tab ───────────────────────────────────────────────────── */}
      {tab === 'activity' && (
        <div>
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-6 flex items-center gap-2">
            <BarChart2 className="text-teal-500" /> Recent Points Activity
          </h2>
          {pointHistory.length === 0 ? (
            <div className="bg-white border-4 border-dashed border-gray-200 rounded-3xl py-16 text-center">
              <p className="text-xl font-bold text-gray-400">No activity yet — start some lessons!</p>
            </div>
          ) : (
            <div className="bg-white border-4 border-gray-200 rounded-3xl overflow-hidden shadow-md">
              <div className="divide-y-2 divide-gray-100 max-h-[500px] overflow-y-auto">
                {pointHistory.map(tx => {
                  const child = children.find(c => c.id === tx.childId);
                  return (
                    <div key={tx.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{child?.avatar ?? '👤'}</span>
                        <div>
                          <p className="font-bold text-[#2C3E50] text-sm">{child?.name ?? 'Unknown'}</p>
                          <p className="text-xs text-gray-400 font-medium">{tx.reason}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-black text-lg ${tx.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {tx.amount > 0 ? '+' : ''}{tx.amount} pts
                        </span>
                        <span className="text-xs text-gray-400 font-medium flex items-center gap-1"><Clock size={11} /> {tx.date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Add Child Tab ──────────────────────────────────────────────────── */}
      {tab === 'add' && (
        <div className="bg-white border-4 border-teal-300 rounded-3xl p-8 shadow-xl max-w-xl mx-auto">
          <h2 className="text-2xl font-black text-[#2C3E50] mb-2 flex items-center gap-2">
            <Plus className="text-teal-500" /> Add Another Artist
          </h2>
          <p className="text-gray-500 text-sm font-medium mb-6">Add another child to your family account. They can personalise their interests from their own profile.</p>

          {addedSuccess && (
            <div className="mb-5 bg-green-50 border-2 border-green-300 text-green-700 font-bold text-sm rounded-2xl px-4 py-3 flex items-center gap-2">
              <Sparkles size={16} /> {addedSuccess}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-1">Child's Name</label>
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Emma"
                  className="w-full px-3 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-1">Age (3–17)</label>
                <input type="number" min={3} max={17} value={newAge} onChange={e => setNewAge(e.target.value)} placeholder="e.g. 9"
                  className="w-full px-3 py-3 rounded-2xl border-4 border-teal-200 focus:border-teal-400 outline-none font-medium text-sm transition" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">Pick an Avatar</label>
              <div className="grid grid-cols-6 gap-2 bg-gray-50 border-2 border-gray-200 rounded-2xl p-3">
                {AVATARS.map(a => (
                  <button key={a} type="button" onClick={() => setNewAvatar(a)}
                    className={`text-3xl w-12 h-12 rounded-xl transition ${newAvatar === a ? 'bg-teal-400 border-2 border-teal-600 scale-110 shadow' : 'bg-white border-2 border-transparent hover:border-teal-200'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            {addErr && <p className="text-red-500 font-bold text-sm">{addErr}</p>}
            <button onClick={handleAddChild}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition flex items-center justify-center gap-2">
              <Plus size={20} /> Add to Family
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
