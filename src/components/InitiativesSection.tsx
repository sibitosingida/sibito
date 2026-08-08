import React from 'react';
import { BookOpen, FlaskConical, Award, FileText, ArrowUpRight, Check } from 'lucide-react';

export const InitiativesSection: React.FC = () => {
  const initiatives = [
    {
      icon: BookOpen,
      title: 'Teacher Workshops (CPD)',
      color: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60',
      description: 'Continuous Professional Development sessions focusing on modern science pedagogy, competent-based learning, laboratory safety, and NECTA practical marking standards.',
      highlights: [
        'Modern biology teaching methodologies',
        'NECTA practical marking rubrics',
        'ICT & digital tools in science teaching'
      ]
    },
    {
      icon: FlaskConical,
      title: 'Practical Training & Alternatives',
      color: 'bg-teal-950/80 text-teal-400 border-teal-800/60',
      description: 'Hands-on laboratory training using standard chemical reagents and improvised low-cost alternative local materials for biological experiments in resource-constrained schools.',
      highlights: [
        'Local plant & fruit extracts as indicators',
        'Improvised water baths & glass substitutes',
        'Standard specimen dissection techniques'
      ]
    },
    {
      icon: Award,
      title: 'Student Contests & Symposia',
      color: 'bg-amber-950/80 text-amber-400 border-amber-800/60',
      description: 'Organizing regional biology academic symposia, inter-school quizzes, poster exhibitions, and joint regional practical mock examinations for Form 2 & Form 4 candidates.',
      highlights: [
        'Regional joint mock practical exams',
        'Inter-school biology quiz championship',
        'Student scientific research poster awards'
      ]
    },
    {
      icon: FileText,
      title: 'Resource Sharing & Bank',
      color: 'bg-indigo-950/80 text-indigo-400 border-indigo-800/60',
      description: 'Developing standardized revision manuals, schemes of work, topical revision kits, and assessment banks for O-Level (Form 1-4) & A-Level (Form 5-6) biology teachers.',
      highlights: [
        'Unified annual schemes of work',
        'Topical revision banks with marking schemes',
        'Practical manual downloads for teachers'
      ]
    }
  ];

  return (
    <section id="programs" className="py-20 bg-slate-950 text-slate-100 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider">
            <span>Our Core Programs</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
            Key Regional Initiatives
          </h2>
          <p className="text-lg text-slate-300 font-normal leading-relaxed">
            Targeted activities designed to empower both teachers and students across secondary schools in Singida Region.
          </p>
        </div>

        {/* Initiatives Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
          {initiatives.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-emerald-500/50 hover:shadow-xl transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${item.color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-heading font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Key Deliverables:</p>
                  <ul className="space-y-1.5">
                    {item.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-medium text-slate-300">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
