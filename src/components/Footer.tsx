import React from 'react';
import { Microscope, Heart, ArrowUp, GraduationCap, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onOpenDatabaseModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDatabaseModal }) => {
  const { currentUser, openAuthModal } = useAuth();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminPortalClick = () => {
    if (currentUser) {
      if (onOpenDatabaseModal) onOpenDatabaseModal();
    } else {
      openAuthModal();
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <Microscope className="w-5 h-5" />
              </div>
              <span className="font-heading font-extrabold text-lg text-white">
                SIBITO
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed max-w-md">
              Singida Biology Teachers' Organization (SIBITO) &bull; Empowering educators, fostering scientific innovation, and elevating biology education across secondary schools in Singida, Tanzania.
            </p>
            <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-emerald-400 text-[11px]">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              <span>Pioneer: Masdony / Mkimbii Secondary School</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-white uppercase text-[11px] tracking-wider">
              Quick Navigation
            </h4>
            <ul className="space-y-1.5">
              <li><a href="#hero" className="hover:text-emerald-400 transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-emerald-400 transition-colors">About SIBITO</a></li>
              <li><a href="#programs" className="hover:text-emerald-400 transition-colors">Key Initiatives</a></li>
              <li><a href="#labs" className="hover:text-emerald-400 transition-colors">Practical Lab Guide</a></li>
              <li><a href="#resources" className="hover:text-emerald-400 transition-colors">Resource Hub</a></li>
              <li><a href="#quiz" className="hover:text-emerald-400 transition-colors">Practice Quiz</a></li>
              <li><a href="#events" className="hover:text-emerald-400 transition-colors">Upcoming Events</a></li>
              <li><a href="#contact" className="hover:text-emerald-400 transition-colors">Contact &amp; Join</a></li>
            </ul>
          </div>

          {/* Regional Districts */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-white uppercase text-[11px] tracking-wider">
              Singida Districts
            </h4>
            <ul className="space-y-1 text-slate-500">
              <li>Singida MC</li>
              <li>Singida DC</li>
              <li>Iramba District</li>
              <li>Manyoni District</li>
              <li>Itigi District</li>
              <li>Mkalama District</li>
              <li>Ikungi District</li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <p className="text-slate-500">
              &copy; {new Date().getFullYear()} Singida Biology Teachers' Organization (SIBITO). All Rights Reserved.
            </p>
            <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 text-[10px] font-mono font-medium">
              v1.0.0 Initial Release
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDatabaseModal && (
              <button
                onClick={handleAdminPortalClick}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-800/60 transition-all cursor-pointer font-bold"
                title="Admin Portal & Live DB (Sign In Required)"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Admin Portal &amp; Live DB</span>
              </button>
            )}

            <button
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 transition-all cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
