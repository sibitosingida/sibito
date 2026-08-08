import React, { useState } from 'react';
import { PRACTICAL_LABS, PracticalLab } from '../data/sibitoData';
import { Microscope, Beaker, Lightbulb, AlertTriangle, Check, Layers, ChevronRight, Sparkles, Filter, Bookmark, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const PracticalLabExplorer: React.FC = () => {
  const { currentUser, memberProfile, toggleSaveLab, toggleCompleteLab, openAuthModal } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeLabId, setActiveLabId] = useState<string>(PRACTICAL_LABS[0].id);

  const categories = ['All', 'Food Tests', 'Plant Physiology', 'Enzymes'];

  const filteredLabs = selectedCategory === 'All'
    ? PRACTICAL_LABS
    : PRACTICAL_LABS.filter(lab => lab.category === selectedCategory);

  const activeLab = PRACTICAL_LABS.find(lab => lab.id === activeLabId) || PRACTICAL_LABS[0];

  const isSaved = memberProfile?.savedLabs?.includes(activeLab.id);
  const isCompleted = memberProfile?.completedLabs?.includes(activeLab.id);

  return (
    <section id="labs" className="py-20 bg-slate-900 text-white relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider">
            <Microscope className="w-3.5 h-3.5" />
            <span>SIBITO Practical Guide</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
            Interactive Biology Lab Manual &amp; Low-Cost Alternatives
          </h2>
          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            Essential NECTA practical experiment protocols paired with innovative local material substitutes for secondary school laboratories in Singida Region.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Workspace Layout: Left Sidebar List + Right Main Details */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Lab List */}
          <div className="lg:col-span-4 space-y-3 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-sm max-h-[600px] overflow-y-auto">
            <div className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Select Experiment ({filteredLabs.length})</span>
              <Filter className="w-3.5 h-3.5" />
            </div>

            {filteredLabs.map((lab) => {
              const isSelected = lab.id === activeLabId;
              const labSaved = memberProfile?.savedLabs?.includes(lab.id);
              const labDone = memberProfile?.completedLabs?.includes(lab.id);

              return (
                <button
                  key={lab.id}
                  onClick={() => setActiveLabId(lab.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-gradient-to-r from-emerald-900/90 to-teal-900/90 border-emerald-500/80 text-white shadow-md'
                      : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-700/80 hover:text-white'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                      {lab.category} &bull; {lab.targetLevel}
                    </span>
                    <h4 className="text-sm font-heading font-bold line-clamp-2">
                      {lab.title}
                    </h4>
                  </div>
                  
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {labDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" title="Completed experiment" />}
                    {labSaved && <Bookmark className="w-4 h-4 text-amber-400 fill-amber-400" title="Saved lab" />}
                    <ChevronRight className={`w-5 h-5 shrink-0 transition-transform ${isSelected ? 'text-emerald-400 translate-x-1' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Lab Protocol View */}
          <div className="lg:col-span-8 bg-slate-800/90 border border-slate-700/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-6">
            
            {/* Title Header */}
            <div className="border-b border-slate-700/80 pb-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold px-3 py-0.5 rounded-full">
                    {activeLab.category}
                  </span>
                  <span className="bg-slate-700 text-slate-200 text-xs font-medium px-3 py-0.5 rounded-full">
                    {activeLab.targetLevel}
                  </span>
                </div>

                {/* Member Save & Progress Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleSaveLab(activeLab.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      isSaved
                        ? 'bg-amber-950/80 text-amber-300 border-amber-600/60'
                        : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
                    <span>{isSaved ? 'Saved' : 'Save Lab'}</span>
                  </button>

                  <button
                    onClick={() => toggleCompleteLab(activeLab.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                        : 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                  </button>
                </div>
              </div>

              <h3 className="text-2xl sm:text-3xl font-heading font-bold text-white">
                {activeLab.title}
              </h3>
              <p className="text-slate-300 text-sm italic pt-1">
                <strong className="text-emerald-400 not-italic">Aim:</strong> {activeLab.aim}
              </p>
            </div>

            {/* Reagents & Low Cost Alternatives Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Standard Reagents */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold uppercase tracking-wider">
                  <Beaker className="w-4 h-4" />
                  <span>Standard Reagents &amp; Setup</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {activeLab.standardReagents.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Low Cost Local Alternatives */}
              <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-amber-300 text-sm font-bold uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span>Low-Cost Local Alternatives</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-emerald-100">
                  {activeLab.lowCostAlternatives.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* Step-by-Step Procedure */}
            <div className="space-y-3">
              <h4 className="text-base font-heading font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Step-by-Step Procedure</span>
              </h4>
              <ol className="space-y-2.5">
                {activeLab.procedure.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 text-xs sm:text-sm text-slate-200">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Expected Observations */}
            <div className="bg-teal-950/50 border border-teal-500/40 p-4 rounded-xl space-y-1">
              <h5 className="text-xs font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-400" /> Expected Observation &amp; Conclusion
              </h5>
              <p className="text-sm text-teal-100 font-medium">
                {activeLab.expectedObservations}
              </p>
            </div>

            {/* NECTA Examination Tips */}
            <div className="bg-amber-950/40 border border-amber-500/40 p-4 rounded-xl space-y-1">
              <h5 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> NECTA Practical Marking Tip
              </h5>
              <p className="text-sm text-amber-100">
                {activeLab.nectaTips}
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
