import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import {
  X,
  UploadCloud,
  FileText,
  FileCheck,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Lock,
  Globe,
  FileType,
  Image as ImageIcon
} from 'lucide-react';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess?: () => void;
}

export const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.txt', '.doc', '.docx'];

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess
}) => {
  const { currentUser, memberProfile, openAuthModal } = useAuth();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Scheme of Work');
  const [level, setLevel] = useState('Form 4');
  const [isPrivate, setIsPrivate] = useState(false);
  const [authorName, setAuthorName] = useState(memberProfile?.fullName || 'Tr. Singida Biology Educator');

  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [successAlert, setSuccessAlert] = useState(false);

  if (!isOpen) return null;

  const validateAndSetFile = (file: File) => {
    setErrorMsg('');
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorMsg(`Invalid file type "${ext}". Supported formats are: .pdf, .png, .jpg, .txt, .doc, .docx`);
      setSelectedFile(null);
      setFileDataUrl('');
      return;
    }

    // Check size limit (max 10 MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg(`File size (${formatBytes(file.size)}) exceeds the 10 MB limit. Please select a document under 10 MB.`);
      setSelectedFile(null);
      setFileDataUrl('');
      return;
    }

    setSelectedFile(file);
    if (!title) {
      // Auto fill title without file extension
      const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      setTitle(nameWithoutExt);
    }

    // Read file into Data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setFileDataUrl(e.target?.result as string || '');
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read file contents.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a valid document file first (.pdf, .png, .jpg, .txt, .doc).');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMsg('File size exceeds 10 MB limit. Please select a smaller document.');
      return;
    }

    setUploading(true);
    setErrorMsg('');

    try {
      const ext = selectedFile.name.split('.').pop()?.toUpperCase() || 'PDF';
      const CHUNK_SIZE = 400 * 1024; // 400 KB base64 characters per chunk
      const needsChunking = fileDataUrl.length > 700000;

      if (needsChunking) {
        const chunks: string[] = [];
        for (let i = 0; i < fileDataUrl.length; i += CHUNK_SIZE) {
          chunks.push(fileDataUrl.substring(i, i + CHUNK_SIZE));
        }

        const docPayload = {
          title: title || selectedFile.name,
          description: description || `Uploaded by ${authorName} for ${level} biology curriculum.`,
          category,
          level,
          format: ext,
          fileSize: formatBytes(selectedFile.size),
          author: authorName || (currentUser?.displayName || 'Singida Biology Teacher'),
          uploaderUid: currentUser?.uid || 'guest-teacher',
          isPrivate: isPrivate,
          isApproved: false,
          status: 'Pending Approval',
          isChunked: true,
          totalChunks: chunks.length,
          fileData: '', // Left empty on root document to remain well under 1MB limit
          downloadsCount: 1,
          createdAt: new Date().toISOString()
        };

        const docRef = await addDoc(collection(db, 'uploaded_documents'), docPayload);

        // Upload chunks to subcollection
        for (let idx = 0; idx < chunks.length; idx++) {
          await addDoc(collection(db, 'uploaded_documents', docRef.id, 'chunks'), {
            chunkIndex: idx,
            data: chunks[idx]
          });
        }
      } else {
        const docPayload = {
          title: title || selectedFile.name,
          description: description || `Uploaded by ${authorName} for ${level} biology curriculum.`,
          category,
          level,
          format: ext,
          fileSize: formatBytes(selectedFile.size),
          author: authorName || (currentUser?.displayName || 'Singida Biology Teacher'),
          uploaderUid: currentUser?.uid || 'guest-teacher',
          isPrivate: isPrivate,
          isApproved: false,
          status: 'Pending Approval',
          isChunked: false,
          totalChunks: 1,
          fileData: fileDataUrl, // base64 data URI
          downloadsCount: 1,
          createdAt: new Date().toISOString()
        };

        await addDoc(collection(db, 'uploaded_documents'), docPayload);
      }

      setSuccessAlert(true);
      setTimeout(() => {
        setSuccessAlert(false);
        if (onUploadSuccess) onUploadSuccess();
        onClose();
      }, 1800);
    } catch (err: any) {
      console.error('Document upload error:', err);
      let msg = err.message || 'Failed to publish document to Firestore. Please try again.';
      setErrorMsg(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <UploadCloud className="w-4 h-4 text-emerald-400" />
            <span>Teacher Document Portal</span>
          </div>

          <h3 className="text-2xl font-heading font-extrabold text-white">
            Upload Biology Teaching Document
          </h3>

          <p className="text-xs text-slate-400">
            Share practical manuals, schemes of work, mock exams, or lab diagrams with fellow educators in Singida Region.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-950/90 border border-red-800/80 p-3.5 rounded-xl text-xs text-red-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success Alert */}
        {successAlert && (
          <div className="bg-emerald-950 border border-emerald-800 p-4 rounded-xl text-xs text-emerald-300 flex items-center gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <strong className="block font-bold text-white text-sm">Document Uploaded Successfully!</strong>
              <span>Your file has been submitted and is pending admin approval before appearing in the public hub.</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* File Upload Zone */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Select Document File * <span className="text-emerald-400 font-normal">(.pdf, .png, .jpg, .txt, .doc, .docx)</span>
            </label>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer relative ${
                dragActive
                  ? 'border-emerald-500 bg-emerald-950/40'
                  : selectedFile
                  ? 'border-emerald-500/60 bg-slate-950'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-950'
              }`}
            >
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt,.doc,.docx"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {selectedFile ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <FileCheck className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white line-clamp-1">{selectedFile.name}</h4>
                      <p className="text-xs text-slate-400">{formatBytes(selectedFile.size)} &bull; Ready for upload</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => { setSelectedFile(null); setFileDataUrl(''); }}
                    className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 rounded-lg text-xs"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="space-y-2 py-2">
                  <UploadCloud className="w-10 h-10 text-emerald-400 mx-auto" />
                  <p className="text-xs text-slate-300">
                    <strong className="text-emerald-400">Click to browse</strong> or drag and drop document file here
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Supported formats: <span className="font-mono text-slate-400">.pdf, .png, .jpg, .txt, .doc, .docx</span> (Max 10 MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Document Meta Info */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Document Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Form 4 Plant Transport Practical Guide 2026"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Category / Type *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Scheme of Work">Scheme of Work</option>
                <option value="Practical Manual">Practical Manual / SOP</option>
                <option value="NECTA Mock Exam">NECTA Mock Exam / Paper</option>
                <option value="Revision Notes">Revision Notes &amp; Handout</option>
                <option value="Lesson Plan">Lesson Plan</option>
                <option value="Lab Safety & Reagents">Lab Safety &amp; Reagents</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Level / Target Class *</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Form 1">Form 1 Biology</option>
                <option value="Form 2">Form 2 Biology</option>
                <option value="Form 3">Form 3 Biology</option>
                <option value="Form 4">Form 4 Biology (O-Level)</option>
                <option value="Form 5">Form 5 Biology (A-Level)</option>
                <option value="Form 6">Form 6 Biology (A-Level)</option>
                <option value="Teacher CPD">Teacher CPD / General</option>
              </select>
            </div>
          </div>

          {/* Privacy Level */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-slate-300">Access Level</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`p-3 rounded-xl border text-left text-xs space-y-1 transition-all cursor-pointer ${
                  !isPrivate
                    ? 'bg-emerald-950/60 border-emerald-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>Public Bank</span>
                </div>
                <p className="text-[10px] text-slate-400">Available to all Singida teachers &amp; students</p>
              </button>

              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`p-3 rounded-xl border text-left text-xs space-y-1 transition-all cursor-pointer ${
                  isPrivate
                    ? 'bg-amber-950/60 border-amber-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Private Member Vault</span>
                </div>
                <p className="text-[10px] text-slate-400">Restricted to authenticated biology members</p>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Author / Teacher Name</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. Tr. Neema Kimaro (Iramba Sec)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Brief Description / Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context, syllabus references, or practical tips for this document..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer mt-2"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing Document to SIBITO...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Upload &amp; Publish Document</span>
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};
