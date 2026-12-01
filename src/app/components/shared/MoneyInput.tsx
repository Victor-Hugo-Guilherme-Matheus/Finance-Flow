import { forwardRef, type InputHTMLAttributes } from "react";

interface MoneyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Campo de valor em reais: "R$" fixo à esquerda, placeholder "0,00"
 * e teclado numérico com vírgula no celular.
 */
export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput(
  { value, onChange, className = "", style, placeholder = "0,00", ...rest },
  ref
) {
  return (
    <div className="relative">
      <span
        className="absolute left-4 top-1/2 -translate-y-1/2 ff-text-muted text-sm font-medium pointer-events-none"
        aria-hidden="true"
      >
        R$
      </span>
      <input
        {...rest}
        ref={ref}
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${className} w-full`}
        style={{ ...style, paddingLeft: "2.75rem" }}
      />
    </div>
  );
});
