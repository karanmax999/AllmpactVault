import './GoldButton.css';

function GoldButton({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  const buttonClasses = [
    'gold-btn',
    `gold-btn-${variant}`,
    `gold-btn-${size}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      <span className="gold-btn-content">
        {children}
      </span>
      <div className="gold-btn-shine"></div>
    </button>
  );
}

export default GoldButton;
