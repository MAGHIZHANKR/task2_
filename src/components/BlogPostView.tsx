import { useState } from 'react';
import { Post } from '../types.js';
import { Calendar, User, Clock, ArrowLeft, Edit2, Trash2, Tag, AlertTriangle, Check, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

interface BlogPostViewProps {
  post: Post;
  onBack: () => void;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => Promise<void>;
}

export default function BlogPostView({ post, onBack, onEdit, onDelete }: BlogPostViewProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(post.id);
    } catch (err) {
      console.error('Error deleting post:', err);
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      id={`blog-view-${post.id}`}
    >
      {/* Navigation & Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 sm:mb-10 pb-6 border-b border-stone-200">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-stone-600 hover:text-stone-900 font-medium transition-colors cursor-pointer self-start"
          id="btn-back"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </button>

        {/* Management Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onEdit(post)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-stone-700 hover:text-stone-900 hover:bg-stone-100 rounded-lg text-sm font-medium border border-stone-200 transition-all active:scale-[0.98]"
            id="btn-edit-post"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Article</span>
          </button>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-red-50 text-red-700 hover:bg-red-100/80 rounded-lg text-sm font-medium border border-red-100 transition-all active:scale-[0.98]"
              id="btn-delete-trigger"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          ) : (
            <div className="flex items-center bg-red-50 border border-red-250 p-1.5 rounded-lg space-x-2 shadow-sm">
              <span className="text-xs font-semibold text-red-800 flex items-center px-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-red-700 animate-pulse" />
                Confirm?
              </span>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer"
                id="btn-delete-confirm"
                title="Yes, Delete Post"
              >
                {isDeleting ? '...' : <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="p-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded text-xs font-bold transition-all cursor-pointer"
                id="btn-delete-cancel"
                title="Cancel Deletion"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Blog Header */}
      <div className="mb-8">
        {/* Category Label */}
        <div className="flex items-center space-x-2 mb-4">
          <Tag className="w-4 h-4 text-stone-400" />
          <span className="text-xs uppercase tracking-wider font-bold text-stone-500">
            {post.category}
          </span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4.5xl md:text-5xl font-bold tracking-tight text-stone-900 mb-6 leading-tight">
          {post.title}
        </h1>

        {/* Post Meta Information */}
        <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-stone-500 bg-white p-4 rounded-xl border border-stone-200/60 shadow-xs">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded-full bg-stone-900 text-stone-100 flex items-center justify-center font-serif text-xs font-bold">
              {post.author.charAt(0).toUpperCase()}
            </div>
            <span className="font-semibold text-stone-800">{post.author}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4 text-stone-400" />
            <span>{formatDate(post.publishDate)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4 text-stone-400" />
            <span>{post.readTime}</span>
          </div>
        </div>
      </div>

      {/* Summary Highlight Box */}
      {post.summary && (
        <div className="p-5 bg-stone-100 rounded-xl border-l-4 border-stone-900 text-stone-700 italic text-base mb-10 shadow-xs">
          {post.summary}
        </div>
      )}

      {/* Main Blog Body Content */}
      <div className="markdown-body bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-sm">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      {/* Footer navigation */}
      <div className="mt-12 pt-8 border-t border-stone-200 flex justify-center">
        <button
          onClick={onBack}
          className="px-6 py-2.5 border border-stone-300 hover:border-stone-400 text-stone-700 hover:text-stone-900 font-medium text-sm rounded-lg transition-colors cursor-pointer active:scale-95"
          id="btn-back-bottom"
        >
          Back to List
        </button>
      </div>
    </motion.div>
  );
}
