import ProductCard from '@/features/listings/components/ProductCard';

/**
 * Renders similar product items in a grid.
 * @param {object} props
 * @param {object[]} props.similar - Array of similar listing objects
 */
export default function SimilarItems({ similar }) {
  if (!similar || similar.length === 0) return null;

  return (
    <section className="mt-20 pt-12 border-t border-gray-100 text-left">
      <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-6">Similar Items</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {similar.map((l) => (
          <ProductCard key={l.id} listing={l} />
        ))}
      </div>
    </section>
  );
}
