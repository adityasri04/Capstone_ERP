import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  errorText?: string;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerClassName, type, errorText, ...props }, ref) => {
    return (
      <div className={containerClassName}>
        <input
          type={type}
          className={cn(
            "flex h-11 w-full rounded-[14px] border border-[#d9dde9] bg-[#f4f6fb] px-4 py-2 text-[15px] font-medium text-[#121a35] placeholder:text-[#9aa2c1] shadow-[0_12px_26px_-22px_rgba(55,63,106,0.35)] transition focus:border-[#3f5fff] focus:ring-2 focus:ring-[#3f5fff]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 file:border-0 file:bg-transparent file:text-sm file:font-medium",
            className,
          )}
          ref={ref}
          {...props}
        />
        {errorText && <p className="text-red-500 text-sm mt-1">{errorText}</p>}
      </div>
    );
  },
);
Input.displayName = "Input";

const InputWithLabel = ({ label, ...props }: InputProps & { label: string }) => {
  return (
    <label className="text-sm mb-1">
      {label}
      <Input {...props} />
    </label>
  );
};

export { Input, InputWithLabel };
