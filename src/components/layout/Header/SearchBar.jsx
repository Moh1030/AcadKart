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
    <div className="bg-bg border-[1.5px] border-ink/40 focus-within:border-ink focus-within:shadow-hard-sm rounded-lg px-3 py-1.5 flex items-center gap-2 flex-1 max-w-md transition-all">
      <LocationBadge />

      <div className="w-px h-4 bg-ink/25 shrink-0" />

      <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 min-w-0">
        <Search className="w-4 h-4 text-ink/55 shrink-0" strokeWidth={1.75} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search textbooks, bikes..."
          aria-label="Search listings"
          className="w-full bg-transparent border-0 py-0 text-body-sm text-ink outline-none placeholder:text-ink/45"
        />
      </form>
    </div>
  );
}
