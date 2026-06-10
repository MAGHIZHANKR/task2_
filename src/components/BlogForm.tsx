import { useState, useEffect } from 'react';
import { CreatePostInput, Post } from '../types.js';
import { Save, X, Eye, Edit3, HelpCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';

interface BlogFormProps {
  postToEdit?: Post | null;
  onSave: (data: CreatePostInput) => Promise<void>;
  onCancel: () => void;
}

const CATEGORY_PRESETS = ['Technology', 'Design', 'Lifestyle', 'Productivity', 'General'];

export default function BlogForm({ postToEdit, onSave, onCancel }: BlogFormProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('General');

  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  useEffect(() => {
    if (postToEdit) {
      setTitle(postToEdit.title);
      setSummary(postToEdit.summary || '');
      setContent(postToEdit.content);
      setAuthor(postToEdit.author || '');
      setCategory(postToEdit.category || 'General');
    } else {
      setTitle('');
      setSummary('');
      setContent('');
      setAuthor('');
      setCategory('General');
    }
  }, [postToEdit]);

  const validate = () => {
    const newErrors: { title?: string; content?: string } = {};
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!content.trim()) {
      newErrors.content = 'Content is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        author: author.trim() || 'Anonymous',
        category: category
      });
    } catch (err) {
      console.error('Error submitting post:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      id="blog-form-container"
    >
      <div className="flex items-center justify-between pb-6 border-b border-stone-200 mb-8 sm:mb-10">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
            {postToEdit ? 'Edit Article' : 'Write a New Article'}
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {postToEdit ? 'Refine and publish your edits for everyone to read.' : 'Share your stories, ideas, and knowledge with the world.'}
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          title="Cancel"
          id="btn-form-close"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8" id="blog-form">
        {/* Title input */}
        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-semibold text-stone-700">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors({ ...errors, title: undefined });
            }}
            placeholder="A catchy, concise headline..."
            className={`w-full px-4 py-3 bg-white border ${
              errors.title ? 'border-red-400 focus:ring-red-200 focus:border-red-500' : 'border-stone-250 focus:ring-stone-400/50 focus:border-stone-900'
            } rounded-xl text-stone-900 placeholder-stone-400 shadow-xs focus:ring-2 focus:outline-none transition-all duration-150`}
          />
          {errors.title && (
            <p className="text-red-600 text-xs font-medium" id="error-title">
              {errors.title}
            </p>
          )}
        </div>

        {/* Metadata section (Author, Category) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="author" className="block text-sm font-semibold text-stone-700">
              Author
            </label>
            <input
              type="text"
              id="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name or pen name (defaults to Anonymous)..."
              className="w-full px-4 py-3 bg-white border border-stone-250 rounded-xl text-stone-900 placeholder-stone-400 shadow-xs focus:ring-2 focus:ring-stone-400/50 focus:border-stone-900 focus:outline-none transition-all duration-150"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="category" className="block text-sm font-semibold text-stone-700">
              Category
            </label>
            <div className="relative">
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-stone-250 rounded-xl text-stone-900 shadow-xs focus:ring-2 focus:ring-stone-400/50 focus:border-stone-900 focus:outline-none transition-all duration-150 appearance-none cursor-pointer"
              >
                {CATEGORY_PRESETS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Summary input */}
        <div className="space-y-2">
          <label htmlFor="summary" className="block text-sm font-semibold text-stone-700 font-sans">
            Short Summary
          </label>
          <textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="A brief overview or hook used for article previews (approx. 1-2 sentences)..."
            rows={2}
            className="w-full px-4 py-3 bg-white border border-stone-250 rounded-xl text-stone-900 placeholder-stone-400 shadow-xs focus:ring-2 focus:ring-stone-400/50 focus:border-stone-900 focus:outline-none transition-all duration-150 resize-none"
            maxLength={200}
          />
          <div className="flex justify-between items-center text-xs text-stone-400">
            <span>Succinct summaries entice more readers.</span>
            <span>{summary.length}/200 characters</span>
          </div>
        </div>

        {/* Rich content text-editor with MarkDown preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between pb-1">
            <label className="block text-sm font-semibold text-stone-700">
              Content <span className="text-red-500">*</span>
            </label>
            
            {/* Tabs toggle */}
            <div className="inline-flex rounded-lg bg-stone-100 p-0.5" id="write-preview-tabs">
              <button
                type="button"
                onClick={() => setActiveTab('write')}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all ${
                  activeTab === 'write' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
                }`}
                id="btn-tab-write"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all ${
                  activeTab === 'preview' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-900'
                }`}
                id="btn-tab-preview"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>
          </div>

          {activeTab === 'write' ? (
            <div className="space-y-2">
              <textarea
                id="content"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errors.content) setErrors({ ...errors, content: undefined });
                }}
                placeholder="Unleash your wisdom. You can use full Markdown formatting (e.g. ## For headings, **for bold text**, or - for bullets)..."
                rows={12}
                className={`w-full px-4 py-3 bg-white border ${
                  errors.content ? 'border-red-400 focus:ring-red-200 focus:border-red-500' : 'border-stone-250 focus:ring-stone-400/50 focus:border-stone-900'
                } rounded-xl font-sans text-stone-900 placeholder-stone-400 shadow-xs focus:ring-2 focus:outline-none transition-all duration-150`}
              />
              <div className="flex items-center text-xs text-stone-400 bg-stone-50 p-2.5 rounded-lg border border-stone-200/55">
                <HelpCircle className="w-3.5 h-3.5 mr-1 text-stone-500" />
                <span>Markdown is fully supported! Headings, bold text, italics, bullet lists, code blocks, quote blocks and links are styled naturally.</span>
              </div>
            </div>
          ) : (
            <div className="w-full bg-white border border-stone-200 rounded-xl p-6 sm:p-8 min-h-[300px] max-h-[500px] overflow-y-auto shadow-inner markdown-body">
              {content.trim() ? (
                <ReactMarkdown>{content}</ReactMarkdown>
              ) : (
                <p className="text-stone-400 italic text-sm text-center py-20">
                  Your formatted markdown preview will appear here once you type some content...
                </p>
              )}
            </div>
          )}

          {errors.content && (
            <p className="text-red-600 text-xs font-medium" id="error-content">
              {errors.content}
            </p>
          )}
        </div>

        {/* Footer controls */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-250">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-white hover:bg-stone-105 border border-stone-300 text-stone-700 hover:text-stone-900 font-semibold rounded-lg text-sm active:scale-[0.98] transition-all duration-150 cursor-pointer"
            id="btn-form-cancel"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-50 font-semibold rounded-lg text-sm shadow-sm active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            id="btn-form-submit"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : postToEdit ? 'Save Changes' : 'Publish Article'}</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
}
