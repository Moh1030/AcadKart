import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-plum/70 mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {item.to ? (
            <Link to={item.to} className="hover:text-plum hover:underline underline-offset-4 transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-plum font-medium">{item.label}</span>
          )}
          {i < items.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-plum/45" strokeWidth={1.75} />}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 text-left">
      <h1 className="font-display text-3xl md:text-4xl font-extrabold text-plum tracking-tight mb-1">{title}</h1>
      {subtitle && <p className="text-body-sm text-plum/70">{subtitle}</p>}
      {children}
    </div>
  );
}
