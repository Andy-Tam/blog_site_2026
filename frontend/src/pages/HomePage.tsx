import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Typography,
  Button,
  Chip,
  Container,
  Box,
  Alert,
  Pagination,
  Skeleton,
  TextField,
} from "@mui/material";
import { locale } from "../config/locale";
import { fetchArticles } from "../service/articleService";
import { fetchCategories } from "../service/categoryService";
import { fetchTags } from "../service/tagService";
import { useQuery } from "@tanstack/react-query";
import ArticleCard from "../components/ArticleCard";

const parseIdParam = (value: string | null): number | null => {
  const parsed = value ? parseInt(value, 10) : NaN;
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const categoryId = parseIdParam(searchParams.get("category"));
  const tagId = parseIdParam(searchParams.get("tag"));
  const [page, setPage] = useState<number>(1);
  const [keyword, setKeyword] = useState<string>(search);
  const limit = 5;

  const hasFilters = Boolean(search || categoryId || tagId);

  // Debounce the title keyword into the URL (and therefore the query).
  useEffect(() => {
    if (keyword === search) return;
    const timer = setTimeout(() => {
      setPage(1);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (keyword.trim()) next.set("q", keyword.trim());
          else next.delete("q");
          return next;
        },
        { replace: true },
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [keyword, search, setSearchParams]);

  const updateFilter = (key: "category" | "tag", value: number | null) => {
    setPage(1);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, String(value));
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  };

  const clearFilters = () => {
    setKeyword("");
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
  const { data: tags } = useQuery({
    queryKey: ["tags", "filter"],
    queryFn: () => fetchTags(undefined, 100),
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["articleList", page, search, categoryId, tagId],
    queryFn: () =>
      fetchArticles({ currentPage: page, limit, search, categoryId, tagId }),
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

      {/* 搜尋與篩選 */}
      <Container maxWidth="md" sx={{ mb: 4 }}>
        <TextField
          fullWidth
          size="small"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={locale.home.searchPlaceholder}
          label={locale.home.searchLabel}
          slotProps={{
            htmlInput: { "aria-label": locale.home.searchLabel },
          }}
        />

        {(categories ?? []).length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mt: 2,
            }}
            role="group"
            aria-label={locale.home.categoryFilter}
          >
            <Typography variant="caption" color="text.secondary">
              {locale.home.categoryFilter}
            </Typography>
            <Chip
              label={locale.home.allCategories}
              size="small"
              clickable
              color={categoryId === null ? "primary" : "default"}
              variant={categoryId === null ? "filled" : "outlined"}
              onClick={() => updateFilter("category", null)}
            />
            {(categories ?? []).map((category) => (
              <Chip
                key={category.id}
                label={category.name}
                size="small"
                clickable
                color={categoryId === category.id ? "primary" : "default"}
                variant={categoryId === category.id ? "filled" : "outlined"}
                onClick={() =>
                  updateFilter(
                    "category",
                    categoryId === category.id ? null : category.id,
                  )
                }
              />
            ))}
          </Box>
        )}

        {(tags ?? []).length > 0 && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mt: 1.5,
            }}
            role="group"
            aria-label={locale.home.tagFilter}
          >
            <Typography variant="caption" color="text.secondary">
              {locale.home.tagFilter}
            </Typography>
            <Chip
              label={locale.home.allTags}
              size="small"
              clickable
              color={tagId === null ? "primary" : "default"}
              variant={tagId === null ? "filled" : "outlined"}
              onClick={() => updateFilter("tag", null)}
            />
            {(tags ?? []).map((tag) => (
              <Chip
                key={tag.id}
                label={`#${tag.name}`}
                size="small"
                clickable
                color={tagId === tag.id ? "primary" : "default"}
                variant={tagId === tag.id ? "filled" : "outlined"}
                onClick={() =>
                  updateFilter("tag", tagId === tag.id ? null : tag.id)
                }
              />
            ))}
          </Box>
        )}

        {hasFilters && (
          <Button size="small" onClick={clearFilters} sx={{ mt: 1.5 }}>
            {locale.home.clearFilters}
          </Button>
        )}
      </Container>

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
              {hasFilters
                ? locale.home.noResults
                : locale.home.noArticles}
            </Typography>
            <Typography variant="body2" sx={{ mb: hasFilters ? 3 : 0 }}>
              {hasFilters
                ? locale.home.noResultsTip
                : locale.home.noArticlesTip}
            </Typography>
            {hasFilters && (
              <Button variant="outlined" onClick={clearFilters}>
                {locale.home.clearFilters}
              </Button>
            )}
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onCategoryClick={(id) => updateFilter("category", id)}
                onTagClick={(id) => updateFilter("tag", id)}
              />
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
