import { useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchArticleBySlug,
  deleteArticle,
} from "../../service/articleService";
import { locale } from "../../config/locale";
import { formatDate } from "../../utils/datetime-utils";
import { useAppSelector } from "../../store/hook";

export default function ArticleDetail() {
  const { user: loginUser } = useAppSelector((state) => state.auth);
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      navigate("/");
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm("確定要刪除這篇文章嗎？")) {
      deleteMutation.mutate(id);
    }
  };

  const {
    data: article,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: ["article", slug],
    queryFn: () => fetchArticleBySlug(slug!),
    enabled: Boolean(slug),
  });

  const error = queryError ? locale.article.loadError : "";
  const ableToEdit = loginUser.id === article?.createdByUser?.id;

  const authorName = article?.createdByUser?.displayName;

  if (loading) {
    return (
      <Container
        maxWidth="md"
        sx={{ py: 8, display: "flex", justifyContent: "center" }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (error || !article) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || locale.article.notFound}
        </Alert>
        <Button variant="contained" component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => navigate("/")}
        >
          {locale.nav.backToListArrow}
        </Button>
      </Box>

      <Paper
        elevation={0}
        variant="outlined"
        sx={{
          position: "relative",
          p: 4,
          borderRadius: 2,
        }}
      >
        {/* 右上角三點按鈕 */}
        {ableToEdit && (
          <Box sx={{ position: "absolute", top: 20, right: 20, zIndex: 1 }}>
            <IconButton
              size="small"
              onClick={handleMenuClick}
              sx={{ color: "text.secondary" }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </IconButton>
            <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
              <MenuItem
                component={RouterLink}
                to={`/articles/${article.slug}/edit`}
                onClick={handleMenuClose}
              >
                編輯 (Edit)
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  handleDelete(article.id);
                }}
                sx={{ color: "error.main" }}
              >
                刪除 (Trash)
              </MenuItem>
            </Menu>
          </Box>
        )}

        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: "bold", mb: 2, pr: 6 }}
        >
          {article.title}
        </Typography>

        {article.updatedAt && (
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
            {locale.article.updatedAt}
            {authorName}@{formatDate(new Date(article.updatedAt))}
          </Typography>
        )}

        {(article.category || (article.tags ?? []).length > 0) && (
          <Box
            sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 4 }}
          >
            {article.category && (
              <Chip
                label={article.category.name}
                color="primary"
                size="small"
              />
            )}
            {(article.tags ?? []).map((tag) => (
              <Chip key={tag.id} label={tag.name} size="small" variant="outlined" />
            ))}
          </Box>
        )}

        <Box
          sx={{
            color: "text.primary",
            "& pre": {
              color: "#f8fafc",
              p: 2,
              borderRadius: 1,
              overflowX: "auto",
              fontFamily: "monospace",
            },
            "& blockquote": {
              pl: 2,
            },
          }}
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </Paper>
    </Container>
  );
}
