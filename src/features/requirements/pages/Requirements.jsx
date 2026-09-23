import { useState, useEffect } from 'react';
import { BookOpen, User, MessageCircle, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useChat } from '@/features/chat/hooks/useChat';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { uploadImage } from '@/config/cloudinary';
import {
  subscribeToRequirements,
  sendConnectNotification,
  addRequirement,
} from '@/features/requirements/services/requirements.service';
import { formatTimeAgo } from '@/utils/format';

import LazyImage from '@/components/ui/LazyImage';

import { motion } from 'framer-motion';

function RequirementSkeleton() {
  return (
    <div className="card bg-white border border-gray-100 p-6 flex gap-6 animate-pulse">
      <div className="flex-1 space-y-4">
        <div className="h-6 w-1/3 rounded-lg bg-gray-200 animate-shimmer" />
        <div className="h-4 w-5/6 rounded-lg bg-gray-200 animate-shimmer" />
        <div className="h-4 w-1/2 rounded bg-gray-200 animate-shimmer" />
      </div>
    </div>
  );
}

export default function Requirements() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { startConversation, setActiveConversationId } = useChat();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('browse');

  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [revealedContacts, setRevealedContacts] = useState({});

  // Fetch requirements
  useEffect(() => {
    const unsubscribe = subscribeToRequirements((list) => {
      setRequirements(list);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleConnect = async (req) => {
    if (!user) {
      showToast('Please sign in to connect with posters', 'error');
      return;
    }

    if (req.postedBy === user.id) {
      showToast("This is your own posting!", 'info');
      return;
    }

    try {
      await sendConnectNotification(req.postedBy, req.title, user.name, req.id, user.id);

      const convId = await startConversation(
        `req_${req.id}`,
        `Req: ${req.title}`,
        req.imageUrl || '',
        0,
        req.postedBy,
        req.postedByName,
        ''
      );
      setActiveConversationId(convId);
      navigate('/chat');
      showToast('Connecting via chat...', 'success');
    } catch (err) {
      showToast('Connection failed', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please login to post requirements', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = '';
      if (imageFile) {
        showToast('Uploading reference image...', 'info');
        imageUrl = await uploadImage(imageFile);
      }

      const newReq = {
        title,
        description,
        department,
        year,
        semester,
        imageUrl,
        postedBy: user.id,
        postedByName: user.name,
        createdAt: Date.now(),
        status: 'open',
      };

      await addRequirement(newReq);
      showToast('Requirement posted successfully!', 'success');

      // Reset
      setTitle('');
      setDescription('');
      setDepartment('');
      setYear('');
      setSemester('');
      setImageFile(null);
      setImagePreview(null);
      setActiveTab('browse');
    } catch (e) {
      console.error(e);
      showToast('Failed to post requirement. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-6 py-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8 text-left">
        <PageHeader title="Student Requirements" subtitle="Post what you need and let other campus students find it for you" />
        
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8 text-left">
        <PageHeader title="Student Requirements" subtitle="Post what you need and let other campus students find it for you" />
        
        <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 shrink-0 self-start sm:self-center">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-4 py-2 text-body-sm font-semibold rounded-xl transition-all ${
              activeTab === 'browse' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Browse Requests
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 text-body-sm font-semibold rounded-xl transition-all ${
                activeTab === 'add' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Post Request
            </button>
          )}
        </div>
      </div>

      {activeTab === 'browse' ? (
        loading ? (
          <div className="space-y-4">
            <RequirementSkeleton />
            <RequirementSkeleton />
          </div>
        ) : requirements.length === 0 ? (
          <div className="card p-16 text-center bg-white border border-slate-200/80 rounded-2xl">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-display text-body-lg font-bold text-slate-900 mb-1">No requests posted yet</h3>
            <p className="text-body-sm text-slate-500">Be the first to post a study material or textbook request!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requirements.map((req) => (
              <motion.div
                key={req.id}
                whileHover={{ scale: 1.005 }}
                className="card p-6 bg-white border border-slate-200/80 rounded-2xl flex flex-col md:flex-row gap-6 text-left hover:shadow-md transition-all"
              >
                {req.imageUrl && (
                  <div className="w-full md:w-32 aspect-square rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-200/60">
                    <LazyImage src={req.imageUrl} alt={req.title} className="w-full h-full object-cover" />
                  </div>
                )}
                
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <h3 className="font-display text-xl font-bold text-slate-900 leading-tight">
                        {req.title}
                      </h3>
                      <div className="flex gap-1.5 flex-wrap text-[10px] font-bold uppercase tracking-wider">
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {req.department}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {req.year} Year
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          Sem {req.semester}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-body-sm text-slate-600 mt-3 leading-relaxed whitespace-pre-line">
                      {req.description}
                    </p>

                    {revealedContacts[req.id] && (
                      <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-body-sm font-semibold text-slate-900">
                          Contact Info: <span className="text-indigo-600 hover:underline">{revealedContacts[req.id]}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-100 flex-wrap">
                    <div className="flex items-center gap-1.5 text-body-xs text-slate-500 font-medium">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>Posted by {req.postedByName}</span>
                      <span className="mx-1">•</span>
                      <span>{formatTimeAgo(req.createdAt)}</span>
                    </div>
                    
                    <button
                      onClick={() => handleConnect(req)}
                      className="btn-primary !py-2 !px-4 text-body-xs rounded-xl"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Connect
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <form onSubmit={handleSubmit} className="card p-8 bg-white border border-slate-200/80 rounded-2xl space-y-5 max-w-xl mx-auto text-left shadow-xs">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Post Requirement</h2>
          
          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">What do you need? *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Calculus Vol 1 Textbook by Thomas"
              className="input-base"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-body-sm font-semibold text-slate-700">Department *</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. CSE, EE"
                className="input-base"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-body-sm font-semibold text-slate-700">Year *</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="input-base"
                required
              >
                <option value="">Select Year</option>
                <option value="1st">1st Year</option>
                <option value="2nd">2nd Year</option>
                <option value="3rd">3rd Year</option>
                <option value="4th">4th Year</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-body-sm font-semibold text-slate-700">Semester *</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="input-base"
                required
              >
                <option value="">Select Sem</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={String(s)}>Sem {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Details / Specifications *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain edition, state of the item, when you need it, etc."
              rows={4}
              className="input-base resize-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Reference Image (optional)</label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="req-image-upload"
              />
              <label
                htmlFor="req-image-upload"
                className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-600 hover:bg-slate-50/60 transition-all"
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="max-h-40 rounded-xl object-cover" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-body-sm font-semibold text-slate-700">Upload Reference Photo</span>
                    <span className="text-[10px] text-slate-400 mt-1">JPG, PNG up to 5MB</span>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-50 mt-4 rounded-xl py-3"
          >
            {submitting ? 'Posting...' : 'Post Requirement'}
          </button>
        </form>
      )}
    </motion.div>
  );
}
