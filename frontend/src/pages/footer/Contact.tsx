import { Container, Paper, Typography, Button, Box, Link } from "@mui/material";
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
          如果你有任何建議、合作邀約或問題，歡迎電郵聯絡我：
          <Link href="mailto:andytamself@gmail.com">andytamself@gmail.com</Link>
          。網站功能問題或錯誤回報，也可以到我的{" "}
          <Link
            href="https://github.com/Andy-Tam"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </Link>{" "}
          留言。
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
          <li>私隱相關查詢（見隱私權政策）</li>
        </Box>
        <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
          回覆時間
        </Typography>

        <Typography
          variant="body1"
          sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}
        >
          這是個人部落格，我會盡量回覆，一般需要數天時間，未必能即時處理。請勿在電郵中傳送密碼或其他敏感個人資料。
        </Typography>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button variant="contained" href="mailto:andytamself@gmail.com">
            電郵聯絡
          </Button>
          <Button variant="outlined" component={RouterLink} to="/">
            {locale.nav.backHome}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
