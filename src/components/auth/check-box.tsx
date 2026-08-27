import { Check } from "lucide-react";

/**
 * A checkbox with a filled square, styled after the reference art.
 *
 * The real `<input>` stays in the DOM and does the work — it is only visually
 * replaced, never swapped for a `<div role="checkbox">`. That keeps keyboard
 * toggling, form submission, autofill and screen-reader semantics for free,
 * and the box below is `peer-checked` styling over the top.
 *
 * Stateless, so it renders inside a Server Component with no client JS.
 */
export function CheckBox({
  name,
  children,
  defaultChecked,
  required,
  errors,
}: {
  name: string;
  children: React.ReactNode;
  defaultChecked?: boolean;
  required?: boolean;
  errors?: string[];
}) {
  const invalid = Boolean(errors?.length);

  return (
    <div>
      <label htmlFor={name} className="tap flex cursor-pointer items-start gap-3 py-1">
        <input
          type="checkbox"
          id={name}
          name={name}
          value="on"
          defaultChecked={defaultChecked}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${name}-error` : undefined}
          className="peer sr-only"
        />

        {/*
          The tick is nested inside this box, so it cannot use `peer-checked:`
          directly — Tailwind compiles that to a sibling selector. The variant
          is applied here and reaches the child, which is what
          `peer-checked:[&>svg]:opacity-100` expresses.
        */}
        <span
          aria-hidden="true"
          className={`mt-px grid size-5 shrink-0 place-items-center rounded-md border-2 transition-all peer-checked:border-ember peer-checked:bg-ember peer-focus-visible:ring-4 peer-focus-visible:ring-ember/25 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 ${
            invalid ? "border-destructive" : "border-input"
          }`}
        >
          <Check
            strokeWidth={3.5}
            className="size-3.5 text-primary-foreground transition-opacity"
          />
        </span>

        <span className="text-sm leading-relaxed text-muted-foreground">{children}</span>
      </label>

      {invalid ? (
        <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-destructive">
          {errors?.[0]}
        </p>
      ) : null}
    </div>
  );
}
