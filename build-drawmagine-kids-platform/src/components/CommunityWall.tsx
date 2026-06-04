import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Post } from '../context/AppContext';
import { Award, Star, ShieldAlert, Camera, ImagePlus, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Reaction config ───────────────────────────────────────────────────────────
type ReactionKey = 'love' | 'fire' | 'magical' | 'impressive' | 'keepGrowing';

const REACTIONS: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'love',        emoji: '❤️',  label: 'Love It'     },
  { key: 'fire',        emoji: '🔥',  label: 'Fire'        },
  { key: 'magical',     emoji: '🪄',  label: 'Magical'     },
  { key: 'impressive',  emoji: '🤩',  label: 'Amazing'     },
  { key: 'keepGrowing', emoji: '🌱',  label: 'Keep Growing'},
];

// ── Upload Modal ──────────────────────────────────────────────────────────────
const UploadModal: React.FC<{
  isChallenge: boolean;
  onClose: () => void;
  onSubmit: (title: string, caption: string, image: string) => void;
}> = ({ isChallenge, onClose, onSubmit }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please pick an image file!'); return; }
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setError('');
  };

  const handleSubmit = () => {
    if (!preview) { setError('Please add a photo of your drawing first! 📸'); return; }
    if (!title.trim()) { setError('Give your masterpiece a cool title!'); return; }
    onSubmit(title.trim(), caption.trim(), preview);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.88, opacity: 0 }}
        className="bg-[#FFFDF0] border-4 border-teal-400 rounded-3xl shadow-2xl w-full max-w-lg p-6 flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-[#2C3E50] flex items-center gap-2">
            {isChallenge ? '🚀 Challenge Entry' : '🖼️ Share Your Art'}
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition">
            <X size={18} />
          </button>
        </div>

        {/* Photo picker */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`relative aspect-video rounded-2xl border-4 border-dashed cursor-pointer flex flex-col items-center justify-center gap-3 transition overflow-hidden
            ${preview ? 'border-teal-400 bg-teal-50' : 'border-orange-300 bg-orange-50 hover:border-orange-500 hover:bg-orange-100'}`}
        >
          {preview ? (
            <>
              <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
              <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm text-xs font-bold px-2 py-1 rounded-lg border border-teal-200 flex items-center gap-1">
                <ImagePlus size={12} /> Tap to change
              </div>
            </>
          ) : (
            <>
              <Camera size={40} className="text-orange-400" />
              <p className="font-bold text-orange-600 text-center px-4">
                Tap here to snap a photo of your drawing<br />
                <span className="text-sm font-medium text-gray-500">or pick from your camera roll 📸</span>
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        {/* Title */}
        <div>
          <label className="block font-bold text-[#2C3E50] mb-1 text-sm">Give it a cool title! ✨</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. My Dragon Eating Pizza"
            maxLength={60}
            className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none text-base font-medium transition"
          />
        </div>

        {/* Caption */}
        <div>
          <label className="block font-bold text-[#2C3E50] mb-1 text-sm">Say something about it (optional)</label>
          <textarea
            value={caption}
            onChange={e => setCaption(e.target.value)}
            placeholder="e.g. I used round shapes from Teacher Sarah's lesson!"
            maxLength={150}
            rows={2}
            className="w-full px-4 py-3 rounded-2xl border-4 border-orange-200 focus:border-orange-400 outline-none text-sm font-medium transition resize-none"
          />
        </div>

        {error && (
          <p className="bg-red-50 border-2 border-red-200 text-red-600 font-bold text-sm rounded-xl px-4 py-2">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold text-lg py-3.5 rounded-2xl shadow-md flex items-center justify-center gap-2 transition transform hover:scale-[1.02]"
        >
          <Send size={18} /> Post My Art!
        </button>
      </motion.div>
    </div>
  );
};

// ── Post Card ─────────────────────────────────────────────────────────────────
const PostCard: React.FC<{ post: Post }> = ({ post }) => {
  const { reactToPost, reportPost, activeChildId } = useAppContext();
  const [reported, setReported] = useState(post.isReported);

  const handleReport = () => {
    reportPost(post.id);
    setReported(true);
  };

  if (reported) {
    return (
      <div className="bg-gray-100 border-4 border-gray-200 rounded-3xl p-6 text-center text-gray-400 font-bold">
        🚩 This post was reported and is being reviewed.
      </div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border-4 border-teal-400 rounded-3xl shadow-lg overflow-hidden flex flex-col"
    >
      {/* Author header */}
      <div className="flex items-center justify-between px-4 py-3 bg-teal-50 border-b-2 border-teal-100">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl">{post.avatar}</span>
          <div>
            <p className="font-bold text-[#2C3E50] leading-none">{post.childName}</p>
            <p className="text-xs text-gray-400 mt-0.5">{post.date}</p>
          </div>
        </div>
        {post.isChallenge && (
          <span className="bg-orange-400 text-white text-xs font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <Star size={11} fill="white" /> Challenge
          </span>
        )}
      </div>

      {/* Art photo */}
      <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: '4/3' }}>
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover hover:scale-105 transition duration-500 cursor-zoom-in"
          onClick={() => {}}
        />
        {/* tap-to-expand hint */}
        <div className="absolute bottom-2 right-2 bg-black/40 text-white text-[10px] font-bold px-2 py-1 rounded-lg backdrop-blur-sm pointer-events-none">
          Tap to expand
        </div>
      </div>

      {/* Title & caption */}
      <div className="px-4 pt-3 pb-1">
        <h3 className="font-black text-[#2C3E50] text-lg leading-tight">{post.title}</h3>
        {post.caption && (
          <p className="text-gray-500 text-sm mt-1 font-medium leading-snug">{post.caption}</p>
        )}
      </div>

      {/* Reactions */}
      <div className="px-4 pb-3 pt-2">
        <div className="flex flex-wrap gap-1.5 bg-yellow-50 p-2 rounded-2xl border-2 border-yellow-100">
          {REACTIONS.map(({ key, emoji, label }) => {
            const count = post.reactions[key];
            const isActive = post.myReaction === key;
            return (
              <button
                key={key}
                onClick={() => reactToPost(post.id, key)}
                disabled={!activeChildId}
                title={label}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border-2 font-bold text-sm transition
                  ${isActive
                    ? 'bg-orange-400 border-orange-500 text-white scale-105 shadow-sm'
                    : 'bg-white border-gray-200 hover:border-orange-400 hover:bg-orange-50 text-[#2C3E50] disabled:opacity-50'}`}
              >
                <span>{emoji}</span>
                <span className="text-xs">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end mt-2">
          <button
            onClick={handleReport}
            className="text-gray-300 hover:text-red-400 flex items-center gap-1 text-xs font-bold transition"
          >
            <ShieldAlert size={13} /> Report
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ── Expanded image viewer ─────────────────────────────────────────────────────
const ImageExpanded: React.FC<{ src: string; onClose: () => void }> = ({ src, onClose }) => (
  <div
    className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
    onClick={onClose}
  >
    <img src={src} alt="expanded" className="max-w-full max-h-full rounded-2xl object-contain shadow-2xl" />
    <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white font-bold text-xl transition">✕</button>
  </div>
);

// ── Main page ─────────────────────────────────────────────────────────────────
export const CommunityWall: React.FC = () => {
  const { posts, addPost, activeChallenge, activeChildId } = useAppContext();
  const [filter, setFilter] = useState<'all' | 'challenge' | 'personal'>('all');
  const [showUpload, setShowUpload] = useState(false);
  const [uploadMode, setUploadMode] = useState<'art' | 'challenge'>('art');
  const [expandedImg, setExpandedImg] = useState<string | null>(null);

  const filteredPosts = posts.filter(p => {
    if (filter === 'challenge') return p.isChallenge;
    if (filter === 'personal') return !p.isChallenge;
    return true;
  });

  const openUpload = (mode: 'art' | 'challenge') => {
    if (!activeChildId) { alert('Select your kid profile first!'); return; }
    setUploadMode(mode);
    setShowUpload(true);
  };

  const handleSubmit = (title: string, caption: string, image: string) => {
    addPost(title, caption, image, uploadMode === 'challenge');
    setShowUpload(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* ── Challenge Banner ─────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-orange-400 via-yellow-400 to-teal-400 p-1 rounded-3xl mb-10 shadow-xl">
        <div className="bg-white rounded-[22px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <span className="bg-orange-500 text-white text-xs font-extrabold px-3 py-1 rounded-full inline-flex items-center gap-1 mb-3 shadow">
              <Award size={14} /> Weekly Drawing Challenge
            </span>
            <h2 className="text-3xl font-black text-[#2C3E50] mb-1">{activeChallenge.title}</h2>
            <p className="text-gray-600 text-base font-medium leading-relaxed">{activeChallenge.description}</p>
            <p className="text-sm font-bold text-orange-500 mt-2">⏰ Ends: {activeChallenge.deadline}</p>
          </div>
          <button
            onClick={() => openUpload('challenge')}
            className="shrink-0 bg-[#2C3E50] hover:bg-[#1a252f] text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-lg transition transform hover:scale-105 flex items-center gap-2"
          >
            <Camera size={20} /> Submit My Drawing
          </button>
        </div>
      </div>

      {/* ── Toolbar ──────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex gap-2">
          {(['all', 'challenge', 'personal'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 font-bold rounded-full transition text-sm
                ${filter === f
                  ? f === 'challenge' ? 'bg-orange-500 text-white' : f === 'personal' ? 'bg-teal-500 text-white' : 'bg-[#2C3E50] text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
            >
              {f === 'all' && '🖼️ All Art'}
              {f === 'challenge' && '🏆 Challenge Entries'}
              {f === 'personal' && '🎨 Practice Posts'}
            </button>
          ))}
        </div>

        <button
          onClick={() => openUpload('art')}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-full shadow-md transition flex items-center gap-2"
        >
          <ImagePlus size={16} /> Post My Art
        </button>
      </div>

      {/* ── Info banner for photo uploads ────────────────────────────────── */}
      <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-2xl flex items-center gap-3">
        <span className="text-3xl">📸</span>
        <p className="text-sm font-medium text-yellow-800">
          <strong>How to share:</strong> Draw on paper, take a photo with your phone or tablet, then tap <strong>"Post My Art"</strong> to upload it to the wall!
        </p>
      </div>

      {/* ── Posts grid ───────────────────────────────────────────────────── */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-4 border-dashed border-gray-200 flex flex-col items-center gap-3">
          <span className="text-6xl">🤫</span>
          <p className="text-xl font-bold text-gray-400">No artwork here yet. Be the first!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal
            isChallenge={uploadMode === 'challenge'}
            onClose={() => setShowUpload(false)}
            onSubmit={handleSubmit}
          />
        )}
      </AnimatePresence>

      {expandedImg && <ImageExpanded src={expandedImg} onClose={() => setExpandedImg(null)} />}
    </div>
  );
};
