import './GoldCard.css';

function GoldCard({
  children,
  className = '',
  hover = true,
  glow = false,
  padding = 'lg',
  ...props
}) {
  const cardClasses = [
    'gold-card',
    `gold-card-${padding}`,
    hover && 'gold-card-hover',
    glow && 'gold-card-glow',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClasses} {...props}>
      <div className="gold-card-content">
        {children}
      </div>
      <div className="gold-card-border-shine"></div>
    </div>
  );
}

export default GoldCard;
