import React, { useState } from 'react';
import { Microscope, Menu, X, BookOpen, Users, Award, Sparkles, Database, UserCheck, LogIn, Home, FlaskConical, Calendar, Lightbulb, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenJoinModal: () => void;
  onOpenDatabaseModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenJoinModal,
  onOpenDatabaseModal
}) => {
  const { currentUser, memberProfile, openAuthModal, openProfileModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuTabs = [
    { id: 'home', name: 'Home & About', icon: Home, badge: null },
    { id: 'resources', name: 'Resources & Lab Vault', icon: BookOpen, badge: 'FILES' },
    { id: 'rankings', name: 'Rankings & CPD Events', icon: Award, badge: 'NEW' },
    { id: 'initiatives', name: 'Initiatives & Quiz', icon: Lightbulb, badge: 'NECTA' },
    { id: 'all', name: 'All Sections', icon: Layers, badge: null },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-white shadow-xl">
      {/* Pioneer Announcement Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-900 text-emerald-100 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs text-center font-medium flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 border-b border-emerald-700/50">
        <span className="inline-flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider text-emerald-300 font-semibold border border-emerald-500/30 shrink-0">
          <Sparkles className="w-3 h-3 text-emerald-400" /> SIBITO Pioneer
        </span>
        <span className="leading-tight">
          PIONEER OF SIBITO / MASDONY / MKIMBII SECONDARY SCHOOL &bull; SINGIDA REGION, TANZANIA
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Name */}
          <button
            onClick={() => handleTabClick('home')}
            className="flex items-center gap-3 group focus:outline-none text-left cursor-pointer"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              <Microscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-xl tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                  SIBITO
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Singida
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium hidden sm:block">
                Singida Biology Teachers' Organization
              </p>
            </div>
          </button>

          {/* Desktop Dissected Navigation Tabs */}
          <nav className="hidden xl:flex items-center gap-1.5">
            {menuTabs.map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 relative cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-300 hover:text-emerald-400 hover:bg-slate-800/80'
                  }`}
                >
                  <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                  <span>{tab.name}</span>
                  {tab.badge && (
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      isActive ? 'bg-slate-950 text-emerald-300' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action CTA & Auth Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            {onOpenDatabaseModal && (
              <button
                onClick={() => {
                  if (currentUser) {
                    onOpenDatabaseModal();
                  } else {
                    openAuthModal();
                  }
                }}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 text-xs font-bold px-3 py-2 rounded-lg transition-all cursor-pointer shadow-sm hover:border-emerald-400"
                title="Open Admin Portal & Live Firestore Database (Sign In Required)"
              >
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="hidden md:inline">Admin Portal</span>
              </button>
            )}

            {currentUser ? (
              <button
                onClick={openProfileModal}
                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-md transition-all cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-extrabold text-xs">
                  {memberProfile?.fullName?.charAt(0) || 'T'}
                </div>
                <span className="max-w-[100px] truncate hidden md:inline">{memberProfile?.fullName || 'Teacher'}</span>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 text-xs font-bold px-3 py-2 rounded-lg transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Teacher Sign In</span>
              </button>
            )}

            <button
              onClick={onOpenJoinModal}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Join SIBITO</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex xl:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Sub-header Navigation Bar for tablet/medium screens */}
      <div className="hidden lg:flex xl:hidden bg-slate-950 border-t border-slate-800 px-4 py-2 overflow-x-auto justify-center gap-2">
        {menuTabs.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-emerald-400 hover:bg-slate-900'
              }`}
            >
              <IconComp className="w-3.5 h-3.5 text-emerald-400" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">Select App View</p>
          {menuTabs.map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-200 hover:text-emerald-400 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                  <span>{tab.name}</span>
                </div>
                {tab.badge && (
                  <span className="text-[10px] font-extrabold bg-slate-950/60 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 border-t border-slate-800 space-y-2">
            {onOpenDatabaseModal && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (currentUser) {
                    onOpenDatabaseModal();
                  } else {
                    openAuthModal();
                  }
                }}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold py-3 px-4 rounded-xl cursor-pointer"
              >
                <Database className="w-4 h-4 text-emerald-400" />
                <span>Admin Portal &amp; Live Firestore Database</span>
              </button>
            )}

            {currentUser ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openProfileModal();
                }}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold py-3 px-4 rounded-xl"
              >
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>My Saved Progress &amp; Profile ({memberProfile?.fullName || 'Teacher'})</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal();
                }}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold py-3 px-4 rounded-xl"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>Teacher Sign In / Account</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenJoinModal();
              }}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all"
            >
              <Users className="w-4 h-4" />
              <span>Join SIBITO Membership</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};


