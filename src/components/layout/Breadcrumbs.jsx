import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav className="flex items-center gap-1.5 text-body-xs text-slate-500 mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {item.to ? (
            <Link to={item.to} className="hover:text-indigo-600 transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-900 font-semibold">{item.label}</span>
          )}
          {i < items.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 text-left">
      <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-900 tracking-tight mb-1">{title}</h1>
      {subtitle && <p className="text-body-sm text-slate-500">{subtitle}</p>}
      {children}
    </div>
  );
}
