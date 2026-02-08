import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

import {
  addRawMaterial,
  editRawMaterial,
  loadRawMaterials,
  removeRawMaterial,
} from "../features/rawMaterials/rawMaterialsSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks";

export default function RawMaterialsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.rawMaterials);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editName, setEditName] = useState("");
  const [editStock, setEditStock] = useState("");

  useEffect(() => {
    dispatch(loadRawMaterials());
  }, [dispatch]);

  const canSubmit = useMemo(() => {
    const q = Number(stockQuantity);
    return code.trim().length > 0 && name.trim().length > 0 && !Number.isNaN(q) && q >= 0;
  }, [code, name, stockQuantity]);

  const canSaveEdit = useMemo(() => {
    const q = Number(editStock);
    return (
      editCode.trim().length > 0 &&
      editName.trim().length > 0 &&
      !Number.isNaN(q) &&
      q >= 0
    );
  }, [editCode, editName, editStock]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    await dispatch(
      addRawMaterial({
        code: code.trim(),
        name: name.trim(),
        stockQuantity: Number(stockQuantity),
      }),
    );

    setCode("");
    setName("");
    setStockQuantity("");
  }

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h4" fontWeight={700}>
          Raw Materials
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage raw materials and current stock levels.
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack component="form" onSubmit={onSubmit} spacing={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Code"
                placeholder="STEEL"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputProps={{ "data-cy": "rm-code" }}
                size="small"
              />
              <TextField
                label="Name"
                placeholder="Steel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                inputProps={{ "data-cy": "rm-name" }}
                size="small"
              />
              <TextField
                label="Stock Quantity"
                placeholder="100"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                inputProps={{ "data-cy": "rm-stock" }}
                inputMode="numeric"
                size="small"
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!canSubmit || status === "loading"}
                data-cy="rm-add"
                sx={{ minWidth: 120 }}
              >
                {status === "loading" ? <CircularProgress size={22} /> : "Add"}
              </Button>
            </Stack>

            {!canSubmit && (code || name || stockQuantity) ? (
              <Alert severity="info">
                Fill <strong>code</strong>, <strong>name</strong> and a valid{" "}
                <strong>stock quantity</strong>.
              </Alert>
            ) : null}

            {status === "failed" && error ? <Alert severity="error">{error}</Alert> : null}
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="h6" fontWeight={700}>
              List
            </Typography>
            <Chip label={`${items.length} item(s)`} />
          </Stack>

          <Divider sx={{ my: 2 }} />

          {items.length === 0 ? (
            <Typography color="text.secondary">No raw materials yet.</Typography>
          ) : (
            <Stack spacing={1}>
              {items.map((rm) => (
                <Box
                  key={rm.id ?? rm.code}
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
                    <Typography fontWeight={700}>{rm.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {rm.code}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={`Stock: ${rm.stockQuantity}`} />
                    <IconButton
                      aria-label="Edit raw material"
                      onClick={() => {
                        setEditId(Number(rm.id));
                        setEditCode(rm.code ?? "");
                        setEditName(rm.name ?? "");
                        setEditStock(String(rm.stockQuantity ?? ""));
                        setEditOpen(true);
                      }}
                    >
                      <EditOutlinedIcon />
                    </IconButton>
                    <IconButton
                      aria-label="Delete raw material"
                      onClick={() => dispatch(removeRawMaterial(Number(rm.id)))}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit raw material</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Code"
              value={editCode}
              onChange={(e) => setEditCode(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label="Name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label="Stock Quantity"
              value={editStock}
              onChange={(e) => setEditStock(e.target.value)}
              inputMode="decimal"
              size="small"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!editId) return;
              if (!canSaveEdit) return;
              await dispatch(
                editRawMaterial({
                  id: editId,
                  changes: {
                    id: editId,
                    code: editCode.trim(),
                    name: editName.trim(),
                    stockQuantity: Number(editStock),
                  },
                }),
              );
              setEditOpen(false);
            }}
            disabled={!canSaveEdit}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
