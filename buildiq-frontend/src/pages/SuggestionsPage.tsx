import { useEffect } from "react";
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
  Typography,
} from "@mui/material";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { loadSuggestions } from "../features/suggestions/suggestionsSlice";

export default function SuggestionsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((s) => s.suggestions);

  useEffect(() => {
    dispatch(loadSuggestions());
  }, [dispatch]);

  const isLoading = status === "loading";

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h4" fontWeight={700}>
          Sugestões de Produção
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Quantidade sugerida por produto com base no estoque de matérias-primas.
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Stack direction="row" gap={1} alignItems="center">
              <Typography variant="h6" fontWeight={700}>
                Resultado
              </Typography>
              <Chip label={`${items.length} item(s)`} />
            </Stack>

            <Button
              variant="outlined"
              onClick={() => dispatch(loadSuggestions())}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={20} /> : "Atualizar"}
            </Button>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {status === "failed" && error ? <Alert severity="error">{error}</Alert> : null}

          {status === "succeeded" && items.length === 0 ? (
            <Alert severity="info">
              Nenhuma sugestão disponível. Cadastre produtos e associe matérias-primas.
            </Alert>
          ) : null}

          {items.length > 0 ? (
            <Stack spacing={1}>
              {items.map((it, idx) => (
                <Box
                  key={`${it.productId ?? it.productName}-${idx}`}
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
                    <Typography fontWeight={800}>{it.productName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Produzir: {it.suggestedQuantity} unidade(s)
                    </Typography>
                  </Box>

                  <Chip label={`${it.suggestedQuantity}`} />
                </Box>
              ))}
            </Stack>
          ) : null}
        </CardContent>
      </Card>
    </Stack>
  );
}
