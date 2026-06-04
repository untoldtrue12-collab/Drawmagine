import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Sparkles, Flame, Award, Palette } from 'lucide-react';
import { motion } from 'framer-motion';

const SHOP_ITEMS = [
  { id: 's1', name: 'Cool Orange Border', cost: 100, icon: '🟠', category: 'Profile Border' },
  { id: 's2', name: 'Rainbow Border',     cost: 200, icon: '🌈', category: 'Profile Border' },
  { id: 's3', name: 'Neon Pink Username', cost: 150, icon: '💜', category: 'Username Color' },
  { id: 's4', name: 'Teal Username',      cost: 150, icon: '🩵', category: 'Username Color' },
  { id: 's5', name: 'Secret Dragon Avatar', cost: 300, icon: '🐲', category: 'Avatar' },
  { id: 's6', name: 'Galaxy Avatar',      cost: 250, icon: '🌌', category: 'Avatar' },
];

const BADGE_CATALOGUE = [
  { name: 'First Post',          emoji: '🖼️', how: 'Post your first drawing',         color: 'bg-teal-100 border-teal-300'   },
  { name: 'Course Starter',      emoji: '📚', how: 'Enroll in your first course',      color: 'bg-blue-100 border-blue-300'   },
  { name: 'Course Graduate',     emoji: '🎓', how: 'Complete all lessons in a course', color: 'bg-orange-100 border-orange-300' },
  { name: 'Challenge Contender', emoji: '🏆', how: 'Submit to the weekly challenge',   color: 'bg-yellow-100 border-yellow-300' },
  { name: 'Top Creator',         emoji: '⭐', how: 'Get 10+ reactions on a post',      color: 'bg-purple-100 border-purple-300' },
];

export const RewardsShop: React.FC = () => {
  const { children, activeChildId, spendPoints, addPoints } = useAppContext();
  const child = children.find(c => c.id === activeChildId);

  const handleBuy = (item: typeof SHOP_ITEMS[0]) => {
    if (!child) { alert('Select a child profile first!'); return; }
    if (child.points < item.cost) { alert(`You need ${item.cost - child.points} more points! Keep drawing! 🎨`); return; }
    const ok = spendPoints(child.id, item.cost, `🛍️ Bought: ${item.name}`);
    if (ok) { alert(`🎉 Unlocked "${item.name}"! Check your profile to equip it!`); }
  };

  // Daily login bonus (simulated)
  const handleDailyBonus = () => {
    if (!child) { alert('Select a profile first!'); return; }
    addPoints(child.id, 10, '☀️ Daily login bonus');
    alert(`+10 points added! Come back tomorrow for more! 🌟`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl p-8 text-white mb-10 shadow-2xl relative overflow-hidden">
        <div className="absolute right-8 top-4 text-7xl opacity-10 font-black">⭐</div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black mb-2 flex items-center gap-2"><Sparkles /> Rewards Hub</h1>
          <p className="text-white/80 font-medium text-lg">Earn points, collect badges, unlock cool stuff for your profile!</p>
          {child && (
            <div className="mt-5 flex items-center gap-4 flex-wrap">
              <div className="bg-white/20 border border-white/30 px-5 py-3 rounded-2xl flex items-center gap-2 font-bold">
                <Sparkles size={18} className="text-yellow-200" /> {child.points} Points
              </div>
              <div className="bg-white/20 border border-white/30 px-5 py-3 rounded-2xl flex items-center gap-2 font-bold">
                <Flame size={18} className="text-orange-200" /> {child.streak} Day Streak
              </div>
              <button onClick={handleDailyBonus}
                className="bg-white text-orange-600 font-bold px-5 py-3 rounded-2xl shadow-md hover:bg-orange-50 transition flex items-center gap-2">
                ☀️ Claim Daily Bonus
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* Points Ways */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border-4 border-teal-300 rounded-3xl p-6 shadow-md">
            <h2 className="font-black text-[#2C3E50] text-xl mb-5 flex items-center gap-2"><Sparkles className="text-yellow-500" />How to Earn</h2>
            <div className="space-y-3">
              {[
                { icon: '📚', action: 'Complete a lesson',     pts: '+lesson pts' },
                { icon: '🖼️', action: 'Post artwork',          pts: '+20 pts' },
                { icon: '🏆', action: 'Enter a challenge',     pts: '+30 pts' },
                { icon: '❤️', action: 'Receive reactions',     pts: '+1 pts each' },
                { icon: '☀️', action: 'Daily login',           pts: '+10 pts' },
                { icon: '🎓', action: 'Complete full course',  pts: 'Badge + bonus' },
              ].map(item => (
                <div key={item.action} className="flex items-center justify-between p-3 bg-teal-50 border border-teal-100 rounded-xl">
                  <span className="flex items-center gap-2 font-medium text-sm text-[#2C3E50]">
                    <span className="text-xl">{item.icon}</span> {item.action}
                  </span>
                  <span className="font-black text-teal-600 text-sm bg-teal-100 px-2 py-0.5 rounded-lg">{item.pts}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Badge catalogue */}
          <div className="bg-white border-4 border-yellow-300 rounded-3xl p-6 shadow-md">
            <h2 className="font-black text-[#2C3E50] text-xl mb-5 flex items-center gap-2"><Award className="text-yellow-500" />All Badges</h2>
            <div className="space-y-3">
              {BADGE_CATALOGUE.map(badge => {
                const earned = child?.badges.includes(badge.name);
                return (
                  <div key={badge.name} className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition ${earned ? badge.color : 'bg-gray-50 border-gray-200 opacity-60 grayscale'}`}>
                    <span className="text-2xl">{badge.emoji}</span>
                    <div>
                      <p className="font-bold text-sm text-[#2C3E50]">{badge.name}</p>
                      <p className="text-xs text-gray-500">{badge.how}</p>
                    </div>
                    {earned && <span className="ml-auto text-[10px] bg-green-200 text-green-700 font-bold px-1.5 py-0.5 rounded shrink-0">EARNED</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Shop */}
        <div className="lg:col-span-2">
          <h2 className="font-black text-[#2C3E50] text-2xl mb-6 flex items-center gap-2">
            <Palette className="text-orange-500" /> Points Shop
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {SHOP_ITEMS.map(item => {
              const canAfford = (child?.points ?? 0) >= item.cost;
              return (
                <motion.div whileHover={{ y: -3 }} key={item.id}
                  className={`bg-white border-4 rounded-3xl p-6 shadow-md flex flex-col items-center text-center gap-4 transition ${canAfford ? 'border-orange-300 hover:border-orange-500' : 'border-gray-200 opacity-70'}`}>
                  <span className="text-6xl bg-orange-50 p-4 rounded-2xl border-2 border-orange-100">{item.icon}</span>
                  <div>
                    <p className="font-black text-[#2C3E50] text-lg">{item.name}</p>
                    <span className="text-xs bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded-full">{item.category}</span>
                  </div>
                  <button onClick={() => handleBuy(item)} disabled={!child}
                    className={`w-full py-3 rounded-2xl font-bold text-sm transition shadow-md flex items-center justify-center gap-2
                      ${canAfford && child ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                    <Sparkles size={15} /> {item.cost} Points
                    {!canAfford && child && <span className="text-[11px] opacity-75">(need {item.cost - (child?.points ?? 0)} more)</span>}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
