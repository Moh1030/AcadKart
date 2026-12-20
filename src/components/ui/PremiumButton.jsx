import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/**
 * PremiumButton — minimal pill button (44px default, 36px sm) with bottom-up mint sweep
 * and trailing circle holding an ArrowUpRight icon that rotates 45° on hover.
 */
export default function PremiumButton({
  children,
  variant = 'primary',
  size = 'md',
  showArrow = true,
  to,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  ...rest
}) {
  const isSm = size === 'sm';
  const isInverted = variant === 'inverted';
  const isSecondary = variant === 'secondary';

  const baseClass = isInverted
    ? 'btn-primary btn-primary-inverted'
    : isSecondary
    ? 'btn-secondary'
    : 'btn-primary';

  const sizeClass = isSm ? 'btn-sm' : '';
  const padClass = showArrow ? (isSm ? 'pr-1 pl-3.5' : 'pr-1.5 pl-5') : '';

  const circleSize = isSm ? 'w-7 h-7' : 'w-8 h-8';
  const circleColors = isInverted
    ? 'bg-plum text-cream'
    : isSecondary
    ? 'bg-plum text-cream'
    : 'bg-mint text-plum group-hover:bg-plum group-hover:text-cream';

  const content = (
    <>
      <span className="relative z-10 whitespace-nowrap">{children}</span>
      {showArrow && (
        <span
          aria-hidden="true"
          className={`relative z-10 ${circleSize} rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 ${circleColors}`}
        >
          <ArrowUpRight
            className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-45"
            strokeWidth={2}
          />
        </span>
      )}
    </>
  );

  const classes = `group ${baseClass} ${sizeClass} ${padClass} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
