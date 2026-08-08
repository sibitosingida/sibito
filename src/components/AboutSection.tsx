import React from 'react';
import { Target, Eye, Compass, GraduationCap, MapPin, CheckCircle2, Award } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-20 bg-slate-950 text-slate-100 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider">
            <span>Discover Our Identity</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
            About SIBITO
          </h2>
          <p className="text-lg text-slate-300 font-normal leading-relaxed">
            Unifying biology teachers across Singida Region to build strong educational foundations in biological sciences and practical laboratory mastery.
          </p>
        </div>

        {/* Mission, Vision & Values Cards */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Mission Card */}
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-xl hover:border-emerald-500/40 transition-all relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/60 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-heading font-bold text-white mb-3">Our Mission</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              To enhance academic performance and standard practical training in biological sciences across Singida Region through collaborative teaching networks, resource distribution, and teacher professional development.
            </p>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Standardized Practical Pedagogy</span>
            </div>
          </div>

          {/* Vision Card */}
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-xl hover:border-teal-500/40 transition-all relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-teal-950 text-teal-400 border border-teal-800/60 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-heading font-bold text-white mb-3">Our Vision</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              To establish Singida as a leading region in science education across Tanzania and nurture future healthcare professionals, agricultural scientists, and biological research leaders.
            </p>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-xs font-medium text-teal-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Empowered Future Scientists</span>
            </div>
          </div>

          {/* Core Values Card */}
          <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-xl hover:border-cyan-500/40 transition-all relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/60 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-heading font-bold text-white mb-3">Core Values</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              Academic Excellence, Integrity, Innovation in Pedagogy, Community Collaboration, and Continuous Professional Growth.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {['Excellence', 'Integrity', 'Innovation', 'Collaboration', 'Growth'].map((val) => (
                <span key={val} className="bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium px-2.5 py-1 rounded-md">
                  {val}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Pioneer Spotlight Section */}
        <div className="mt-14 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/30">
              <Award className="w-3.5 h-3.5" /> Pioneer &amp; Institutional Recognition
            </div>
            <h3 className="text-2xl sm:text-3xl font-heading font-bold">
              Pioneer of SIBITO &bull; Mkimbii Secondary School
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Spearheaded by <strong className="text-white">Masdony</strong> and the dedicated biology faculty at <strong className="text-emerald-300">Mkimbii Secondary School</strong>, SIBITO was established to bridge practical learning gaps across Singida Region, bringing together secondary school educators to create uniform assessment standards and low-cost lab solutions.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-emerald-400" /> Singida Region, Tanzania
              </span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-4 h-4 text-emerald-400" /> Mkimbii Sec. School Science Dept.
              </span>
            </div>
          </div>

          <div className="w-full md:w-auto shrink-0 bg-slate-800/80 border border-slate-700 p-6 rounded-2xl text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Masdony / Mkimbii Sec School</p>
              <p className="text-xs text-slate-400">Founding Patron &amp; Academic Pioneer</p>
            </div>
            <a
              href="#contact"
              className="inline-block text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline pt-1"
            >
              Connect with Regional Coordinators &rarr;
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
