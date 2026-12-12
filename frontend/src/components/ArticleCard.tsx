import type { ReactNode } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Box,
  Card,
  CardActions,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import { locale } from "../config/locale";
import { formatDate } from "../utils/datetime-utils";
import { getExcerpt, readingMinutes } from "../utils/article-text";

export interface ArticleCardData {
  id: number;
  title: string;
  slug: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
  createdByUser?: { displayName?: string; username?: string } | null;
  category?: { id: number; name: string } | null;
  tags?: { id: number; name: string }[];
}

interface ArticleCardProps {
  article: ArticleCardData;
  /** Extra actions rendered on the right of the card footer (e.g. Edit). */
  actions?: ReactNode;
  /** Actions pinned to the card's top-right corner (e.g. 3-dot menu). */
  topRightActions?: ReactNode;
  /** When provided, the category chip becomes a filter button. */
  onCategoryClick?: (categoryId: number) => void;
  /** When provided, tag chips become filter buttons. */
  onTagClick?: (tagId: number) => void;
}

export default function ArticleCard({
  article,
  actions,
  topRightActions,
  onCategoryClick,
  onTagClick,
}: ArticleCardProps) {
  const date = article.updatedAt ?? article.createdAt;
  const author =
    article.createdByUser?.displayName ?? article.createdByUser?.username;
  const excerpt = getExcerpt(article.content);
  const location = useLocation();
  // Remember which list (incl. filters) the reader came from, so the
  // article page's back button can return there.
  const from = `${location.pathname}${location.search}`;

  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        position: "relative",
        borderRadius: 3,
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: 2,
          transform: "translateY(-2px)",
        },
        "&:focus-within": {
          borderColor: "primary.main",
          boxShadow: 2,
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
    >
      {topRightActions && (
        <Box
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 2,
          }}
        >
          {topRightActions}
        </Box>
      )}
      <CardContent
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          pb: actions ? { xs: 1, sm: 1.5 } : { xs: 2.5, sm: 3.5 },
          "&:last-child": { pb: actions ? undefined : { xs: 2.5, sm: 3.5 } },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            mb: 1.5,
            pr: topRightActions ? 5 : 0,
            color: "text.secondary",
          }}
        >
          {article.category && (
            <Chip
              label={article.category.name}
              color="primary"
              size="small"
              clickable={Boolean(onCategoryClick)}
              onClick={
                onCategoryClick
                  ? () => onCategoryClick(article.category!.id)
                  : undefined
              }
              sx={{ position: "relative", zIndex: 1 }}
            />
          )}
          <Typography variant="caption" component="span">
            {author ? `${author} · ` : ""}
            {date ? formatDate(new Date(date)) : ""}
            {` · ${locale.home.readingTime(readingMinutes(article.content))}`}
          </Typography>
        </Box>

        <Typography
          variant="h5"
          component="h2"
          sx={{ mb: 1.5, pr: topRightActions ? 5 : 0, overflowWrap: "anywhere" }}
        >
          <Box
            component={RouterLink}
            to={`/articles/${article.slug}`}
            state={{ from }}
            aria-label={`${locale.home.readArticle}：${article.title}`}
            sx={{
              color: "inherit",
              textDecoration: "none",
              // Stretched link: the whole card is clickable, while chips and
              // footer actions sit above it (zIndex) and stay usable.
              "&::after": {
                content: '""',
                position: "absolute",
                inset: 0,
              },
              "&:hover": { color: "primary.main" },
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: 2,
              },
            }}
          >
            {article.title}
          </Box>
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            overflowWrap: "anywhere",
          }}
        >
          {excerpt || locale.home.noExcerpt}
        </Typography>

        {(article.tags ?? []).length > 0 && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
            {(article.tags ?? []).map((tag) => (
              <Chip
                key={tag.id}
                label={`#${tag.name}`}
                size="small"
                variant="outlined"
                clickable={Boolean(onTagClick)}
                onClick={onTagClick ? () => onTagClick(tag.id) : undefined}
                sx={{ position: "relative", zIndex: 1 }}
              />
            ))}
          </Box>
        )}
      </CardContent>

      {actions && (
        <CardActions
          sx={{
            px: { xs: 2.5, sm: 3.5 },
            pb: { xs: 2.5, sm: 3 },
            justifyContent: "flex-end",
            position: "relative",
            zIndex: 1,
          }}
        >
          {actions}
        </CardActions>
      )}
    </Card>
  );
}
