import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Typography,
  Button,
  Container,
  Box,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert,
  Pagination,
  Chip,
} from "@mui/material";
import axios from "axios";
import { locale } from "../config/locale";
import { useQuery } from "@tanstack/react-query";
import { fetchMyArticles } from "../service/articleService";

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  createdAt?: string;
  category?: { id: number; name: string } | null;
  tags?: { id: number; name: string }[];
}

const stripHtml = (html: string) => html.replace(/<[^>]*>?/gm, "");

export default function MyArticles() {
  const [page, setPage] = useState<number>(1);
  const limit = 5;

  const {
    data: articles,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["my-articles"],
    queryFn: () => fetchMyArticles(page, limit),
  });

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          {locale.myArticles.title}
        </Typography>
        <Button variant="contained" component={RouterLink} to="/create">
          {locale.nav.createArticle}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error.message}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : articles.data.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
          <Typography variant="h6" gutterBottom>
            {locale.myArticles.empty}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {articles.data.map((article) => (
            <Card key={article.id} variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography
                  variant="h5"
                  component={RouterLink}
                  to={`/articles/${article.slug}`}
                  sx={{
                    fontWeight: "bold",
                    textDecoration: "none",
                    color: "inherit",
                    display: "block",
                    mb: 1,
                  }}
                >
                  {article.title}
                </Typography>
                {(article.category || (article.tags ?? []).length > 0) && (
                  <Box
                    sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}
                  >
                    {article.category && (
                      <Chip
                        label={article.category.name}
                        color="primary"
                        size="small"
                      />
                    )}
                    {(article.tags ?? []).map((tag) => (
                      <Chip
                        key={tag.id}
                        label={tag.name}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                )}
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {stripHtml(article.content)}
                </Typography>
              </CardContent>
              <CardActions
                sx={{ px: 2, pb: 2, justifyContent: "space-between" }}
              >
                <Button
                  size="small"
                  component={RouterLink}
                  to={`/articles/${article.slug}`}
                >
                  {locale.home.readMore}
                </Button>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    component={RouterLink}
                    to={`/articles/${article.slug}/edit`}
                  >
                    {locale.article.edit}
                  </Button>
                </Box>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
      {/* Paginate Component */}
      {!loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Pagination
            count={articles.totalPages}
            page={articles.page}
            onChange={(_e, val) => setPage(val)}
            color="primary"
          />
        </Box>
      )}
    </Container>
  );
}
