import { Outlet } from "react-router-dom";
import { Box, Container } from "@mui/material";
import NavBar from "./NavBar";

export default function Layout() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
