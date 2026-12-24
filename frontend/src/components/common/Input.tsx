
import {
  useId,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

interface BaseProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  multiline?: boolean;
}

type InputProps = BaseProps &
  InputHTMLAttributes<HTMLInputElement> &
  TextareaHTMLAttributes<HTMLTextAreaElement>;

export default function Input({
  label,
  hint,
  error,
  required,
  multiline = false,
  id,
  className = "",
  ...rest
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const describedBy =
    [
      hint ? `${fieldId}-hint` : "",
      error ? `${fieldId}-error` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={fieldId}>
        {label}

        {required && (
          <span className="field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {multiline ? (
        <textarea
          id={fieldId}
          className="field-control"
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={fieldId}
          className="field-control"
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}

      {hint && !error && (
        <span id={`${fieldId}-hint`} className="field-hint">
          {hint}
        </span>
      )}

      {error && (
        <span id={`${fieldId}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
