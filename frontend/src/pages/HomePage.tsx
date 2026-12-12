import { useState } from "react";
import {
  Typography,
  Button,
  Container,
  Box,
  Alert,
  Pagination,
  Skeleton,
} from "@mui/material";
import { locale } from "../config/locale";
import { fetchArticles } from "../service/articleService";
import { useQuery } from "@tanstack/react-query";
import ArticleCard from "../components/ArticleCard";

export default function HomePage() {
  const [page, setPage] = useState<number>(1);
  const limit = 5;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["articleList", page],
    queryFn: () => fetchArticles({ currentPage: page, limit }),
  });

  const articles = data?.data ?? [];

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
            sx={{ mt: 1, mb: 2, fontSize: { xs: "2rem", sm: "2.75rem" } }}
          >
            {locale.home.title}
          </Typography>
          <Typography
            variant="subtitle1"
            color="text.secondary"
            sx={{ maxWidth: 560 }}
          >
            {locale.home.subtitle}
          </Typography>
        </Container>
      </Box>

      {/* 文章列表 */}
      <Container maxWidth="md" sx={{ pb: 8 }}>
        {error ? (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={() => refetch()}>
                {locale.home.retry}
              </Button>
            }
          >
            {locale.home.loadError}
          </Alert>
        ) : isLoading ? (
          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 3 }}
            aria-busy="true"
            aria-label="載入文章中"
          >
            {[0, 1, 2].map((i) => (
              <Box key={i}>
                <Skeleton variant="text" width="30%" />
                <Skeleton variant="text" width="75%" height={40} />
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="text" width="90%" />
              </Box>
            ))}
          </Box>
        ) : articles.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
            <Typography variant="h6" gutterBottom>
              {locale.home.noArticles}
            </Typography>
            <Typography variant="body2">{locale.home.noArticlesTip}</Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </Box>
        )}

        {/* Paginate Component */}
        {!isLoading && !error && (data?.totalPages ?? 0) > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
            <Pagination
              count={data?.totalPages}
              page={data?.page ?? page}
              onChange={(_e, val) => {
                setPage(val);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              color="primary"
              aria-label="文章列表分頁"
            />
          </Box>
        )}
      </Container>
    </Box>
  );
}
