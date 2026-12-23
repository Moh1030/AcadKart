import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '@/components/layout/Header/Header';
import BottomNav from '@/components/layout/BottomNav';
import Footer from '@/components/layout/Footer';
import CommandPalette from '@/components/ui/CommandPalette';
import CollegeAreaPrompt from '@/features/auth/components/CollegeAreaPrompt';

export default function Layout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname } = useLocation();
  const hideBottomNav = pathname.startsWith('/listing/');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Header onOpenCommandPalette={() => setPaletteOpen(true)} />
      <main className={`flex-1 ${hideBottomNav ? '' : 'pb-20 md:pb-0'}`}>
        <Outlet />
      </main>
      <Footer />
      {!hideBottomNav && <BottomNav />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <CollegeAreaPrompt />
    </div>
  );
}
