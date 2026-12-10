import { Container, Paper, Typography, Button, Box } from "@mui/material";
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
          如果您有任何建議、合作邀約或問題，歡迎隨時與我們聯繫。
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
          可以聯絡的事
        </Typography>
        <Box component="ul" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary", pl: 3 }}>
          <li>對文章內容的建議、更正或補充</li>
          <li>技術交流與合作邀約</li>
          <li>網站功能建議或錯誤回報</li>
        </Box>
        <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
          聯絡方式
        </Typography>
        <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
          最直接的聯絡方式是透過 GitHub：你可以在 Andy Tam 的 GitHub 個人頁面找到公開項目，也可以在相關項目的 Issues 中留言。留言時請盡量說明來意與相關文章連結，方便回覆。
        </Typography>
        <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}>
          一般會在數天內回覆。請勿透過本網站傳送敏感個人資料。
        </Typography>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button variant="outlined" component={RouterLink} to="/">{locale.nav.backHome}</Button>
          <Button variant="contained" component="a" href="https://github.com/Andy-Tam" target="_blank" rel="noreferrer">
            前往 GitHub
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
