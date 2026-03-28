export default function Input({
  label,
  id,
  name,
  value,
  onChange,
  onBlur,
  type = "text",
  error,
  className = "",
  ...rest
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label ? (
        <label htmlFor={id || name} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      ) : null}
      <input
        id={id || name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        type={type}
        className={`rounded-md border px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 ${
          error ? "border-red-500" : "border-slate-300"
        }`}
        {...rest}
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
