import { useEffect } from 'react';
import { BRAND } from '@/config/brand';

const ROUTE_META = [
  { match: (p) => p === '/', title: `${BRAND.name} | Someone nearby already has it`, desc: 'Buy, sell and rent textbooks, lab gear, cycles and hostel essentials with verified students at colleges near you.' },
  { match: (p) => p.startsWith('/search'), title: `Browse Listings — ${BRAND.name}`, desc: 'Search, filter and sort verified student listings to buy or rent.' },
  { match: (p) => p.startsWith('/listing/'), title: `Listing Details — ${BRAND.name}`, desc: 'View item details, safe meetup spot, and make an offer in-app.' },
  { match: (p) => p.startsWith('/chat'), title: `Messages — ${BRAND.name}`, desc: 'Chat with verified buyers and sellers and negotiate offers securely.' },
  { match: (p) => p.startsWith('/profile'), title: `Profile — ${BRAND.name}`, desc: 'Manage your listings, purchases, sales, and campus verification.' },
  { match: (p) => p.startsWith('/wishlist'), title: `My Wishlist — ${BRAND.name}`, desc: 'Track saved listings and see price drops since you saved them.' },
  { match: (p) => p.startsWith('/notifications'), title: `Notifications — ${BRAND.name}`, desc: 'Stay updated on messages, RSVPs, and listing activity.' },
  { match: (p) => p.startsWith('/transactions'), title: `Transactions — ${BRAND.name}`, desc: `Review your completed purchases and sales on ${BRAND.name}.` },
  { match: (p) => p.startsWith('/sell'), title: `Sell or Rent Out — ${BRAND.name}`, desc: 'List an item for sale or rent with photos and optional safe meetup spot.' },
  { match: (p) => p.startsWith('/events'), title: `Campus Events — ${BRAND.name}`, desc: 'Discover and RSVP to student-organized campus events.' },
  { match: (p) => p.startsWith('/requirements'), title: `Item Requests — ${BRAND.name}`, desc: 'See what students are looking for or post your own request.' },
  { match: (p) => p.startsWith('/safety'), title: `Safety Center — ${BRAND.name}`, desc: 'Tips for safe, public daytime meetups on campus.' },
  { match: (p) => p.startsWith('/help'), title: `Help Center — ${BRAND.name}`, desc: `Answers to common questions about buying, selling, and renting on ${BRAND.name}.` },
  { match: (p) => p.startsWith('/community-rules'), title: `Community Rules — ${BRAND.name}`, desc: `Guidelines that keep ${BRAND.name} fair and trustworthy.` },
  { match: (p) => p.startsWith('/about'), title: `About Us — ${BRAND.name}`, desc: `The story and mission behind ${BRAND.name}.` },
  { match: (p) => p.startsWith('/careers'), title: `Careers — ${BRAND.name}`, desc: 'Join the student-first marketplace team.' },
  { match: (p) => p.startsWith('/login'), title: `Log In — ${BRAND.name}`, desc: `Sign in to your verified ${BRAND.name} student account.` },
  { match: (p) => p.startsWith('/signup'), title: `Sign Up — ${BRAND.name}`, desc: `Create your student account on ${BRAND.name}.` },
  { match: (p) => p.startsWith('/verify'), title: `College Verification — ${BRAND.name}`, desc: 'Verify your college ID to post ads and chat with students.' },
];

export function useDocumentTitle(pathname) {
  useEffect(() => {
    const entry = ROUTE_META.find((r) => r.match(pathname)) || ROUTE_META[0];
    document.title = entry.title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = entry.desc;
  }, [pathname]);
}
