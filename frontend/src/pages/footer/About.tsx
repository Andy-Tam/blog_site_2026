import { Container, Paper, Typography, Button, Box } from "@mui/material";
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
          歡迎來到 ANTRATA 部落格！這是個記錄心得、日常思考的生活隨筆。
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
          關於這個部落格
        </Typography>
        <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
          ANTRATA 始於 2026 年，是一個寫給自己的地方，也是一個和讀者分享的地方。這裡的文章主要圍繞學習筆記，以及工作與生活中的觀察與反思。每一篇文章都希望在解決一個實際問題的同時，把思考過程完整地記錄下來，方便日後回顧，也希望能幫到遇到相同問題的人。
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
          寫些什麼
        </Typography>
        <Box component="ul" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary", pl: 3 }}>
          <li>學習筆記：讀書、看文件時的整理</li>
          <li>生活隨筆：日常思考、觀察與一點點碎碎念</li>
        </Box>

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button variant="outlined" component={RouterLink} to="/">{locale.nav.backHome}</Button>

        </Box>
      </Paper>
    </Container>
  );
}
