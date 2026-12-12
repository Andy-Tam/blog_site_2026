import React, { useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
} from "@mui/material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginUser } from "../../service/authService";
import { setCredentials } from "../../store/authSlice";
import { locale } from "../../config/locale";
import { useAppDispatch } from "../../store/hook";

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (d) => {
      dispatch(setCredentials(d));
      navigate("/");
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || locale.auth.loginError);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username || !password) {
      setError(locale.auth.emptyError);
      return;
    }
    mutation.mutate({ username, password });
  };

  const submitting = mutation.isPending;

  return (
    <Container
      maxWidth="xs"
      sx={{
        py: { xs: 5, sm: 8 },
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Paper
        elevation={0}
        variant="outlined"
        sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, width: "100%" }}
      >
        <Typography
          variant="overline"
          color="primary"
          sx={{
            display: "block",
            textAlign: "center",
            fontWeight: 700,
            letterSpacing: "0.22em",
          }}
        >
          {locale.brand}
        </Typography>
        <Typography
          variant="h4"
          component="h1"
          sx={{ mb: 3, textAlign: "center" }}
        >
          {locale.auth.loginTitle}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        >
          <TextField
            label={locale.auth.usernameLabel}
            variant="outlined"
            fullWidth
            required
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <TextField
            label={locale.auth.passwordLabel}
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            disableElevation
            size="large"
            fullWidth
            disabled={submitting}
          >
            {submitting ? locale.auth.loggingIn : locale.auth.loginButton}
          </Button>

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
            <Button component={RouterLink} to="/" size="small">
              {locale.nav.backHome}
            </Button>
            <Button component={RouterLink} to="/auth/register" size="small">
              {locale.nav.register}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
