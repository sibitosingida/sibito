import React from 'react';
import { ShieldCheck, Award, ArrowRight, BookOpen, Microscope, GraduationCap, MapPin, Sparkles } from 'lucide-react';

interface HeroProps {
  onOpenJoinModal: () => void;
  onNavigate?: (tab: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenJoinModal, onNavigate }) => {
  return (
    <section id="hero" className="relative bg-slate-950 text-white pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden border-b border-slate-800/80">
      {/* Background Decorative Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          
          {/* Top Tag & New Event Badge */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase shadow-sm">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Singida Region Biological Science Excellence</span>
            </div>

            <button
              onClick={() => onNavigate?.('rankings')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 text-slate-950 font-black text-xs px-3.5 py-1.5 rounded-full shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform animate-pulse border border-white/50 cursor-pointer"
            >
              <span className="bg-slate-950 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                NEW
              </span>
              <span>Regional Biology Innovation Exhibition 2026 &rarr;</span>
            </button>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-extrabold text-white tracking-tight leading-[1.15]">
            Singida Biology Teachers' <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">Organization</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto">
            Empowering educators, fostering scientific innovation, and elevating biology education across secondary schools in Singida Region, Tanzania.
          </p>

          {/* Pioneer Acknowledgement Card */}
          <div className="inline-flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-slate-300 text-xs sm:text-sm max-w-xl mx-auto shadow-lg">
            <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-left">
              Founded &amp; Pioneered by <strong className="text-white">Masdony</strong> &amp; the Biology Department at <strong className="text-emerald-300">Mkimbii Secondary School</strong>.
            </p>
          </div>

          {/* Action Callouts */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate?.('home')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-base px-7 py-3.5 rounded-xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-500/40 transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Discover Our Mission</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => onNavigate?.('resources')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold text-base px-7 py-3.5 rounded-xl hover:text-white transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Microscope className="w-5 h-5 text-emerald-400" />
              <span>Explore Resources &amp; Lab Guides</span>
            </button>

            <button
              onClick={() => onNavigate?.('initiatives')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-transparent hover:bg-slate-900/80 text-slate-300 border border-slate-800 font-semibold text-base px-7 py-3.5 rounded-xl hover:text-emerald-300 transition-all cursor-pointer"
            >
              <span>NECTA Practice Quiz</span>
            </button>
          </div>

        </div>

        {/* Stats Grid */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center shadow-xl hover:border-emerald-500/40 transition-colors">
            <h3 className="text-3xl sm:text-4xl font-heading font-extrabold text-emerald-400">100+</h3>
            <p className="text-sm font-medium text-slate-300 mt-1">Active Biology Teachers</p>
            <span className="text-[11px] text-slate-400 block mt-0.5">Across 6 Districts</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center shadow-xl hover:border-emerald-500/40 transition-colors">
            <h3 className="text-3xl sm:text-4xl font-heading font-extrabold text-emerald-400">100+</h3>
            <p className="text-sm font-medium text-slate-300 mt-1">Secondary Schools</p>
            <span className="text-[11px] text-slate-400 block mt-0.5">O-Level &amp; A-Level</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center shadow-xl hover:border-emerald-500/40 transition-colors">
            <h3 className="text-3xl sm:text-4xl font-heading font-extrabold text-emerald-400">5,000+</h3>
            <p className="text-sm font-medium text-slate-300 mt-1">Students Impacted</p>
            <span className="text-[11px] text-slate-400 block mt-0.5">Practical &amp; Academic</span>
          </div>

          <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 text-center backdrop-blur-sm shadow-xl hover:border-emerald-500/40 transition-colors">
            <h3 className="text-3xl sm:text-4xl font-heading font-extrabold text-emerald-400">100%</h3>
            <p className="text-sm font-medium text-slate-300 mt-1">Commitment to Excellence</p>
            <span className="text-[11px] text-slate-400 block mt-0.5">Continuous Pedagogy</span>
          </div>
        </div>

      </div>
    </section>
  );
};
