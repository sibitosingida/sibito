import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { InitiativesSection } from './components/InitiativesSection';
import { RankingSection } from './components/RankingSection';
import { PracticalLabExplorer } from './components/PracticalLabExplorer';
import { ResourceHub } from './components/ResourceHub';
import { BiologyQuiz } from './components/BiologyQuiz';
import { EventsSection } from './components/EventsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { JoinModal } from './components/JoinModal';
import { DatabaseModal } from './components/DatabaseModal';
import { AuthModal } from './components/AuthModal';
import { MemberProfileModal } from './components/MemberProfileModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
        
        {/* Top Header & Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenJoinModal={() => setIsJoinModalOpen(true)}
          onOpenDatabaseModal={() => setIsDatabaseModalOpen(true)}
        />

        {/* Dissected Menu Views */}
        <main className="flex-grow">
          {/* MENU 1: Home, About and Contact */}
          {(activeTab === 'home' || activeTab === 'all') && (
            <div className="animate-in fade-in duration-300">
              <Hero 
                onOpenJoinModal={() => setIsJoinModalOpen(true)}
                onNavigate={(tab) => {
                  setActiveTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
              <AboutSection />
              {activeTab === 'home' && <ContactSection />}
            </div>
          )}

          {/* MENU 2: Resources hub and teacher documents vault, virtual biology lab */}
          {(activeTab === 'resources' || activeTab === 'all') && (
            <div className="animate-in fade-in duration-300">
              <ResourceHub />
              <PracticalLabExplorer />
            </div>
          )}

          {/* MENU 3: District school ranking, CPD workshops and events */}
          {(activeTab === 'rankings' || activeTab === 'all') && (
            <div className="animate-in fade-in duration-300">
              <RankingSection />
              <EventsSection />
            </div>
          )}

          {/* MENU 4: Key initiatives, NECTA biology practice quiz */}
          {(activeTab === 'initiatives' || activeTab === 'all') && (
            <div className="animate-in fade-in duration-300">
              <InitiativesSection />
              <BiologyQuiz />
            </div>
          )}

          {/* Contact Section in 'all' view */}
          {activeTab === 'all' && <ContactSection />}
        </main>

        {/* Footer rendered on every menu view as requested */}
        <Footer onOpenDatabaseModal={() => setIsDatabaseModalOpen(true)} />

        {/* Modals */}
        <AuthModal />
        <MemberProfileModal />
        <JoinModal
          isOpen={isJoinModalOpen}
          onClose={() => setIsJoinModalOpen(false)}
        />
        <DatabaseModal
          isOpen={isDatabaseModalOpen}
          onClose={() => setIsDatabaseModalOpen(false)}
        />

      </div>
    </AuthProvider>
  );
}


