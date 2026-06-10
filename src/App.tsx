import { useState, useEffect } from 'react';
import { Post, CreatePostInput } from './types.js';
import Navbar from './components/Navbar.js';
import BlogCard from './components/BlogCard.js';
import BlogPostView from './components/BlogPostView.js';
import BlogForm from './components/BlogForm.js';
import { RefreshCw, BookOpen, Search, Sparkles, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORY_PRESETS = ['All', 'Technology', 'Design', 'Lifestyle', 'Productivity', 'General'];

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View state tracking
  const [currentView, setCurrentView] = useState<'home' | 'create' | 'edit' | 'post'>('home');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  
  // Search and Category selectors
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Interactive feedback alerts
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Load all posts on startup
  useEffect(() => {
    fetchPosts();
  }, []);

  const triggerFeedback = (message: string, type: 'success' | 'error') => {
    setFeedback({ message, type });
    setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/posts');
      if (!response.ok) {
        throw new Error(`Failed to load posts (Status ${response.status})`);
      }
      const data = await response.json();
      setPosts(data);
    } catch (err: any) {
      console.error('Error fetching posts:', err);
      setError(err?.message || 'Could not connect to database server. Please verify database script.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (input: CreatePostInput) => {
    try {
      const response = await fetch('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to create post');
      }

      const newPost = await response.json();
      setPosts((prev) => [newPost, ...prev]);
      setCurrentView('home');
      triggerFeedback('Your post is live and published successfully!', 'success');
    } catch (err: any) {
      triggerFeedback(err.message || 'Error occurred while saving.', 'error');
      throw err;
    }
  };

  const handleUpdatePost = async (input: CreatePostInput) => {
    if (!selectedPost) return;

    try {
      const response = await fetch(`/posts/${selectedPost.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update post');
      }

      const updated = await response.json();
      setPosts((prev) => prev.map(p => p.id === selectedPost.id ? updated : p));
      setSelectedPost(updated);
      setCurrentView('post');
      triggerFeedback('Article updated successfully!', 'success');
    } catch (err: any) {
      triggerFeedback(err.message || 'Error saving details.', 'error');
      throw err;
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      const response = await fetch(`/posts/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to delete post');
      }

      setPosts((prev) => prev.filter(p => p.id !== id));
      setCurrentView('home');
      setSelectedPost(null);
      triggerFeedback('Article has been permanently removed.', 'success');
    } catch (err: any) {
      triggerFeedback(err.message || 'Failed to delete article.', 'error');
      throw err;
    }
  };

  // Quick navigation helpers
  const showPostDetail = (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (post) {
      setSelectedPost(post);
      setCurrentView('post');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const startCreate = () => {
    setSelectedPost(null);
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEdit = (post: Post) => {
    setSelectedPost(post);
    setCurrentView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showHome = () => {
    setCurrentView('home');
    setSelectedPost(null);
  };

  // Filter posts based on search query or selected category presets
  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'All' || post.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const matchesSearch = 
      post.title.toLowerCase().includes(query) ||
      (post.summary && post.summary.toLowerCase().includes(query)) ||
      post.content.toLowerCase().includes(query) ||
      post.category.toLowerCase().includes(query) ||
      post.author.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]" id="app-root">
      {/* Navbar Integration */}
      <Navbar
        onNavigateHome={showHome}
        onNavigateCreate={startCreate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentView={currentView}
      />

      {/* Floating feedback notification toasts */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-xl shadow-lg border flex items-center space-x-2.5 max-w-sm ${
              feedback.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-red-50 text-red-800 border-red-250'
            }`}
            id="toast-notification"
          >
            <div className={`w-2 h-2 rounded-full ${feedback.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} animate-ping`} />
            <span className="text-sm font-semibold">{feedback.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {/* 1. HOMEPAGE VIEW */}
          {currentView === 'home' && (
            <motion.div
              key="home-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16"
              id="view-home"
            >
              {/* Slate Editorial Hero Banner */}
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-4" id="home-editorial-header">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#1E1E1E] text-[#FFFDF9] text-xs font-semibold uppercase tracking-wider rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>The Written word</span>
                </span>
                <h1 className="font-serif text-4.5xl sm:text-6xl md:text-7xl font-bold text-stone-900 tracking-tight leading-tighter">
                  Insights & Stories.
                </h1>
                <p className="text-stone-500 text-base sm:text-lg max-w-2xl mx-auto font-sans leading-relaxed">
                  A beautiful platform built for clarity, featuring minimalist design to let your thoughts breathe and your articles shine.
                </p>
                <div className="pt-2">
                  <button
                    onClick={startCreate}
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-stone-900 text-stone-50 font-medium rounded-xl hover:bg-stone-800 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
                    id="btn-hero-write"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Begin Writing</span>
                  </button>
                </div>
              </div>

              {/* Filtering row & Categories selector */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-stone-200/80 mb-10">
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-stone-400" />
                  <span className="text-sm text-stone-500 font-semibold uppercase tracking-wider">Topics:</span>
                </div>
                
                {/* Horizontal Category Pill buttons container */}
                <div className="flex flex-wrap gap-2" id="category-pills">
                  {CATEGORY_PRESETS.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        // Clear queries to preserve logic
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-stone-900 text-stone-50 hover:bg-stone-800 shadow-sm'
                          : 'bg-white text-stone-600 hover:text-stone-900 border border-stone-200 hover:border-stone-300'
                      }`}
                      id={`pill-${cat}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Loader / Empty States / Listing Grid */}
              {loading ? (
                <div className="py-24 text-center justify-center flex flex-col items-center space-y-4" id="home-loader">
                  <RefreshCw className="h-8 w-8 text-stone-400 animate-spin" />
                  <span className="text-sm text-stone-500 font-medium">Fetching articles from database...</span>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-xl mx-auto my-12 shadow-sm" id="home-error">
                  <h3 className="font-serif text-xl font-bold text-red-800 mb-2">Could Not Connect to Backend</h3>
                  <p className="text-red-700 text-sm leading-relaxed mb-6">{error}</p>
                  <button 
                    onClick={fetchPosts}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry Connection</span>
                  </button>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="bg-white border border-stone-200/80 rounded-2xl p-12 text-center max-w-xl mx-auto my-12 shadow-xs" id="empty-state">
                  <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-6 h-6 text-stone-400" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">No Articles Found</h3>
                  <p className="text-stone-500 text-sm leading-relaxed mb-6">
                    {searchQuery || selectedCategory !== 'All' 
                     ? "Your filter doesn't match any published articles. Please update your keywords or search another category." 
                     : "No blog posts yet. Be the pioneer and draft the inaugural journal entry."}
                  </p>
                  
                  {(searchQuery || selectedCategory !== 'All') ? (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                      }}
                      className="inline-flex items-center space-x-1.5 px-4.5 py-2 bg-stone-900 text-white hover:bg-stone-800 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear Search Filters</span>
                    </button>
                  ) : (
                    <button
                      onClick={startCreate}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 bg-stone-900 text-stone-50 font-semibold rounded-xl text-xs hover:bg-stone-800 transition-colors shadow-sm cursor-pointer"
                    >
                      <span>Create Inaugural Article</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="posts-grid">
                  {filteredPosts.map((post) => (
                    <BlogCard
                      key={post.id}
                      post={post}
                      onSelect={showPostDetail}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* 2. READ VIEW */}
          {currentView === 'post' && selectedPost && (
            <BlogPostView
              key="post-view-screen"
              post={selectedPost}
              onBack={showHome}
              onEdit={startEdit}
              onDelete={handleDeletePost}
            />
          )}

          {/* 3. CREATE OR EDIT VIEW */}
          {(currentView === 'create' || currentView === 'edit') && (
            <BlogForm
              key="post-form-screen"
              postToEdit={currentView === 'edit' ? selectedPost : null}
              onSave={currentView === 'edit' ? handleUpdatePost : handleCreatePost}
              onCancel={selectedPost ? () => setCurrentView('post') : showHome}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Aesthetic Site Footer */}
      <footer className="border-t border-stone-200 bg-stone-100/50 py-12 mt-20" id="site-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:justify-between sm:items-center gap-4">
          <p className="text-stone-400 text-xs font-mono">
            THE JOURNAL — MINIMAL PUBLISHING PLATFORM
          </p>
          <p className="text-stone-500 text-xs mt-2 sm:mt-0">
            Designed for reading. Engineered for writers. © 2026.
          </p>
        </div>
      </footer>
    </div>
  );
}
