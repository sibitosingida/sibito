import React, { useState, useEffect } from 'react';
import { TEACHING_RESOURCES, PRIVATE_DOCUMENTS, TeachingResource, PrivateDocument } from '../data/sibitoData';
import { Search, Download, FileText, Filter, CheckCircle2, Eye, X, BookOpen, Lock, ShieldCheck, Bookmark, Sparkles, Key, UploadCloud, FileType, Image as ImageIcon, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UploadDocumentModal } from './UploadDocumentModal';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, getDocs } from 'firebase/firestore';

export interface UploadedDocItem {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  format: string;
  fileSize: string;
  author: string;
  uploaderUid?: string;
  isPrivate?: boolean;
  isApproved?: boolean;
  status?: string;
  isChunked?: boolean;
  totalChunks?: number;
  fileData?: string;
  createdAt?: string;
}

export const ResourceHub: React.FC = () => {
  const { currentUser, memberProfile, openAuthModal, toggleSaveResource } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'public' | 'private'>('public');
  const [previewResource, setPreviewResource] = useState<any | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [liveUploadedDocs, setLiveUploadedDocs] = useState<UploadedDocItem[]>([]);

  // Fetch teacher uploaded documents live from Firestore
  useEffect(() => {
    try {
      const q = query(collection(db, 'uploaded_documents'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs: UploadedDocItem[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        } as UploadedDocItem));
        setLiveUploadedDocs(docs);
      }, (err) => {
        console.warn('Firestore uploaded_documents listener error:', err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error('Failed to subscribe to uploaded_documents:', e);
    }
  }, []);

  const fetchFullFileData = async (docId: string): Promise<string> => {
    try {
      const chunksSnap = await getDocs(
        query(collection(db, 'uploaded_documents', docId, 'chunks'), orderBy('chunkIndex', 'asc'))
      );
      return chunksSnap.docs.map(d => d.data().data).join('');
    } catch (err) {
      console.error('Failed to fetch file chunks:', err);
      return '';
    }
  };

  const handleOpenPreview = async (resItem: any) => {
    setPreviewResource(resItem);
    if (resItem.isChunked && !resItem.fileData && resItem.id) {
      const fullData = await fetchFullFileData(resItem.id);
      setPreviewResource((prev: any) => (prev && prev.id === resItem.id ? { ...prev, fileData: fullData } : prev));
    }
  };

  const levels = ['All', 'Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5', 'Form 6'];
  const types = ['All', 'Practical Manual', 'Scheme of Work', 'Past Mock Exam', 'Revision Notes', 'Lab Safety'];

  const isAdmin = Boolean(memberProfile?.role?.includes('Admin') || memberProfile?.role?.includes('Executive'));
  const isDocApproved = (d: UploadedDocItem) => d.isApproved === true || d.status === 'Approved & Verified' || (d.isApproved === undefined && d.status !== 'Pending Approval');
  const canViewDoc = (d: UploadedDocItem) => isDocApproved(d) || d.uploaderUid === currentUser?.uid || isAdmin;

  // Combine static public resources with public uploaded documents
  const publicUploadedDocs = liveUploadedDocs.filter(d => !d.isPrivate && canViewDoc(d));
  const privateUploadedDocs = liveUploadedDocs.filter(d => d.isPrivate && canViewDoc(d));

  const filteredResources = [
    ...publicUploadedDocs.map(d => ({
      id: d.id,
      title: d.title,
      level: d.level || 'Form 4',
      type: d.category || 'Uploaded Resource',
      description: d.description,
      format: d.format,
      fileSize: d.fileSize,
      author: d.author,
      downloads: 12,
      isChunked: d.isChunked,
      fileData: d.fileData,
      isUserUpload: true,
      isApproved: isDocApproved(d),
      status: d.status || (isDocApproved(d) ? 'Approved & Verified' : 'Pending Approval')
    })),
    ...TEACHING_RESOURCES.map(r => ({ ...r, isUserUpload: false, isApproved: true, status: 'Approved & Verified' }))
  ].filter(res => {
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          res.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = selectedLevel === 'All' || res.level === selectedLevel;
    const matchesType = selectedType === 'All' || res.type === selectedType;
    return matchesSearch && matchesLevel && matchesType;
  });

  const filteredPrivateDocs = [
    ...privateUploadedDocs.map(d => ({
      id: d.id,
      title: d.title,
      category: d.category || 'Confidential Document',
      description: d.description,
      securityHash: 'SIBITO-MEMBER-SEC',
      level: d.level,
      format: d.format,
      fileSize: d.fileSize,
      isChunked: d.isChunked,
      fileData: d.fileData,
      isUserUpload: true
    })),
    ...PRIVATE_DOCUMENTS.map(p => ({ ...p, isUserUpload: false }))
  ].filter(doc =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = async (resItem: any) => {
    const title = resItem.title || 'SIBITO_Document';
    let fileData = resItem.fileData;

    if (resItem.isChunked && !fileData && resItem.id) {
      setDownloadingId(resItem.id);
      fileData = await fetchFullFileData(resItem.id);
      setDownloadingId(null);
    }
    
    // If real file data exists, trigger actual file download
    if (fileData) {
      try {
        const link = document.createElement('a');
        link.href = fileData;
        const ext = (resItem.format || 'pdf').toLowerCase();
        link.download = `${title.replace(/[^a-z0-9]/gi, '_')}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        console.error('Download error:', err);
      }
    } else {
      // Create a text Blob for demo downloads
      const textBlob = new Blob(
        [`SIBITO Singida Biology Teachers Organization\n\nDocument: ${title}\nFormat: ${resItem.format || 'PDF'}\nLevel: ${resItem.level || 'Secondary'}\n\nDescription:\n${resItem.description || ''}`],
        { type: 'text/plain' }
      );
      const url = URL.createObjectURL(textBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/[^a-z0-9]/gi, '_')}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    setDownloadSuccess(title);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 4000);
  };

  const handlePrivateDownload = (docItem: any) => {
    if (!currentUser) {
      openAuthModal();
      return;
    }
    handleDownload(docItem);
  };

  return (
    <section id="resources" className="py-20 bg-slate-950 text-slate-100 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic Resource Bank &amp; Private Vault</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
            SIBITO Resource Sharing Hub
          </h2>
          <p className="text-lg text-slate-300 font-normal leading-relaxed">
            Download standardized schemes of work, regional joint mock examinations, O-Level &amp; A-Level biology practical manuals, and confidential NECTA marking schemes.
          </p>
        </div>

        {/* Download Success Alert */}
        {downloadSuccess && (
          <div className="max-w-xl mx-auto bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div className="text-xs sm:text-sm">
              <strong className="block font-semibold">Download Initiated!</strong>
              <span>"{downloadSuccess}" has been downloaded to your device.</span>
            </div>
          </div>
        )}

        {/* Public vs Private Documents Tab Selector */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900 p-3.5 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('public')}
              className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'public'
                  ? 'bg-slate-800 text-white border border-slate-700 shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              Public Resources ({filteredResources.length})
            </button>

            <button
              onClick={() => setActiveTab('private')}
              className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'private'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-emerald-300 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Private Vault ({filteredPrivateDocs.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document (.pdf, .png, .jpg, .txt, .doc)</span>
            </button>

            {!currentUser && (
              <button
                onClick={openAuthModal}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-950 hover:bg-emerald-900 px-3 py-2.5 rounded-xl border border-emerald-800 transition-colors cursor-pointer"
              >
                <Key className="w-3.5 h-3.5 text-emerald-400" />
                <span>Teacher Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filter Controls (for public tab) */}
        {activeTab === 'public' && (
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, document name (e.g., 'Form 4 Practical Manual', 'Scheme of Work')..."
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Level:
                </span>
                {levels.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                      selectedLevel === lvl
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">Type:</span>
                {types.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                      selectedType === type
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: Public Resources Grid */}
        {activeTab === 'public' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => {
              const isSaved = memberProfile?.savedResources?.includes(res.id);
              return (
                <div
                  key={res.id}
                  className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between relative group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase">
                          {res.level}
                        </span>
                        {(!res.isApproved || res.status === 'Pending Approval') && (
                          <span className="bg-amber-950/90 text-amber-300 border border-amber-700/80 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400" />
                            Pending Admin Approval
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleSaveResource(res.id)}
                          title={isSaved ? 'Remove bookmark' : 'Bookmark resource'}
                          className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                            isSaved ? 'bg-amber-950 text-amber-300 font-bold border border-amber-800' : 'text-slate-400 hover:text-amber-400 hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                        <span className="text-xs font-semibold text-slate-300 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-md">
                          {res.format} &bull; {res.fileSize}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-heading font-bold text-white line-clamp-2">
                      {res.title}
                    </h3>

                    <p className="text-slate-300 text-xs leading-relaxed line-clamp-3">
                      {res.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between gap-3">
                    <div className="text-[11px] text-slate-400 font-medium">
                      <span>Author: {res.author}</span>
                      <span className="block text-slate-500">{res.downloads} downloads</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenPreview(res)}
                        className="p-2 text-slate-300 hover:text-emerald-400 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
                        title="Quick Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDownload(res)}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Private Member Confidential Documents */}
        {activeTab === 'private' && (
          <div className="space-y-6">
            
            {/* Confidential Banner */}
            <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold px-3 py-0.5 rounded-full uppercase">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Confidential Teacher Vault</span>
                </div>
                <h3 className="text-2xl font-heading font-extrabold text-white">
                  SIBITO Member-Only Practical Mark Schemes &amp; Advance Instructions
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  These materials are strictly restricted to authenticated Singida secondary school biology teachers, headmasters, and laboratory technicians to maintain regional mock examination integrity.
                </p>
              </div>

              {!currentUser ? (
                <button
                  onClick={openAuthModal}
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-5 py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer shrink-0"
                >
                  <Lock className="w-4 h-4" />
                  <span>Sign In as Biology Teacher</span>
                </button>
              ) : (
                <div className="bg-emerald-950 border border-emerald-800 p-3.5 rounded-2xl text-xs text-emerald-300 font-semibold space-y-1 shrink-0">
                  <span className="block font-extrabold text-white flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Access Granted
                  </span>
                  <span>Signed in as {memberProfile?.fullName || currentUser.email}</span>
                </div>
              )}
            </div>

            {/* Private Docs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPrivateDocs.map((pDoc) => (
                <div
                  key={pDoc.id}
                  className="rounded-2xl p-6 border shadow-xl transition-all flex flex-col justify-between relative bg-slate-900 border-slate-800 hover:border-emerald-500/50"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase">
                        {pDoc.category}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                        {pDoc.securityHash}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-heading font-bold text-white leading-snug">
                        {pDoc.title}
                      </h3>

                      {!currentUser && (
                        <div className="p-2 bg-amber-950 text-amber-400 rounded-lg border border-amber-800 shrink-0" title="Restricted document">
                          <Lock className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <p className="text-slate-300 text-xs leading-relaxed">
                      {pDoc.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {pDoc.level} &bull; {pDoc.format} ({pDoc.fileSize})
                    </span>

                    {currentUser ? (
                      <button
                        onClick={() => handlePrivateDownload(pDoc)}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Private File</span>
                      </button>
                    ) : (
                      <button
                        onClick={openAuthModal}
                        className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer border border-slate-700"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Sign In to Download</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Quick Preview Modal */}
        {previewResource && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative animate-in zoom-in-95 max-h-[90vh] overflow-y-auto text-white">
              <button
                onClick={() => setPreviewResource(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/60"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  {previewResource.level} &bull; {previewResource.type}
                </span>
                <h3 className="text-xl font-heading font-bold text-white">
                  {previewResource.title}
                </h3>
              </div>

              {/* Image Preview if uploaded image */}
              {previewResource.fileData && (previewResource.format === 'PNG' || previewResource.format === 'JPG' || previewResource.format === 'JPEG') && (
                <div className="rounded-xl overflow-hidden border border-slate-800 max-h-60 bg-slate-950 flex items-center justify-center">
                  <img src={previewResource.fileData} alt={previewResource.title} className="max-h-60 object-contain w-full" />
                </div>
              )}

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300">
                <p><strong className="text-white">Description:</strong> {previewResource.description}</p>
                <p><strong className="text-white">Author/Source:</strong> {previewResource.author}</p>
                <p><strong className="text-white">File Format:</strong> <span className="font-mono bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded text-white">{previewResource.format}</span> ({previewResource.fileSize})</p>
                <p><strong className="text-white">Region Usage:</strong> Singida Secondary Schools (O-Level &amp; A-Level)</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleDownload(previewResource);
                    setPreviewResource(null);
                  }}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Document</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Document Upload Modal Component */}
        <UploadDocumentModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
        />

      </div>
    </section>
  );
};

