import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import { fetchProductMaterials, upsertProductMaterials } from "../features/productMaterials/productMaterialsApi";
import type {
  ProductMaterialResponse,
  ProductMaterialUpsertRequest,
} from "../features/productMaterials/productMaterialsTypes";
import type { RawMaterial } from "../features/rawMaterials/rawMaterialsTypes";

// dialog props
type Props = {
  open: boolean;
  onClose: () => void;
  product: { id: number; name: string; code: string } | null;
  rawMaterials: RawMaterial[]; // loaded from /raw-materials
};

export default function ProductMaterialsDialog({ open, onClose, product, rawMaterials }: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [items, setItems] = useState<ProductMaterialResponse[]>([]);
  const [error, setError] = useState<string | null>(null);

  // add form
  const [rmId, setRmId] = useState<string>("");
  const [qty, setQty] = useState<string>("");

  const selectedRm = useMemo(() => {
    const idNum = Number(rmId);
    if (!rmId || Number.isNaN(idNum)) return null;
    return rawMaterials.find((r) => r.id === idNum) ?? null;
  }, [rmId, rawMaterials]);

  const canAdd = useMemo(() => {
    const q = Number(qty);
    return !!selectedRm && !Number.isNaN(q) && q > 0;
  }, [selectedRm, qty]);

  // load product materials when opening
  useEffect(() => {
    if (!open || !product?.id) return;

    (async () => {
      try {
        setError(null);
        setLoading(true);
        setItems([]);
        setRmId("");
        setQty("");

        const res = await fetchProductMaterials(product.id);
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to load product materials";
        setError(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [open, product?.id]);

  function addItem() {
    if (!canAdd || !selectedRm) return;

    const q = Number(qty);

    // if it already exists, add quantities (better UX)
    const existing = items.find((it) => it.rawMaterialId === selectedRm.id);
    if (existing) {
      setItems((prev) =>
        prev.map((it) =>
          it.rawMaterialId === selectedRm.id
            ? { ...it, requiredQuantity: it.requiredQuantity + q }
            : it,
        ),
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          rawMaterialId: selectedRm.id!,
          rawMaterialName: selectedRm.name,
          requiredQuantity: q,
        },
      ]);
    }

    setRmId("");
    setQty("");
  }

  function removeItem(rawMaterialId: number) {
    setItems((prev) => prev.filter((it) => it.rawMaterialId !== rawMaterialId));
  }

  async function onSave() {
    if (!product?.id) return;

    try {
      setError(null);
      setSaving(true);

      // backend expects full list (replace all)
      const payload: ProductMaterialUpsertRequest[] = items.map((it) => ({
        rawMaterialId: it.rawMaterialId,
        requiredQuantity: it.requiredQuantity,
      }));

      const res = await upsertProductMaterials(product.id, payload);
      setItems(Array.isArray(res.data) ? res.data : []);

      onClose();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to save product materials";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  const title = product ? `Recipe • ${product.name}` : "Recipe";

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pb: 1 }}>
        <Stack spacing={0.5}>
          <Typography variant="h6" fontWeight={800}>
            {title}
          </Typography>
          {product ? (
            <Typography variant="body2" color="text.secondary">
              Code: <strong>{product.code}</strong> • Define required raw materials per unit.
            </Typography>
          ) : null}
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          {error ? <Alert severity="error">{error}</Alert> : null}

          {/* Add form */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="stretch">
            <TextField
              select
              label="Raw material"
              value={rmId}
              onChange={(e) => setRmId(e.target.value)}
              size="small"
              fullWidth
            >
              {rawMaterials.length === 0 ? (
                <MenuItem disabled value="">
                  No raw materials available
                </MenuItem>
              ) : (
                rawMaterials.map((rm) => (
                  <MenuItem key={rm.id ?? rm.code} value={String(rm.id)}>
                    {rm.name} ({rm.code})
                  </MenuItem>
                ))
              )}
            </TextField>

            <TextField
              label="Required quantity"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              inputMode="decimal"
              size="small"
              fullWidth
              placeholder="e.g., 5"
            />

            <Button
              variant="contained"
              onClick={addItem}
              disabled={!canAdd || loading}
              sx={{ minWidth: 140 }}
            >
              Add
            </Button>
          </Stack>

          <Divider />

          {/* List */}
          <Stack spacing={1}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography fontWeight={800}>Product materials</Typography>
              <Chip label={`${items.length} item(s)`} />
            </Stack>

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <CircularProgress />
              </Box>
            ) : items.length === 0 ? (
              <Alert severity="info">
                No materials added yet. Add at least one raw material.
              </Alert>
            ) : (
              <Stack spacing={1}>
                {items
                  .slice()
                  .sort((a, b) => a.rawMaterialName.localeCompare(b.rawMaterialName))
                  .map((it) => (
                    <Box
                      key={it.rawMaterialId}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                      }}
                    >
                      <Box>
                        <Typography fontWeight={800}>{it.rawMaterialName}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Required per unit
                        </Typography>
                      </Box>

                      <Stack direction="row" alignItems="center" gap={1}>
                        <TextField
                          label="Qty"
                          value={String(it.requiredQuantity)}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            if (Number.isNaN(next) || next <= 0) return;
                            setItems((prev) =>
                              prev.map((item) =>
                                item.rawMaterialId === it.rawMaterialId
                                  ? { ...item, requiredQuantity: next }
                                  : item,
                              ),
                            );
                          }}
                          size="small"
                          inputMode="decimal"
                          sx={{ width: 120 }}
                        />
                        <IconButton
                          aria-label="Remove material"
                          onClick={() => removeItem(it.rawMaterialId)}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </Stack>
                    </Box>
                  ))}
              </Stack>
            )}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onSave} disabled={saving || loading}>
          {saving ? <CircularProgress size={20} /> : "Save recipe"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
