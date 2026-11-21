import React, { useEffect, useState } from "react";
import {
  Typography,
  Button,
  Container,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  TextField,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import axios from "axios";

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  createdAt?: string;
}

// 去除 HTML 標籤以供列表摘要預覽
const stripHtml = (html: string) => html.replace(/<[^>]*>?/gm, "");

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const fetchArticles = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get<Article[]>(
        "http://localhost:3000/articles",
      );
      setArticles(response.data.reverse());
    } catch (err) {
      setError("無法載入文章列表");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stripHtml(article.content)
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
  );

  return (
    <Box>
      {/* Hero 區塊 */}
      <Box
        sx={{
          bgcolor: "white",
          borderBottom: "1px solid #e2e8f0",
          py: 6,
          mb: 4,
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h3"
            gutterBottom
            sx={{ color: "#0f172a", fontWeight: "bold" }}
          >
            Blog Post
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
            記錄日常思考與隨筆。
          </Typography>

          {/* <TextField
            placeholder="搜尋文章標題或內容..."
            variant="outlined"
            size="small"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ maxWidth: 400, bgcolor: '#f8fafc' }}
          /> */}
        </Container>
      </Box>

      {/* 文章列表 */}
      <Container maxWidth="md" sx={{ pb: 8 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredArticles.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
            <Typography variant="h6" gutterBottom>
              目前還沒有任何文章
            </Typography>
            <Typography variant="body2">
              點擊右上角「+ 撰寫文章」進入編輯頁面發布第一篇貼文！
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {filteredArticles.map((article) => (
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
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1,
                    }}
                  >
                    <Chip
                      label={`/${article.slug}`}
                      size="small"
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "0.75rem",
                        bgcolor: "#f1f5f9",
                      }}
                    />
                  </Box>

                  <Typography
                    variant="h5"
                    sx={{ fontWeight: "bold" }}
                    gutterBottom
                  >
                    {article.title}
                  </Typography>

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
                    onClick={() => setSelectedArticle(article)}
                  >
                    閱讀全文 →
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </Container>

      {/* 閱讀全文視窗（渲染 Rich Text HTML） */}
      <Dialog
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        fullWidth
        maxWidth="md"
      >
        {selectedArticle && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                {selectedArticle.title}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: "monospace" }}
              >
                /{selectedArticle.slug}
              </Typography>
            </DialogTitle>
            <DialogContent dividers>
              <Box
                sx={{
                  lineHeight: 1.8,
                  "& pre": {
                    bgcolor: "#1e293b",
                    color: "#f8fafc",
                    p: 2,
                    borderRadius: 1,
                    overflowX: "auto",
                  },
                  "& blockquote": {
                    borderLeft: "4px solid #cbd5e1",
                    pl: 2,
                    color: "#64748b",
                  },
                }}
                dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedArticle(null)}>關閉</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
