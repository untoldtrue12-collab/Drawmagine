import React, { useState } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { LandingPage } from './components/LandingPage';
import { Onboarding } from './components/Onboarding';
import { LearningPage } from './components/LearningPage';
import { CommunityWall } from './components/CommunityWall';
import { Marketplace } from './components/Marketplace';
import { RewardsShop } from './components/RewardsShop';
import { ProfilePage } from './components/ProfilePage';
import { ParentDashboard } from './components/ParentDashboard';
import { SafetyCenter } from './components/SafetyCenter';
import { InstructorDashboard } from './components/InstructorDashboard';
import { Shield, Award, Users, ShoppingBag, BookOpen, Menu, X, Video, Lock, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type View = 'home' | 'onboarding' | 'learning' | 'community' | 'marketplace' | 'rewards' | 'profile' | 'safety' | 'parent-dashboard' | 'instructor';

/* ─────────────────────────────────────────────────────────────────────────────
   Password Gate Modal — appears when trying to enter Parent Dashboard
───────────────────────────────────────────────────────────────────────────── */
const PasswordGate: React.FC<{
  correctPassword: string;
  onSuccess: () => void;
  onCancel: () => void;
}> = ({ correctPassword, onSuccess, onCancel }) => {
  const [input, setInput] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = () => {
    if (input === correctPassword) {
      onSuccess();
    } else {
      setError('Incorrect password. Try again!');
      setAttempts(a => a + 1);
      setInput('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        className="bg-white border-4 border-[#2C3E50] rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#2C3E50] text-white px-6 py-5 text-center">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-white/20">
            <Lock size={28} className="text-yellow-300" />
          </div>
          <h2 className="text-xl font-black">Parent Access</h2>
          <p className="text-sm opacity-70 font-medium mt-1">Enter your password to continue</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-1.5">Your Password</label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                value={input}
                onChange={e => { setInput(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="Enter parent password..."
                autoFocus
                className="w-full px-4 py-3 pr-12 rounded-2xl border-4 border-gray-200 focus:border-[#2C3E50] outline-none font-medium text-base transition"
              />
              <button
                type="button"
                onClick={() => setShow(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-bold text-sm
                ${attempts >= 3 ? 'bg-orange-50 border-orange-300 text-orange-600' : 'bg-red-50 border-red-200 text-red-600'}`}
            >
              {attempts >= 3 ? '🤔' : '❌'} {error}
              {attempts >= 3 && <span className="block text-xs font-medium mt-0.5">Hint: it's the password you set during sign-up.</span>}
            </motion.div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!input}
              className="flex-1 py-3 bg-[#2C3E50] hover:bg-[#1a252f] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <Lock size={16} /> Unlock
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   Main App Content
───────────────────────────────────────────────────────────────────────────── */
const AppContent: React.FC = () => {
  const { userMode, setUserMode, children, activeChildId, setActiveChildId, allowMarketplace, parentAccount } = useAppContext();
  const [view, setView] = useState<View>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPasswordGate, setShowPasswordGate] = useState(false);

  const activeChild = children.find(c => c.id === activeChildId);
  const isParent = userMode === 'parent';
  const isChild = userMode === 'child';
  const isInstructor = userMode === 'instructor';
  const showNav = userMode !== 'landing' && view !== 'onboarding';

  const nav = (v: View) => { setView(v); setMenuOpen(false); };

  const goChild = () => {
    setUserMode('child');
    if (!activeChildId && children.length > 0) setActiveChildId(children[0].id);
    nav('learning');
  };

  // Parent button triggers password gate instead of direct access
  const tryGoParent = () => {
    if (parentAccount?.password) {
      setShowPasswordGate(true);
    } else {
      // No password set yet (e.g. demo mode) — go directly
      setUserMode('parent');
      nav('parent-dashboard');
    }
  };

  const onPasswordSuccess = () => {
    setShowPasswordGate(false);
    setUserMode('parent');
    nav('parent-dashboard');
  };

  const goInstructor = () => { setUserMode('instructor'); nav('instructor'); };

  const navItems = [
    { id: 'learning'    as View, label: 'Art Trails', icon: BookOpen  },
    { id: 'community'   as View, label: 'Art Wall',   icon: Users     },
    ...(allowMarketplace ? [{ id: 'marketplace' as View, label: 'Market', icon: ShoppingBag }] : []),
    { id: 'rewards'     as View, label: 'Rewards',    icon: Award     },
    { id: 'safety'      as View, label: 'Safety',     icon: Shield    },
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF0] flex flex-col">

      {/* ── Top Nav ─────────────────────────────────────────────────────── */}
      <header className="bg-white border-b-4 border-orange-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">

          <button onClick={() => nav('home')} className="flex items-center gap-2 text-2xl font-black text-[#2C3E50] hover:scale-105 transition shrink-0">
            <span className="text-3xl bg-orange-100 p-2 rounded-xl border-2 border-orange-400">✏️</span>
            <span className="hidden sm:inline">Draw<span className="text-orange-500">magine</span></span>
          </button>

          {showNav && (
            <nav className="hidden md:flex items-center gap-1 font-bold text-sm flex-1 justify-center">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => nav(item.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition
                      ${view === item.id ? 'bg-orange-500 text-white shadow' : 'hover:bg-orange-50 hover:text-orange-600 text-gray-600'}`}>
                    <Icon size={16} />{item.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {view !== 'onboarding' && (
              <>
                {isChild && activeChild && (
                  <button onClick={() => nav('profile')}
                    className={`flex items-center gap-2 bg-teal-50 border-2 ${activeChild.profileBorder} px-3 py-1.5 rounded-full hover:bg-teal-100 transition shadow-sm`}>
                    <span className="text-xl">{activeChild.avatar}</span>
                    <span className={`font-bold text-sm ${activeChild.usernameColor}`}>{activeChild.name}</span>
                  </button>
                )}
                <div className="flex bg-gray-100 p-1 rounded-2xl border-2 border-gray-200 text-xs font-black gap-0.5">
                  <button onClick={goChild}
                    className={`px-3 py-1.5 rounded-xl transition ${isChild ? 'bg-teal-500 text-white shadow' : 'text-gray-500 hover:text-teal-600'}`}>
                    🎨 Kid
                  </button>
                  <button onClick={tryGoParent}
                    className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${isParent ? 'bg-[#2C3E50] text-white shadow' : 'text-gray-500 hover:text-[#2C3E50]'}`}>
                    <Lock size={11} /> Parent
                  </button>
                  <button onClick={goInstructor}
                    className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${isInstructor ? 'bg-orange-500 text-white shadow' : 'text-gray-500 hover:text-orange-500'}`}>
                    <Video size={11} /> Teach
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            {isChild && activeChild && (
              <button onClick={() => nav('profile')} className="text-2xl">{activeChild.avatar}</button>
            )}
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-xl bg-orange-50 border-2 border-orange-200 text-orange-600">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Drawer ────────────────────────────────────────────────── */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-black/40 backdrop-blur-sm top-20" onClick={() => setMenuOpen(false)}>
          <div className="absolute right-0 top-0 w-72 bg-[#FFFDF0] h-full border-l-4 border-orange-200 shadow-2xl p-6 overflow-y-auto flex flex-col gap-6" onClick={e => e.stopPropagation()}>
            {showNav && (
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Navigate</p>
                {navItems.map(item => {
                  const Icon = item.icon;
                  return (
                    <button key={item.id} onClick={() => nav(item.id)}
                      className={`w-full flex items-center gap-3 font-bold px-4 py-3 rounded-2xl transition
                        ${view === item.id ? 'bg-orange-500 text-white' : 'bg-white hover:bg-orange-50 text-gray-700'}`}>
                      <Icon size={18} />{item.label}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mode</p>
              <button onClick={goChild} className={`w-full text-left font-bold px-4 py-3 rounded-2xl transition ${isChild ? 'bg-teal-500 text-white' : 'bg-white text-gray-700'}`}>🎨 Kid Mode</button>
              <button onClick={tryGoParent} className={`w-full text-left font-bold px-4 py-3 rounded-2xl flex items-center gap-2 transition ${isParent ? 'bg-[#2C3E50] text-white' : 'bg-white text-gray-700'}`}>
                <Lock size={16} /> Parent Dashboard
              </button>
              <button onClick={goInstructor} className={`w-full text-left font-bold px-4 py-3 rounded-2xl flex items-center gap-2 transition ${isInstructor ? 'bg-orange-500 text-white' : 'bg-white text-gray-700'}`}>
                <Video size={16} /> Instructor Studio
              </button>
            </div>
            {isChild && children.length > 1 && (
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Switch Artist</p>
                {children.map(c => (
                  <button key={c.id} onClick={() => { setActiveChildId(c.id); nav('learning'); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold border-2 transition ${activeChildId === c.id ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-gray-200 bg-white text-gray-700'}`}>
                    <span className="text-2xl">{c.avatar}</span><span>{c.name}</span>
                    <span className="ml-auto text-xs text-gray-400">Lv.{c.level}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <main className="flex-1 pb-16">
        {view === 'home'             && <LandingPage onViewChange={v => nav(v as View)} />}
        {view === 'onboarding'       && <Onboarding onFinish={() => nav('learning')} />}
        {view === 'learning'         && <LearningPage />}
        {view === 'community'        && <CommunityWall />}
        {view === 'marketplace'      && <Marketplace />}
        {view === 'rewards'          && <RewardsShop />}
        {view === 'profile'          && <ProfilePage />}
        {view === 'safety'           && <SafetyCenter />}
        {view === 'parent-dashboard' && <ParentDashboard />}
        {view === 'instructor'       && <InstructorDashboard />}
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-[#2C3E50] text-gray-300 py-10 border-t-8 border-yellow-400 text-center text-sm">
        <div className="max-w-4xl mx-auto px-4 flex flex-col items-center gap-4">
          <p className="font-bold text-xl text-white">Imagine It. Draw It. Share It. ✨</p>
          <div className="flex flex-wrap justify-center gap-6 font-medium">
            <button onClick={() => nav('home')}       className="hover:text-orange-400 transition">Home</button>
            <button onClick={() => nav('learning')}   className="hover:text-orange-400 transition">Learn</button>
            <button onClick={() => nav('community')}  className="hover:text-orange-400 transition">Art Wall</button>
            <button onClick={() => nav('safety')}     className="hover:text-orange-400 transition">Safety</button>
            <button onClick={tryGoParent}             className="hover:text-orange-400 transition flex items-center gap-1"><Lock size={14} /> Parent Zone</button>
            <button onClick={goInstructor}            className="hover:text-orange-400 transition flex items-center gap-1"><Video size={14} /> Teach Here</button>
          </div>
          <p className="opacity-40 text-xs mt-2">© 2026 Drawmagine — A safe creative space for kids</p>
        </div>
      </footer>

      {/* ── Password Gate ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPasswordGate && parentAccount && (
          <PasswordGate
            correctPassword={parentAccount.password}
            onSuccess={onPasswordSuccess}
            onCancel={() => setShowPasswordGate(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
