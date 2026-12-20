import { useLocation } from 'react-router-dom';
import PillNav from '@/components/reactbits/PillNav/PillNav';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Events', href: '/events' },
  { label: 'Requests', href: '/requirements' },
];

export default function NavLinks() {
  const location = useLocation();

  return (
    <PillNav
      items={navItems}
      activeHref={location.pathname}
      baseColor="rgb(var(--plum))"
      pillColor="rgb(var(--cream))"
      hoveredPillTextColor="rgb(var(--cream))"
      pillTextColor="rgb(var(--plum))"
      initialLoadAnimation={false}
    />
  );
}
