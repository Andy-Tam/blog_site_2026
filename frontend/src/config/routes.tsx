import { Route, Routes } from "react-router-dom";
import ArticleDetail from "../pages/articles/ArticleDetail";
import ArticleForm from "../pages/articles/ArticleForm";
import MyArticles from "../pages/MyArticles";
import HomePage from "../pages/HomePage";
import ArticlesPage from "../pages/ArticlesPage";
import LoginPage from "../pages/auth/Login";
import RegisterPage from "../pages/auth/RegisterPage";
import PrivacyPolicy from "../pages/footer/PrivacyPolicy";
import About from "../pages/footer/About";
import Contact from "../pages/footer/Contact";
import NotFound from "../pages/NotFound";
import Seo from "../components/Seo";
import { locale } from "./locale";
import type { SeoOptions } from "../hooks/useSeo";

const pageSeo = {
  home: {
    title: "ANTRATA — 技術、學習與生活隨筆",
    description: locale.home.subtitle,
    path: "/",
  },
  articles: {
    title: "文章 | ANTRATA",
    description: locale.articles.subtitle,
    path: "/articles",
  },
  about: {
    title: "關於 | ANTRATA",
    description:
      "關於 ANTRATA：一個記錄技術探索、學習筆記與生活隨筆的個人部落格。",
    path: "/about",
  },
  contact: {
    title: "聯絡我 | ANTRATA",
    description: "聯絡 ANTRATA：文章建議、技術交流與合作邀約。",
    path: "/contact",
  },
  privacy: {
    title: "隱私權政策 | ANTRATA",
    description: "ANTRATA 隱私權政策：帳戶資料、登入 cookie 與資料處理說明。",
    path: "/privacy",
  },
  login: { title: "登入 | ANTRATA", path: "/auth/login", noindex: true },
  register: {
    title: "註冊 | ANTRATA",
    path: "/auth/register",
    noindex: true,
  },
  myArticles: {
    title: "我的文章 | ANTRATA",
    path: "/articles/my",
    noindex: true,
  },
  createArticle: {
    title: "撰寫新文章 | ANTRATA",
    path: "/articles/create",
    noindex: true,
  },
  editArticle: { title: "編輯文章 | ANTRATA", noindex: true },
  notFound: { title: "搵唔到呢一頁 | ANTRATA", noindex: true },
} satisfies Record<string, SeoOptions>;

export default function Router() {
  const config: Record<
    string,
    {
      path: string;
      pages: Record<
        string,
        { path?: string; element?: React.JSX.Element; enable: boolean }
      >;
    }
  > = {
    auth: {
      path: "auth",
      pages: {
        login: {
          path: "login",
          element: (
            <Seo seo={pageSeo.login}>
              <LoginPage />
            </Seo>
          ),
          enable: true,
        },
        register: {
          path: "register",
          element: (
            <Seo seo={pageSeo.register}>
              <RegisterPage />
            </Seo>
          ),
          enable: true,
        },
      },
    },
    articles: {
      path: "articles",
      pages: {
        // ArticleDetail sets its own dynamic SEO from the article.
        detail: {
          path: ":slug",
          element: <ArticleDetail />,
          enable: true,
        },
        create: {
          path: "create",
          element: (
            <Seo seo={pageSeo.createArticle}>
              <ArticleForm mode="create" />
            </Seo>
          ),
          enable: true,
        },
        edit: {
          path: ":slug/edit",
          element: (
            <Seo seo={pageSeo.editArticle}>
              <ArticleForm mode="edit" />
            </Seo>
          ),
          enable: true,
        },
        my: {
          path: "my",
          element: (
            <Seo seo={pageSeo.myArticles}>
              <MyArticles />
            </Seo>
          ),
          enable: true,
        },
      },
    },
    footer: {
      path: "",
      pages: {
        privacy: {
          path: "privacy",
          element: (
            <Seo seo={pageSeo.privacy}>
              <PrivacyPolicy />
            </Seo>
          ),
          enable: true,
        },
        about: {
          path: "about",
          element: (
            <Seo seo={pageSeo.about}>
              <About />
            </Seo>
          ),
          enable: true,
        },
        contact: {
          path: "contact",
          element: (
            <Seo seo={pageSeo.contact}>
              <Contact />
            </Seo>
          ),
          enable: true,
        },
      },
    },
  };
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Seo seo={pageSeo.home}>
            <HomePage />
          </Seo>
        }
      />
      <Route
        path="/articles"
        element={
          <Seo seo={pageSeo.articles}>
            <ArticlesPage />
          </Seo>
        }
      />
      <Route
        path="*"
        element={
          <Seo seo={pageSeo.notFound}>
            <NotFound />
          </Seo>
        }
      />
      {Object.entries(config).map(([modKey, mod]) => {
        return Object.entries(mod.pages)
          .filter(([, modPage]) => modPage.enable)
          .map(([pageKey, modPage]) => (
            <Route
              key={`${modKey}-${pageKey}`}
              path={mod.path ? `${mod.path}/${modPage.path}` : modPage.path}
              element={modPage.element}
            />
          ));
      })}
    </Routes>
  );
}
