import { useState } from 'react';
import { ChevronDown, Mail, MessageSquare, HelpCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout/Breadcrumbs';

const faqs = [
  {
    category: 'Getting Started',
    items: [
      {
        q: 'How do I sign up for Acadkart?',
        a: 'Click "Sign Up" and enter your name, college email (must end with @ac.in or @edu.in), and a password. After signup, you\'ll need to verify your college ID before you can post ads or chat with sellers.',
      },
      {
        q: 'Why do I need to verify my college ID?',
        a: 'Verification ensures that only genuine students use Acadkart. This builds trust and keeps the marketplace safe. Your ID is only used for verification and is never shared with other users.',
      },
      {
        q: 'How long does verification take?',
        a: 'Verification typically takes 1-2 business days. You\'ll receive a notification once your account is approved.',
      },
    ],
  },
  {
    category: 'Buying & Selling',
    items: [
      {
        q: 'How do I post an ad?',
        a: 'Click the "Post Ad" button in the header or bottom nav. Upload photos, fill in the title, category, price, condition, description, and pickup point, then submit.',
      },
      {
        q: 'How do I mark an item as sold?',
        a: 'Go to your Profile > My Listings, find the item, and click "Mark as Sold". The listing will get a SOLD badge and be deprioritized in search results.',
      },
      {
        q: 'Can I edit my listing after posting?',
        a: 'Yes, go to your Profile > My Listings, click on the listing, and you can edit the title, price, description, and photos.',
      },
      {
        q: 'Are there any fees for selling?',
        a: 'No, Acadkart is completely free for students. There are no listing fees, commission, or transaction charges.',
      },
    ],
  },
  {
    category: 'Chat & Safety',
    items: [
      {
        q: 'How does the chat work?',
        a: 'Each conversation is tied to a specific listing. Click "Chat with Seller" on any listing to start a conversation. Messages are synced in real-time.',
      },
      {
        q: 'Can I share my phone number in chat?',
        a: 'While you can, we recommend keeping all communication within Acadkart chat for your safety. You can share contact details when you\'re ready to meet.',
      },
      {
        q: 'How do I report a suspicious listing or user?',
        a: 'Click the flag icon on any listing or the "..." menu in chat to report. Our team reviews all reports within 24 hours.',
      },
      {
        q: 'What should I do if I\'ve been scammed?',
        a: 'Report the user immediately via the Safety Center. Contact local security and file a report. Our team will investigate and take appropriate action.',
      },
    ],
  },
  {
    category: 'Wishlist & Notifications',
    items: [
      {
        q: 'How does the wishlist work?',
        a: 'Tap the heart icon on any listing to add it to your wishlist. You\'ll be notified if the price drops or the item is sold. Access your wishlist from the header or bottom nav.',
      },
      {
        q: 'What do notifications include?',
        a: 'You\'ll receive notifications for new messages, price drops on wishlist items, when your listing is sold, and when someone views your listing.',
      },
    ],
  },
];

export default function HelpCenter() {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-12 py-6 text-left">
      <PageHeader title="Help Center" subtitle="Find answers to common questions" />

      {/* Contact options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="card p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Mail className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-display text-body-sm font-bold text-slate-900">Email Support</h3>
            <p className="text-body-xs text-slate-500">support@acadkart.in</p>
          </div>
        </div>
        <div className="card p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-display text-body-sm font-bold text-slate-900">Live Chat</h3>
            <p className="text-body-xs text-slate-500">Available 9am - 9pm</p>
          </div>
        </div>
      </div>

      {/* FAQ accordion */}
      <div className="space-y-6">
        {faqs.map((section) => (
          <div key={section.category}>
            <h2 className="font-display text-body-md font-bold text-slate-900 mb-3 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              {section.category}
            </h2>
            <div className="card overflow-hidden bg-white border border-slate-200/80 rounded-2xl shadow-xs">
              {section.items.map((item, i) => {
                const id = `${section.category}-${i}`;
                const isOpen = openId === id;
                return (
                  <div key={id} className={i < section.items.length - 1 ? 'border-b border-slate-100' : ''}>
                    <button
                      onClick={() => setOpenId(isOpen ? null : id)}
                      className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-body-sm font-semibold text-slate-900">{item.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4">
                        <p className="text-body-xs text-slate-600 leading-relaxed">{item.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Contact CTA */}
      <div className="card p-8 text-center mt-8 bg-slate-50 border border-slate-200/80 rounded-2xl shadow-xs">
        <h2 className="font-display text-body-lg font-bold text-slate-900 mb-1">Still have questions?</h2>
        <p className="text-body-sm text-slate-500 mb-6">Our support team is here to help</p>
        <button className="btn-primary rounded-xl px-6">Contact Support</button>
      </div>
    </div>
  );
}
