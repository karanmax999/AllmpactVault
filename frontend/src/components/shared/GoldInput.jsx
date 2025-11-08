import './GoldInput.css';

function GoldInput({
  label,
  error,
  success,
  icon,
  className = '',
  containerClassName = '',
  ...props
}) {
  const inputId = `gold-input-${Math.random().toString(36).substr(2, 9)}`;

  const containerClasses = [
    'gold-input-container',
    containerClassName
  ].filter(Boolean).join(' ');

  const inputClasses = [
    'gold-input',
    error && 'gold-input-error',
    success && 'gold-input-success',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {label && (
        <label htmlFor={inputId} className="gold-input-label">
          {label}
        </label>
      )}

      <div className="gold-input-wrapper">
        {icon && (
          <div className="gold-input-icon">
            {icon}
          </div>
        )}

        <input
          id={inputId}
          className={inputClasses}
          {...props}
        />

        <div className="gold-input-focus-ring"></div>
      </div>

      {error && (
        <div className="gold-input-message gold-input-message-error">
          {error}
        </div>
      )}

      {success && (
        <div className="gold-input-message gold-input-message-success">
          {success}
        </div>
      )}
    </div>
  );
}

export default GoldInput;
