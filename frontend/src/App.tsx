import { useState, useMemo } from "react";
import { BrowserRouter, Link as RouterLink } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Container,
  Box,
  CssBaseline,
  Menu,
  MenuItem,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Router from "./config/routes";
import { locale } from "./config/locale";
import { useAppDispatch, useAppSelector } from "./store/hook";
import { logout } from "./store/authSlice";
import { useCustomTheme } from "./hooks/useTheme";

export default function App() {
  const { user: loginUser } = useAppSelector((state: any) => state.auth);
  // const [mode, setMode] = useState<"light" | "dark">("dark");
  const dispatch = useAppDispatch();

  const { theme, mode, IconButtonComponent } = useCustomTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    handleMenuClose();
  };

  // const theme = useMemo(
  //   () =>
  //     createTheme({
  //       palette: {
  //         mode,
  //         primary: { main: "#6750a4" },
  //         ...(mode === "dark"
  //           ? {
  //               background: { default: "#16171d", paper: "#1a1a2e" },
  //               text: { primary: "#f3f4f6", secondary: "#9ca3af" },
  //             }
  //           : {
  //               background: { default: "#f8fafc", paper: "#ffffff" },
  //               text: { primary: "#0f172a", secondary: "#64748b" },
  //             }),
  //       },
  //     }),
  //   [mode],
  // );

  const isDark = mode === "dark";

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            bgcolor: "background.default",
            color: "text.primary",
          }}
        >
          {/* 共用頂部導覽列 */}
          <AppBar
            position="sticky"
            color="default"
            elevation={1}
            sx={{ bgcolor: "background.paper", color: "text.primary" }}
          >
            <Container maxWidth="md">
              <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
                <Typography
                  variant="h6"
                  component={RouterLink}
                  to="/"
                  sx={{
                    fontWeight: "bold",
                    letterSpacing: "-0.5px",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  {locale.brand}
                </Typography>

                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  {/* 3) Button group with login user display name as parent, with dropdown button of create article, my article, logout */}
                  {loginUser ? (
                    <>
                      <Button
                        variant="outlined"
                        onClick={handleMenuClick}
                        endIcon={
                          <Box component="span" sx={{ fontSize: "0.75rem" }}>
                            ▼
                          </Box>
                        }
                      >
                        {loginUser.displayName || loginUser.username}
                      </Button>
                      <Menu
                        anchorEl={anchorEl}
                        open={openMenu}
                        onClose={handleMenuClose}
                      >
                        <MenuItem
                          component={RouterLink}
                          to="/articles/create"
                          onClick={handleMenuClose}
                        >
                          {locale.nav.createArticle}
                        </MenuItem>
                        <MenuItem
                          component={RouterLink}
                          to="/articles/my"
                          onClick={handleMenuClose}
                        >
                          {locale.nav.myArticles}
                        </MenuItem>
                        <MenuItem onClick={handleLogout}>
                          {locale.nav.logout}
                        </MenuItem>
                      </Menu>
                    </>
                  ) : (
                    /* 2) Login button at right top corner */
                    <Button
                      variant="contained"
                      disableElevation
                      component={RouterLink}
                      to="/auth/login"
                    >
                      {locale.nav.login}
                    </Button>
                  )}

                  {/* 1) Theme change button on top bar with icon switch between dark/light */}
                  {/* <IconButton
                    onClick={() => setMode(mode === "light" ? "dark" : "light")}
                    color="inherit"
                    title={
                      mode === "light"
                        ? locale.theme.lightModeTitle
                        : locale.theme.darkModeTitle
                    }
                  >
                    {mode === "light" ? (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                      </svg>
                    ) : (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="5" />
                        <line x1="12" y1="1" x2="12" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="23" />
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                      </svg>
                    )}
                  </IconButton> */}
                  <IconButtonComponent />
                </Box>
              </Toolbar>
            </Container>
          </AppBar>

          {/* 路由切換區域 (Using routes.tsx) */}
          <Box sx={{ flex: 1 }}>
            <Router />
          </Box>

          {/* Footer with privacy policy, about, contact */}
          <Box
            component="footer"
            sx={{
              py: 4,
              mt: "auto",
              borderTop: `1px solid ${isDark ? "#2e303a" : "#e2e8f0"}`,
              bgcolor: "background.paper",
              textAlign: "center",
            }}
          >
            <Container maxWidth="md">
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 4,
                  mb: 2,
                  flexWrap: "wrap",
                }}
              >
                <Typography
                  component={RouterLink}
                  to="/privacy"
                  sx={{
                    color: "text.secondary",
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { color: "primary.main" },
                  }}
                >
                  {locale.footer.privacy}
                </Typography>
                <Typography
                  component={RouterLink}
                  to="/about"
                  sx={{
                    color: "text.secondary",
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { color: "primary.main" },
                  }}
                >
                  {locale.footer.about}
                </Typography>
                <Typography
                  component={RouterLink}
                  to="/contact"
                  sx={{
                    color: "text.secondary",
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { color: "primary.main" },
                  }}
                >
                  {locale.footer.contact}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                © {new Date().getFullYear()} {locale.brand}. All rights
                reserved.
              </Typography>
            </Container>
          </Box>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}
