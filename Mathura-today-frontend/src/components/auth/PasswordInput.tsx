import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  hasError?: boolean;
  showLabel: string;
  hideLabel: string;
}

/**
 * Password input with accessible show/hide visibility toggle button.
 */
export function PasswordInput({
  hasError = false,
  showLabel,
  hideLabel,
  className = '',
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        aria-invalid={hasError}
        className={`w-full rounded-md border bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#252525] placeholder:text-[#7A7A7A] focus:outline-none ${
          hasError
            ? 'border-[#C62828] focus:border-[#C62828]'
            : 'border-[#D0CCC2] focus:border-[#C62828]'
        } ${className}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? hideLabel : showLabel}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#595959] hover:text-[#C62828] cursor-pointer"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
