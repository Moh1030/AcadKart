/**
 * Displays the item condition badge.
 * @param {object} props
 * @param {string} props.condition - The condition of the item ('New' | 'Like New' | 'Good' | 'Fair' | 'Poor')
 * @param {string} [props.className] - Optional additional CSS classes
 */
export default function ConditionBadge({ condition, className = '' }) {
  if (!condition) return null;
  return (
    <span className={className}>
      {condition}
    </span>
  );
}
