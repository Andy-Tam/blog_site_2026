// import React, { useState, useEffect } from "react";
// import {
//   Container,
//   Box,
//   Typography,
//   TextField,
//   Button,
//   Paper,
//   Alert,
// } from "@mui/material";
// import { useNavigate, useParams } from "react-router-dom";
// import axios from "axios";
// import RichTextEditor from "../components/RichTextEditor";

// export default function EditArticle() {
//   const { slug } = useParams<{ slug: string }>();
//   const navigate = useNavigate();
//   const [title, setTitle] = useState("");
//   const [articleSlug, setArticleSlug] = useState("");
//   const [content, setContent] = useState("");
//   const [articleId, setArticleId] = useState<number | null>(null);
//   const [error, setError] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   useEffect(() => {
//     const fetchArticle = async () => {
//       try {
//         const res = await axios.get(`http://localhost:3000/articles/${slug}`);
//         setTitle(res.data.title);
//         setArticleSlug(res.data.slug);
//         setContent(res.data.content);
//         setArticleId(res.data.id);
//       } catch (_err) {
//         setError("無法載入文章資料");
//       }
//     };
//     if (slug) fetchArticle();
//   }, [slug]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!articleId) return;
//     setError("");

//     if (!content || content === "<p></p>") {
//       setError("請輸入文章內容");
//       return;
//     }

//     setSubmitting(true);
//     try {
//       await axios.patch(`http://localhost:3000/articles/${articleId}`, {
//         title,
//         slug: articleSlug,
//         content,
//       });
//       navigate(`/articles/${articleSlug}`);
//     } catch (err: any) {
//       setError(err.response?.data?.message || "更新失敗");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <Container maxWidth="md" sx={{ py: 5 }}>
//       <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2 }}>
//         <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
//           <Typography variant="h4" sx={{ fontWeight: "bold" }}>
//             編輯文章
//           </Typography>
//           <Button variant="outlined" color="inherit" onClick={() => navigate("/")}>
//             返回列表
//           </Button>
//         </Box>

//         {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

//         <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
//           <TextField
//             label="文章標題 (Title)"
//             variant="outlined"
//             fullWidth
//             required
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />
//           <TextField
//             label="網址別名 (Slug)"
//             variant="outlined"
//             fullWidth
//             required
//             disabled
//             value={articleSlug}
//           />
//           <Box>
//             <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
//               文章內容 (Rich Text) *
//             </Typography>
//             <RichTextEditor content={content} onChange={setContent} />
//           </Box>
//           <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 2 }}>
//             <Button variant="outlined" color="inherit" size="large" onClick={() => navigate("/")} disabled={submitting}>
//               取消
//             </Button>
//             <Button type="submit" variant="contained" size="large" disabled={submitting}>
//               {submitting ? "儲存中..." : "儲存變更"}
//             </Button>
//           </Box>
//         </Box>
//       </Paper>
//     </Container>
//   );
// }
