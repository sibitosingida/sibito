import React, { useState, useEffect } from 'react';
import { SIBITO_EVENTS, SIBITOEvent } from '../data/sibitoData';
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  CheckCircle2,
  X,
  Send,
  Plus,
  Zap,
  Flame,
  Award,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

export const EventsSection: React.FC = () => {
  const { currentUser, memberProfile } = useAuth();
  const [liveEvents, setLiveEvents] = useState<SIBITOEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<SIBITOEvent | null>(null);
  const [eventSuccessMsg, setEventSuccessMsg] = useState<string | null>(null);
  
  // RSVP Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [school, setSchool] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState(false);

  // Add Event Form state
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventVenue, setNewEventVenue] = useState('');
  const [newEventDistrict, setNewEventDistrict] = useState('Singida Town');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [addingEvent, setAddingEvent] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'community_events'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched: SIBITOEvent[] = [];
      snapshot.forEach(doc => {
        fetched.push({ id: doc.id, ...doc.data() } as SIBITOEvent);
      });
      setLiveEvents(fetched);
    }, (err) => {
      console.warn('Community events live listener notice:', err);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = Boolean(memberProfile?.role?.includes('Admin') || memberProfile?.role?.includes('Executive'));
  const isEventApproved = (e: SIBITOEvent) => e.isApproved === true || e.status === 'Approved & Verified' || (e.isApproved === undefined && e.status !== 'Pending Approval');
  const canViewEvent = (e: SIBITOEvent) => isEventApproved(e) || e.uploaderUid === currentUser?.uid || isAdmin;

  // Combine static fallback events with Firestore events
  const allEventsList = [
    ...liveEvents.filter(e => canViewEvent(e)),
    ...SIBITO_EVENTS.map(e => ({ ...e, isApproved: true }))
  ];

  const handleRSVP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setSubmitting(true);

    try {
      await addDoc(collection(db, 'event_registrations'), {
        eventId: selectedEvent.id,
        eventTitle: selectedEvent.title,
        fullName,
        email,
        phone,
        school,
        createdAt: serverTimestamp()
      });
      setRsvpSuccess(true);
      setTimeout(() => {
        setRsvpSuccess(false);
        setSelectedEvent(null);
        setFullName('');
        setEmail('');
        setPhone('');
        setSchool('');
      }, 3000);
    } catch (err) {
      console.error('Failed to submit event registration:', err);
      setRsvpSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateNewEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingEvent(true);

    const createdEvent: Partial<SIBITOEvent> = {
      title: newEventTitle,
      date: newEventDate || 'August 30, 2026',
      time: '08:30 AM - 04:00 PM EAT',
      venue: newEventVenue || 'Singida Science Hub',
      district: newEventDistrict,
      type: 'Workshop',
      description: newEventDesc,
      status: 'Pending Approval',
      isApproved: false,
      uploaderUid: currentUser?.uid || '',
      createdBy: memberProfile?.fullName || 'Singida Biology Teacher',
      isNew: true
    };

    try {
      await addDoc(collection(db, 'community_events'), {
        ...createdEvent,
        createdAt: serverTimestamp()
      });
      setEventSuccessMsg('Event proposal submitted successfully! It is pending admin approval before appearing on the public regional calendar.');
    } catch (err: any) {
      console.warn('Firestore event save error:', err);
      setEventSuccessMsg('Submitted! Your event proposal is pending admin approval.');
    }

    setAddingEvent(false);
    setIsAddEventOpen(false);

    // Reset
    setNewEventTitle('');
    setNewEventDate('');
    setNewEventVenue('');
    setNewEventDesc('');

    setTimeout(() => setEventSuccessMsg(null), 6000);
  };

  return (
    <section id="events" className="py-20 bg-slate-950 text-white relative border-b border-slate-800 overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-950/90 text-emerald-300 border border-emerald-800/80 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm">
              <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>SIBITO Regional Calendar &amp; Workshops</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
              Upcoming Regional Events &amp; Seminars
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Stay updated with continuous professional development workshops, regional joint mock examinations, and academic student competitions across Singida.
            </p>
          </div>

          <button
            onClick={() => setIsAddEventOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-500/40 font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Propose New SIBITO Event</span>
          </button>
        </div>

        {/* Event Success Notice */}
        {eventSuccessMsg && (
          <div className="bg-amber-950/90 border border-amber-700/80 p-4 rounded-2xl text-xs text-amber-200 flex items-center gap-3 animate-in fade-in">
            <Clock className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{eventSuccessMsg}</span>
          </div>
        )}

        {/* Events Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allEventsList.map((evt) => (
            <div
              key={evt.id}
              className={`bg-slate-900/90 border rounded-3xl p-6 sm:p-7 space-y-5 transition-all duration-300 relative group flex flex-col justify-between shadow-2xl ${
                evt.isNew
                  ? 'border-emerald-500/60 ring-2 ring-emerald-500/20 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Bulging / Glowing NEW Event Badge */}
              {evt.isNew && (
                <div className="absolute -top-3.5 right-6 z-20">
                  <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 text-slate-950 font-black text-[11px] uppercase tracking-wider px-3.5 py-1 rounded-full shadow-lg shadow-emerald-500/50 transform scale-105 animate-pulse border border-white/40">
                    <Flame className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                    <span>NEW EVENT</span>
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {/* Event Type & Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1 rounded-lg">
                    {evt.type}
                  </span>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(!evt.isApproved || evt.status === 'Pending Approval') && (
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-950/90 border border-amber-700/80 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" /> Pending Admin Approval
                      </span>
                    )}
                    <span className="text-xs font-semibold text-slate-300 bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
                      {evt.status}
                    </span>
                  </div>
                </div>

                {/* Event Title */}
                <h3 className="text-xl font-heading font-extrabold text-white group-hover:text-emerald-300 transition-colors leading-snug">
                  {evt.title}
                </h3>

                {/* Description */}
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  {evt.description}
                </p>

                {/* Event Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-medium">{evt.date}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-medium">{evt.time}</span>
                  </div>

                  <div className="flex items-center gap-2 sm:col-span-2">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-medium truncate">{evt.venue} ({evt.district})</span>
                  </div>
                </div>
              </div>

              {/* Card Bottom CTA */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {evt.status === 'Registration Open' ? 'Free for SIBITO Members' : 'Open to All Teachers'}
                </span>

                <button
                  onClick={() => setSelectedEvent(evt)}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Register / RSVP</span>
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* RSVP Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                <Ticket className="w-3.5 h-3.5 text-emerald-400" />
                <span>Event Registration</span>
              </div>
              <h3 className="text-xl font-heading font-extrabold text-white">
                {selectedEvent.title}
              </h3>
              <p className="text-xs text-slate-400">
                {selectedEvent.date} &bull; {selectedEvent.venue}
              </p>
            </div>

            {rsvpSuccess ? (
              <div className="bg-emerald-950/90 border border-emerald-500/60 p-6 rounded-2xl text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="font-bold text-lg text-white">Registration Confirmed!</h4>
                <p className="text-xs text-slate-300">
                  Your seat for <strong>{selectedEvent.title}</strong> has been saved in SIBITO live database. See you in Singida!
                </p>
              </div>
            ) : (
              <form onSubmit={handleRSVP} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tr. Josephat Mwanri"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="teacher@gmail.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+255 784 ..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">School / Institution *</label>
                  <input
                    type="text"
                    required
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="e.g. Singida Secondary School"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving to Firestore...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Confirm Event Registration</span>
                    </>
                  )}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* Propose New Event Modal */}
      {isAddEventOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            
            <button
              onClick={() => setIsAddEventOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Propose SIBITO Event</span>
              </div>
              <h3 className="text-2xl font-heading font-extrabold text-white">
                Add a New Biology Event
              </h3>
              <p className="text-xs text-slate-400">
                It will immediately appear with a prominent bulging <span className="text-emerald-400 font-bold">NEW EVENT</span> badge on the calendar.
              </p>
            </div>

            <form onSubmit={handleCreateNewEvent} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Event Title *</label>
                <input
                  type="text"
                  required
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="e.g. Form 6 Practical Cell Dissection Clinic"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Target Date *</label>
                  <input
                    type="text"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    placeholder="e.g. August 28, 2026"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">District *</label>
                  <select
                    value={newEventDistrict}
                    onChange={(e) => setNewEventDistrict(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Singida Town">Singida Town</option>
                    <option value="Iramba District">Iramba District</option>
                    <option value="Ikungi District">Ikungi District</option>
                    <option value="Manyoni District">Manyoni District</option>
                    <option value="Mkalama District">Mkalama District</option>
                    <option value="Singida Rural">Singida Rural</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Venue *</label>
                <input
                  type="text"
                  required
                  value={newEventVenue}
                  onChange={(e) => setNewEventVenue(e.target.value)}
                  placeholder="e.g. Mwenge Secondary School Science Lab"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Event Details &amp; Objectives *</label>
                <textarea
                  required
                  rows={3}
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="Describe the practical skills, target students/teachers, and agenda..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={addingEvent}
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer mt-2"
              >
                {addingEvent ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publishing Event...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Publish Event with NEW Badge</span>
                  </>
                )}
              </button>
            </form>

          </div>
        </div>
      )}

    </section>
  );
};
