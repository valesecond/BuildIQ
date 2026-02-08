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

import { addProduct, editProduct, loadProducts, removeProduct } from "../features/products/productsSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import ProductMaterialsDialog from "../components/ProductMaterialsDialog";
import { loadRawMaterials } from "../features/rawMaterials/rawMaterialsSlice";

export default function ProductsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.products);
  const rawMaterialsState = useAppSelector((s) => s.rawMaterials);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const [materialsOpen, setMaterialsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: number;
    name: string;
    code: string;
  } | null>(null);

  useEffect(() => {
    dispatch(loadProducts());
    dispatch(loadRawMaterials()); // populate raw materials selector
  }, [dispatch]);

  const canSubmit = useMemo(() => {
    const p = Number(price);
    return code.trim().length > 0 && name.trim().length > 0 && !Number.isNaN(p) && p >= 0;
  }, [code, name, price]);

  const canSaveEdit = useMemo(() => {
    const p = Number(editPrice);
    return (
      editCode.trim().length > 0 &&
      editName.trim().length > 0 &&
      !Number.isNaN(p) &&
      p >= 0
    );
  }, [editCode, editName, editPrice]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    await dispatch(
      addProduct({
        code: code.trim(),
        name: name.trim(),
        price: Number(price),
      }),
    );

    setCode("");
    setName("");
    setPrice("");
  }

  function openRecipe(p: any) {
    // assume p.id exists and is a number
    setSelectedProduct({ id: Number(p.id), name: p.name, code: p.code });
    setMaterialsOpen(true);
  }

  function closeRecipe() {
    setMaterialsOpen(false);
    setSelectedProduct(null);
  }

  const rmItems = rawMaterialsState.items ?? [];

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h4" fontWeight={700}>
          Products
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage products and define their recipes (raw materials).
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack component="form" onSubmit={onSubmit} spacing={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Code"
                placeholder="DESK"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputProps={{ "data-cy": "product-code" }}
                size="small"
                fullWidth
              />
              <TextField
                label="Name"
                placeholder="Office Desk"
                value={name}
                onChange={(e) => setName(e.target.value)}
                inputProps={{ "data-cy": "product-name" }}
                size="small"
                fullWidth
              />
              <TextField
                label="Price"
                placeholder="500"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputProps={{ "data-cy": "product-price" }}
                inputMode="decimal"
                size="small"
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!canSubmit || status === "loading"}
                data-cy="product-add"
                sx={{ minWidth: 140 }}
              >
                {status === "loading" ? <CircularProgress size={22} /> : "Add"}
              </Button>
            </Stack>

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
            <Typography color="text.secondary">No products yet.</Typography>
          ) : (
            <Stack spacing={1}>
              {items.map((p: any) => (
                <Box
                  key={p.id ?? p.code}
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
                    <Typography fontWeight={800}>{p.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {p.code} • ${p.price}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Button variant="outlined" onClick={() => openRecipe(p)}>
                      Recipe
                    </Button>
                    <IconButton
                      aria-label="Edit product"
                      onClick={() => {
                        setEditId(Number(p.id));
                        setEditCode(p.code ?? "");
                        setEditName(p.name ?? "");
                        setEditPrice(String(p.price ?? ""));
                        setEditOpen(true);
                      }}
                    >
                      <EditOutlinedIcon />
                    </IconButton>
                    <IconButton
                      aria-label="Delete product"
                      onClick={() => dispatch(removeProduct(Number(p.id)))}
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

      <ProductMaterialsDialog
        open={materialsOpen}
        onClose={closeRecipe}
        product={selectedProduct}
        rawMaterials={rmItems}
      />

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit product</DialogTitle>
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
              label="Price"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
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
                editProduct({
                  id: editId,
                  changes: {
                    id: editId,
                    code: editCode.trim(),
                    name: editName.trim(),
                    price: Number(editPrice),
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
