import { useId } from 'react';

export default function Input({ label, hint, error, id, className = '', ...props }) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={`ui-field ${className}`.trim()}>
      {label && <label className="ui-label" htmlFor={inputId}>{label}</label>}
      <input className="ui-input" id={inputId} aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined} {...props} />
      {error ? <span className="ui-error-text" id={`${inputId}-error`}>{error}</span> : hint ? <span className="ui-hint" id={`${inputId}-hint`}>{hint}</span> : null}
    </div>
  );
}
