import { Container, Paper, Typography, Button } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";

export default function Contact() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2, bgcolor: isDark ? '#1a1a2e' : 'white' }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3 }}>{locale.footer.contact}</Typography>
        <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
          如果您有任何建議、合作邀約或問題，歡迎隨時透過電子郵件與我們聯繫。
        </Typography>
        <Button variant="outlined" component={RouterLink} to="/">{locale.nav.backHome}</Button>
      </Paper>
    </Container>
  );
}
