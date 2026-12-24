// TEMPORARY: delete the whole "shapes" folder once the pages are connected.
// Describes what a response looks like (names and types) without its values.

// The only fields whose values may be printed.
const SHOW_VALUES = new Set(["status", "type", "priority", "category", "currency"]);
const MAX_VALUES = 20;
const MAX_LENGTH = 40;

const DATE = /^\d{4}-\d{2}(-\d{2})?([T ][\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;
const ID = /^[0-9a-f]{24}$|^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function describe(data) {
  const lines = [];
  addLines(lines, "response", [data], 1, 0);
  return lines.join("\n");
}

// `values` is every value found for one field, across all the items in a list.
// `total` is how many items there were, so we can say "only on 3 of 12".
function addLines(lines, name, values, total, depth, found = values.length) {
  const types = [...new Set(values.map(typeOf))].join(" or ");
  const lists = values.filter(Array.isArray);
  const objects = values.filter((value) => typeOf(value) === "object");

  let line = `${"  ".repeat(depth)}${name}: ${types}`;
  if (lists.length > 0) line += ` (${lengths(lists)})`;
  if (found < total) line += `  [only on ${found} of ${total}]`;
  if (SHOW_VALUES.has(name.toLowerCase())) line += shownValues(values);
  lines.push(line);

  if (objects.length > 0) {
    for (const [field, info] of collectFields(objects)) {
      addLines(lines, field, info.values, objects.length, depth + 1, info.found);
    }
  }

  const items = lists.flat();
  if (items.length > 0) addLines(lines, "each item", items, items.length, depth + 1);
}

function collectFields(objects) {
  const fields = new Map();
  for (const object of objects) {
    const seen = new Set();
    for (const [key, value] of Object.entries(object)) {
      const label = safeName(key);
      if (!fields.has(label)) fields.set(label, { values: [], found: 0 });
      const info = fields.get(label);
      info.values.push(value);
      if (!seen.has(label)) info.found += 1;
      seen.add(label);
    }
  }
  return fields;
}

// Some APIs use ids, emails or phone numbers as field names. Hide those.
function safeName(key) {
  if (DATE.test(key)) return "<a date>";
  const digits = key.replace(/\D/g, "").length;
  const ordinary = /^[A-Za-z_$][\w$ -]{0,39}$/.test(key) && !ID.test(key) && digits < 5;
  return ordinary ? key : "<hidden name>";
}

function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "list";
  if (typeof value === "number") return Number.isInteger(value) ? "whole number" : "decimal number";
  if (typeof value === "boolean") return "true/false";
  if (typeof value !== "string") return typeof value;
  if (value.trim() === "") return "empty text";
  if (DATE.test(value)) return "text (a date)";
  if (ID.test(value)) return "text (an id)";
  if (/^-?\d+(\.\d+)?$/.test(value)) return "text (digits)";
  return "text";
}

function lengths(lists) {
  const sizes = lists.map((list) => list.length);
  const min = Math.min(...sizes);
  const max = Math.max(...sizes);
  return min === max ? `${min} items` : `${min} to ${max} items`;
}

function shownValues(values) {
  const simple = values.filter((value) => ["string", "number", "boolean"].includes(typeof value));
  const distinct = [...new Set(simple)];
  if (distinct.length === 0) return "";
  // Long text, ids, emails and phone numbers are not labels, so keep them out.
  const labels = distinct.filter((value) => {
    const text = String(value);
    return text.length <= MAX_LENGTH && !ID.test(text) && !/@|\d{5}/.test(text);
  });
  const shown = labels.slice(0, MAX_VALUES).map((value) => JSON.stringify(value));
  const hidden = distinct.length - shown.length;
  return `  values: ${shown.join(", ")}${hidden > 0 ? ` (+${hidden} not shown)` : ""}`;
}
