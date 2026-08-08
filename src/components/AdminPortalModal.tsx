import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import {
  Database,
  X,
  Users,
  Mail,
  Award,
  RefreshCw,
  Plus,
  CheckCircle2,
  ShieldCheck,
  DatabaseZap,
  Search,
  Trash2,
  FileText,
  HelpCircle,
  Calendar,
  Eye,
  Download,
  Copy,
  Check,
  Lock,
  ChevronRight,
  UserCheck,
  Server,
  Activity,
  Layers,
  Sparkles,
  AlertTriangle,
  Key,
  Edit3,
  CheckSquare,
  Clock,
  XCircle,
  ShieldAlert,
  UserPlus,
  Sliders,
  Settings,
  LogIn,
  BookOpen,
  MapPin,
  Bookmark,
  Tag,
  Filter,
  Table,
  FileSpreadsheet,
  ExternalLink
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { useAuth } from '../context/AuthContext';
import {
  TEACHING_RESOURCES,
  PRIVATE_DOCUMENTS,
  PRACTICAL_LABS,
  SIBITO_EVENTS
} from '../data/sibitoData';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CollectionType =
  | 'members'
  | 'member_profiles'
  | 'contact_messages'
  | 'quiz_submissions'
  | 'uploaded_documents'
  | 'teacher_quizzes'
  | 'community_events';

interface AdminPortalViewProps {
  isEmbedded?: boolean;
  onClose?: () => void;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({ isEmbedded = false, onClose }) => {
  const { currentUser, openAuthModal } = useAuth();

  const [activeCollection, setActiveCollection] = useState<CollectionType>('members');
  const [portalMode, setPortalMode] = useState<'resources_table' | 'pending' | 'roles' | 'collections'>('resources_table');
  const [pendingSubFilter, setPendingSubFilter] = useState<'all' | 'documents' | 'quizzes' | 'events' | 'members'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Master Table filters
  const [masterKindFilter, setMasterKindFilter] = useState<'all' | 'resources' | 'events_symposium' | 'practical_labs' | 'quizzes'>('all');
  const [masterStatusFilter, setMasterStatusFilter] = useState<'all' | 'published' | 'pending'>('all');
  const [masterCategoryFilter, setMasterCategoryFilter] = useState<string>('all');
  const [selectedMasterItem, setSelectedMasterItem] = useState<any | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocForInspect, setSelectedDocForInspect] = useState<any | null>(null);
  
  // Real-time collection state
  const [members, setMembers] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [quizScores, setQuizScores] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Quick New Document Form state
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [newDocData, setNewDocData] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);

    // Subscribe to Members
    const unsubMembers = onSnapshot(
      query(collection(db, 'members'), limit(100)),
      (snapshot) => {
        setMembers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => console.warn('Members snapshot error:', err)
    );

    // Subscribe to Member Profiles
    const unsubProfiles = onSnapshot(
      query(collection(db, 'member_profiles'), limit(100)),
      (snapshot) => {
        setProfiles(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Profiles snapshot error:', err)
    );

    // Subscribe to Contact Messages
    const unsubMessages = onSnapshot(
      query(collection(db, 'contact_messages'), limit(100)),
      (snapshot) => {
        setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Messages snapshot error:', err)
    );

    // Subscribe to Quiz Submissions
    const unsubQuiz = onSnapshot(
      query(collection(db, 'quiz_submissions'), limit(100)),
      (snapshot) => {
        setQuizScores(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Quiz snapshot error:', err)
    );

    // Subscribe to Uploaded Documents
    const unsubDocs = onSnapshot(
      query(collection(db, 'uploaded_documents'), limit(100)),
      (snapshot) => {
        setDocuments(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Uploaded docs snapshot error:', err)
    );

    // Subscribe to Uploaded Quizzes
    const unsubQuizzes = onSnapshot(
      query(collection(db, 'teacher_quizzes'), limit(100)),
      (snapshot) => {
        setQuizzes(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Teacher quizzes snapshot error:', err)
    );

    // Subscribe to Community Events
    const unsubEvents = onSnapshot(
      query(collection(db, 'community_events'), limit(100)),
      (snapshot) => {
        setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (err) => console.warn('Community events snapshot error:', err)
    );

    return () => {
      unsubMembers();
      unsubProfiles();
      unsubMessages();
      unsubQuiz();
      unsubDocs();
      unsubQuizzes();
      unsubEvents();
    };
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="bg-slate-950/80 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-5 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950/50">
          <ShieldAlert className="w-8 h-8 text-emerald-400" />
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="text-xl font-heading font-extrabold text-white">
            Sign-In Required for Admin Access
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Access to the SIBITO Admin Portal &amp; Live Firestore Database is restricted to authenticated teacher accounts. Please sign in or register to access real-time database management and administrative privileges.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              if (onClose) onClose();
              openAuthModal();
            }}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 px-5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Access Admin Portal</span>
          </button>
        </div>
      </div>
    );
  }

  // Pending Items Collections
  const pendingDocsItems = documents.filter(d => d.status === 'Pending Approval' || d.isApproved === false).map(d => ({ ...d, _type: 'Document Resource', _icon: FileText, _coll: 'uploaded_documents' as CollectionType }));
  const pendingQuizzesItems = quizzes.filter(q => q.status === 'Pending Approval' || q.isApproved === false).map(q => ({ ...q, _type: 'Custom Quiz Template', _icon: HelpCircle, _coll: 'teacher_quizzes' as CollectionType }));
  const pendingEventsItems = events.filter(e => e.status === 'Pending Approval' || e.isApproved === false).map(e => ({ ...e, _type: 'CPD Event Proposal', _icon: Calendar, _coll: 'community_events' as CollectionType }));
  const pendingMembersItems = members.filter(m => m.status === 'Pending Approval' || m.isApproved === false || m.membershipStatus === 'Pending Approval').map(m => ({ ...m, _type: 'Teacher Membership Registration', _icon: Users, _coll: 'members' as CollectionType }));
  const pendingProfilesItems = profiles.filter(p => p.status === 'Pending Approval' || p.isApproved === false || p.membershipStatus === 'Pending Approval').map(p => ({ ...p, _type: 'Teacher Account Profile', _icon: UserCheck, _coll: 'member_profiles' as CollectionType }));

  const allPendingList = [
    ...pendingDocsItems,
    ...pendingQuizzesItems,
    ...pendingEventsItems,
    ...pendingMembersItems,
    ...pendingProfilesItems
  ];

  const filteredPendingList = allPendingList.filter((item) => {
    if (pendingSubFilter === 'documents' && item._coll !== 'uploaded_documents') return false;
    if (pendingSubFilter === 'quizzes' && item._coll !== 'teacher_quizzes') return false;
    if (pendingSubFilter === 'events' && item._coll !== 'community_events') return false;
    if (pendingSubFilter === 'members' && item._coll !== 'members' && item._coll !== 'member_profiles') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return Object.values(item).some((val) => {
      if (typeof val === 'string') return val.toLowerCase().includes(q);
      if (typeof val === 'number') return String(val).includes(q);
      return false;
    });
  });

  // Teachers List for Role & Privilege Manager
  const allTeachersList = [
    ...members.map(m => ({ ...m, _coll: 'members' as CollectionType })),
    ...profiles.filter(p => !members.some(m => m.email === p.email)).map(p => ({ ...p, _coll: 'member_profiles' as CollectionType }))
  ];

  const filteredTeachersList = allTeachersList.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (t.fullName && t.fullName.toLowerCase().includes(q)) ||
      (t.name && t.name.toLowerCase().includes(q)) ||
      (t.email && t.email.toLowerCase().includes(q)) ||
      (t.school && t.school.toLowerCase().includes(q)) ||
      (t.district && t.district.toLowerCase().includes(q)) ||
      (t.role && t.role.toLowerCase().includes(q))
    );
  });

  // MASTER RESOURCES, EVENTS & SYMPOSIUMS TABLE DATA AGGREGATION
  const masterTableList = [
    // 1. Static Teaching Resources
    ...TEACHING_RESOURCES.map(r => ({
      id: r.id,
      title: r.title,
      category: r.type,
      kind: 'Resource' as const,
      levelOrVenue: r.level,
      authorOrOrganizer: r.author,
      status: 'Published & Active',
      metrics: `${r.format} (${r.fileSize}) • ${r.downloads} DLs`,
      description: r.description,
      isFirestoreDoc: false,
      rawDoc: r
    })),

    // 2. Static Private Confidential Documents
    ...PRIVATE_DOCUMENTS.map(p => ({
      id: p.id,
      title: p.title,
      category: p.category,
      kind: 'Resource' as const,
      levelOrVenue: `${p.level} (Restricted)`,
      authorOrOrganizer: 'SIBITO Executive Vault',
      status: 'Confidential Member Resource',
      metrics: `${p.format} (${p.fileSize}) • ${p.downloadsCount} DLs`,
      description: p.description,
      isFirestoreDoc: false,
      rawDoc: p
    })),

    // 3. Static Practical Biology Lab Manuals
    ...PRACTICAL_LABS.map(l => ({
      id: l.id,
      title: l.title,
      category: l.category,
      kind: 'Practical Lab Guide' as const,
      levelOrVenue: l.targetLevel,
      authorOrOrganizer: 'SIBITO Practical Committee',
      status: 'Verified Manual',
      metrics: `Interactive Laboratory Manual`,
      description: l.aim,
      isFirestoreDoc: false,
      rawDoc: l
    })),

    // 4. Static Events & Symposiums
    ...SIBITO_EVENTS.map(e => ({
      id: e.id,
      title: e.title,
      category: e.type,
      kind: e.type === 'Symposium' ? ('Symposium' as const) : ('Event' as const),
      levelOrVenue: `${e.venue} (${e.district})`,
      authorOrOrganizer: 'SIBITO Regional Executive',
      status: e.status || 'Upcoming',
      metrics: `${e.date} • ${e.time}`,
      description: e.description,
      isFirestoreDoc: false,
      rawDoc: e
    })),

    // 5. Firestore Uploaded Documents
    ...documents.map(d => ({
      id: d.id,
      title: d.title || d.fullName || 'Uploaded Document',
      category: d.type || d.category || 'Uploaded Resource',
      kind: 'Resource' as const,
      levelOrVenue: d.level || 'Form 1-6',
      authorOrOrganizer: d.author || d.uploaderName || d.userEmail || 'Biology Educator',
      status: d.status || (d.isApproved ? 'Published & Active' : 'Pending Approval'),
      metrics: d.fileSize ? `${d.format || 'PDF'} (${d.fileSize})` : 'Cloud Document',
      description: d.description || 'Uploaded teaching resource document.',
      isFirestoreDoc: true,
      collectionName: 'uploaded_documents' as CollectionType,
      rawDoc: d
    })),

    // 6. Firestore Teacher Quizzes
    ...quizzes.map(q => ({
      id: q.id,
      title: q.title || 'Teacher Quiz Bank',
      category: q.category || 'Quiz Template',
      kind: 'Quiz' as const,
      levelOrVenue: q.level || 'O-Level / A-Level',
      authorOrOrganizer: q.author || q.userEmail || 'SIBITO Teacher',
      status: q.status || (q.isApproved ? 'Published & Active' : 'Pending Approval'),
      metrics: `${q.questions?.length || 5} Questions • Interactive`,
      description: q.description || 'Teacher created interactive biology quiz.',
      isFirestoreDoc: true,
      collectionName: 'teacher_quizzes' as CollectionType,
      rawDoc: q
    })),

    // 7. Firestore Community Events
    ...events.filter(e => !SIBITO_EVENTS.some(s => s.id === e.id)).map(e => ({
      id: e.id,
      title: e.title || 'Community Biology Event',
      category: e.type || 'Community Event',
      kind: e.type === 'Symposium' ? ('Symposium' as const) : ('Event' as const),
      levelOrVenue: `${e.venue || 'Singida'} (${e.district || 'Singida Region'})`,
      authorOrOrganizer: e.createdBy || e.author || 'Regional Member',
      status: e.status || (e.isApproved ? 'Approved & Verified' : 'Pending Approval'),
      metrics: `${e.date || 'TBA'} • ${e.time || 'TBA'}`,
      description: e.description || 'Community organized biology event.',
      isFirestoreDoc: true,
      collectionName: 'community_events' as CollectionType,
      rawDoc: e
    }))
  ];

  // Filtering for Master Table
  const filteredMasterTableList = masterTableList.filter((item) => {
    // Kind filter
    if (masterKindFilter === 'resources' && item.kind !== 'Resource') return false;
    if (masterKindFilter === 'events_symposium' && item.kind !== 'Event' && item.kind !== 'Symposium') return false;
    if (masterKindFilter === 'practical_labs' && item.kind !== 'Practical Lab Guide') return false;
    if (masterKindFilter === 'quizzes' && item.kind !== 'Quiz') return false;

    // Status filter
    if (masterStatusFilter === 'published') {
      if (item.status.includes('Pending') || item.status === 'Rejected') return false;
    } else if (masterStatusFilter === 'pending') {
      if (item.status !== 'Pending Approval' && !item.status.includes('Pending')) return false;
    }

    // Category / Level filter
    if (masterCategoryFilter !== 'all') {
      const cat = item.category.toLowerCase();
      const target = masterCategoryFilter.toLowerCase();
      if (!cat.includes(target) && !item.kind.toLowerCase().includes(target)) return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.authorOrOrganizer.toLowerCase().includes(q) ||
        item.levelOrVenue.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Helper to get active dataset
  const getActiveDataset = (): any[] => {
    switch (activeCollection) {
      case 'members': return members;
      case 'member_profiles': return profiles;
      case 'contact_messages': return messages;
      case 'quiz_submissions': return quizScores;
      case 'uploaded_documents': return documents;
      case 'teacher_quizzes': return quizzes;
      case 'community_events': return events;
      default: return [];
    }
  };

  const rawDataset = getActiveDataset();

  // Filter dataset by search query and status filter
  const filteredDataset = rawDataset.filter((item) => {
    if (statusFilter === 'pending') {
      const isPending = item.status === 'Pending Approval' || item.isApproved === false || item.membershipStatus === 'Pending Approval';
      if (!isPending) return false;
    } else if (statusFilter === 'approved') {
      const isApproved = item.status === 'Approved & Verified' || item.status === 'Approved Member' || item.membershipStatus === 'Approved & Verified' || item.isApproved === true;
      if (!isApproved) return false;
    } else if (statusFilter === 'rejected') {
      const isRejected = item.status === 'Rejected' || item.membershipStatus === 'Rejected';
      if (!isRejected) return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return Object.values(item).some((val) => {
      if (typeof val === 'string') return val.toLowerCase().includes(q);
      if (typeof val === 'number') return String(val).includes(q);
      return false;
    });
  });

  const totalDocumentsCount =
    members.length +
    profiles.length +
    messages.length +
    quizScores.length +
    documents.length +
    quizzes.length +
    events.length;

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUpdateRole = async (docId: string, targetCollection: string, newRole: string) => {
    try {
      await updateDoc(doc(db, targetCollection, docId), {
        role: newRole,
        updatedAt: serverTimestamp(),
        adminApprovedBy: currentUser?.email || 'Executive Admin'
      });
      setStatusMsg({ type: 'success', text: `Role updated to "${newRole}" for document ${docId}.` });
      if (selectedDocForInspect?.id === docId) {
        setSelectedDocForInspect({ ...selectedDocForInspect, role: newRole });
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to update role: ${err.message}` });
    }
  };

  const handleTogglePrivilege = async (docId: string, targetCollection: CollectionType, currentPrivileges: any, privilegeKey: string) => {
    try {
      const privs = currentPrivileges && typeof currentPrivileges === 'object' ? currentPrivileges : {};
      const updatedPrivileges = {
        ...privs,
        [privilegeKey]: !privs[privilegeKey]
      };
      await updateDoc(doc(db, targetCollection, docId), {
        privileges: updatedPrivileges,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.email || 'Executive Admin'
      });
      setStatusMsg({
        type: 'success',
        text: `Privilege "${privilegeKey}" updated for ${docId}.`
      });
      if (selectedDocForInspect?.id === docId) {
        setSelectedDocForInspect({ ...selectedDocForInspect, privileges: updatedPrivileges });
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to update privilege: ${err.message}` });
    }
  };

  const handleApproveItem = async (docId: string, targetCollection: CollectionType) => {
    try {
      const isMemberColl = targetCollection === 'members' || targetCollection === 'member_profiles';
      const payload = isMemberColl
        ? {
            status: 'Approved Member',
            membershipStatus: 'Approved & Verified',
            isApproved: true,
            verifiedByAdmin: true,
            approvedAt: serverTimestamp(),
            approvedBy: currentUser?.email || 'Executive Admin'
          }
        : {
            status: 'Approved & Verified',
            isApproved: true,
            verifiedByAdmin: true,
            approvedAt: serverTimestamp(),
            approvedBy: currentUser?.email || 'Executive Admin'
          };

      await updateDoc(doc(db, targetCollection, docId), payload);
      setStatusMsg({ type: 'success', text: `Item in ${targetCollection} approved successfully.` });
      if (selectedDocForInspect?.id === docId) {
        setSelectedDocForInspect({ ...selectedDocForInspect, ...payload });
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to approve item: ${err.message}` });
    }
  };

  const handleRejectItem = async (docId: string, targetCollection: CollectionType) => {
    try {
      const isMemberColl = targetCollection === 'members' || targetCollection === 'member_profiles';
      const payload = isMemberColl
        ? {
            status: 'Rejected',
            membershipStatus: 'Rejected',
            isApproved: false,
            rejectedAt: serverTimestamp(),
            rejectedBy: currentUser?.email || 'Executive Admin'
          }
        : {
            status: 'Rejected',
            isApproved: false,
            rejectedAt: serverTimestamp(),
            rejectedBy: currentUser?.email || 'Executive Admin'
          };

      await updateDoc(doc(db, targetCollection, docId), payload);
      setStatusMsg({ type: 'success', text: `Item in ${targetCollection} status set to Rejected.` });
      if (selectedDocForInspect?.id === docId) {
        setSelectedDocForInspect({ ...selectedDocForInspect, ...payload });
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to reject item: ${err.message}` });
    }
  };

  const handleSeedRegionalData = async () => {
    try {
      const districtsList = [
        { name: 'Singida MC', school: 'Singida Secondary School', teacher: 'Tr. Josephat Mwanri' },
        { name: 'Singida DC', school: 'Ilongero Secondary School', teacher: 'Tr. Amina Khalfan' },
        { name: 'Iramba District', school: 'Iramba Girls Secondary', teacher: 'Tr. Neema Kimaro' },
        { name: 'Manyoni District', school: 'Manyoni Secondary School', teacher: 'Tr. Baraka Mwita' },
        { name: 'Itigi District', school: 'Itigi Secondary School', teacher: 'Tr. Emmanuel Sanga' },
        { name: 'Mkalama District', school: 'Nduguti Secondary School', teacher: 'Tr. Grace Msangi' },
        { name: 'Ikungi District', school: 'Mungaa Secondary School', teacher: 'Tr. Bakari Seme' },
      ];

      for (const d of districtsList) {
        await addDoc(collection(db, 'members'), {
          fullName: d.teacher,
          email: `${d.teacher.toLowerCase().replace(/[^a-z]/g, '')}@singida.ac.tz`,
          school: d.school,
          district: d.name,
          role: 'District Biology Coordinator',
          status: 'Active Executive',
          createdAt: serverTimestamp()
        });
      }

      setStatusMsg({ type: 'success', text: 'Seeded District Biology Coordinators across all 7 Singida districts!' });
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Seeding error: ${err.message}` });
    }
  };

  const handleDeleteRecord = async (docId: string) => {
    try {
      await deleteDoc(doc(db, activeCollection, docId));
      setStatusMsg({ type: 'success', text: `Document "${docId}" deleted successfully from live Firestore.` });
      setDeleteConfirmId(null);
      if (selectedDocForInspect?.id === docId) setSelectedDocForInspect(null);
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Failed to delete document: ${err.message}` });
    }
  };

  const handleCreateSampleRecord = async () => {
    try {
      let payload: any = { createdAt: serverTimestamp() };
      
      if (activeCollection === 'members') {
        payload = {
          fullName: newDocData.fullName || 'Tr. Josephat Mwanri',
          email: newDocData.email || 'j.mwanri@singida.ac.tz',
          phone: newDocData.phone || '+255 784 123 456',
          school: newDocData.school || 'Singida Secondary School',
          district: newDocData.district || 'Singida MC',
          role: newDocData.role || 'Head of Biology Dept',
          createdAt: serverTimestamp()
        };
      } else if (activeCollection === 'contact_messages') {
        payload = {
          name: newDocData.name || 'Tr. Neema Kimaro',
          email: newDocData.email || 'neema.k@gmail.com',
          subject: newDocData.subject || 'Request for Practical Laboratory Manual',
          message: newDocData.message || 'Please send us the Form 4 enzyme reaction practical manual for Iramba school.',
          district: newDocData.district || 'Iramba District',
          school: newDocData.school || 'Iramba Girls Secondary',
          createdAt: serverTimestamp()
        };
      } else if (activeCollection === 'quiz_submissions') {
        payload = {
          userName: newDocData.userName || 'Tr. Bakari Seme',
          score: Number(newDocData.score) || 5,
          totalQuestions: 5,
          category: newDocData.category || 'NECTA Biology Practical',
          createdAt: serverTimestamp()
        };
      } else if (activeCollection === 'uploaded_documents') {
        payload = {
          title: newDocData.title || 'Form 4 NECTA Practical Biology Guide',
          description: newDocData.description || 'Comprehensive step by step food tests and enzyme experiment manual.',
          category: newDocData.category || 'Practical Guide',
          level: newDocData.level || 'Form 4',
          format: 'PDF',
          fileSize: '1.2 MB',
          author: newDocData.author || 'Tr. Singida Educator',
          createdAt: serverTimestamp()
        };
      } else {
        payload = {
          title: newDocData.title || 'Sample Biology Resource Record',
          district: 'Singida MC',
          createdAt: serverTimestamp()
        };
      }

      await addDoc(collection(db, activeCollection), payload);
      setStatusMsg({ type: 'success', text: `Added new live record to collection "${activeCollection}"!` });
      setIsAddingRecord(false);
      setNewDocData({});
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `Error inserting record: ${err.message}` });
    }
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredDataset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SIBITO_Firestore_${activeCollection}_Export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const formatDate = (ts: any) => {
    if (!ts) return 'Just now';
    if (ts.toDate) return ts.toDate().toLocaleString();
    if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleString();
    return String(ts);
  };

  const pendingDocsCount = documents.filter(d => d.status === 'Pending Approval' || d.isApproved === false).length;
  const pendingQuizzesCount = quizzes.filter(q => q.status === 'Pending Approval' || q.isApproved === false).length;
  const pendingEventsCount = events.filter(e => e.status === 'Pending Approval' || e.isApproved === false).length;
  const pendingMembersCount = members.filter(m => m.status === 'Pending Approval' || m.isApproved === false || m.membershipStatus === 'Pending Approval').length;
  const pendingProfilesCount = profiles.filter(p => p.status === 'Pending Approval' || p.isApproved === false || p.membershipStatus === 'Pending Approval').length;

  const collectionsMeta = [
    { id: 'members', label: 'Members', count: members.length, pendingCount: pendingMembersCount, icon: Users, desc: 'Registered Teachers' },
    { id: 'member_profiles', label: 'Profiles', count: profiles.length, pendingCount: pendingProfilesCount, icon: UserCheck, desc: 'Teacher Accounts' },
    { id: 'contact_messages', label: 'Inquiries', count: messages.length, pendingCount: 0, icon: Mail, desc: 'Contact Messages' },
    { id: 'quiz_submissions', label: 'Quiz Results', count: quizScores.length, pendingCount: 0, icon: Award, desc: 'Quiz Leaderboard' },
    { id: 'uploaded_documents', label: 'Documents', count: documents.length, pendingCount: pendingDocsCount, icon: FileText, desc: 'Teacher Resources' },
    { id: 'teacher_quizzes', label: 'Teacher Quizzes', count: quizzes.length, pendingCount: pendingQuizzesCount, icon: HelpCircle, desc: 'Custom NECTA Quizzes' },
    { id: 'community_events', label: 'CPD Events', count: events.length, pendingCount: pendingEventsCount, icon: Calendar, desc: 'SIBITO Workshops' },
  ];

  const contentBody = (
    <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-6xl w-full p-4 sm:p-6 lg:p-8 space-y-5 shadow-2xl relative max-h-[95vh] flex flex-col">
      
      {/* Top Header Banner */}
      <div className="flex flex-wrap items-start justify-between border-b border-slate-800 pb-4 gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold px-3 py-1 rounded-full">
              <DatabaseZap className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              Live Firestore Active &bull; {firebaseConfig.projectId}
            </span>

            <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-mono px-2.5 py-0.5 rounded-full">
              <Activity className="w-3 h-3 text-emerald-400" /> DB ID: {firebaseConfig.firestoreDatabaseId || '(default)'}
            </span>

            {currentUser && (
              <span className="inline-flex items-center gap-1 bg-emerald-950 text-emerald-300 border border-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                <UserCheck className="w-3 h-3 text-emerald-400" /> Admin: {currentUser.email}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-white flex items-center gap-2.5 pt-1">
            <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0" />
            SIBITO Admin Live Database Portal
          </h2>

          <p className="text-xs text-slate-400">
            Real-time Google Cloud Firestore document manager &amp; executive controls for Singida Biology Teachers' Organization.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-colors cursor-pointer"
            title="Close Admin Portal"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

        {/* Real-time System Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-950/70 p-3 sm:p-4 rounded-2xl border border-slate-800/80">
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Total Live Docs</p>
            <p className="text-xl sm:text-2xl font-black text-emerald-400">{totalDocumentsCount}</p>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Collections</p>
            <p className="text-xl sm:text-2xl font-black text-teal-300">{collectionsMeta.length}</p>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Sync Status</p>
            <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 pt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              Realtime WebSocket
            </p>
          </div>

          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Security Rules</p>
            <p className="text-xs font-bold text-slate-200 flex items-center gap-1 pt-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> Protected (ABAC)
            </p>
          </div>
        </div>

        {/* Major Admin Portal Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-2 sm:p-2.5 rounded-2xl border border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setPortalMode('resources_table');
                setSelectedDocForInspect(null);
                setSelectedMasterItem(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs transition-all border flex items-center gap-2 cursor-pointer ${
                portalMode === 'resources_table'
                  ? 'bg-emerald-600 text-white border-emerald-400 font-extrabold shadow-lg shadow-emerald-600/30'
                  : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-slate-800 font-bold'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Resources, Events &amp; Symposiums Table</span>
              <span className="bg-slate-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {masterTableList.length} Items
              </span>
            </button>

            <button
              onClick={() => {
                setPortalMode('pending');
                setSelectedDocForInspect(null);
                setSelectedMasterItem(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs transition-all border flex items-center gap-2 cursor-pointer ${
                portalMode === 'pending'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold shadow-lg shadow-amber-500/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-800 font-bold'
              }`}
            >
              <Clock className="w-4 h-4 text-amber-950 shrink-0" />
              <span>Pending Approvals Queue</span>
              {allPendingList.length > 0 ? (
                <span className="bg-slate-950 text-amber-300 px-2 py-0.5 rounded-full text-[10px] font-black border border-amber-500/50 animate-pulse">
                  {allPendingList.length} action item(s)
                </span>
              ) : (
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  0 pending
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setPortalMode('roles');
                setSelectedDocForInspect(null);
                setSelectedMasterItem(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs transition-all border flex items-center gap-2 cursor-pointer ${
                portalMode === 'roles'
                  ? 'bg-emerald-600 text-white border-emerald-500 font-extrabold shadow-lg shadow-emerald-600/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-slate-800 font-bold'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Admin Roles &amp; Privileges</span>
              <span className="bg-slate-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {allTeachersList.length} Teachers
              </span>
            </button>

            <button
              onClick={() => {
                setPortalMode('collections');
                setSelectedDocForInspect(null);
                setSelectedMasterItem(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs transition-all border flex items-center gap-2 cursor-pointer ${
                portalMode === 'collections'
                  ? 'bg-teal-600 text-white border-teal-500 font-extrabold shadow-lg shadow-teal-600/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-teal-300 border-slate-800 font-bold'
              }`}
            >
              <Database className="w-4 h-4 text-teal-400 shrink-0" />
              <span>Collections Explorer</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSeedRegionalData}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-800 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
              title="Seed Coordinators across all 7 Singida Districts"
            >
              <UserPlus className="w-4 h-4 text-teal-400" />
              <span className="hidden sm:inline">Seed 7 Districts</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
              title="Export Current Collection"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
          </div>
        </div>

        {/* Action Status Notification */}
        {statusMsg && (
          <div className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500/60 text-rose-200'
          }`}>
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* VIEW 0: ALL APP RESOURCES, EVENTS & SYMPOSIUMS MASTER TABLE */}
        {portalMode === 'resources_table' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Summary Stat Badges Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/80 p-3 sm:p-4 rounded-2xl border border-slate-800">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 space-y-0.5">
                <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> Total Master Items
                </p>
                <p className="text-xl sm:text-2xl font-black text-white">{masterTableList.length}</p>
                <p className="text-[10px] text-slate-400">All resources, events &amp; symposiums</p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 space-y-0.5">
                <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" /> Teaching Resources
                </p>
                <p className="text-xl sm:text-2xl font-black text-emerald-400">
                  {masterTableList.filter(i => i.kind === 'Resource').length}
                </p>
                <p className="text-[10px] text-slate-400">Manuals, schemes, mock papers &amp; notes</p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 space-y-0.5">
                <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Events &amp; Symposiums
                </p>
                <p className="text-xl sm:text-2xl font-black text-amber-300">
                  {masterTableList.filter(i => i.kind === 'Event' || i.kind === 'Symposium').length}
                </p>
                <p className="text-[10px] text-slate-400">Workshops, exhibitions &amp; AGMs</p>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 space-y-0.5">
                <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-teal-400" /> Lab Guides &amp; Quizzes
                </p>
                <p className="text-xl sm:text-2xl font-black text-teal-300">
                  {masterTableList.filter(i => i.kind === 'Practical Lab Guide' || i.kind === 'Quiz').length}
                </p>
                <p className="text-[10px] text-slate-400">Practical guides &amp; test banks</p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 pr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-emerald-400" /> Filter:
                </span>
                <button
                  onClick={() => setMasterKindFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    masterKindFilter === 'all'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  All Items ({masterTableList.length})
                </button>
                <button
                  onClick={() => setMasterKindFilter('resources')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    masterKindFilter === 'resources'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Resources &amp; Documents ({masterTableList.filter(i => i.kind === 'Resource').length})
                </button>
                <button
                  onClick={() => setMasterKindFilter('events_symposium')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    masterKindFilter === 'events_symposium'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md font-black'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Events &amp; Symposiums ({masterTableList.filter(i => i.kind === 'Event' || i.kind === 'Symposium').length})
                </button>
                <button
                  onClick={() => setMasterKindFilter('practical_labs')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    masterKindFilter === 'practical_labs'
                      ? 'bg-teal-600 text-white border-teal-500 shadow-md'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Practical Lab Manuals ({masterTableList.filter(i => i.kind === 'Practical Lab Guide').length})
                </button>
                <button
                  onClick={() => setMasterKindFilter('quizzes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    masterKindFilter === 'quizzes'
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Quizzes ({masterTableList.filter(i => i.kind === 'Quiz').length})
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
                <select
                  value={masterStatusFilter}
                  onChange={(e) => setMasterStatusFilter(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published / Verified Only</option>
                  <option value="pending">Pending Approval Only</option>
                </select>

                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources, events, symposium..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Master Table Grid */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800 font-extrabold uppercase tracking-wider text-[10px]">
                      <th className="p-3.5">Title &amp; Category</th>
                      <th className="p-3.5">Kind</th>
                      <th className="p-3.5">Level / Venue</th>
                      <th className="p-3.5">Author / Organizer</th>
                      <th className="p-3.5">Schedule / Metrics</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredMasterTableList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400 space-y-2">
                          <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
                          <p className="font-bold text-slate-300">No resources or events found matching criteria.</p>
                          <p className="text-[11px] text-slate-500">Try adjusting your search terms or filter selection.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredMasterTableList.map((item) => {
                        const isSelected = selectedMasterItem?.id === item.id;
                        let KindIcon = FileText;
                        let kindBadgeClass = 'bg-emerald-950 text-emerald-300 border-emerald-700';

                        if (item.kind === 'Symposium') {
                          KindIcon = Sparkles;
                          kindBadgeClass = 'bg-amber-950 text-amber-300 border-amber-600 font-black';
                        } else if (item.kind === 'Event') {
                          KindIcon = Calendar;
                          kindBadgeClass = 'bg-teal-950 text-teal-300 border-teal-700';
                        } else if (item.kind === 'Practical Lab Guide') {
                          KindIcon = BookOpen;
                          kindBadgeClass = 'bg-purple-950 text-purple-300 border-purple-700';
                        } else if (item.kind === 'Quiz') {
                          KindIcon = HelpCircle;
                          kindBadgeClass = 'bg-indigo-950 text-indigo-300 border-indigo-700';
                        }

                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedMasterItem(item)}
                            className={`transition-all cursor-pointer group hover:bg-slate-900/80 ${
                              isSelected ? 'bg-slate-900/90 border-l-4 border-l-emerald-500' : ''
                            }`}
                          >
                            {/* Title & Category */}
                            <td className="p-3.5">
                              <div className="flex items-start gap-2.5">
                                <div className={`p-2 rounded-xl border shrink-0 mt-0.5 ${kindBadgeClass}`}>
                                  <KindIcon className="w-4 h-4" />
                                </div>
                                <div>
                                  <h5 className="font-bold text-white text-xs leading-snug group-hover:text-emerald-300 transition-colors">
                                    {item.title}
                                  </h5>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-700/80 px-2 py-0.2 rounded-md font-semibold">
                                      {item.category}
                                    </span>
                                    {item.isFirestoreDoc && (
                                      <span className="text-[9px] bg-sky-950 text-sky-300 border border-sky-800 px-1.5 py-0.2 rounded font-mono">
                                        Live Firestore
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Kind */}
                            <td className="p-3.5 font-bold text-slate-300">
                              <span className={`text-[10px] px-2.5 py-1 rounded-lg border font-bold inline-block ${kindBadgeClass}`}>
                                {item.kind}
                              </span>
                            </td>

                            {/* Level / Venue */}
                            <td className="p-3.5 text-slate-300 font-medium">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="line-clamp-1">{item.levelOrVenue}</span>
                              </div>
                            </td>

                            {/* Author / Organizer */}
                            <td className="p-3.5 text-slate-300 font-medium">
                              <span className="line-clamp-1 text-slate-200">{item.authorOrOrganizer}</span>
                            </td>

                            {/* Schedule / Metrics */}
                            <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                              {item.metrics}
                            </td>

                            {/* Status */}
                            <td className="p-3.5">
                              {item.status.includes('Pending') ? (
                                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-700 px-2 py-0.5 rounded-full font-extrabold flex items-center gap-1 w-fit animate-pulse">
                                  <Clock className="w-3 h-3" /> Pending Approval
                                </span>
                              ) : item.status.includes('Registration') || item.status.includes('Upcoming') ? (
                                <span className="text-[10px] bg-teal-950 text-teal-300 border border-teal-700 px-2 py-0.5 rounded-full font-extrabold flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3 h-3 text-teal-400" /> {item.status}
                                </span>
                              ) : (
                                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {item.status}
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => setSelectedMasterItem(item)}
                                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
                                  title="Inspect Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Inspect</span>
                                </button>

                                {item.isFirestoreDoc && item.status.includes('Pending') && (
                                  <button
                                    onClick={() => handleApproveItem(item.id, item.collectionName!)}
                                    className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow"
                                    title="Approve & Publish"
                                  >
                                    <CheckSquare className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Approve</span>
                                  </button>
                                )}

                                {item.isFirestoreDoc && (
                                  <button
                                    onClick={() => handleDeleteRecord(item.id)}
                                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors cursor-pointer"
                                    title="Delete document"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Item Detail Inspector Drawer/Modal */}
            {selectedMasterItem && (
              <div className="bg-slate-950 border border-emerald-500/50 rounded-2xl p-5 space-y-4 animate-in fade-in shadow-2xl">
                <div className="flex items-start justify-between border-b border-slate-800 pb-3 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold uppercase bg-emerald-950 text-emerald-300 border border-emerald-700 px-2.5 py-0.5 rounded-md">
                        {selectedMasterItem.kind}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 font-mono">
                        Category: {selectedMasterItem.category}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                      {selectedMasterItem.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => setSelectedMasterItem(null)}
                    className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white border border-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400">Target Level / Location</span>
                    <p className="text-white font-bold flex items-center gap-1.5 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      {selectedMasterItem.levelOrVenue}
                    </p>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400">Author / Organizer</span>
                    <p className="text-white font-bold flex items-center gap-1.5 pt-0.5">
                      <Users className="w-3.5 h-3.5 text-teal-400" />
                      {selectedMasterItem.authorOrOrganizer}
                    </p>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-slate-400">Metrics / Schedule</span>
                    <p className="text-white font-mono font-bold flex items-center gap-1.5 pt-0.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {selectedMasterItem.metrics}
                    </p>
                  </div>
                </div>

                {/* Description Box */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Overview &amp; Details</h4>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {selectedMasterItem.description}
                  </p>
                </div>

                {/* Practical Lab Guide Extras */}
                {selectedMasterItem.kind === 'Practical Lab Guide' && selectedMasterItem.rawDoc && (
                  <div className="space-y-3 bg-slate-900/90 p-4 rounded-xl border border-purple-500/30">
                    <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-purple-400" /> Practical Lab Specifications
                    </h4>
                    
                    {selectedMasterItem.rawDoc.standardReagents && (
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Standard Reagents</span>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5">
                          {selectedMasterItem.rawDoc.standardReagents.map((r: string, idx: number) => (
                            <li key={idx}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedMasterItem.rawDoc.nectaTips && (
                      <div className="bg-amber-950/60 p-2.5 rounded-lg border border-amber-800/80 text-amber-200 text-xs font-medium">
                        <span className="font-extrabold text-amber-300">NECTA Exam Tip: </span>
                        {selectedMasterItem.rawDoc.nectaTips}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions Footer */}
                <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {selectedMasterItem.isFirestoreDoc && selectedMasterItem.status.includes('Pending') && (
                      <button
                        onClick={() => handleApproveItem(selectedMasterItem.id, selectedMasterItem.collectionName!)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-lg"
                      >
                        <CheckSquare className="w-4 h-4" />
                        <span>Approve &amp; Publish to Public Hub</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleCopyId(selectedMasterItem.id)}
                      className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Copy className="w-4 h-4 text-teal-400" />
                      <span>Copy Item ID</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedMasterItem(null)}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold px-4 py-2 rounded-xl border border-slate-800 transition-all cursor-pointer"
                  >
                    Close Inspector
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 1: PENDING APPROVALS QUEUE */}
        {portalMode === 'pending' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Sub-category Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 pr-1">Filter Queue:</span>
                <button
                  onClick={() => setPendingSubFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    pendingSubFilter === 'all'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  All Items ({allPendingList.length})
                </button>
                <button
                  onClick={() => setPendingSubFilter('documents')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    pendingSubFilter === 'documents'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Documents ({pendingDocsItems.length})
                </button>
                <button
                  onClick={() => setPendingSubFilter('quizzes')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    pendingSubFilter === 'quizzes'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Teacher Quizzes ({pendingQuizzesItems.length})
                </button>
                <button
                  onClick={() => setPendingSubFilter('events')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    pendingSubFilter === 'events'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  CPD Events ({pendingEventsItems.length})
                </button>
                <button
                  onClick={() => setPendingSubFilter('members')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    pendingSubFilter === 'members'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Registrations ({pendingMembersItems.length + pendingProfilesItems.length})
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search queue by title, teacher..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Pending List or Empty State */}
            {filteredPendingList.length === 0 ? (
              <div className="text-center py-16 bg-slate-950/40 rounded-3xl border border-slate-800 p-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h3 className="text-lg font-bold text-white">All Submissions Approved &amp; Published!</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  {searchQuery
                    ? `No pending items match search query "${searchQuery}".`
                    : 'There are currently no items in the approval queue awaiting executive action.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPendingList.map((item) => {
                  const IconComp = item._icon || FileText;
                  return (
                    <div
                      key={item.id}
                      className="bg-slate-950/90 border border-amber-500/40 p-5 rounded-2xl space-y-4 relative flex flex-col justify-between shadow-xl hover:border-amber-400 transition-all"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold uppercase bg-amber-950 text-amber-300 border border-amber-700 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                            <IconComp className="w-3.5 h-3.5 text-amber-400" />
                            {item._type}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {formatDate(item.createdAt || item.updatedAt)}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-white text-base leading-snug">
                            {item.fullName || item.title || item.name || 'Untitled Item'}
                          </h4>
                          <p className="text-xs text-slate-300 mt-1 font-medium">
                            {item.school || item.author || item.email || item.district || 'Singida Biology Educator'}
                          </p>
                          {item.description && (
                            <p className="text-[11px] text-slate-400 mt-2 line-clamp-2 italic bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                              "{item.description}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 space-y-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApproveItem(item.id, item._coll)}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/50"
                          >
                            <CheckSquare className="w-4 h-4" />
                            <span>Approve &amp; Publish</span>
                          </button>
                          <button
                            onClick={() => handleRejectItem(item.id, item._coll)}
                            className="bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-700 font-bold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer"
                            title="Reject item"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: ADMIN ROLES & PRIVILEGES MANAGER */}
        {portalMode === 'roles' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Role Header Banner */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Teacher Roles &amp; Granular Privilege Control Panel
                </h3>
                <p className="text-xs text-slate-400 pt-0.5">
                  Promote registered teachers to executive coordinator roles or customize individual publishing permissions.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search teachers by name, school, email..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Teachers List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTeachersList.map((teacher) => {
                const currentRole = teacher.role || 'Member';
                const currentPrivs = teacher.privileges || {};

                return (
                  <div
                    key={teacher.id}
                    className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4 hover:border-emerald-500/40 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-white text-base">
                            {teacher.fullName || teacher.name || 'Teacher Account'}
                          </h4>
                          <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                            {currentRole}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {teacher.school || 'Singida Secondary School'} &bull; <span className="text-slate-400">{teacher.district || 'Singida Region'}</span>
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">{teacher.email}</p>
                      </div>
                    </div>

                    {/* Role Promotion Quick Action Selector */}
                    <div className="space-y-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-teal-400" /> Executive Access Level
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => handleUpdateRole(teacher.id, teacher._coll, 'Executive Regional Admin')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                            currentRole === 'Executive Regional Admin'
                              ? 'bg-emerald-600 text-white border-emerald-400 shadow-sm'
                              : 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-slate-700'
                          }`}
                        >
                          Executive Admin
                        </button>
                        <button
                          onClick={() => handleUpdateRole(teacher.id, teacher._coll, 'District Biology Coordinator')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                            currentRole === 'District Biology Coordinator'
                              ? 'bg-teal-600 text-white border-teal-400 shadow-sm'
                              : 'bg-slate-900 hover:bg-slate-800 text-teal-300 border-slate-700'
                          }`}
                        >
                          District Coordinator
                        </button>
                        <button
                          onClick={() => handleUpdateRole(teacher.id, teacher._coll, 'Head of Biology Dept')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                            currentRole === 'Head of Biology Dept'
                              ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                              : 'bg-slate-900 hover:bg-slate-800 text-indigo-300 border-slate-700'
                          }`}
                        >
                          Head of Dept
                        </button>
                        <button
                          onClick={() => handleUpdateRole(teacher.id, teacher._coll, 'Verified Biology Teacher')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                            currentRole === 'Verified Biology Teacher'
                              ? 'bg-slate-700 text-white border-slate-500'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                          }`}
                        >
                          Verified Teacher
                        </button>
                      </div>
                    </div>

                    {/* Granular Privilege Checkbox Switches */}
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                        Granular Admin Permissions
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <label
                          onClick={() => handleTogglePrivilege(teacher.id, teacher._coll, currentPrivs, 'canApproveDocuments')}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            currentPrivs.canApproveDocuments
                              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={!!currentPrivs.canApproveDocuments}
                            readOnly
                            className="rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
                          />
                          <span className="text-[11px] font-medium">Approve Documents</span>
                        </label>

                        <label
                          onClick={() => handleTogglePrivilege(teacher.id, teacher._coll, currentPrivs, 'canApproveQuizzes')}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            currentPrivs.canApproveQuizzes
                              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={!!currentPrivs.canApproveQuizzes}
                            readOnly
                            className="rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
                          />
                          <span className="text-[11px] font-medium">Approve Quizzes</span>
                        </label>

                        <label
                          onClick={() => handleTogglePrivilege(teacher.id, teacher._coll, currentPrivs, 'canPublishEvents')}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            currentPrivs.canPublishEvents
                              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={!!currentPrivs.canPublishEvents}
                            readOnly
                            className="rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
                          />
                          <span className="text-[11px] font-medium">Publish CPD Events</span>
                        </label>

                        <label
                          onClick={() => handleTogglePrivilege(teacher.id, teacher._coll, currentPrivs, 'canManageMembers')}
                          className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            currentPrivs.canManageMembers
                              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={!!currentPrivs.canManageMembers}
                            readOnly
                            className="rounded border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
                          />
                          <span className="text-[11px] font-medium">Manage Registrations</span>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: FIRESTORE COLLECTIONS EXPLORER */}
        {portalMode === 'collections' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Collection Sub-Tabs */}
            <div className="overflow-x-auto pb-1">
              <div className="flex gap-2 min-w-max">
                {collectionsMeta.map((item) => {
                  const IconComp = item.icon;
                  const isActive = activeCollection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveCollection(item.id as CollectionType);
                        setSelectedDocForInspect(null);
                        setIsAddingRecord(false);
                      }}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all border cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                          : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border-slate-800'
                      }`}
                    >
                      <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                      <div className="text-left">
                        <div className="flex items-center gap-1.5">
                          <span>{item.label}</span>
                          <span className={`text-[10px] px-2 py-0.2 rounded-full font-extrabold ${
                            isActive ? 'bg-slate-950 text-emerald-300' : 'bg-slate-800 text-slate-300'
                          }`}>
                            {item.count}
                          </span>
                          {item.pendingCount > 0 && (
                            <span className="text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.2 rounded-full font-black animate-pulse" title={`${item.pendingCount} pending approval`}>
                              {item.pendingCount} pending
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toolbar: Search, Add Record & Status Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <div className="relative flex-grow max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeCollection} by name, school, email, or ID...`}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Only</option>
                  <option value="approved">Approved Only</option>
                  <option value="rejected">Rejected Only</option>
                </select>

                <button
                  onClick={() => setIsAddingRecord(!isAddingRecord)}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAddingRecord ? 'Cancel New Record' : 'Add Record'}</span>
                </button>
              </div>
            </div>

            {/* Quick Add Form Drawer */}
            {isAddingRecord && (
              <div className="bg-slate-950 border border-emerald-500/40 p-4 sm:p-5 rounded-2xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Add Live Record to Collection: <span className="text-white font-mono">{activeCollection}</span>
                  </h4>
                  <button
                    onClick={() => setIsAddingRecord(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {activeCollection === 'members' && (
                    <>
                      <input
                        type="text"
                        placeholder="Teacher Full Name (e.g., Tr. Josephat Mwanri)"
                        value={newDocData.fullName || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, fullName: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={newDocData.email || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, email: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="School Name"
                        value={newDocData.school || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, school: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="District (e.g., Singida MC)"
                        value={newDocData.district || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, district: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </>
                  )}

                  {activeCollection === 'contact_messages' && (
                    <>
                      <input
                        type="text"
                        placeholder="Sender Name"
                        value={newDocData.name || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="email"
                        placeholder="Sender Email"
                        value={newDocData.email || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, email: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Message Subject"
                        value={newDocData.subject || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, subject: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <textarea
                        placeholder="Message Content"
                        value={newDocData.message || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, message: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white sm:col-span-2"
                      />
                    </>
                  )}

                  {activeCollection !== 'members' && activeCollection !== 'contact_messages' && (
                    <>
                      <input
                        type="text"
                        placeholder="Title / Name"
                        value={newDocData.title || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, title: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Author / Owner"
                        value={newDocData.author || ''}
                        onChange={(e) => setNewDocData({ ...newDocData, author: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </>
                  )}
                </div>

                <button
                  onClick={handleCreateSampleRecord}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Document to Firestore</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Main Content Area: Split View for Table/Cards & Detailed Document Inspector */}
        <div className="flex-1 overflow-y-auto min-h-[300px] space-y-4 pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
              <p className="text-xs font-semibold">Connecting to Google Cloud Firestore Live Collection...</p>
            </div>
          ) : filteredDataset.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/40 rounded-3xl border border-slate-800/80 p-8 space-y-3">
              <Database className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-base font-bold text-slate-300">No documents found in "{activeCollection}"</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {searchQuery
                  ? `No items match search filter "${searchQuery}".`
                  : `Collection "${activeCollection}" is currently empty in Firestore.`}
              </p>
              <button
                onClick={handleCreateSampleRecord}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer mt-2"
              >
                <Plus className="w-4 h-4" />
                <span>Seed Sample Document</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              
              {/* Document List View */}
              <div className={selectedDocForInspect ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
                  <span>Showing {filteredDataset.length} live document(s)</span>
                  <span>Click record to inspect JSON fields</span>
                </div>

                <div className="space-y-2.5">
                  {filteredDataset.map((item) => {
                    const isSelected = selectedDocForInspect?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedDocForInspect(item)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 relative group ${
                          isSelected
                            ? 'bg-slate-950 border-emerald-500 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-500/50'
                            : 'bg-slate-950/60 border-slate-800/80 hover:border-emerald-500/40 hover:bg-slate-950'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-white text-sm">
                                {item.fullName || item.name || item.title || item.userName || 'Document Item'}
                              </span>
                              {item.role && (
                                <span className="text-[10px] bg-emerald-950 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                                  {item.role}
                                </span>
                              )}
                              {(activeCollection === 'uploaded_documents' || activeCollection === 'teacher_quizzes' || activeCollection === 'community_events' || activeCollection === 'members' || activeCollection === 'member_profiles') && (
                                item.status === 'Approved & Verified' || item.status === 'Approved Member' || item.membershipStatus === 'Approved & Verified' || item.isApproved === true || (item.isApproved === undefined && item.status !== 'Pending Approval') ? (
                                  <span className="text-[10px] bg-emerald-950 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                                    Approved
                                  </span>
                                ) : (
                                  <span className="text-[10px] bg-amber-950 border border-amber-800 text-amber-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-amber-400" /> Pending Approval
                                  </span>
                                )
                              )}
                            </div>

                            <p className="text-xs text-slate-300 font-medium pt-0.5">
                              {item.school || item.subject || item.email || item.category || 'Firestore Document'}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyId(item.id);
                              }}
                              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                              title="Copy Document ID"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {deleteConfirmId === item.id ? (
                              <div className="flex items-center gap-1 bg-rose-950 border border-rose-600 p-1 rounded-lg animate-in fade-in">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteRecord(item.id);
                                  }}
                                  className="text-[10px] bg-rose-600 text-white font-bold px-2 py-0.5 rounded cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteConfirmId(null);
                                  }}
                                  className="text-[10px] text-slate-300 hover:text-white px-1"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirmId(item.id);
                                }}
                                className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                                title="Delete Document from Firestore"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Extra metadata preview */}
                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60 gap-2">
                          <span className="font-mono text-[10px] text-slate-400">
                            ID: {item.id.slice(0, 18)}...
                          </span>

                          <span className="text-[10px] text-slate-400 font-mono">
                            {formatDate(item.createdAt || item.updatedAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Document Inspector Panel */}
              {selectedDocForInspect && (
                <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 animate-in fade-in sticky top-0 self-start">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                        Collection: {activeCollection}
                      </span>
                      <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-emerald-400" />
                        Document Inspector
                      </h3>
                    </div>

                    <button
                      onClick={() => setSelectedDocForInspect(null)}
                      className="p-1 text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] text-slate-400 font-medium">Document ID:</p>
                    <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-xs font-mono text-emerald-300 flex items-center justify-between">
                      <span className="truncate">{selectedDocForInspect.id}</span>
                      <button
                        onClick={() => handleCopyId(selectedDocForInspect.id)}
                        className="text-slate-400 hover:text-white"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Administrative Quick Actions Block */}
                  <div className="bg-slate-900 border border-emerald-500/30 p-3 rounded-xl space-y-2">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Admin Privilege Controls
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {(activeCollection === 'members' || activeCollection === 'member_profiles') && (
                        <>
                          <button
                            onClick={() => handleUpdateRole(selectedDocForInspect.id, activeCollection, 'District Biology Coordinator')}
                            className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-600/60 text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer"
                          >
                            Set District Coordinator
                          </button>
                          <button
                            onClick={() => handleUpdateRole(selectedDocForInspect.id, activeCollection, 'Executive Regional Admin')}
                            className="bg-teal-950 hover:bg-teal-900 border border-teal-600/60 text-teal-300 text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer"
                          >
                            Promote to Executive Admin
                          </button>
                        </>
                      )}

                      {(activeCollection === 'uploaded_documents' || activeCollection === 'teacher_quizzes' || activeCollection === 'community_events' || activeCollection === 'members' || activeCollection === 'member_profiles') && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleApproveItem(selectedDocForInspect.id, activeCollection)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-md shadow-emerald-950/50"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>
                              {activeCollection === 'members' || activeCollection === 'member_profiles'
                                ? 'Approve & Verify Membership'
                                : 'Approve & Publish to Public Hub'}
                            </span>
                          </button>

                          <button
                            onClick={() => handleRejectItem(selectedDocForInspect.id, activeCollection)}
                            className="bg-amber-950 hover:bg-amber-900 border border-amber-700/80 text-amber-300 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Revoke / Reject Item</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Document Key-Value Pairs */}
                  <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                    <p className="text-[11px] text-slate-400 font-medium">Document Fields:</p>
                    <div className="space-y-1.5">
                      {Object.entries(selectedDocForInspect)
                        .filter(([k]) => k !== 'id')
                        .map(([key, val]) => (
                          <div key={key} className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl text-xs space-y-0.5">
                            <span className="text-[10px] font-bold text-emerald-400 uppercase font-mono block">
                              {key}
                            </span>
                            <div className="text-slate-200 font-mono text-[11px] break-all leading-tight">
                              {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Raw JSON Code Block */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-slate-400 font-medium">Raw JSON Schema:</p>
                    <pre className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-[10px] font-mono text-slate-300 overflow-x-auto max-h-[140px]">
                      {JSON.stringify(selectedDocForInspect, null, 2)}
                    </pre>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleDeleteRecord(selectedDocForInspect.id)}
                      className="flex items-center gap-1.5 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-700/60 text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Document</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Footer info & Security status */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Security Rules: Standard ABAC active on Google Cloud Firestore
          </span>

          <span className="font-mono text-slate-400">
            Region: {firebaseConfig.firestoreDatabaseId || 'Global'}
          </span>
        </div>

      </div>
  );

  if (isEmbedded) {
    return contentBody;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      {contentBody}
    </div>
  );
};

export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return <AdminPortalView isEmbedded={false} onClose={onClose} />;
};
