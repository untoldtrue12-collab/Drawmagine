import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DoodleMascot } from './DoodleMascot';
import { useAppContext } from '../context/AppContext';
import { Check, ChevronRight, ChevronLeft, User, Mail, Lock, Smile, Sparkles, Star } from 'lucide-react';

// ── Constants ─────────────────────────────────────────────────────────────────

const AVATARS = ['🦁', '🦄', '🦊', '🐼', '🦉', '🦖', '🐝', '🐨', '🐸', '🐯', '🦋', '🐲'];

const TOPICS = [
  { id: 'Animals',     emoji: '🐾', label: 'Cute Animals',     bg: 'bg-teal-50',    ring: 'ring-teal-400',    border: 'border-teal-300'    },
  { id: 'Characters',  emoji: '🦸', label: 'Cool Characters',  bg: 'bg-blue-50',    ring: 'ring-blue-400',    border: 'border-blue-300'    },
  { id: 'Cartoons',    emoji: '🤪', label: 'Funny Cartoons',   bg: 'bg-yellow-50',  ring: 'ring-yellow-400',  border: 'border-yellow-300'  },
  { id: 'Fantasy',     emoji: '🪄', label: 'Magic & Fantasy',  bg: 'bg-purple-50',  ring: 'ring-purple-400',  border: 'border-purple-300'  },
  { id: 'Nature',      emoji: '🌸', label: 'Beautiful Nature', bg: 'bg-green-50',   ring: 'ring-green-400',   border: 'border-green-300'   },
  { id: 'Superheroes', emoji: '⚡', label: 'Superheroes',      bg: 'bg-red-50',     ring: 'ring-red-400',     border: 'border-red-300'     },
  { id: 'Scenes',      emoji: '🏙️', label: 'Cool Scenes',     bg: 'bg-orange-50',  ring: 'ring-orange-400',  border: 'border-orange-300'  },
];

const DRAW_STYLES = [
  { id: 'Pencil',   emoji: '✏️', label: 'Pencil & Pen'     },
  { id: 'Markers',  emoji: '🖍️', label: 'Markers & Crayons' },
  { id: 'Paint',    emoji: '🎨', label: 'Paint & Watercolour' },
  { id: 'Digital',  emoji: '💻', label: 'Digital / Tablet'   },
  { id: 'Any',      emoji: '🌈', label: 'I try everything!'  },
];

const LEVELS = [
  { id: 'Just starting', emoji: '🌱', label: 'Just starting out', sub: 'I barely pick up a pencil' },
  { id: 'Some practice', emoji: '🎯', label: 'Some practice',     sub: 'I draw sometimes for fun'  },
  { id: 'Pretty good',   emoji: '🌟', label: 'Pretty good!',      sub: 'People compliment my art'  },
];

// ── Step Progress Bar ─────────────────────────────────────────────────────────

const Steps: React.FC<{ current: number; total: number; labels: string[] }> = ({ current, total, labels }) => (
  <div className="flex items-center gap-1 justify-center mb-8">
    {Array.from({ length: total }).map((_, i) => (
      <React.Fragment key={i}>
        <div className={`flex flex-col items-center`}>
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all duration-300
            ${i < current ? 'bg-teal-500 border-teal-500 text-white' : i === current ? 'bg-orange-500 border-orange-500 text-white scale-110 shadow-lg' : 'bg-white border-gray-300 text-gray-400'}`}>
            {i < current ? <Check size={16} /> : i + 1}
          </div>
          <span className={`text-[10px] font-bold mt-1 hidden sm:block ${i === current ? 'text-orange-600' : 'text-gray-400'}`}>{labels[i]}</span>
        </div>
        {i < total - 1 && <div className={`flex-1 h-1 rounded-full mx-1 transition-all duration-500 ${i < current ? 'bg-teal-400' : 'bg-gray-200'}`} />}
      </React.Fragment>
    ))}
  </div>
);

// ── Main Onboarding ───────────────────────────────────────────────────────────

interface ChildDraft {
  id?: string;
  name: string;
  age: string;
  avatar: string;
  interests: string[];
  drawingStyle: string;
  experienceLevel: string;
}

const BLANK_CHILD: ChildDraft = { name: '', age: '', avatar: '🦁', interests: [], drawingStyle: '', experienceLevel: '' };

export const Onboarding: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const { addChild, setUserMode, setParentAccount, setActiveChildId } = useAppContext();

  // Global step: 0=parent, 1=add children list, 2=child survey loop, 3=done
  const [globalStep, setGlobalStep] = useState(0);

  // Parent
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPass, setParentPass] = useState('');
  const [parentConfirm, setParentConfirm] = useState('');
  const [parentErr, setParentErr] = useState('');

  // Children roster
  const [childDrafts, setChildDrafts] = useState<ChildDraft[]>([{ ...BLANK_CHILD }]);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newAvatar, setNewAvatar] = useState('🦁');
  const [rosterErr, setRosterErr] = useState('');

  // Survey state (per child)
  const [surveyChildIdx, setSurveyChildIdx] = useState(0);
  const [surveyStep, setSurveyStep] = useState(0); // 0=interests 1=style 2=level
  const [currentInterests, setCurrentInterests] = useState<string[]>([]);
  const [currentStyle, setCurrentStyle] = useState('');
  const [currentLevel, setCurrentLevel] = useState('');
  const [savedChildIds, setSavedChildIds] = useState<string[]>([]);

  const STEP_LABELS = ['Parent Account', 'Add Kids', 'Personalize', 'All Done!'];

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleParentNext = () => {
    if (!parentName.trim()) { setParentErr('Please enter your name.'); return; }
    if (!parentEmail.includes('@')) { setParentErr('Please enter a valid email.'); return; }
    if (parentPass.length < 6) { setParentErr('Password must be at least 6 characters.'); return; }
    if (parentPass !== parentConfirm) { setParentErr('Passwords do not match!'); return; }
    setParentErr('');
    setParentAccount({ email: parentEmail.trim(), name: parentName.trim(), password: parentPass });
    setGlobalStep(1);
  };

  const addDraft = () => {
    if (!newName.trim()) { setRosterErr('Give this artist a name!'); return; }
    if (!newAge || parseInt(newAge) < 3 || parseInt(newAge) > 17) { setRosterErr('Age must be between 3 and 17.'); return; }
    setChildDrafts(prev => [...prev.filter(d => d.name), { name: newName.trim(), age: newAge, avatar: newAvatar, interests: [], drawingStyle: '', experienceLevel: '' }]);
    setNewName(''); setNewAge(''); setNewAvatar('🦁'); setRosterErr('');
  };

  const removeDraft = (i: number) => setChildDrafts(prev => prev.filter((_, idx) => idx !== i));

  const startSurveys = () => {
    const valid = childDrafts.filter(d => d.name && d.age);
    if (valid.length === 0) { setRosterErr('Add at least one child!'); return; }
    setChildDrafts(valid);
    setSurveyChildIdx(0);
    setSurveyStep(0);
    setCurrentInterests([]); setCurrentStyle(''); setCurrentLevel('');
    setGlobalStep(2);
  };

  const toggleInterest = (id: string) => setCurrentInterests(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const surveyNext = () => {
    if (surveyStep === 0 && currentInterests.length === 0) return;
    if (surveyStep === 1 && !currentStyle) return;
    if (surveyStep < 2) { setSurveyStep(s => s + 1); return; }

    // Save this child
    const draft = childDrafts[surveyChildIdx];
    const childId = addChild({
      id: 'child_' + Math.random().toString(36).slice(2),
      name: draft.name,
      age: parseInt(draft.age),
      avatar: draft.avatar,
      interests: currentInterests,
      drawingStyle: currentStyle,
      experienceLevel: currentLevel,
    });
    const newIds = [...savedChildIds, childId];
    setSavedChildIds(newIds);

    const nextIdx = surveyChildIdx + 1;
    if (nextIdx < childDrafts.length) {
      setSurveyChildIdx(nextIdx);
      setSurveyStep(0);
      setCurrentInterests([]); setCurrentStyle(''); setCurrentLevel('');
    } else {
      // All done — activate first child
      if (newIds.length > 0) setActiveChildId(newIds[0]);
      setUserMode('parent');
      setGlobalStep(3);
    }
  };

  const currentDraft = childDrafts[surveyChildIdx];

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-teal-50 flex flex-col items-center justify-center px-4 py-12">
      {/* Floating doodles */}
      <div className="fixed top-10 left-6 text-5xl opacity-10 animate-bounce pointer-events-none">✏️</div>
      <div className="fixed top-32 right-8 text-5xl opacity-10 animate-pulse pointer-events-none">🎨</div>
      <div className="fixed bottom-20 left-1/4 text-6xl opacity-10 animate-spin pointer-events-none select-none" style={{ animationDuration: '8s' }}>🌈</div>

      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-[#2C3E50]">✏️ Draw<span className="text-orange-500">magine</span></h1>
          <p className="text-gray-500 font-medium mt-1">The creative drawing world for kids</p>
        </div>

        <Steps current={globalStep} total={4} labels={STEP_LABELS} />

        <AnimatePresence mode="wait">

          {/* ── STEP 0 : Parent Account ─────────────────────────────────── */}
          {globalStep === 0 && (
            <motion.div key="parent" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-white border-4 border-orange-300 rounded-3xl p-8 shadow-2xl"
            >
              <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                <DoodleMascot message="Hi! I'm Doodle 🖊️ Let's set up your family's creative space!" />
              </div>

              <h2 className="text-2xl font-black text-[#2C3E50] mb-1 flex items-center gap-2">
                <User className="text-orange-500" /> Create Parent Account
              </h2>
              <p className="text-gray-500 text-sm mb-6 font-medium">You'll manage your kids' profiles, approve course purchases, and keep everything safe.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-1">Your Name</label>
                  <input value={parentName} onChange={e => setParentName(e.target.value)} placeholder="e.g. Jamie Smith"
                    className="w-full px-4 py-3 rounded-2xl border-4 border-gray-200 focus:border-orange-400 outline-none font-medium text-base transition" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-1 flex items-center gap-1"><Mail size={14} /> Email Address</label>
                  <input type="email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} placeholder="parent@email.com"
                    className="w-full px-4 py-3 rounded-2xl border-4 border-gray-200 focus:border-orange-400 outline-none font-medium text-base transition" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-1 flex items-center gap-1"><Lock size={14} /> Password</label>
                    <input type="password" value={parentPass} onChange={e => setParentPass(e.target.value)} placeholder="Min. 6 characters"
                      className="w-full px-4 py-3 rounded-2xl border-4 border-gray-200 focus:border-orange-400 outline-none font-medium text-base transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-1">Confirm Password</label>
                    <input type="password" value={parentConfirm} onChange={e => setParentConfirm(e.target.value)} placeholder="Repeat password"
                      className="w-full px-4 py-3 rounded-2xl border-4 border-gray-200 focus:border-orange-400 outline-none font-medium text-base transition" />
                  </div>
                </div>

                {parentErr && <p className="text-red-500 font-bold text-sm bg-red-50 border-2 border-red-200 rounded-xl px-4 py-2">{parentErr}</p>}

                <button onClick={handleParentNext}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition transform hover:scale-[1.02] flex items-center justify-center gap-2">
                  Next — Add My Kids <ChevronRight />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 1 : Add Children Roster ────────────────────────────── */}
          {globalStep === 1 && (
            <motion.div key="roster" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="bg-white border-4 border-teal-300 rounded-3xl p-8 shadow-2xl space-y-6"
            >
              <div>
                <h2 className="text-2xl font-black text-[#2C3E50] mb-1">👨‍👩‍👧‍👦 Add Your Little Artists</h2>
                <p className="text-gray-500 text-sm font-medium">Each child gets their own personalised profile. You can add more later from the Parent Dashboard.</p>
              </div>

              {/* Existing drafts */}
              {childDrafts.filter(d => d.name).length > 0 && (
                <div className="space-y-2">
                  {childDrafts.filter(d => d.name).map((d, i) => (
                    <div key={i} className="flex items-center justify-between bg-teal-50 border-2 border-teal-200 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{d.avatar}</span>
                        <div>
                          <p className="font-bold text-[#2C3E50]">{d.name}</p>
                          <p className="text-xs text-gray-500">Age {d.age}</p>
                        </div>
                      </div>
                      <button onClick={() => removeDraft(i)} className="text-red-400 hover:text-red-600 font-bold text-xl transition">✕</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add child form */}
              <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-[#2C3E50] text-base">+ Add Another Artist</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Name</label>
                    <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Child's name"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-orange-200 focus:border-orange-400 outline-none font-medium text-sm transition" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Age</label>
                    <input type="number" min={3} max={17} value={newAge} onChange={e => setNewAge(e.target.value)} placeholder="3–17"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-orange-200 focus:border-orange-400 outline-none font-medium text-sm transition" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-2">Pick an Avatar</label>
                  <div className="flex flex-wrap gap-2">
                    {AVATARS.map(a => (
                      <button key={a} type="button" onClick={() => setNewAvatar(a)}
                        className={`text-2xl w-10 h-10 rounded-xl transition ${newAvatar === a ? 'bg-orange-400 scale-110 shadow-md' : 'bg-white border-2 border-gray-200 hover:border-orange-300'}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={addDraft} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2">
                  + Add to Family
                </button>
              </div>

              {rosterErr && <p className="text-red-500 font-bold text-sm bg-red-50 border-2 border-red-200 rounded-xl px-4 py-2">{rosterErr}</p>}

              <div className="flex gap-3">
                <button onClick={() => setGlobalStep(0)} className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl flex items-center gap-2 transition">
                  <ChevronLeft size={18} /> Back
                </button>
                <button onClick={startSurveys} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-black text-lg py-4 rounded-2xl shadow-xl transition flex items-center justify-center gap-2">
                  Personalise Each Kid <ChevronRight />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2 : Child Survey (loop per child) ──────────────────── */}
          {globalStep === 2 && currentDraft && (
            <motion.div key={`survey-${surveyChildIdx}-${surveyStep}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
              className="bg-white border-4 border-purple-300 rounded-3xl p-8 shadow-2xl space-y-6"
            >
              {/* Child header */}
              <div className="flex items-center gap-4 bg-purple-50 border-2 border-purple-200 rounded-2xl p-4">
                <span className="text-5xl">{currentDraft.avatar}</span>
                <div>
                  <p className="font-black text-xl text-[#2C3E50]">{currentDraft.name}'s Survey</p>
                  <p className="text-sm text-purple-600 font-medium">Age {currentDraft.age} · Child {surveyChildIdx + 1} of {childDrafts.length}</p>
                </div>
                <div className="ml-auto flex gap-1">
                  {[0, 1, 2].map(s => (
                    <div key={s} className={`w-3 h-3 rounded-full transition ${s <= surveyStep ? 'bg-purple-500' : 'bg-gray-200'}`} />
                  ))}
                </div>
              </div>

              {/* Sub-step 0: Interests */}
              {surveyStep === 0 && (
                <div>
                  <h2 className="text-xl font-black text-[#2C3E50] mb-1 flex items-center gap-2">
                    <Sparkles className="text-yellow-500" /> What does {currentDraft.name} love to draw?
                  </h2>
                  <p className="text-sm text-gray-500 mb-5 font-medium">Pick as many as you like — we'll match courses to these!</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {TOPICS.map(t => {
                      const sel = currentInterests.includes(t.id);
                      return (
                        <button key={t.id} onClick={() => toggleInterest(t.id)}
                          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 font-bold text-sm transition-all ${t.bg} ${t.border}
                            ${sel ? `ring-4 ${t.ring} scale-105 shadow-md` : 'hover:scale-105 opacity-80'}`}>
                          <span className="text-3xl">{t.emoji}</span>
                          <span className="text-center leading-tight text-[#2C3E50]">{t.label}</span>
                          {sel && <Check size={16} className="text-green-600 bg-green-100 rounded-full p-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                  {currentInterests.length === 0 && (
                    <p className="text-center text-orange-500 font-bold text-sm mt-3">Pick at least one! 👆</p>
                  )}
                </div>
              )}

              {/* Sub-step 1: Drawing Style */}
              {surveyStep === 1 && (
                <div>
                  <h2 className="text-xl font-black text-[#2C3E50] mb-1 flex items-center gap-2">
                    <Smile className="text-orange-500" /> How does {currentDraft.name} like to draw?
                  </h2>
                  <p className="text-sm text-gray-500 mb-5 font-medium">This helps us suggest the best tools and techniques!</p>
                  <div className="space-y-3">
                    {DRAW_STYLES.map(s => (
                      <button key={s.id} onClick={() => setCurrentStyle(s.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 font-bold transition-all
                          ${currentStyle === s.id ? 'bg-orange-400 border-orange-500 text-white scale-[1.02] shadow-md' : 'bg-white border-gray-200 text-[#2C3E50] hover:border-orange-300'}`}>
                        <span className="text-3xl">{s.emoji}</span>
                        <span>{s.label}</span>
                        {currentStyle === s.id && <Check size={20} className="ml-auto" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-step 2: Experience Level */}
              {surveyStep === 2 && (
                <div>
                  <h2 className="text-xl font-black text-[#2C3E50] mb-1 flex items-center gap-2">
                    <Star className="text-yellow-500 fill-yellow-400" /> How experienced is {currentDraft.name}?
                  </h2>
                  <p className="text-sm text-gray-500 mb-5 font-medium">Be honest — there's no wrong answer! It just helps us pick the right starting point.</p>
                  <div className="space-y-4">
                    {LEVELS.map(l => (
                      <button key={l.id} onClick={() => setCurrentLevel(l.id)}
                        className={`w-full flex items-start gap-4 p-5 rounded-2xl border-2 font-bold transition-all
                          ${currentLevel === l.id ? 'bg-teal-500 border-teal-600 text-white scale-[1.02] shadow-md' : 'bg-white border-gray-200 text-[#2C3E50] hover:border-teal-300'}`}>
                        <span className="text-3xl mt-0.5">{l.emoji}</span>
                        <div className="text-left">
                          <p className="font-black text-base">{l.label}</p>
                          <p className={`text-sm font-medium ${currentLevel === l.id ? 'text-white/80' : 'text-gray-400'}`}>{l.sub}</p>
                        </div>
                        {currentLevel === l.id && <Check size={22} className="ml-auto mt-1" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Next / Done button */}
              <button
                onClick={surveyNext}
                disabled={(surveyStep === 0 && currentInterests.length === 0) || (surveyStep === 1 && !currentStyle) || (surveyStep === 2 && !currentLevel)}
                className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black text-lg py-4 rounded-2xl shadow-xl transition flex items-center justify-center gap-2"
              >
                {surveyStep < 2 ? <><ChevronRight /> Next Question</> : surveyChildIdx < childDrafts.length - 1 ? <>Next Artist <ChevronRight /></> : <>🎉 All Done!</>}
              </button>
            </motion.div>
          )}

          {/* ── STEP 3 : All Done ────────────────────────────────────────── */}
          {globalStep === 3 && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-white border-4 border-yellow-400 rounded-3xl p-8 shadow-2xl text-center space-y-6"
            >
              <div className="flex justify-center">
                <DoodleMascot message="You're all set! Welcome to Drawmagine! 🎨" expression="excited" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-[#2C3E50] mb-2">Family is Ready! 🎉</h2>
                <p className="text-gray-600 font-medium">Your account is set up, your little artists have personalised profiles, and we've already picked some courses for them!</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { icon: '🎓', text: 'Browse Courses' },
                  { icon: '🖼️', text: 'Art Wall Ready' },
                  { icon: '🏆', text: 'Challenges Active' },
                  { icon: '⭐', text: '50 Welcome Points' },
                  { icon: '🛡️', text: 'Safe Mode Available' },
                  { icon: '👨‍👩‍👧', text: 'Switch Profiles' },
                ].map(item => (
                  <div key={item.icon} className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-3 flex items-center gap-2">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="font-bold text-sm text-[#2C3E50]">{item.text}</span>
                  </div>
                ))}
              </div>
              <button onClick={onFinish} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-xl py-5 rounded-2xl shadow-xl transition transform hover:scale-[1.02] flex items-center justify-center gap-2">
                Enter Drawmagine! ✏️
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
