import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link as RouterLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  CssBaseline,
  Menu,
  MenuItem,
} from "@mui/material";
import { ThemeProvider, alpha } from "@mui/material/styles";
import Router from "./config/routes";
import { locale } from "./config/locale";
import { useAppDispatch, useAppSelector } from "./store/hook";
import { logout, setCredentials } from "./store/authSlice";
import { useCustomTheme } from "./hooks/useTheme";
import { useCurrentUser } from "./hooks/useCurrentUser";
import { useMutation } from "@tanstack/react-query";
import { logoutUser } from "./service/authService";

const footerLinks = [
  { to: "/about", label: locale.footer.about },
  { to: "/contact", label: locale.footer.contact },
  { to: "/privacy", label: locale.footer.privacy },
];

const navLinks = [
  { to: "/", label: locale.nav.home, hideOnMobile: true },
  { to: "/articles", label: locale.nav.articles, hideOnMobile: false },
  { to: "/about", label: locale.nav.about, hideOnMobile: true },
];

function NavButtons() {
  const { pathname } = useLocation();
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to);

  return (
    <Box
      component="nav"
      aria-label="主導覽"
      sx={{ display: "flex", gap: { xs: 0, sm: 1 } }}
    >
      {navLinks.map((link) => (
        <Button
          key={link.to}
          color="inherit"
          component={RouterLink}
          to={link.to}
          aria-current={isActive(link.to) ? "page" : undefined}
          sx={{
            display: link.hideOnMobile
              ? { xs: "none", sm: "inline-flex" }
              : "inline-flex",
            ...(isActive(link.to)
              ? { color: "primary.main", fontWeight: 700 }
              : {}),
          }}
        >
          {link.label}
        </Button>
      ))}
    </Box>
  );
}

export default function App() {
  const user = useCurrentUser();
  const dispatch = useAppDispatch();
  // const navigate = useNavigate();

  useEffect(() => {
    dispatch(setCredentials(user));
  }, [user]);

  const { user: loginUser } = useAppSelector((state: any) => state.auth);

  const { theme, IconButtonComponent } = useCustomTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  const mutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: (d) => {
      dispatch(logout());

      // navigate("/");
    },
  });

  const handleLogout = () => {
    mutation.mutate();
    handleMenuClose();
  };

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
            elevation={0}
            sx={(muiTheme) => ({
              bgcolor: alpha(muiTheme.palette.background.paper, 0.88),
              backdropFilter: "blur(10px)",
              color: "text.primary",
              borderBottom: `1px solid ${muiTheme.palette.divider}`,
            })}
          >
            <Container maxWidth="md">
              <Toolbar
                disableGutters
                sx={{ justifyContent: "space-between", gap: 2 }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <Typography
                    variant="h6"
                    component={RouterLink}
                    to="/"
                    sx={{
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      textDecoration: "none",
                      color: "inherit",
                      "&::after": {
                        content: '"."',
                        color: "primary.main",
                      },
                    }}
                  >
                    {locale.brand}
                  </Typography>
                  <NavButtons />
                </Box>

                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  {loginUser ? (
                    <>
                      <Button
                        variant="outlined"
                        color="inherit"
                        onClick={handleMenuClick}
                        aria-haspopup="menu"
                        aria-expanded={openMenu}
                        aria-label={locale.nav.accountMenu}
                        endIcon={
                          <Box
                            component="span"
                            aria-hidden="true"
                            sx={{ fontSize: "0.7rem" }}
                          >
                            ▼
                          </Box>
                        }
                        sx={{ maxWidth: { xs: 140, sm: "none" } }}
                      >
                        <Box
                          component="span"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {loginUser.displayName || loginUser.username}
                        </Box>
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
                    <Button
                      variant="contained"
                      disableElevation
                      component={RouterLink}
                      to="/auth/login"
                    >
                      {locale.nav.login}
                    </Button>
                  )}

                  <IconButtonComponent />
                </Box>
              </Toolbar>
            </Container>
          </AppBar>

          {/* 路由切換區域 (Using routes.tsx) */}
          <Box component="main" sx={{ flex: 1 }}>
            <Router />
          </Box>

          {/* Footer with privacy policy, about, contact */}
          <Box
            component="footer"
            sx={(muiTheme) => ({
              py: 5,
              mt: "auto",
              borderTop: `1px solid ${muiTheme.palette.divider}`,
              bgcolor: "background.paper",
            })}
          >
            <Container maxWidth="md">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 3,
                }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 800, letterSpacing: "0.14em" }}
                  >
                    {locale.brand}
                    <Box component="span" sx={{ color: "primary.main" }}>
                      .
                    </Box>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {locale.footer.tagline}
                  </Typography>
                </Box>
                <Box
                  component="nav"
                  aria-label="頁尾導覽"
                  sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}
                >
                  {footerLinks.map((link) => (
                    <Typography
                      key={link.to}
                      component={RouterLink}
                      to={link.to}
                      sx={{
                        color: "text.secondary",
                        textDecoration: "none",
                        fontSize: "0.875rem",
                        "&:hover": { color: "primary.main" },
                      }}
                    >
                      {link.label}
                    </Typography>
                  ))}
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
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
