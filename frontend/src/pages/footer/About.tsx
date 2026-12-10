import { Container, Paper, Typography, Button } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";

export default function About() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2, bgcolor: isDark ? '#1a1a2e' : 'white' }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3 }}>{locale.footer.about}</Typography>
        <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
          歡迎來到 ANTRATA 部落格！我們致力於分享技術心得、日常思考與生活隨筆。
        </Typography>
        <Button variant="outlined" component={RouterLink} to="/">{locale.nav.backHome}</Button>
      </Paper>
    </Container>
  );
}
