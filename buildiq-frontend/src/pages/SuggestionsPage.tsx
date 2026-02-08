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
  const { items, status, error, totalValue } = useAppSelector((s) => s.suggestions);

  useEffect(() => {
    dispatch(loadSuggestions());
  }, [dispatch]);

  const isLoading = status === "loading";

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h4" fontWeight={700}>
          Production Suggestions
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Suggested production quantities based on available raw material stock.
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Stack direction="row" gap={1} alignItems="center">
              <Typography variant="h6" fontWeight={700}>
                Results
              </Typography>
              <Chip label={`${items.length} item(s)`} />
            </Stack>

            <Button
              variant="outlined"
              onClick={() => dispatch(loadSuggestions())}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={20} /> : "Refresh"}
            </Button>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {status === "failed" && error ? <Alert severity="error">{error}</Alert> : null}

          {status === "succeeded" && items.length === 0 ? (
            <Alert severity="info">
              No suggestions available. Add products and link raw materials first.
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
                      Produce: {it.suggestedQuantity} unit(s) • Unit price: ${it.unitPrice}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total value: ${it.totalValue}
                    </Typography>
                  </Box>

                  <Chip label={`${it.suggestedQuantity}`} />
                </Box>
              ))}
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography fontWeight={700}>Overall value</Typography>
                <Chip color="primary" label={`$${totalValue}`} />
              </Box>
            </Stack>
          ) : null}
        </CardContent>
      </Card>
    </Stack>
  );
}
