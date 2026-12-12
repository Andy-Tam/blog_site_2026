import { Typography, Container, Box } from "@mui/material";
import { locale } from "../config/locale";
import ArticleList from "../components/ArticleList";

export default function ArticlesPage() {
  return (
    <Box>
      <Container maxWidth="md" sx={{ pt: { xs: 5, sm: 7 }, mb: { xs: 4, sm: 5 } }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontSize: { xs: "1.75rem", sm: "2.25rem" }, mb: 1.5 }}
        >
          {locale.articles.title}
        </Typography>
        <Box
          aria-hidden="true"
          sx={{
            width: 56,
            height: 3,
            borderRadius: 2,
            bgcolor: "primary.main",
            mb: 2,
          }}
        />
        <Typography variant="subtitle1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
          {locale.articles.subtitle}
        </Typography>
      </Container>

      <ArticleList />
    </Box>
  );
}
