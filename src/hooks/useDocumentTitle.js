import { useEffect } from 'react';

const ROUTE_META = [
  { match: (p) => p === '/', title: 'Acadkart — Campus Notice Board', desc: 'Buy and sell textbooks, electronics, and hostel essentials with verified students.' },
  { match: (p) => p.startsWith('/search'), title: 'Browse Listings — Acadkart', desc: 'Search and filter verified student listings on your campus or across India.' },
  { match: (p) => p.startsWith('/listing/'), title: 'Listing Details — Acadkart', desc: 'View item details, safe meetup spot, and make an offer in-app.' },
  { match: (p) => p.startsWith('/chat'), title: 'Messages — Acadkart', desc: 'Chat with verified buyers and sellers and negotiate offers securely.' },
  { match: (p) => p.startsWith('/profile'), title: 'Profile — Acadkart', desc: 'Manage your listings, purchases, sales, and campus verification.' },
  { match: (p) => p.startsWith('/wishlist'), title: 'My Wishlist — Acadkart', desc: 'Track saved listings and see price drops since you saved them.' },
  { match: (p) => p.startsWith('/notifications'), title: 'Notifications — Acadkart', desc: 'Stay updated on messages, RSVPs, and listing activity.' },
  { match: (p) => p.startsWith('/transactions'), title: 'Transactions — Acadkart', desc: 'Review your completed purchases and sales on Acadkart.' },
  { match: (p) => p.startsWith('/sell'), title: 'Post an Ad — Acadkart', desc: 'Pin a new listing with photos, meetup spot, and textbook details.' },
  { match: (p) => p.startsWith('/events'), title: 'Campus Events — Acadkart', desc: 'Discover and RSVP to student-organized campus events.' },
  { match: (p) => p.startsWith('/requirements'), title: 'Item Requests — Acadkart', desc: 'See what students are looking for or post your own request.' },
  { match: (p) => p.startsWith('/safety'), title: 'Safety Center — Acadkart', desc: 'Tips for safe, public daytime meetups on campus.' },
  { match: (p) => p.startsWith('/help'), title: 'Help Center — Acadkart', desc: 'Answers to common questions about buying and selling on Acadkart.' },
  { match: (p) => p.startsWith('/community-rules'), title: 'Community Rules — Acadkart', desc: 'Guidelines that keep Acadkart fair and trustworthy.' },
  { match: (p) => p.startsWith('/about'), title: 'About Us — Acadkart', desc: 'The story and mission behind the Acadkart campus notice board.' },
  { match: (p) => p.startsWith('/careers'), title: 'Careers — Acadkart', desc: 'Join the student-first marketplace team.' },
  { match: (p) => p.startsWith('/login'), title: 'Log In — Acadkart', desc: 'Sign in to your verified Acadkart student account.' },
  { match: (p) => p.startsWith('/signup'), title: 'Sign Up — Acadkart', desc: 'Create your student account on Acadkart.' },
  { match: (p) => p.startsWith('/verify'), title: 'College Verification — Acadkart', desc: 'Verify your college ID to post ads and chat with students.' },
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
