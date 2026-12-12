import { locale } from "../config/locale";
import ArticleList from "../components/ArticleList";
import PageLayout from "../components/PageLayout";

export default function ArticlesPage() {
  return (
    <PageLayout
      title={locale.articles.title}
      subtitle={locale.articles.subtitle}
      contained={false}
    >
      <ArticleList />
    </PageLayout>
  );
}
