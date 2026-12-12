import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import { locale } from "../config/locale";
import { formatDate } from "../utils/datetime-utils";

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

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Rough reading-time estimate: ~400 CJK/word units per minute. */
const readingMinutes = (html: string) =>
  Math.max(1, Math.round(stripHtml(html).length / 400));

interface ArticleCardProps {
  article: ArticleCardData;
  /** Extra actions rendered on the right of the card footer (e.g. Edit). */
  actions?: ReactNode;
}

export default function ArticleCard({ article, actions }: ArticleCardProps) {
  const date = article.updatedAt ?? article.createdAt;
  const author =
    article.createdByUser?.displayName ?? article.createdByUser?.username;

  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        borderRadius: 3,
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: 2,
          transform: "translateY(-2px)",
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "&:hover": { transform: "none" },
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, pb: { xs: 1, sm: 1.5 } }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            mb: 1.5,
            color: "text.secondary",
          }}
        >
          {article.category && (
            <Chip
              label={article.category.name}
              color="primary"
              size="small"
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
          sx={{ mb: 1.5, overflowWrap: "anywhere" }}
        >
          <Box
            component={RouterLink}
            to={`/articles/${article.slug}`}
            sx={{
              color: "inherit",
              textDecoration: "none",
              "&:hover": { color: "primary.main" },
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
          {stripHtml(article.content)}
        </Typography>

        {(article.tags ?? []).length > 0 && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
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
      </CardContent>

      <CardActions
        sx={{
          px: { xs: 2.5, sm: 3.5 },
          pb: { xs: 2.5, sm: 3 },
          justifyContent: "space-between",
        }}
      >
        <Button
          size="small"
          component={RouterLink}
          to={`/articles/${article.slug}`}
          aria-label={`${locale.home.readMore}：${article.title}`}
        >
          {locale.home.readMore}
        </Button>
        {actions}
      </CardActions>
    </Card>
  );
}
