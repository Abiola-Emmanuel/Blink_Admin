export const inputStyle =
  "min-h-11 w-full rounded-xl border border-field px-3.5 font-normal disabled:cursor-not-allowed disabled:bg-subtle max-desk:text-base";

// Shows a form that isn't connected yet. Nothing in it can be typed or pressed,
// and `reason` below the button says why.
export default function SampleForm({ fields, submitLabel, reason }) {
  return (
    <form className="flex max-w-md flex-col gap-4">
      {fields.map((field) => (
        <label key={field.name} className="flex flex-col gap-1.5 font-semibold">
          {field.label}
          <input type={field.type ?? "text"} name={field.name} disabled className={inputStyle} />
        </label>
      ))}
      <button
        type="submit"
        disabled
        className="min-h-11 cursor-not-allowed self-start rounded-full bg-primary px-5 font-semibold text-surface opacity-50"
      >
        {submitLabel}
      </button>
      <p className="text-muted">{reason}</p>
    </form>
  );
}
