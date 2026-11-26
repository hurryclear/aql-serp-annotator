import { useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { rankOptions } from "../rankOptions";
import type { FeatureElement } from "../../types/workspace";
import {
  chooseOption,
  chooseSubtype,
  chooseType,
  elementOptions,
  humanize,
  resolveSelection,
  searchOptions,
  selectionOf,
  subtypeOptions,
  typeOptions,
  type LevelOption,
  type Selection,
} from "../../workspace/categoryPicker";

type CategoryPickerProps = {
  featureElements: FeatureElement[];
  // the chosen taxonomy row's id, or null while the choice isn't complete
  onChange: (elementId: string | null) => void;
  // the boxes start filled with this row (the editor changing a saved block); empty if left out
  initialElementId?: string | null;
};

// shared by all four boxes: Enter picks the highlighted option and leaves the box,
// so the 1-4 shortcuts work again straight away (they're ignored while typing)
const BOX = {
  size: "small",
  fullWidth: true,
  autoHighlight: true,
  openOnFocus: true,
  blurOnSelect: true,
  slotProps: { listbox: { sx: { fontSize: 13 } } },
} as const;

// group headers only help when the list mixes groups
function groupsIfMixed<T>(options: T[], group: (o: T) => string) {
  return new Set(options.map(group)).size > 1 ? group : undefined;
}

const subtypeGroup = (o: LevelOption) => humanize(o.type);
const elementGroup = (o: LevelOption) => [o.type, o.subtype].filter(Boolean).map(humanize).join(" › ");

const sameLevels = (a: Selection, b: Selection) =>
  a.type === b.type && a.subtype === b.subtype && a.element === b.element;

// Type → subtype → element, in four boxes you can type into. Box 1 searches names at
// every level; picking anywhere fills the boxes above, and changing a box clears the ones below.
function CategoryPicker({ featureElements, onChange, initialElementId }: CategoryPickerProps) {
  const [selection, setSelection] = useState<Selection>(() => selectionOf(featureElements, initialElementId));

  function update(next: Selection) {
    setSelection(next);
    onChange(resolveSelection(featureElements, next));
  }

  const types = typeOptions(featureElements);
  const subtypes = subtypeOptions(featureElements, selection);
  const elements = elementOptions(featureElements, selection);
  const search = searchOptions(featureElements);

  const subtypeValue = subtypes.find((o) => o.type === selection.type && o.subtype === selection.subtype) ?? null;
  const elementValue = elements.find((o) => sameLevels(o, selection) && o.element) ?? null;

  return (
    <Stack spacing={0.75}>
      <Autocomplete<LevelOption>
        {...BOX}
        options={search}
        value={null} // a launcher: it fills the boxes below and then empties again
        onChange={(_, chosen) => chosen && update(chooseOption(selection, chosen))}
        getOptionLabel={(o) => o.label}
        filterOptions={(all, state) => {
          const byLabel = new Map(all.map((o) => [o.label, o]));
          return rankOptions([...byLabel.keys()], state.inputValue).map((label) => byLabel.get(label)!);
        }}
        renderInput={(params) => <TextField {...params} placeholder="Search all levels…" />}
      />
      <Autocomplete<string>
        {...BOX}
        options={types}
        value={selection.type || null}
        onChange={(_, chosen) => update(chooseType(selection, chosen))}
        getOptionLabel={humanize}
        renderInput={(params) => <TextField {...params} placeholder="Type…" />}
      />
      <Autocomplete<LevelOption>
        {...BOX}
        options={subtypes}
        value={subtypeValue}
        onChange={(_, chosen) => update(chooseSubtype(selection, chosen))}
        disabled={subtypes.length === 0}
        getOptionLabel={(o) => humanize(o.subtype)}
        isOptionEqualToValue={(a, b) => a.label === b.label}
        groupBy={groupsIfMixed(subtypes, subtypeGroup)}
        renderInput={(params) => (
          <TextField {...params} placeholder={subtypes.length ? "Subtype…" : "Subtype —"} />
        )}
      />
      <Autocomplete<LevelOption>
        {...BOX}
        options={elements}
        value={elementValue}
        onChange={(_, chosen) => update(chooseOption(selection, chosen))}
        disabled={elements.length === 0}
        getOptionLabel={(o) => humanize(o.element)}
        isOptionEqualToValue={(a, b) => a.label === b.label}
        groupBy={groupsIfMixed(elements, elementGroup)}
        renderInput={(params) => (
          <TextField {...params} placeholder={elements.length ? "Element…" : "Element —"} />
        )}
      />
    </Stack>
  );
}

export default CategoryPicker;
