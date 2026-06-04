import React from 'react';
import { ShieldCheck, Heart, AlertTriangle, Eye, Lock } from 'lucide-react';
import { DoodleMascot } from './DoodleMascot';

export const SafetyCenter: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-center mb-8">
        <DoodleMascot message="Your safety is my number #1 rule! Let's keep things fun and kind." expression="happy" />
      </div>

      <div className="bg-white border-4 border-[#2C3E50] rounded-3xl p-8 shadow-xl mb-8">
        <h1 className="text-3xl font-extrabold text-[#2C3E50] mb-6 flex items-center gap-2">
          <ShieldCheck className="text-green-500 w-8 h-8" /> Welcome to the Safety Center
        </h1>

        <p className="text-gray-600 font-medium text-lg leading-relaxed mb-6">
          Drawmagine is built from the ground up to provide a safe, respectful environment for little artists to practice and showcase their abilities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-teal-50 border-2 border-teal-200 p-6 rounded-2xl">
            <h3 className="text-xl font-bold text-[#2C3E50] mb-3 flex items-center gap-2">
              <Heart className="text-teal-500 fill-teal-100" /> Community Rules
            </h3>
            <ul className="space-y-3 text-gray-700 font-medium text-sm">
              <li className="flex items-start gap-2">✨ <span className="pt-0.5">Be supportive & encourage others!</span></li>
              <li className="flex items-start gap-2">✨ <span className="pt-0.5">Only post your own drawings.</span></li>
              <li className="flex items-start gap-2">✨ <span className="pt-0.5">Use kind comments (no bullying).</span></li>
              <li className="flex items-start gap-2">✨ <span className="pt-0.5">Do not share your real name, phone, or address.</span></li>
            </ul>
          </div>

          <div className="bg-orange-50 border-2 border-orange-200 p-6 rounded-2xl">
            <h3 className="text-xl font-bold text-[#2C3E50] mb-3 flex items-center gap-2">
              <AlertTriangle className="text-orange-500" /> Automated Safety
            </h3>
            <ul className="space-y-3 text-gray-700 font-medium text-sm">
              <li className="flex items-start gap-2">🛡️ <span className="pt-0.5">Image auto-scans check for proper themes.</span></li>
              <li className="flex items-start gap-2">🛡️ <span className="pt-0.5">Word restrictions on usernames.</span></li>
              <li className="flex items-start gap-2">🛡️ <span className="pt-0.5">1-click user Reporting alerts moderators.</span></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Parent Guide */}
        <div className="bg-white border-4 border-yellow-400 p-6 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-4 flex items-center gap-2">
            <Lock className="text-yellow-500" /> Parent Protections
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            Activate restrictions directly. Our dashboard covers multiple layers of peace of mind.
          </p>
          <div className="space-y-3 bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-sm font-semibold text-[#2C3E50]">
            <p className="flex items-center gap-2"><Eye className="text-teal-500" /> Toggle Safe Mode for high security</p>
            <p className="flex items-center gap-2">💳 Approvals needed for transactions</p>
          </div>
        </div>

        {/* Support Link */}
        <div className="bg-[#2C3E50] text-white p-6 rounded-3xl shadow-lg flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Need Direct Support?</h2>
            <p className="opacity-80 text-sm leading-relaxed mb-4">
              We respond to support questions in standard business hours. Report malicious content anytime.
            </p>
          </div>
          <button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl shadow transition">
            Contact Safety Team
          </button>
        </div>
      </div>
    </div>
  );
};
