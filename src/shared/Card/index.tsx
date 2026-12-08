import { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'flat' | 'outline';
  className?: string;
}

export function Card({
  children,
  variant = 'default',
  className = '',
  ...props
}: CardProps) {
  const baseStyles = 'rounded-2xl p-4 transition-all duration-200 overflow-hidden';
  
  const variants = {
    default: 'bg-white dark:bg-[#111315] border border-neutral-100 dark:border-neutral-800 shadow-sm',
    flat: 'bg-neutral-50 dark:bg-neutral-900',
    outline: 'bg-transparent border border-neutral-200 dark:border-neutral-800'
  };

  return (
    <div
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
