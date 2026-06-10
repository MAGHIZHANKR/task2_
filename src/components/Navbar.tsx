import { Feather, Plus, Search, BookOpen } from 'lucide-react';

interface NavbarProps {
  onNavigateHome: () => void;
  onNavigateCreate: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentView: 'home' | 'create' | 'edit' | 'post';
}

export default function Navbar({
  onNavigateHome,
  onNavigateCreate,
  searchQuery,
  onSearchChange,
  currentView
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full glass-effect border-b border-stone-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <div 
            onClick={onNavigateHome}
            className="flex items-center space-x-2.5 cursor-pointer group"
            id="brand-logo"
          >
            <div className="bg-stone-900 text-stone-100 p-2 rounded-lg group-hover:bg-stone-800 transition-colors">
              <Feather className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 group-hover:text-stone-700 transition-colors">
              The Journal
            </span>
          </div>

          {/* Search bar - hidden if creating/editing */}
          <div className="flex-1 max-w-sm mx-4 hidden sm:block">
            {currentView === 'home' && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-stone-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search articles, authors or tags..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-stone-100/80 border border-stone-200 rounded-lg text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400/50 focus:border-stone-400 focus:bg-white transition-all duration-150"
                  id="search-input"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onNavigateHome}
              className={`text-sm font-medium transition-colors ${
                currentView === 'home' 
                  ? 'text-stone-900 border-b-2 border-stone-900 pb-0.5' 
                  : 'text-stone-500 hover:text-stone-900'
              }`}
              id="nav-home-btn"
            >
              All Articles
            </button>
            <button
              onClick={onNavigateCreate}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-stone-900 text-stone-50 hover:bg-stone-800 text-sm font-medium rounded-lg shadow-sm active:scale-[0.98] transition-all duration-150"
              id="nav-create-btn"
            >
              <Plus className="h-4 w-4" />
              <span>Write Post</span>
            </button>
          </div>
        </div>
        
        {/* Mobile search bar */}
        {currentView === 'home' && (
          <div className="py-2 border-t border-stone-100 sm:hidden">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-stone-400" />
              </div>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-900 focus:border-stone-900"
                id="search-mobile-input"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
