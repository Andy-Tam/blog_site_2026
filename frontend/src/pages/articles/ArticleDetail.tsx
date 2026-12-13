import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Box,
  Button,
  Alert,
  Chip,
  Divider,
  Skeleton,
  Typography,
} from "@mui/material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchArticleBySlug,
  deleteArticle,
} from "../../service/articleService";
import { locale } from "../../config/locale";
import PageLayout from "../../components/PageLayout";
import ArticleActionsMenu from "../../components/ArticleActionsMenu";
import { getSafeReturnPath } from "../../utils/article-navigation";
import { formatDate } from "../../utils/datetime-utils";
import { useAppSelector } from "../../store/hook";
import { useSeo } from "../../hooks/useSeo";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "../../config/site";
import { getExcerpt } from "../../utils/article-text";

export default function ArticleDetail() {
  const { user: loginUser } = useAppSelector((state) => state.auth);
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // Return to the list the reader came from (home / articles / my
  // articles, filters preserved via router state). Direct visits or
  // shared links fall back to in-app history, then the article list.
  const returnPath = getSafeReturnPath(location.state);
  const backLabel = returnPath?.startsWith("/articles/my")
    ? locale.nav.backToMyArticles
    : returnPath === "/" || returnPath?.startsWith("/?")
      ? locale.nav.backHome
      : locale.nav.backToListArrow.replace("← ", "");
  const handleBack = () => {
    if (returnPath) {
      navigate(returnPath);
    } else if (
      typeof window !== "undefined" &&
      (window.history.state?.idx ?? 0) > 0
    ) {
      navigate(-1);
    } else {
      navigate("/articles");
    }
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
      navigate(returnPath ?? "/articles");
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
    Boolean(loginUser) && loginUser?.id === article?.createdByUser?.id;
  const authorName = article?.createdByUser?.displayName;

  // Dynamic SEO: only published + public articles are indexable;
  // author previews of drafts/private articles stay noindex.
  const isIndexable =
    Boolean(article?.isPublic) && article?.publishStatus === "PUBLISHED";
  const seoDescription = article
    ? getExcerpt(article.content, 160) || undefined
    : undefined;
  useSeo({
    title: article ? `${article.title} | ${SITE_NAME}` : undefined,
    description: seoDescription,
    path: article ? `/articles/${article.slug}` : undefined,
    noindex: !isIndexable,
    type: "article",
    publishedTime: article?.createdAt,
    modifiedTime: article?.updatedAt,
    authorName,
    jsonLd:
      article && isIndexable
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: seoDescription,
            image: DEFAULT_OG_IMAGE,
            datePublished: article.createdAt,
            dateModified: article.updatedAt ?? article.createdAt,
            author: authorName
              ? { "@type": "Person", name: authorName }
              : undefined,
            mainEntityOfPage: absoluteUrl(`/articles/${article.slug}`),
          }
        : undefined,
  });
  const articleMeta = [
    authorName,
    article?.updatedAt
      ? `${locale.article.updatedAt}${formatDate(new Date(article.updatedAt))}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (loading) {
    return (
      <Container
        maxWidth={false}
        sx={{ py: 6, maxWidth: 760 }}
        aria-busy="true"
        aria-label="載入文章中"
      >
        <Skeleton variant="text" width="25%" />
        <Skeleton variant="text" width="85%" height={56} />
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rectangular" height={320} sx={{ mt: 4, borderRadius: 2 }} />
      </Container>
    );
  }

  if (error || !article) {
    return (
      <Container maxWidth={false} sx={{ py: 8, maxWidth: 760 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || locale.article.notFound}
        </Alert>
        <Button variant="contained" onClick={handleBack}>
          {backLabel}
        </Button>
      </Container>
    );
  }

  return (
    <PageLayout
      title={article.title}
      titleSize="large"
      maxWidth={760}
      hideAccent
      headerMb={{ xs: 2, sm: 3 }}
      component="article"
      actions={
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            onClick={handleBack}
            aria-label={backLabel}
            sx={{
              borderRadius: 999,
              minHeight: 40,
              px: 1.75,
              whiteSpace: "nowrap",
              color: "text.secondary",
              borderColor: "divider",
              "&:hover": {
                color: "primary.main",
                borderColor: "primary.main",
                bgcolor: "transparent",
              },
            }}
          >
            {locale.nav.back}
          </Button>
          {ableToEdit && (
            <ArticleActionsMenu
              editTo={`/articles/${article.slug}/edit`}
              editState={returnPath ? { from: returnPath } : undefined}
              onDelete={() => handleDelete(article.id)}
            />
          )}
        </Box>
      }
    >
      {deleteError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {deleteError}
        </Alert>
      )}
      {/* 作者 / 分類標籤：標題下方、內文上方，冇 box 包住 */}
      {(articleMeta ||
        article.category ||
        (article.tags ?? []).length > 0) && (
        <Box sx={{ mb: 4 }}>
          {articleMeta && (
            <Typography
              variant="subtitle1"
              color="text.secondary"
              sx={{ lineHeight: 1.8 }}
            >
              {articleMeta}
            </Typography>
          )}
          {(article.category || (article.tags ?? []).length > 0) && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                mt: articleMeta ? 2 : 0,
              }}
            >
              {article.category && (
                <Chip label={article.category.name} color="primary" size="small" />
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
          <Divider sx={{ mt: 3 }} />
        </Box>
      )}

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
    </PageLayout>
  );
}
