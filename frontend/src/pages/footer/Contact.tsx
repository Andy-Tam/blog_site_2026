import { Container, Paper, Typography, Button, Box } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";

export default function Contact() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Paper
        elevation={0}
        variant="outlined"
        sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}
      >
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          {locale.footer.contact}
        </Typography>
        <Typography
          variant="body1"
          sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}
        >
          如果您有任何建議、合作邀約或問題，歡迎隨時與我們聯繫。(Email: andytamself@gmail.com)
        </Typography>
        <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
          可以聯絡的事
        </Typography>
        <Box
          component="ul"
          sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary", pl: 3 }}
        >
          <li>對文章內容的建議、更正或補充</li>
          <li>技術交流與合作邀約</li>
          <li>網站功能建議或錯誤回報</li>
        </Box>
        <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
          聯絡方式
        </Typography>

        <Typography
          variant="body1"
          sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}
        >
          一般會在數天內回覆。請勿透過本網站傳送敏感個人資料。
        </Typography>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button variant="outlined" component={RouterLink} to="/">
            {locale.nav.backHome}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
