import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/**
 * Standardized form field wrapper with accessible label, required indicator, hint, and error message.
 */
export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#252525]">
        {label}
        {required ? <span className="ml-1 text-[#C62828]">*</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-xs text-[#6B6B6B]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="mt-1 text-xs font-medium text-[#C62828]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
