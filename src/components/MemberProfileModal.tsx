import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PRACTICAL_LABS, TEACHING_RESOURCES } from '../data/sibitoData';
import { AdminPortalView } from './AdminPortalModal';
import {
  X,
  UserCheck,
  Award,
  BookMarked,
  CheckCircle2,
  Building2,
  MapPin,
  LogOut,
  Flame,
  FileText,
  Sparkles,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Database
} from 'lucide-react';

export const MemberProfileModal: React.FC = () => {
  const {
    isProfileModalOpen,
    closeProfileModal,
    memberProfile,
    logout,
    toggleSaveLab,
    toggleCompleteLab
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'progress' | 'saved_labs' | 'resources' | 'admin'>('progress');

  if (!isProfileModalOpen || !memberProfile) return null;

  const savedLabItems = PRACTICAL_LABS.filter(lab => memberProfile.savedLabs?.includes(lab.id));
  const completedLabItems = PRACTICAL_LABS.filter(lab => memberProfile.completedLabs?.includes(lab.id));
  const savedResourceItems = TEACHING_RESOURCES.filter(res => memberProfile.savedResources?.includes(res.id));

  const completionPercentage = Math.round((completedLabItems.length / PRACTICAL_LABS.length) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className={`bg-slate-900 border border-slate-800 text-white rounded-3xl w-full p-5 sm:p-8 space-y-6 shadow-2xl relative max-h-[92vh] overflow-y-auto animate-in zoom-in-95 transition-all ${
        activeTab === 'admin' ? 'max-w-6xl' : 'max-w-3xl'
      }`}>
        
        {/* Close Button */}
        <button
          onClick={closeProfileModal}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Profile Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center font-extrabold text-xl text-slate-950 shadow-lg shadow-emerald-500/20">
              {memberProfile.fullName.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-heading font-extrabold text-white">
                  {memberProfile.fullName}
                </h3>
                <span className="inline-flex items-center gap-1 bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  <UserCheck className="w-3 h-3 text-emerald-400" /> {memberProfile.role || 'Verified Member'}
                </span>
              </div>

              <p className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  {memberProfile.school}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {memberProfile.district}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('admin')}
              className="inline-flex items-center gap-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-600/60 text-emerald-300 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
              title="Open Admin Database Portal"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Admin Portal</span>
            </button>

            <button
              onClick={logout}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-red-950/80 hover:text-red-300 text-slate-300 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'progress'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Lab &amp; Teaching Progress</span>
          </button>

          <button
            onClick={() => setActiveTab('saved_labs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'saved_labs'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Saved Practical Labs ({savedLabItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('resources')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'resources'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Saved Resources ({savedResourceItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-300 bg-slate-800/80 hover:bg-slate-800 hover:text-white border border-slate-700/80'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Admin Portal &amp; Live DB</span>
          </button>
        </div>

        {/* Tab 1: Progress Tracker */}
        {activeTab === 'progress' && (
          <div className="space-y-6">
            
            {/* Practical Mastery Progress Bar */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-emerald-400" />
                  SIBITO Standard Practical Lab Mastery
                </span>
                <span className="font-mono text-emerald-400 font-extrabold">{completionPercentage}% Completed</span>
              </div>

              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">
                You have marked <strong>{completedLabItems.length}</strong> out of <strong>{PRACTICAL_LABS.length}</strong> core O-Level &amp; A-Level biology experiments as conducted &amp; practiced with your students.
              </p>
            </div>

            {/* Checklist of Core Labs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Practical Experiments Checklist
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRACTICAL_LABS.map((lab) => {
                  const isDone = memberProfile.completedLabs?.includes(lab.id);
                  return (
                    <div
                      key={lab.id}
                      onClick={() => toggleCompleteLab(lab.id)}
                      className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        isDone
                          ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="font-bold text-white block truncate">{lab.title}</span>
                        <span className="text-[10px] text-slate-500 block">{lab.targetLevel} &bull; {lab.category}</span>
                      </div>

                      <CheckCircle2 className={`w-5 h-5 shrink-0 ${isDone ? 'text-emerald-400' : 'text-slate-700'}`} />
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Saved Labs */}
        {activeTab === 'saved_labs' && (
          <div className="space-y-4">
            {savedLabItems.length === 0 ? (
              <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-2">
                <BookMarked className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-300">No saved practical labs yet</p>
                <p className="text-xs text-slate-500">
                  Click the bookmark icon on any experiment in the "Lab Manual" section to save it here for quick offline laboratory reference.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedLabItems.map((lab) => (
                  <div
                    key={lab.id}
                    className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="bg-emerald-950 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-800">
                        {lab.targetLevel} &bull; {lab.category}
                      </span>
                      <h4 className="font-bold text-white text-sm mt-1">{lab.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{lab.aim}</p>
                    </div>

                    <button
                      onClick={() => toggleSaveLab(lab.id)}
                      className="text-xs text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-950 px-3 py-1.5 rounded-lg border border-red-800/40 shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Saved Resources */}
        {activeTab === 'resources' && (
          <div className="space-y-4">
            {savedResourceItems.length === 0 ? (
              <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-2">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-300">No saved resources yet</p>
                <p className="text-xs text-slate-500">
                  Bookmark schemes of work, mock exams, or private confidential documents in the Resource Hub to access them anytime from your teacher profile.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedResourceItems.map((res) => (
                  <div
                    key={res.id}
                    className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="bg-slate-900 text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-800">
                        {res.level} &bull; {res.type}
                      </span>
                      <h4 className="font-bold text-white text-sm mt-1">{res.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{res.description}</p>
                    </div>

                    <a
                      href="#resources"
                      onClick={closeProfileModal}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-bold bg-emerald-950 px-3 py-1.5 rounded-lg border border-emerald-800 shrink-0"
                    >
                      View Resource
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Integrated Admin Database Portal */}
        {activeTab === 'admin' && (
          <div className="pt-2 animate-in fade-in">
            <AdminPortalView isEmbedded={true} />
          </div>
        )}

      </div>
    </div>
  );
};
