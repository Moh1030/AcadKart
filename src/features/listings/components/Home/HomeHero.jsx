import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import LazyImage from '@/components/ui/LazyImage';

export default function HomeHero({ user, activeListingsCount }) {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/40 via-white to-[#fcfbfe] py-20 md:py-28 border-b border-gray-100/60">
      {/* Animated Background Mesh & Blobs */}
      <div className="absolute top-0 right-0 -translate-y-16 translate-x-16 w-[450px] h-[450px] rounded-full bg-indigo-200/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 translate-y-16 w-[350px] h-[350px] rounded-full bg-violet-200/25 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
        {/* Left Column: Headline & Action CTAs */}
        <div className="lg:col-span-7 max-w-2xl text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-indigo-50 text-indigo-700 border border-indigo-100 mb-6 shadow-xs"
          >
            {user ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Welcome back, {user.name}!
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Verified Student Marketplace
              </>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl text-gray-900 mb-6 font-extrabold tracking-tight leading-[1.08]"
          >
            Buy & sell with students on{' '}
            <span className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-500 bg-clip-text text-transparent">
              Acadkart
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-body-lg text-gray-600 mb-8 max-w-xl leading-relaxed"
          >
            Textbooks, electronics, furniture, and more — all from verified students near you. Safe, local, and student-friendly.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap gap-4 mb-10"
          >
            <button
              onClick={() => navigate('/sell')}
              className="inline-flex items-center justify-center gap-2.5 bg-indigo-600 text-white font-semibold rounded-full px-7 py-3.5 text-body-lg transition-all duration-300 hover:bg-indigo-700 shadow-md shadow-indigo-500/20 hover:-translate-y-0.5 active:scale-98"
            >
              <Plus className="w-5 h-5" />
              Post an Ad
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('recent-listings');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center gap-2 bg-white text-gray-800 font-semibold rounded-full px-7 py-3.5 text-body-lg border border-gray-200 shadow-xs transition-all duration-300 hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5 active:scale-98"
            >
              Explore Listings
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </button>
          </motion.div>

          {/* Quick Stats Banner */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center gap-6 pt-4 border-t border-gray-100/80 text-body-sm text-gray-600 font-medium"
          >
            <div>
              <span className="font-display font-bold text-gray-900 text-lg block">{activeListingsCount}+</span>
              <span className="text-xs text-gray-500">Active Listings</span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
              <span className="font-display font-bold text-gray-900 text-lg block">500+</span>
              <span className="text-xs text-gray-500">Verified Students</span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div>
              <span className="font-display font-bold text-gray-900 text-lg block">12</span>
              <span className="text-xs text-gray-500">Categories</span>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Hero Graphic Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:col-span-5 hidden lg:block relative"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-300/30 to-purple-300/20 rounded-[2.5rem] blur-2xl transform rotate-3 scale-95 pointer-events-none" />

          <div className="relative p-3 bg-white/90 backdrop-blur-xl border border-gray-200/60 rounded-[2.5rem] shadow-xl shadow-indigo-500/10 overflow-hidden group">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden relative">
              <LazyImage
                src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80"
                alt="Students collaborating"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
            </div>

            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-gray-100/80 shadow-lg text-left">
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Campus Verified</p>
              </div>
              <p className="text-body-sm font-bold text-gray-900">Safe peer-to-peer trades at campus hotspots</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
