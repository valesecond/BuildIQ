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

import { addRawMaterial, loadRawMaterials } from "../features/rawMaterials/rawMaterialsSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks";

export default function RawMaterialsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.rawMaterials);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");

  useEffect(() => {
    dispatch(loadRawMaterials());
  }, [dispatch]);

  const canSubmit = useMemo(() => {
    const q = Number(stockQuantity);
    return code.trim().length > 0 && name.trim().length > 0 && !Number.isNaN(q) && q >= 0;
  }, [code, name, stockQuantity]);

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
          Manage raw materials and current stock.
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
                Fill <strong>code</strong>, <strong>name</strong> and a valid <strong>stock</strong>
                .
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
                  <Chip label={`Stock: ${rm.stockQuantity}`} />
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
