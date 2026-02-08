import { Link as RouterLink, useLocation } from "react-router-dom";
import { AppBar, Box, Button, Toolbar, Typography, useTheme } from "@mui/material";

const navLinks = [
  { to: "/products", label: "Produtos" },
  { to: "/raw-materials", label: "Matérias-primas" },
  { to: "/suggestions", label: "Sugestões de Produção" },
];

export default function NavBar() {
  const location = useLocation();
  const theme = useTheme();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          minHeight: 64,
        }}
      >
        {/* Logo / Marca */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="h6" fontWeight={800} color="primary" sx={{ letterSpacing: 0.5 }}>
            BuildIQ
          </Typography>
        </Box>

        {/* Navegação */}
        <Box sx={{ display: "flex", gap: 1 }}>
          {navLinks.map((link) => {
            const active = location.pathname === link.to;

            return (
              <Button
                key={link.to}
                component={RouterLink}
                to={link.to}
                disableElevation
                sx={{
                  textTransform: "none",
                  fontWeight: active ? 700 : 500,
                  borderRadius: 2,
                  px: 2,
                  color: active ? "primary.main" : "text.primary",
                  bgcolor: active ? "action.selected" : "transparent",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
              >
                {link.label}
              </Button>
            );
          })}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
