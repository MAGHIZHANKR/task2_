import { Post } from '../types.js';
import { Calendar, Clock, User, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface BlogCardProps {
  post: Post;
  onSelect: (id: string) => void;
}

export default function BlogCard({ post, onSelect }: BlogCardProps) {
  // Get neat category color badges
  const getCategoryStyles = (category: string) => {
    switch (category.toLowerCase()) {
      case 'lifestyle':
        return 'bg-amber-100/80 text-amber-800 border-amber-200/50';
      case 'design':
        return 'bg-teal-100/80 text-teal-800 border-teal-200/50';
      case 'technology':
        return 'bg-violet-100/80 text-violet-800 border-violet-200/50';
      case 'productivity':
        return 'bg-emerald-100/80 text-emerald-800 border-emerald-200/50';
      default:
        return 'bg-stone-100/80 text-stone-800 border-stone-200/50';
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <motion.article 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="group bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-stone-300 transition-all duration-200 flex flex-col h-full"
      id={`blog-card-${post.id}`}
    >
      <div className="p-6 sm:p-8 flex flex-col flex-1">
        {/* Category & Read Time */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${getCategoryStyles(post.category)}`}>
            {post.category}
          </span>
          <div className="flex items-center text-xs text-stone-500 font-medium">
            <Clock className="w-3.5 h-3.5 mr-1" />
            {post.readTime}
          </div>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onSelect(post.id)}
          className="font-serif text-2xl font-bold tracking-tight text-stone-900 group-hover:text-stone-700 cursor-pointer transition-colors duration-150 line-clamp-2 leading-tight mb-3"
          id={`blog-title-${post.id}`}
        >
          {post.title}
        </h3>

        {/* Summary */}
        <p className="text-stone-600 text-sm leading-relaxed mb-6 line-clamp-3">
          {post.summary || "No summary provided. Tap to read the full contents of this writeup."}
        </p>

        {/* Spacer */}
        <div className="mt-auto pt-4 border-t border-stone-100/75 flex items-center justify-between">
          {/* Author and Date */}
          <div className="flex items-center space-x-1 text-xs text-stone-500">
            <User className="w-3.5 h-3.5 mr-0.5 text-stone-400" />
            <span className="font-semibold text-stone-700 truncate max-w-[100px]">{post.author}</span>
            <span className="text-stone-300">•</span>
            <Calendar className="w-3.5 h-3.5 mr-0.5 text-stone-400" />
            <span>{formatDate(post.publishDate)}</span>
          </div>

          {/* CTA Link */}
          <button
            onClick={() => onSelect(post.id)}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-stone-900 group-hover:text-stone-600 group-hover:translate-x-0.5 transition-all duration-200"
            id={`blog-read-more-${post.id}`}
          >
            <span>Read</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
