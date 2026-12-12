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
  FormControlLabel,
  Alert,
} from "@mui/material";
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

  const [tagSearch, setTagSearch] = useState("");
  const [tagSearchDebounce, setTagSearchDebounce] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (isComposing) return;
    const timer = setTimeout(() => {
      setTagSearchDebounce(tagSearch);
    }, 1000);

    return () => clearTimeout(timer);
  }, [tagSearch, isComposing]);

  const { data: tags } = useQuery({
    queryKey: ["tags", tagSearchDebounce],
    queryFn: () => fetchTags(tagSearchDebounce, 5),
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { control, handleSubmit, reset, setValue, getValues } = useForm({
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      publishStatus: ArticlePublishStatus.DRAFT,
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
      setTagSearch("");
      setTagSearchDebounce("");

      const newTags = [];
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      if (Array.isArray(getValues("tagIds")))
        newTags.push(...getValues("tagIds").filter((id) => !!id));
      newTags.push(tag.id);
      setValue("tagIds", newTags);
      // setNewTagName("");
    },
    onError: (err: any) => {
      setSubmitError(err.response?.data?.message || locale.article.addTag);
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
      setSubmitError(
        err.response?.data?.message || locale.article.publishError,
      );
    },
  });

  const onSubmit = (data: any) => {
    setSubmitError("");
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
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Paper
        elevation={0}
        variant="outlined"
        sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            mb: 3,
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: "bold" }}>
            {mode === "edit" ? locale.editArticle.title : locale.article.createTitle}
          </Typography>
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate("/")}
          >
            {locale.nav.backToList}
          </Button>
        </Box>

        {submitError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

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
                  label={locale.article.publishStatus}
                  fullWidth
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
                helperText={
                  (categories ?? []).length === 0
                    ? locale.article.noCategoryHint
                    : undefined
                }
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
                  onChange={(e) => {
                    const val = e.target.value;
                    // 過濾掉點擊搜尋框或按鈕時產生的 undefined
                    const cleanIds = (Array.isArray(val) ? val : [val]).filter(
                      (id): id is number => typeof id === "number",
                    );
                    field.onChange(cleanIds);
                  }}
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
                  <Box>
                    <TextField
                      fullWidth
                      sx={{ px: 1, mb: 1 }}
                      placeholder="search"
                      value={tagSearch}
                      onChange={(e) => setTagSearch(e.target.value)}
                      onCompositionStart={() => setIsComposing(true)}
                      onCompositionEnd={() => setIsComposing(false)}
                    />
                  </Box>
                  {(tags ?? []).map((tag) => (
                    <MenuItem key={tag.id} value={tag.id}>
                      <Checkbox
                        checked={(field.value ?? []).includes(tag.id)}
                      />
                      {tag.name}
                    </MenuItem>
                  ))}
                  <Button
                    variant="outlined"
                    sx={{ mx: 1, my: 1 }}
                    disabled={
                      !tagSearchDebounce.trim() || createTagMutation.isPending
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      createTagMutation.mutate(tagSearchDebounce);
                    }}
                  >
                    {locale.article.addTag}
                  </Button>{" "}
                </Select>
              </FormControl>
            )}
          />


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
                <FormControlLabel
                  sx={{ mt: 2 }}
                  control={
                    <Checkbox
                      checked={Boolean(field.value)}
                      onChange={field.onChange}
                    />
                  }
                  label={locale.article.publicArticle}
                />
              )}
            />
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column-reverse", sm: "row" },
              justifyContent: "flex-end",
              gap: 2,
              mt: 2,
            }}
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
                ? mode === "edit"
                  ? locale.editArticle.saving
                  : locale.article.publishing
                : mode === "edit"
                  ? locale.editArticle.saveButton
                  : locale.article.publishButton}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
