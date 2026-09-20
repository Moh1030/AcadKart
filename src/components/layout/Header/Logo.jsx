import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
      <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-300">
        <Store className="w-5 h-5 text-white" />
      </div>
      <span className="font-display text-xl font-bold text-gray-900 tracking-tight group-hover:text-indigo-600 transition-colors">
        Acadkart
      </span>
    </Link>
  );
}
