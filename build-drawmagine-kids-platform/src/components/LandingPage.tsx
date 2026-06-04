import React from 'react';
import { useAppContext } from '../context/AppContext';
import { DoodleMascot } from './DoodleMascot';
import { Award, Play, Sparkles, ShieldCheck } from 'lucide-react';

export const LandingPage: React.FC<{ onViewChange: (view: string) => void }> = ({ onViewChange }) => {
  const { posts, courses, activeChallenge, setUserMode } = useAppContext();

  // Pick some items for the landing page
  const featuredPosts = posts.slice(0, 3);
  const hotCourses = courses.slice(0, 3);

  const startAsGuestChild = () => {
    setUserMode('child');
    onViewChange('learning');
  };

  const startOnboarding = () => {
    onViewChange('onboarding');
  };

  return (
    <div className="relative overflow-hidden">
      {/* Decorative Floating Doodle Background Elements */}
      <div className="absolute top-20 left-10 text-6xl opacity-10 animate-bounce">✏️</div>
      <div className="absolute top-40 right-20 text-5xl opacity-10 animate-pulse">🪄</div>
      <div className="absolute bottom-40 left-1/4 text-7xl opacity-10 animate-spin">🎨</div>
      <div className="absolute bottom-20 right-10 text-6xl opacity-10 animate-bounce">🧸</div>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
        <div className="flex-1 text-center md:text-left">
          <span className="bg-yellow-100 border-2 border-yellow-300 text-yellow-800 font-extrabold px-4 py-1 rounded-full text-sm inline-block mb-4 shadow-sm">
            ✨ Creativity Zone for Kids
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-[#2C3E50] mb-4 leading-tight">
            Draw<span className="text-orange-500">magine</span>
          </h1>
          <p className="text-2xl md:text-3xl font-bold text-teal-600 mb-6">
            Imagine It. Draw It. Share It.
          </p>
          <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed font-medium">
            Join a colorful world where you can learn to sketch characters, enter challenges, collect level badges, and share your visual creations safely!
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <button
              onClick={startOnboarding}
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-xl transition transform hover:scale-105 flex items-center justify-center gap-2"
            >
              Start Learning Free
            </button>
            <button
              onClick={startAsGuestChild}
              className="w-full sm:w-auto bg-teal-500 hover:bg-teal-600 text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-xl transition transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <Play fill="white" size={20} /> Watch Demos
            </button>
          </div>
        </div>

        <div className="flex-1 flex justify-center">
          <DoodleMascot message="Welcome, Creator! Grab your magic brush!" expression="excited" className="scale-110" />
        </div>
      </div>

      {/* Challenge of the week snippet */}
      <div className="bg-yellow-100 border-y-4 border-yellow-300 py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="text-5xl">🏆</span>
            <div>
              <span className="text-orange-600 font-bold text-sm block">ACTIVE DRAWING CHALLENGE</span>
              <h3 className="text-2xl font-black text-[#2C3E50]">{activeChallenge.title}</h3>
            </div>
          </div>
          <button 
            onClick={() => onViewChange('community')}
            className="bg-[#2C3E50] hover:bg-[#1a252f] text-white font-bold px-6 py-3 rounded-xl transition shadow"
          >
            Enter Now
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Featured Artwork Scrolling Feed preview */}
        <div className="mb-16">
          <h2 className="text-3xl font-black text-[#2C3E50] mb-2 flex items-center gap-2">
            <Sparkles className="text-yellow-500" /> Featured Artworks
          </h2>
          <p className="text-gray-600 font-medium mb-8">Hand-picked by our design experts this week.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredPosts.map(post => (
              <div key={post.id} className="bg-white border-4 border-orange-200 rounded-3xl overflow-hidden shadow-md flex flex-col">
                <img src={post.image} alt={post.title} className="aspect-[4/3] object-cover" />
                <div className="p-4 flex items-center justify-between bg-orange-50 border-t-2 border-orange-100">
                  <div>
                    <h4 className="font-bold text-[#2C3E50]">{post.title}</h4>
                    <p className="text-xs text-gray-500">By {post.childName}</p>
                  </div>
                  <span className="text-xl">❤️ {post.reactions.love}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* New Courses preview */}
        <div>
          <h2 className="text-3xl font-black text-[#2C3E50] mb-2 flex items-center gap-2">
            <Award className="text-teal-500" /> Popular Art Paths
          </h2>
          <p className="text-gray-600 font-medium mb-8">Guided pathways that help grow actual techniques.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hotCourses.map(course => (
              <div key={course.id} className="bg-white border-4 border-teal-400 rounded-3xl p-6 flex flex-col justify-between shadow-md">
                <div>
                  <span className="text-3xl mb-4 block">
                    {course.category === 'Cartoons' && '🤪'}
                    {course.category === 'Animals' && '🐾'}
                    {course.category === 'Fantasy' && '🪄'}
                  </span>
                  <h3 className="text-xl font-bold text-[#2C3E50] mb-2 leading-snug">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{course.description}</p>
                </div>
                <button
                  onClick={() => onViewChange('learning')}
                  className="w-full bg-teal-100 hover:bg-teal-200 text-teal-800 font-bold py-2.5 rounded-xl border border-teal-300 flex items-center justify-center gap-2 transition"
                >
                  View Stop
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trust Badge Footer Section */}
      <div className="bg-teal-600 text-white py-12 text-center">
        <div className="max-w-2xl mx-auto px-4 flex flex-col items-center">
          <ShieldCheck className="w-12 h-12 text-yellow-300 mb-4" />
          <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
             100% Secure & Kind Platform
          </h3>
          <p className="opacity-80 text-sm leading-relaxed mb-6">
            Everything submitted stays filtered. No personal tags are leaked. Parents remain completely in charge of marketplace permissions.
          </p>
          <div className="flex gap-4 font-bold text-xs uppercase tracking-wider">
            <span>🛡️ AI Scanners</span>
            <span>💬 Filtered Chats</span>
            <span>👤 No Tracking</span>
          </div>
        </div>
      </div>
    </div>
  );
};
