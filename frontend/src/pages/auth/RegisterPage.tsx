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
import { useTheme } from "@mui/material/styles";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { registerUser } from "../../service/authService";
import { setCredentials } from "../../store/authSlice";
import { locale } from "../../config/locale";
import { useAppDispatch } from "../../store/hook";

export default function RegisterPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const isDark = theme.palette.mode === 'dark';

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: registerUser,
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
    mutation.mutate({ username, password, displayName });
  };

  const submitting = mutation.isPending;

  return (
    <Container maxWidth="xs" sx={{ py: 8, bgcolor: isDark ? '#16171d' : '#ffffff', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
      <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2, bgcolor: isDark ? '#1a1a2e' : 'white', width: '100%' }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3, textAlign: 'center' }}>
          {locale.auth.registerTitle}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <TextField
            label={locale.auth.usernameLabel}
            variant="outlined"
            fullWidth
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <TextField
            label={locale.auth.displayNameLabel}
            variant="outlined"
            fullWidth
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <TextField
            label={locale.auth.passwordLabel}
            type="password"
            variant="outlined"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={submitting}
          >
            {submitting ? locale.auth.registering : locale.auth.registerButton}
          </Button>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Button component={RouterLink} to="/" size="small">
              {locale.nav.backHome}
            </Button>
            {/* <Button component={RouterLink} to="/auth/register" size="small">
              {locale.nav.register}
            </Button> */}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
