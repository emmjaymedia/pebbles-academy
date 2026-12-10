import clsx from "clsx";

/** Small form controls shared by the admin pages. */

export function AdminField({
  label,
  name,
  help,
  textarea,
  rows,
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; help?: string; textarea?: boolean; rows?: number }) {
  const id = rest.id ?? `a-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          rows={rows ?? 4}
          className="input !h-auto py-3 font-[inherit] leading-relaxed"
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input id={id} name={name} className="input" {...rest} />
      )}
      {help && <p className="field-help">{help}</p>}
    </div>
  );
}

export function AdminSelect({
  label,
  name,
  options,
  defaultValue,
  className,
  id: idProp,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  className?: string;
  id?: string;
}) {
  const id = idProp ?? `a-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select id={id} name={name} defaultValue={defaultValue} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const statusTone: Record<string, string> = {
  published: "tag-success",
  draft: "tag-warm",
  in_review: "tag-action",
  archived: "",
};
const statusLabel: Record<string, string> = {
  published: "Published",
  draft: "Draft",
  in_review: "In review",
  archived: "Archived",
};

export function StatusTag({ status }: { status: string }) {
  return <span className={clsx("tag", statusTone[status])}>{statusLabel[status] ?? status}</span>;
}
