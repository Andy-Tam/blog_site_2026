import { useEffect, useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Select,
  MenuItem,
  InputLabel,
  Checkbox,
  FormControl,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createArticle,
  updateArticle,
  fetchArticleBySlug,
  type ArticleFormData,
} from "../../service/articleService";
import { fetchCategories } from "../../service/categoryService";
import { fetchTags, createTag } from "../../service/tagService";
import RichTextEditor from "../../components/RichTextEditor";
import { Controller, useForm } from "react-hook-form";
import { locale } from "../../config/locale";
import { ArticlePublishStatus } from "../../enum/Article";

export default function ArticleForm({ mode }: { mode?: "edit" | "create" }) {
  const { slug: existingSlug } = useParams<{ slug: string }>();
  const { data: existingArticle } = useQuery({
    queryKey: ["article", existingSlug],
    queryFn: () => fetchArticleBySlug(existingSlug!),
    enabled: mode === "edit" && !!existingSlug,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: tags } = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const queryClient = useQueryClient();
  const [newTagName, setNewTagName] = useState("");

  const { control, handleSubmit, reset, setValue, getValues } = useForm({
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      publishStatus: "Drafted",
      isPublic: true,
      categoryId: "",
      tagIds: [] as number[],
    },
  });

  useEffect(() => {
    if (mode === "create" || !existingArticle) return;
    reset({
      ...existingArticle,
      publishStatus: existingArticle.publishStatus ?? "DRAFT",
      // The article API returns the full category object; use it as the
      // default value so an existing article keeps its category in edit mode.
      categoryId:
        existingArticle.category?.id ?? existingArticle.categoryId ?? "",
      tagIds: existingArticle.tags?.map((tag) => tag.id) ?? [],
    });
  }, [existingArticle, mode, reset]);

  const createTagMutation = useMutation({
    mutationFn: (name: string) => createTag(name),
    onSuccess: (tag) => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setValue("tagIds", [...(getValues("tagIds") ?? []), tag.id]);
      setNewTagName("");
    },
    onError: (err: any) => {
      console.log(err.response?.data?.message);
    },
  });

  const mutation = useMutation({
    mutationFn: (articleData: ArticleFormData) =>
      mode === "edit" && existingArticle
        ? updateArticle(existingArticle.id, articleData)
        : createArticle(articleData),
    onSuccess: (d) => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      navigate(`/articles/${d.slug}`);
    },
    onError: (err: any) => {
      console.log(err.response?.data?.message);
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate({
      ...data,
      categoryId:
        data.categoryId === "" || data.categoryId == null
          ? null
          : Number(data.categoryId),
      tagIds: data.tagIds ?? [],
    });
  };

  const submitting = mutation.isPending;

  return (
    <Container
      maxWidth="md"
      sx={{ py: 5, bgcolor: isDark ? "#16171d" : "#ffffff" }}
    >
      <Paper
        elevation={0}
        variant="outlined"
        sx={{ p: 4, borderRadius: 2, bgcolor: isDark ? "#1a1a2e" : "white" }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: "bold" }}>
            {locale.article.createTitle}
          </Typography>
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate("/")}
          >
            {locale.nav.backToList}
          </Button>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        >
          <Controller
            name="title"
            control={control}
            rules={{ required: "this field is required" }}
            render={({ field }) => (
              <TextField
                label={locale.article.titleLabel}
                variant="outlined"
                fullWidth
                value={field.value ?? ""}
                onChange={(e) => {
                  field.onChange(e);
                }}
                onBlur={field.onBlur}
                inputRef={field.ref}
              />
            )}
          />
          <Controller
            name="publishStatus"
            control={control}
            render={({ field }) => (
              <>
                <TextField
                  select
                  value={field.value}
                  onChange={field.onChange}
                  label="Publish Status"
                  defaultValue={ArticlePublishStatus.DRAFT}
                >
                  <MenuItem value={ArticlePublishStatus.DRAFT}>Draft</MenuItem>
                  <MenuItem value={ArticlePublishStatus.PUBLISHED}>
                    Published
                  </MenuItem>
                </TextField>
              </>
            )}
          />

          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <TextField
                select
                fullWidth
                label={locale.article.categoryLabel}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
              >
                <MenuItem value="">{locale.article.noCategory}</MenuItem>
                {(categories ?? []).map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="tagIds"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel id="article-tags-label">
                  {locale.article.tagsLabel}
                </InputLabel>
                <Select
                  labelId="article-tags-label"
                  multiple
                  label={locale.article.tagsLabel}
                  value={field.value ?? []}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  renderValue={(selected) =>
                    (selected as number[])
                      .map(
                        (id) =>
                          tags?.find((tag) => tag.id === id)?.name ??
                          String(id),
                      )
                      .join(", ")
                  }
                >
                  {(tags ?? []).map((tag) => (
                    <MenuItem key={tag.id} value={tag.id}>
                      <Checkbox
                        checked={(field.value ?? []).includes(tag.id)}
                      />
                      {tag.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label={locale.article.newTagPlaceholder}
              variant="outlined"
              fullWidth
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (newTagName.trim()) {
                    createTagMutation.mutate(newTagName.trim());
                  }
                }
              }}
            />
            <Button
              variant="outlined"
              disabled={
                !newTagName.trim() || createTagMutation.isPending
              }
              onClick={() => createTagMutation.mutate(newTagName.trim())}
            >
              {locale.article.addTag}
            </Button>
          </Box>

          <Controller
            name="slug"
            control={control}
            rules={{ required: "this field is required" }}
            render={({ field }) => (
              <TextField
                disabled={mode === "edit"}
                label={locale.article.slugLabel}
                variant="outlined"
                fullWidth
                value={field.value ?? ""}
                onChange={(e) => {
                  field.onChange(e);
                }}
                onBlur={field.onBlur}
                inputRef={field.ref}
                helperText={locale.article.slugHelper}
              />
            )}
          />

          <Box>
            <Controller
              name="content"
              control={control}
              rules={{
                validate: (val) =>
                  !val || val === "<p></p>" ? "請輸入文章內容" : true,
              }}
              render={({ field, fieldState }) => {
                return (
                  <>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      {locale.article.contentLabel}
                    </Typography>
                    <RichTextEditor
                      content={field.value}
                      onChange={field.onChange}
                    />
                    {fieldState.error && (
                      <Typography
                        variant="caption"
                        color="error"
                        sx={{ mt: 0.5, display: "block" }}
                      >
                        {fieldState.error.message}
                      </Typography>
                    )}
                  </>
                );
              }}
            />

            <Controller
              name="isPublic"
              control={control}
              render={({ field }) => (
                <>
                  <Checkbox checked={field.value} onChange={field.onChange} />
                  {"Public Article"}
                </>
              )}
            />
          </Box>
          <Box
            sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 2 }}
          >
            <Button
              variant="outlined"
              color="inherit"
              size="large"
              onClick={() => navigate("/")}
              disabled={submitting}
            >
              {locale.nav.cancel}
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting}
            >
              {submitting
                ? locale.article.publishing
                : locale.article.publishButton}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
