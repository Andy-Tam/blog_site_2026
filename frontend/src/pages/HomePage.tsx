import { Typography, Container, Box } from "@mui/material";
import { locale } from "../config/locale";
import ArticleList from "../components/ArticleList";

export default function HomePage() {
  return (
    <Box>
      {/* Hero 區塊 */}
      <Box
        sx={(muiTheme) => ({
          borderBottom: `1px solid ${muiTheme.palette.divider}`,
          py: { xs: 5, sm: 8 },
          mb: { xs: 4, sm: 6 },
        })}
      >
        <Container maxWidth="md">
          <Typography
            variant="overline"
            color="primary"
            sx={{ fontWeight: 700, letterSpacing: "0.22em" }}
          >
            {locale.home.eyebrow}
          </Typography>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              mt: 1,
              mb: 2,
              fontSize: { xs: "2.25rem", sm: "3.25rem" },
              lineHeight: 1.25,
              whiteSpace: "pre-line",
            }}
          >
            {locale.home.title}
          </Typography>
          <Box
            aria-hidden="true"
            sx={{
              width: 56,
              height: 3,
              borderRadius: 2,
              bgcolor: "primary.main",
              mb: 2.5,
            }}
          />
          <Typography
            variant="subtitle1"
            color="text.secondary"
            sx={{ maxWidth: 600, lineHeight: 1.8 }}
          >
            {locale.home.subtitle}
          </Typography>
        </Container>
      </Box>

      <ArticleList />
    </Box>
  );
}
