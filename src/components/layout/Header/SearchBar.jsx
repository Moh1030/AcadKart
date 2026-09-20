import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import LocationBadge from './LocationBadge';

export default function SearchBar() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <div className="bg-gray-100/80 border border-gray-200/60 rounded-full px-3.5 py-1.5 flex items-center gap-2.5 flex-1 max-w-2xl focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100 transition-all duration-300 shadow-inner/5">
      <LocationBadge />

      <div className="w-px h-4 bg-gray-200 shrink-0" />

      <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 min-w-0">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search textbooks, electronics, bikes..."
          className="w-full bg-transparent border-0 py-0 text-body-sm text-gray-900 outline-none placeholder:text-gray-400"
        />
      </form>
    </div>
  );
}
