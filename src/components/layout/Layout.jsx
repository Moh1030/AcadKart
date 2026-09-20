import { Outlet } from 'react-router-dom';
import Header from '@/components/layout/Header/Header';
import BottomNav from '@/components/layout/BottomNav';
import Footer from '@/components/layout/Footer';


export default function Layout() {
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
