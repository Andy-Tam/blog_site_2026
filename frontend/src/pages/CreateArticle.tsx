// import React, { useState } from "react";
// import {
//   Container,
//   Box,
//   Typography,
//   TextField,
//   Button,
//   Paper,
//   Alert,
// } from "@mui/material";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import RichTextEditor from "../components/RichTextEditor";

// export default function CreateArticle() {
//   const navigate = useNavigate();
//   const [title, setTitle] = useState("");
//   const [slug, setSlug] = useState("");
//   const [content, setContent] = useState("");
//   const [error, setError] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const val = e.target.value;
//     setTitle(val);
//     const generatedSlug = val
//       .toLowerCase()
//       .trim()
//       .replace(/[^\w\s-]/g, "")
//       .replace(/[\s_-]+/g, "-");
//     setSlug(generatedSlug);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     // 檢查富文本內容是否為空（Tiptap 空內容預設為 '<p></p>'）
//     if (!content || content === "<p></p>") {
//       setError("請輸入文章內容");
//       return;
//     }

//     setSubmitting(true);
//     try {
//       await axios.post("http://localhost:3000/articles", {
//         title,
//         slug,
//         content, // 儲存 Rich Text 產生的 HTML 字串
//       });

//       // 發布成功後跳轉回首頁
//       navigate("/");
//     } catch (err: any) {
//       setError(
//         err.response?.data?.message || "發布失敗，請確認 NestJS 後端連線",
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <Container maxWidth="md" sx={{ py: 5 }}>
//       <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2 }}>
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             mb: 3,
//           }}
//         >
//           <Typography variant="h4" sx={{ fontWeight: "bold" }}>
//             撰寫新文章
//           </Typography>
//           <Button
//             variant="outlined"
//             color="inherit"
//             onClick={() => navigate("/")}
//           >
//             返回列表
//           </Button>
//         </Box>

//         {error && (
//           <Alert severity="error" sx={{ mb: 3 }}>
//             {error}
//           </Alert>
//         )}

//         <Box
//           component="form"
//           onSubmit={handleSubmit}
//           sx={{ display: "flex", flexDirection: "column", gap: 3 }}
//         >
//           <TextField
//             label="文章標題 (Title)"
//             variant="outlined"
//             fullWidth
//             required
//             value={title}
//             onChange={handleTitleChange}
//           />

//           <TextField
//             label="網址別名 (Slug)"
//             variant="outlined"
//             fullWidth
//             required
//             value={slug}
//             onChange={(e) => setSlug(e.target.value)}
//             helperText="自動由標題生成，也可手動修改"
//           />

//           <Box>
//             <Typography
//               variant="subtitle2"
//               color="text.secondary"
//               sx={{ mb: 1 }}
//             >
//               文章內容 (Rich Text) *
//             </Typography>
//             <RichTextEditor content={content} onChange={setContent} />
//           </Box>

//           <Box
//             sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 2 }}
//           >
//             <Button
//               variant="outlined"
//               color="inherit"
//               size="large"
//               onClick={() => navigate("/")}
//               disabled={submitting}
//             >
//               取消
//             </Button>
//             <Button
//               type="submit"
//               variant="contained"
//               size="large"
//               disabled={submitting}
//             >
//               {submitting ? "發布中..." : "發布文章"}
//             </Button>
//           </Box>
//         </Box>
//       </Paper>
//     </Container>
//   );
// }
