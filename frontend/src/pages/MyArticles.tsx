import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteArticle, fetchMyArticles } from "../service/articleService";
import ArticleCard from "../components/ArticleCard";
import ArticleActionsMenu from "../components/ArticleActionsMenu";

export default function MyArticles() {
  const [page, setPage] = useState<number>(1);
  const [deleteError, setDeleteError] = useState("");
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteArticle(id),
    onError: () => setDeleteError(locale.article.deleteError),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      queryClient.invalidateQueries({ queryKey: ["articleList"] });
      queryClient.invalidateQueries({ queryKey: ["my-articles"] });
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm(locale.article.deleteConfirm)) {
      setDeleteError("");
      deleteMutation.mutate(id);
    }
  };

  const {
    data: articles,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-articles", page],
    queryFn: () => fetchMyArticles(),
  });

  const list = articles?.data ?? [];

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, sm: 6 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 4,
        }}
      >
        <Typography variant="h4" component="h1">
          {locale.myArticles.title}
        </Typography>
        <Button
          variant="contained"
          disableElevation
          component={RouterLink}
          to="/articles/create"
        >
          {locale.nav.createArticle}
        </Button>
      </Box>

      {deleteError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {deleteError}
        </Alert>
      )}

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
          {locale.myArticles.loadError}
        </Alert>
      ) : loading ? (
        <Box
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}
          aria-busy="true"
          aria-label="載入文章中"
        >
          {[0, 1].map((i) => (
            <Box key={i}>
              <Skeleton variant="text" width="30%" />
              <Skeleton variant="text" width="70%" height={40} />
              <Skeleton variant="text" width="100%" />
            </Box>
          ))}
        </Box>
      ) : list.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
          <Typography variant="h6" gutterBottom>
            {locale.myArticles.empty}
          </Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            {locale.myArticles.emptyTip}
          </Typography>
          <Button
            variant="contained"
            disableElevation
            component={RouterLink}
            to="/articles/create"
          >
            {locale.nav.createArticle}
          </Button>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {list.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              topRightActions={
                <ArticleActionsMenu
                  editTo={`/articles/${article.slug}/edit`}
                  editState={{ from: "/articles/my" }}
                  onDelete={() => handleDelete(article.id)}
                />
              }
            />
          ))}
        </Box>
      )}

      {/* Paginate Component */}
      {!loading && !error && (articles?.totalPages ?? 0) > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <Pagination
            count={articles?.totalPages}
            page={articles?.page ?? page}
            onChange={(_e, val) => {
              setPage(val);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            color="primary"
            aria-label="我的文章分頁"
          />
        </Box>
      )}
    </Container>
  );
}
