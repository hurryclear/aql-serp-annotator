import type { FeatureElement } from "../types/workspace";

// what the four boxes of the category picker hold; "" = nothing chosen at that level
export type Selection = { type: string; subtype: string; element: string };

export const EMPTY_SELECTION: Selection = { type: "", subtype: "", element: "" };

// the boxes' state for an already-saved choice (the editor); empty if the id isn't in the taxonomy
export function selectionOf(rows: FeatureElement[], elementId: string | null | undefined): Selection {
  const row = rows.find((r) => r.element_id === elementId);
  return row ? { type: row.type, subtype: row.subtype, element: row.element } : EMPTY_SELECTION;
}

// a choice in box 1 (search), box 3 (subtype) or box 4 (element):
// the levels it fills in, plus the text shown for it
export type LevelOption = Selection & { label: string };

// "zero_click_answers" -> "Zero click answers"
export function humanize(name: string): string {
  const text = name.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "Zero click answers › Direct answer › Weather", skipping unused levels
export function pathLabel(selection: Selection): string {
  return [selection.type, selection.subtype, selection.element]
    .filter(Boolean)
    .map(humanize)
    .join(" › ");
}

function option(type: string, subtype: string, element: string): LevelOption {
  const selection = { type, subtype, element };
  return { ...selection, label: pathLabel(selection) };
}

function uniqueByLabel(options: LevelOption[]): LevelOption[] {
  const seen = new Set<string>();
  return options.filter((o) => !seen.has(o.label) && seen.add(o.label));
}

// box 1: every type, every subtype and every element, in taxonomy order
export function searchOptions(rows: FeatureElement[]): LevelOption[] {
  return uniqueByLabel(
    rows.flatMap((r) => [
      option(r.type, "", ""),
      ...(r.subtype ? [option(r.type, r.subtype, "")] : []),
      ...(r.element ? [option(r.type, r.subtype, r.element)] : []),
    ]),
  );
}

// box 2: the types, in taxonomy order
export function typeOptions(rows: FeatureElement[]): string[] {
  return [...new Set(rows.map((r) => r.type))];
}

// box 3: the subtypes, only the chosen type's once a type is chosen
export function subtypeOptions(rows: FeatureElement[], selection: Selection): LevelOption[] {
  return uniqueByLabel(
    rows
      .filter((r) => r.subtype && (!selection.type || r.type === selection.type))
      .map((r) => option(r.type, r.subtype, "")),
  );
}

// box 4: the elements under whatever is chosen above
export function elementOptions(rows: FeatureElement[], selection: Selection): LevelOption[] {
  return rows
    .filter(
      (r) =>
        r.element &&
        (!selection.type || r.type === selection.type) &&
        (!selection.subtype || r.subtype === selection.subtype),
    )
    .map((r) => option(r.type, r.subtype, r.element));
}

// box 2 changed: a different type clears the levels below it
export function chooseType(selection: Selection, type: string | null): Selection {
  if (!type) return EMPTY_SELECTION;
  if (type === selection.type) return selection;
  return { type, subtype: "", element: "" };
}

// box 3 changed: fills the type upward; a different subtype clears the element
export function chooseSubtype(selection: Selection, chosen: LevelOption | null): Selection {
  if (!chosen) return { ...selection, subtype: "", element: "" };
  const same = chosen.type === selection.type && chosen.subtype === selection.subtype;
  return { type: chosen.type, subtype: chosen.subtype, element: same ? selection.element : "" };
}

// box 1 or box 4 changed: the option already carries every level above it
export function chooseOption(selection: Selection, chosen: LevelOption | null): Selection {
  if (!chosen) return { ...selection, element: "" };
  return { type: chosen.type, subtype: chosen.subtype, element: chosen.element };
}

// The taxonomy row the boxes point at, or null while the choice isn't complete yet.
// Called after every change in any box; Accept saves the id it returns.
export function resolveSelection(rows: FeatureElement[], selection: Selection): string | null {
  // An exact match on all three levels is the whole rule: a row's "" marks a level that
  // doesn't exist there, so a half-finished choice (a type with subtypes, but none chosen)
  // matches no row, while a leaf like quick_answer (element "") matches as soon as it's chosen.
  const row = rows.find(
    (r) =>
      r.type === selection.type &&
      r.subtype === selection.subtype &&
      r.element === selection.element,
  );
  return row ? row.element_id : null;
}
