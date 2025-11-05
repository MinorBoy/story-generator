import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-lg font-bold text-dark-gray mb-2">
          {label}
        </label>
      )}
      <input
        className={`
          w-full h-14 px-5 rounded-lg border-2 text-lg
          bg-white text-dark-gray placeholder-light-gray
          smooth-transition
          focus:outline-none focus:border-sky-blue focus:ring-4 focus:ring-sky-blue/15
          ${error ? 'border-error' : 'border-border-gray'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-2 text-sm text-error">{error}</p>
      )}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-lg font-bold text-dark-gray mb-2">
          {label}
        </label>
      )}
      <textarea
        className={`
          w-full min-h-[120px] px-5 py-4 rounded-lg border-2 text-lg
          bg-white text-dark-gray placeholder-light-gray
          smooth-transition resize-y
          focus:outline-none focus:border-sky-blue focus:ring-4 focus:ring-sky-blue/15
          ${error ? 'border-error' : 'border-border-gray'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-2 text-sm text-error">{error}</p>
      )}
    </div>
  );
};
