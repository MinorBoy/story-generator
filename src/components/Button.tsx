import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'normal' | 'large';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'normal',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'font-bold rounded-pill border-3 bounce-transition disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantStyles = {
    primary: 'bg-gradient-to-r from-coral-red to-vibrant-orange text-white border-white/80 shadow-button hover:scale-105 hover:-translate-y-1 hover:shadow-card-hover active:scale-95',
    secondary: 'bg-white text-coral-red border-coral-red shadow-sm hover:bg-coral-red hover:text-white hover:scale-105 active:scale-95',
  };

  const sizeStyles = {
    normal: 'px-12 py-4 md:px-16 md:py-5 text-lg md:text-xl h-14 md:h-16',
    large: 'px-16 py-5 md:px-20 md:py-6 text-xl md:text-2xl h-16 md:h-18',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
