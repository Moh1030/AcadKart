import AnimatedSection from '@/components/ui/AnimatedSection';

export default function TrustBanner() {
  const trustItems = [
    { icon: '🎓', title: 'Verified Students Only', desc: 'Every user is verified with their college email and student ID.' },
    { icon: '📍', title: 'Acadkart-Local', desc: 'Meet local. See distance to every listing. No shipping needed.' },
    { icon: '💬', title: 'Chat In-App', desc: 'Message sellers securely without sharing your phone number.' },
  ];

  return (
    <AnimatedSection className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 pb-24">
      <div className="card p-8 md:p-12 bg-white border border-gray-100 shadow-xl shadow-gray-200/40 rounded-3xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-start gap-4 text-left">
              <div className="text-3xl shrink-0 p-2.5 rounded-2xl bg-indigo-50/60 border border-indigo-100/50">{item.icon}</div>
              <div>
                <h3 className="font-display text-body-lg font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-body-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
