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
import { formatDate } from "../utils/datetime-utils";
import { locale } from "../config/locale";
import { fetchArticles } from "../service/articleService";
import { useQuery } from "@tanstack/react-query";
interface User {
  id: number;
  username: string;
  displayName: string;
}
interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
  createdByUser: User;
  category?: { id: number; name: string } | null;
  tags?: { id: number; name: string }[];
}



// 去除 HTML 標籤以供列表摘要預覽
const stripHtml = (html: string) => html.replace(/<[^>]*>?/gm, "");

export default function HomePage() {
  const [page, setPage] = useState<number>(1);
  const limit = 5

  const { data, isLoading, error } = useQuery({
    queryKey: ["articleList", page],
    queryFn: () => fetchArticles({ currentPage: page, limit }),
  });


  return (
    <Box>
      {/* Hero 區塊 */}
      <Box
        sx={{
          borderBottom: "1px solid #e2e8f0",
          py: 6,
          mb: 4,
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h4" gutterBottom>
            {locale.home.title}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 1 }}>
            {locale.home.subtitle}
          </Typography>
        </Container>
      </Box>

      {/* 文章列表 */}
      <Container maxWidth="md" sx={{ pb: 8 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error.message}
          </Alert>
        )}

        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : data.data.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
            <Typography variant="h6" gutterBottom>
              {locale.home.noArticles}
            </Typography>
            <Typography variant="body2">{locale.home.noArticlesTip}</Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {data.data.map((article) => (
              <Card
                key={article.id}
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  transition: "0.2s",
                  "&:hover": { borderColor: "primary.main", boxShadow: 2 },
                }}
              >
                <CardContent>
                  <Typography
                    variant="h5"
                    component={RouterLink}
                    to={`/articles/${article.slug}`}
                    sx={{
                      fontWeight: "bold",
                      textDecoration: "none",
                      color: "inherit",
                      "&:hover": { color: "primary.main" },
                      display: "block",
                      mb: 1,
                    }}
                  >
                    {article.title}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: "inherit",
                      mb: 2,
                    }}
                  >
                    {locale.article.updatedAt}
                    {article.createdByUser && (
                      <>{article.createdByUser?.displayName}@</>
                    )}

                    {article.updatedAt && (
                      <>{formatDate(new Date(article.updatedAt))}</>
                    )}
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

                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button
                    size="small"
                    component={RouterLink}
                    to={`/articles/${article.slug}`}
                  >
                    {locale.home.readMore}
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}

        {/* Paginate Component */}
        {!isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            <Pagination
              count={data.totalPages}
              page={data.page}
              onChange={(_e, val) => setPage(val)}
              color="primary"
            />
          </Box>
        )}
      </Container>
    </Box>
  );
}
