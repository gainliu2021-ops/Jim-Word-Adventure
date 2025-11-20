import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline' | 'locked';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '', 
  disabled,
  ...props 
}) => {
  
  // Core "Chunky" Button Style
  const baseStyles = `
    uppercase tracking-widest font-bold rounded-2xl 
    transition-all transform active:scale-[0.98] focus:outline-none 
    border-b-[4px] active:border-b-0 active:translate-y-[4px]
  `;
  
  const variants = {
    primary: "bg-[#1cb0f6] text-white border-[#1899d6] hover:bg-[#1abcfc]", // Blue
    secondary: "bg-white text-[#afb2b7] border-[#e5e5e5] hover:bg-slate-50", // Gray/White
    success: "bg-[#58cc02] text-white border-[#46a302] hover:bg-[#61e002]", // Green
    danger: "bg-[#ff4b4b] text-white border-[#ea2b2b] hover:bg-[#ff5c5c]", // Red
    outline: "bg-transparent text-[#1cb0f6] border-[#e5e5e5] border-2 border-b-[4px] hover:bg-sky-50",
    locked: "bg-[#e5e5e5] text-[#afb2b7] border-[#cecece] cursor-not-allowed"
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base"
  };

  const widthClass = fullWidth ? "w-full" : "";
  
  // If disabled, override variant with locked look but keep shape
  const appliedVariant = disabled ? variants.locked : variants[variant];

  return (
    <button 
      className={`${baseStyles} ${appliedVariant} ${sizes[size]} ${widthClass} ${className}`} 
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};