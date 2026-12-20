import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
      <div className="w-9 h-9 rounded-[10px] bg-plum text-cream border-[1.5px] border-plum shadow-hard-sm flex items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5">
        <Store className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <span className="font-display italic text-[28px] leading-none text-plum tracking-tight">
        Acadkart
      </span>
    </Link>
  );
}
