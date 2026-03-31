export interface ButtonProps {
  /** Button label text */
  label: string;
  /** Optional click handler */
  onClick?: () => void;
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'outline';
  /** Disable the button */
  disabled?: boolean;
}

/**
 * Reusable Button component
 * @example
 * ```tsx
 * <Button label="Click me" variant="primary" />
 * ```
 */
export function Button({ label, onClick, variant = 'primary', disabled = false }: ButtonProps) {
  const baseStyles = 'px-4 py-2 rounded font-medium transition-colors duration-200';
  
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50',
  };
  
  const disabledStyles = 'opacity-50 cursor-not-allowed';
  
  return `
    <button 
      class="${baseStyles} ${variantStyles[variant]} ${disabled ? disabledStyles : ''}"
      ${disabled ? 'disabled' : ''}
      ${onClick ? `onclick="${onClick}"` : ''}
    >
      ${label}
    </button>
  `;
}
