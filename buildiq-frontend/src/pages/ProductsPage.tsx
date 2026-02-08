import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { addProduct, loadProducts } from "../features/products/productsSlice";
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

  const [materialsOpen, setMaterialsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: number;
    name: string;
    code: string;
  } | null>(null);

  useEffect(() => {
    dispatch(loadProducts());
    dispatch(loadRawMaterials()); // para preencher o select do dialog
  }, [dispatch]);

  const canSubmit = useMemo(() => {
    const p = Number(price);
    return code.trim().length > 0 && name.trim().length > 0 && !Number.isNaN(p) && p >= 0;
  }, [code, name, price]);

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
    // aqui eu assumo que p.id existe e é number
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
          Produtos
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Cadastre produtos e defina sua receita (matérias-primas).
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack component="form" onSubmit={onSubmit} spacing={2}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Código"
                placeholder="DESK"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputProps={{ "data-cy": "product-code" }}
                size="small"
                fullWidth
              />
              <TextField
                label="Nome"
                placeholder="Office Desk"
                value={name}
                onChange={(e) => setName(e.target.value)}
                inputProps={{ "data-cy": "product-name" }}
                size="small"
                fullWidth
              />
              <TextField
                label="Preço"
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
                {status === "loading" ? <CircularProgress size={22} /> : "Adicionar"}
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
              Lista
            </Typography>
            <Chip label={`${items.length} item(s)`} />
          </Stack>

          <Divider sx={{ my: 2 }} />

          {items.length === 0 ? (
            <Typography color="text.secondary">Nenhum produto cadastrado.</Typography>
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
                      {p.code} • R$ {p.price}
                    </Typography>
                  </Box>

                  <Button variant="outlined" onClick={() => openRecipe(p)}>
                    Receita
                  </Button>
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
    </Stack>
  );
}
