import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav className="flex items-center gap-1 text-body-sm text-on-surface-variant mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {item.to ? (
            <Link to={item.to} className="hover:text-primary transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-on-surface font-medium">{item.label}</span>
          )}
          {i < items.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-outline" />}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6">
      <h1 className="text-headline-lg md:text-headline-lg text-on-surface mb-1">{title}</h1>
      {subtitle && <p className="text-body-lg text-on-surface-variant">{subtitle}</p>}
      {children}
    </div>
  );
}
