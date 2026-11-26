import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditIcon from "@mui/icons-material/Edit";
import InlineError from "../InlineError";
import CategoryPicker from "../workspace/CategoryPicker";
import { pathLabel } from "../../workspace/categoryPicker";
import { tokens } from "../../theme";
import type { FeatureElement } from "../../types/workspace";
import type { EditorBlock } from "../../types/editor";

const MARK_COMMAND = "$0.classList.add('aqlqa-sf-testing')";

type EditPanelProps = {
  blocks: EditorBlock[];
  unplaced: number; // features saved before element marking: no position, can't be shown
  featureElements: FeatureElement[];
  onChangeType: (index: number, featureElement: string) => void;
  onRemove: (index: number) => void;
  onAddTypeChange: (featureElement: string) => void;
  onAdd: () => void;
  onSave: () => void;
  onToggleGroundTruth: () => void;
  groundTruth: boolean;
  dirty: boolean;
  createdBy: string;
  message: string | null;
  notice: string | null;
  busy: boolean;
};

function SectionTitle({ children }: { children: string }) {
  return (
    <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
      {children}
    </Typography>
  );
}

function EditPanel(props: EditPanelProps) {
  const {
    blocks,
    unplaced,
    featureElements,
    onChangeType,
    onRemove,
    onAddTypeChange,
    onAdd,
    onSave,
    onToggleGroundTruth,
    groundTruth,
    dirty,
    createdBy,
    message,
    notice,
    busy,
  } = props;
  // the saved block whose category is being changed (its four boxes are open), if any
  const [editing, setEditing] = useState<number | null>(null);

  const labelOf = (elementId: string) => {
    const row = featureElements.find((r) => r.element_id === elementId);
    return row ? pathLabel(row) : elementId; // an id from an older taxonomy: show it raw
  };

  return (
    <Card
      sx={{
        width: 300,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        borderRadius: 1,
      }}
    >
      <Stack spacing={1.75} sx={{ p: 1.5, overflowY: "auto", flex: 1 }}>
        <Box>
          <Typography variant="h6" component="h2">
            Features on this SERP ({blocks.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Annotated by {createdBy} ·{" "}
            {groundTruth ? "ground truth ✓" : "not confirmed yet"}
          </Typography>
        </Box>

        <Stack spacing={0.75}>
          {blocks.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No features. Add one below, or keep it as "No features".
            </Typography>
          )}
          {blocks.map((block, i) => (
            <Box key={block.index}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                <Typography variant="caption" color="text.secondary" sx={{ width: 22 }}>
                  #{i + 1}
                </Typography>
                <Typography variant="body2" sx={{ flex: 1, fontSize: 13 }}>
                  {labelOf(block.type)}
                </Typography>
                <IconButton
                  size="small"
                  aria-label="Change category"
                  onClick={() => setEditing(editing === block.index ? null : block.index)}
                  disabled={busy}
                  sx={{ p: 0.25, ...(editing === block.index && { color: tokens.accentText }) }}
                >
                  <EditIcon sx={{ fontSize: 15 }} />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Delete feature"
                  onClick={() => onRemove(block.index)}
                  disabled={busy}
                  sx={{ p: 0.25 }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Stack>
              {editing === block.index && (
                <Box sx={{ pl: "26px", pt: 0.5, pb: 0.75 }}>
                  {/* starts at the block's category; a complete new choice applies and closes */}
                  <CategoryPicker
                    featureElements={featureElements}
                    initialElementId={block.type}
                    onChange={(id) => {
                      if (id && id !== block.type) {
                        onChangeType(block.index, id);
                        setEditing(null);
                      }
                    }}
                  />
                </Box>
              )}
            </Box>
          ))}
          {unplaced > 0 && (
            <InlineError>
              {`${unplaced} saved feature(s) have no position on the page (saved before element marking). Saving changes drops them; mark them again to keep them.`}
            </InlineError>
          )}
        </Stack>

        <Box sx={{ borderTop: `0.5px solid ${tokens.border}`, pt: 1.25 }}>
          <SectionTitle>Add a feature</SectionTitle>
          <Typography
            variant="caption"
            color="text.secondary"
            component="p"
            sx={{ mb: 0.5 }}
          >
            1. Mark it in DevTools
          </Typography>
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              alignItems: "center",
              bgcolor: tokens.subtle,
              borderRadius: "6px",
              px: 1,
              py: 0.5,
              mb: 1,
            }}
          >
            <Typography
              component="code"
              sx={{
                flex: 1,
                fontFamily: "ui-monospace, Menlo, monospace",
                fontSize: 11,
              }}
            >
              {MARK_COMMAND}
            </Typography>
            <IconButton
              size="small"
              aria-label="Copy command"
              onClick={() => navigator.clipboard.writeText(MARK_COMMAND)}
              sx={{ p: 0.25 }}
            >
              <ContentCopyIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            component="p"
            sx={{ mb: 0.5 }}
          >
            2. Choose a category, then add
          </Typography>
          <Stack spacing={0.75}>
            {/* keyed by the block count: after Add the boxes start empty again */}
            <CategoryPicker
              key={blocks.length}
              featureElements={featureElements}
              onChange={(id) => onAddTypeChange(id ?? "")}
            />
            <Button variant="outlined" fullWidth onClick={onAdd} disabled={busy}>
              Add
            </Button>
          </Stack>
        </Box>
      </Stack>

      <Stack spacing={0.75} sx={{ p: 1.5, pt: 1 }}>
        {message && <InlineError>{message}</InlineError>}
        {notice && !message && (
          <Typography variant="body2" sx={{ color: "success.main" }}>
            {notice}
          </Typography>
        )}
        <Button
          variant="contained"
          fullWidth
          onClick={onSave}
          disabled={busy || !dirty}
        >
          {dirty ? "Save changes" : "No unsaved changes"}
        </Button>
        {/* one button for both directions: confirm, or take a confirmation back */}
        <Button
          variant="outlined"
          fullWidth
          onClick={onToggleGroundTruth}
          disabled={busy}
        >
          {groundTruth ? "Unconfirm ground truth" : "Confirm as ground truth"}
        </Button>
      </Stack>
    </Card>
  );
}

export default EditPanel;
