import { expect, test } from "vitest";
import type { FeatureElement } from "../types/workspace";
import {
  EMPTY_SELECTION,
  chooseOption,
  chooseSubtype,
  chooseType,
  elementOptions,
  resolveSelection,
  searchOptions,
  selectionOf,
  subtypeOptions,
  typeOptions,
} from "./categoryPicker";

function row(type: string, subtype: string, element: string): FeatureElement {
  return { element_id: `${type}:${subtype}:${element}`, element_name: "", type, subtype, element };
}

// a small taxonomy with every shape: elements without subtypes, a subtype with
// elements, a leaf subtype, placeholders, and a type-only row
const ROWS = [
  row("exploration_features", "", "people_also_ask"),
  row("exploration_features", "", "placeholder"),
  row("zero_click_answers", "direct_answer", "weather"),
  row("zero_click_answers", "direct_answer", "placeholder"),
  row("zero_click_answers", "quick_answer", ""),
  row("zero_click_answers", "placeholder", ""),
  row("placeholder", "", ""),
];

test("search lists every type, subtype and element once, in taxonomy order", () => {
  expect(searchOptions(ROWS).map((o) => o.label)).toEqual([
    "Exploration features",
    "Exploration features › People also ask",
    "Exploration features › Placeholder",
    "Zero click answers",
    "Zero click answers › Direct answer",
    "Zero click answers › Direct answer › Weather",
    "Zero click answers › Direct answer › Placeholder",
    "Zero click answers › Quick answer",
    "Zero click answers › Placeholder",
    "Placeholder",
  ]);
});

test("types come once each", () => {
  expect(typeOptions(ROWS)).toEqual(["exploration_features", "zero_click_answers", "placeholder"]);
});

test("a type without subtypes leaves box 3 empty and lists its elements in box 4", () => {
  const selection = chooseType(EMPTY_SELECTION, "exploration_features");
  expect(subtypeOptions(ROWS, selection)).toEqual([]);
  expect(elementOptions(ROWS, selection).map((o) => o.element)).toEqual(["people_also_ask", "placeholder"]);
});

test("a leaf subtype leaves box 4 empty", () => {
  const selection = { type: "zero_click_answers", subtype: "quick_answer", element: "" };
  expect(elementOptions(ROWS, selection)).toEqual([]);
});

test("picking an element fills the boxes above it", () => {
  const weather = elementOptions(ROWS, EMPTY_SELECTION).find((o) => o.element === "weather")!;
  expect(chooseOption(EMPTY_SELECTION, weather)).toEqual({
    type: "zero_click_answers",
    subtype: "direct_answer",
    element: "weather",
  });
});

test("changing the type clears the levels below; choosing the same type keeps them", () => {
  const weather = { type: "zero_click_answers", subtype: "direct_answer", element: "weather" };
  expect(chooseType(weather, "exploration_features")).toEqual({ type: "exploration_features", subtype: "", element: "" });
  expect(chooseType(weather, "zero_click_answers")).toBe(weather);
  expect(chooseType(weather, null)).toEqual(EMPTY_SELECTION);
});

test("changing the subtype clears the element", () => {
  const weather = { type: "zero_click_answers", subtype: "direct_answer", element: "weather" };
  const quick = subtypeOptions(ROWS, weather).find((o) => o.subtype === "quick_answer")!;
  expect(chooseSubtype(weather, quick)).toEqual({ type: "zero_click_answers", subtype: "quick_answer", element: "" });
});

test("resolves only a complete choice: the deepest level that exists is filled", () => {
  const id = (type: string, subtype: string, element: string) => resolveSelection(ROWS, { type, subtype, element });
  expect(id("zero_click_answers", "direct_answer", "weather")).toBe("zero_click_answers:direct_answer:weather");
  expect(id("zero_click_answers", "quick_answer", "")).toBe("zero_click_answers:quick_answer:");
  expect(id("placeholder", "", "")).toBe("placeholder::");
  expect(id("zero_click_answers", "direct_answer", "")).toBeNull(); // element still missing
  expect(id("zero_click_answers", "", "")).toBeNull(); // subtype still missing
  expect(id("exploration_features", "", "")).toBeNull(); // element still missing
  expect(id("", "", "")).toBeNull();
});

test("a saved id fills the boxes it came from; an unknown id leaves them empty", () => {
  expect(selectionOf(ROWS, "zero_click_answers:quick_answer:")).toEqual({
    type: "zero_click_answers",
    subtype: "quick_answer",
    element: "",
  });
  expect(selectionOf(ROWS, "not-in-the-taxonomy")).toEqual(EMPTY_SELECTION);
  expect(selectionOf(ROWS, null)).toEqual(EMPTY_SELECTION);
});
