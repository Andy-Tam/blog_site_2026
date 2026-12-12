import { useState } from "react";
import { useParams, useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Divider,
  Skeleton,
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

  const [deleteError, setDeleteError] = useState("");

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteArticle(id),
    onError: () => {
      // e.g. 404 if the article is no longer the author's to delete.
      setDeleteError(locale.article.deleteError);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      queryClient.invalidateQueries({ queryKey: ["articleList"] });
      queryClient.invalidateQueries({ queryKey: ["my-articles"] });
      navigate("/");
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm(locale.article.deleteConfirm)) {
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
  const ableToEdit =
    Boolean(loginUser) && loginUser.id === article?.createdByUser?.id;
  const authorName = article?.createdByUser?.displayName;

  if (loading) {
    return (
      <Container
        maxWidth="md"
        sx={{ py: 6 }}
        aria-busy="true"
        aria-label="載入文章中"
      >
        <Skeleton variant="text" width="25%" />
        <Skeleton variant="text" width="85%" height={56} />
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rectangular" height={320} sx={{ mt: 4, borderRadius: 3 }} />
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
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Box sx={{ mb: 3 }}>
        <Button
          variant="text"
          color="inherit"
          onClick={() => navigate("/")}
        >
          {locale.nav.backToListArrow}
        </Button>
      </Box>

      <Paper
        component="article"
        elevation={0}
        variant="outlined"
        sx={{
          position: "relative",
          p: { xs: 3, sm: 5 },
          borderRadius: 3,
        }}
      >
        {deleteError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {deleteError}
          </Alert>
        )}
        {/* 右上角三點按鈕 */}
        {ableToEdit && (
          <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
            <IconButton
              size="small"
              onClick={handleMenuClick}
              aria-label={locale.article.articleMenu}
              aria-haspopup="menu"
              aria-expanded={openMenu}
              sx={{ color: "text.secondary" }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="12" cy="5" r="1.8" />
                <circle cx="12" cy="12" r="1.8" />
                <circle cx="12" cy="19" r="1.8" />
              </svg>
            </IconButton>
            <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
              <MenuItem
                component={RouterLink}
                to={`/articles/${article.slug}/edit`}
                onClick={handleMenuClose}
              >
                {locale.article.edit}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  handleDelete(article.id);
                }}
                sx={{ color: "error.main" }}
              >
                {locale.article.trash}
              </MenuItem>
            </Menu>
          </Box>
        )}

        <Typography
          variant="h3"
          component="h1"
          sx={{
            mb: 2,
            pr: ableToEdit ? 5 : 0,
            fontSize: { xs: "1.75rem", sm: "2.5rem" },
            overflowWrap: "anywhere",
          }}
        >
          {article.title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {authorName ? `${authorName} · ` : ""}
          {article.updatedAt
            ? `${locale.article.updatedAt}${formatDate(new Date(article.updatedAt))}`
            : ""}
        </Typography>

        {(article.category || (article.tags ?? []).length > 0) && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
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
                label={`#${tag.name}`}
                size="small"
                variant="outlined"
              />
            ))}
          </Box>
        )}

        <Divider sx={{ mb: 4 }} />

        {/* 文章內文：閱讀排版 */}
        <Box
          sx={(muiTheme) => ({
            color: "text.primary",
            fontSize: "1.0625rem",
            lineHeight: 1.9,
            overflowWrap: "anywhere",
            "& > *:first-of-type": { mt: 0 },
            "& p": { my: 2 },
            "& h1, & h2, & h3, & h4": {
              fontFamily: muiTheme.typography.h4.fontFamily,
              lineHeight: 1.35,
              mt: 4,
              mb: 2,
            },
            "& h1": { fontSize: "1.75rem" },
            "& h2": { fontSize: "1.5rem" },
            "& h3": { fontSize: "1.25rem" },
            "& a": {
              color: "primary.main",
              textDecoration: "underline",
              textUnderlineOffset: 3,
            },
            "& ul, & ol": { pl: 3, my: 2 },
            "& li": { my: 0.5 },
            "& img": {
              maxWidth: "100%",
              height: "auto",
              borderRadius: 2,
              display: "block",
              my: 3,
            },
            "& blockquote": {
              borderLeft: `4px solid ${muiTheme.palette.primary.main}`,
              pl: 2.5,
              ml: 0,
              my: 3,
              color: "text.secondary",
              fontStyle: "italic",
            },
            "& code": {
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
              fontSize: "0.9em",
              bgcolor:
                muiTheme.palette.mode === "dark"
                  ? "rgba(242, 240, 234, 0.1)"
                  : "rgba(33, 29, 24, 0.07)",
              px: 0.75,
              py: 0.25,
              borderRadius: 1,
            },
            "& pre": {
              bgcolor: "#1e293b",
              color: "#f8fafc",
              p: 2.5,
              borderRadius: 2,
              overflowX: "auto",
              my: 3,
              lineHeight: 1.6,
              fontSize: "0.9rem",
            },
            "& pre code": { bgcolor: "transparent", p: 0, color: "inherit" },
            "& table": {
              borderCollapse: "collapse",
              width: "100%",
              my: 3,
              display: "block",
              overflowX: "auto",
            },
            "& th, & td": {
              border: `1px solid ${muiTheme.palette.divider}`,
              p: 1.25,
              textAlign: "left",
            },
            "& hr": {
              border: "none",
              borderTop: `1px solid ${muiTheme.palette.divider}`,
              my: 4,
            },
          })}
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </Paper>
    </Container>
  );
}

