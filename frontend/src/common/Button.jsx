export default function Button({
  children,
  type = "button",
  variant = "primary",
  className = "",
  disabled,
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50";
  const variants = {
    primary: "bg-slate-800 text-white hover:bg-slate-700 focus:ring-slate-500",
    secondary:
      "bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400",
    danger: "bg-red-600 text-white hover:bg-red-500 focus:ring-red-400",
  };
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
