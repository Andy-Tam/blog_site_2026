import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { Box, Button, ButtonGroup, Paper } from "@mui/material";
import { useEffect } from "react";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({
  content,
  onChange,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    const currentHtml = editor?.getHTML();
    if (editor && content !== undefined && content !== currentHtml) {
      editor.commands.setContent(content || "", { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <Paper
      variant="outlined"
      sx={{
        overflow: "hidden",
        borderRadius: 2,
        "&:focus-within": { borderColor: "primary.main" },
      }}
    >
      {/* 編輯器工具列 */}
      <Box
        role="toolbar"
        aria-label="文字格式工具列"
        sx={{
          p: 1,
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <ButtonGroup size="small" variant="outlined">
          <Button
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
            aria-label="標題 1"
            variant={
              editor.isActive("heading", { level: 1 })
                ? "contained"
                : "outlined"
            }
          >
            H1
          </Button>
          <Button
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            aria-label="標題 2"
            aria-pressed={editor.isActive("heading", { level: 2 })}
            variant={
              editor.isActive("heading", { level: 2 })
                ? "contained"
                : "outlined"
            }
          >
            H2
          </Button>
          <Button
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
            aria-label="標題 3"
            variant={
              editor.isActive("heading", { level: 3 })
                ? "contained"
                : "outlined"
            }
          >
            H3
          </Button>
        </ButtonGroup>

        <ButtonGroup size="small" variant="outlined">
          <Button
            onClick={() => editor.chain().focus().toggleBold().run()}
            aria-label="粗體"
            variant={editor.isActive("bold") ? "contained" : "outlined"}
            sx={{ fontWeight: "bold" }}
          >
            B
          </Button>
          <Button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            aria-label="斜體"
            variant={editor.isActive("italic") ? "contained" : "outlined"}
            sx={{ fontStyle: "italic" }}
          >
            I
          </Button>
          <Button
            onClick={() => editor.chain().focus().toggleStrike().run()}
            aria-label="刪除線"
            variant={editor.isActive("strike") ? "contained" : "outlined"}
            sx={{ textDecoration: "line-through" }}
          >
            S
          </Button>
        </ButtonGroup>

        <ButtonGroup size="small" variant="outlined">
          <Button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            aria-label="項目清單"
            variant={editor.isActive("bulletList") ? "contained" : "outlined"}
          >
            • 清單
          </Button>
          <Button
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            aria-label="編號清單"
            variant={editor.isActive("orderedList") ? "contained" : "outlined"}
          >
            1. 編號
          </Button>
          <Button
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            aria-label="程式碼區塊"
            variant={editor.isActive("codeBlock") ? "contained" : "outlined"}
          >
            {"</>"} 程式碼
          </Button>
          <Button
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            aria-label="引用"
            variant={editor.isActive("blockquote") ? "contained" : "outlined"}
          >
            ” 引用
          </Button>
        </ButtonGroup>

        <ButtonGroup size="small" variant="outlined">
          <Button
            onClick={() =>
              // editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
              editor.chain().insertTable({ rows: 1, cols: 1, withHeaderRow: true }).run()
            }
            variant={editor.isActive("table") ? "contained" : "outlined"}
          >
            {/* 📊 表格 */}
            表格
          </Button>
          {editor.isActive("table") && (
            <>
              <Button
                onClick={() => editor.chain().focus().addRowAfter().run()}
              >
                +列
              </Button>
              <Button onClick={() => editor.chain().focus().deleteRow().run()}>
                -列
              </Button>
              <Button
                onClick={() => editor.chain().focus().addColumnAfter().run()}
              >
                +行
              </Button>
              <Button
                onClick={() => editor.chain().focus().deleteColumn().run()}
              >
                -行
              </Button>
              <Button
                onClick={() => editor.chain().focus().deleteTable().run()}
              >
                刪除表格
              </Button>
            </>
          )}
        </ButtonGroup>
      </Box>

      {/* 編輯區域 */}
      <Box
        sx={{
          p: 2,
          textAlign: "left",
          minHeight: 300,
          "& .ProseMirror": {
            outline: "none",
            // minHeight: 280,
            lineHeight: 1.8,
            minHeight: 260,
          },
          "& .ProseMirror pre": {
            bgcolor: "#1e293b",
            color: "#f8fafc",
            p: 2,
            borderRadius: 1,
            fontFamily: "monospace",
          },
          "& .ProseMirror blockquote": {
            borderLeft: "4px solid",
            borderColor: "primary.main",
            pl: 2,
            color: "text.secondary",
          },
          "& .ProseMirror table": {
            borderCollapse: "collapse",
            tableLayout: "fixed",
            width: "100%",
            // margin: "1em 0",
            overflow: "hidden",
          },
          "& .ProseMirror table td, & .ProseMirror table th": {
            // minWidth: "1em",
            border: "1px solid",
            borderColor: "divider",
            padding: "8px",
            verticalAlign: "top",
            boxSizing: "border-box",
            position: "relative",
          },
          "& .ProseMirror table th": {
            fontWeight: "bold",
            // backgroundColor: "#f1f5f9",
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>
    </Paper>
  );
}
