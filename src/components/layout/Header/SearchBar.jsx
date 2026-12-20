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
    <div className="hidden lg:flex bg-transparent border-[1.5px] border-plum rounded-[10px] px-3 py-1.5 items-center gap-2 flex-1 max-w-md min-w-[200px] transition-colors duration-200 focus-within:bg-mint/30">
      <LocationBadge />

      <div className="w-px h-4 bg-plum/30 shrink-0" />

      <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 min-w-0">
        <Search className="w-4 h-4 text-plum/60 shrink-0" strokeWidth={1.75} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search textbooks, bikes..."
          aria-label="Search listings"
          className="w-full bg-transparent border-0 py-0 text-body-sm text-plum outline-none placeholder:text-plum/50"
        />
      </form>
    </div>
  );
}
