import clsx from "clsx";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
  help?: string;
  textarea?: boolean;
  rows?: number;
};

export function Field({ label, name, error, help, textarea, rows, className, id, ...rest }: Props) {
  const fid = id ?? `f-${name}`;
  const describedBy = error ? `${fid}-err` : help ? `${fid}-help` : undefined;
  return (
    <div className={className}>
      <label htmlFor={fid} className="field-label">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={fid}
          name={name}
          className="input"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          rows={rows}
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input id={fid} name={name} className={clsx("input")} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      )}
      {error ? (
        <p id={`${fid}-err`} className="field-error">
          {error}
        </p>
      ) : help ? (
        <p id={`${fid}-help`} className="field-help">
          {help}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ ok, children }: { ok?: boolean; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p
      role="status"
      className={clsx(
        "rounded-xl px-4 py-3 text-[0.9375rem] font-medium",
        ok ? "bg-success-soft text-success-edge" : "bg-danger-soft text-danger-edge",
      )}
    >
      {children}
    </p>
  );
}
