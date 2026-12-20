import PremiumButton from '@/components/ui/PremiumButton';

export default function ClosingCTA() {
  return (
    <section className="bg-plum text-cream section-pad">
      <div className="page-container flex flex-col md:flex-row md:items-end justify-between gap-8 text-left">
        <h2
          className="font-display font-semibold text-cream max-w-[18ch]"
          style={{
            fontSize: 'clamp(2rem, 4.4vw, 4rem)',
            lineHeight: 1.04,
            letterSpacing: '-0.035em',
          }}
        >
          Pass it on to the next batch.
        </h2>
        <PremiumButton to="/sell" variant="inverted">
          Sell or rent out
        </PremiumButton>
      </div>
    </section>
  );
}
