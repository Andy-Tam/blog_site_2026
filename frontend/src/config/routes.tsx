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
          element: <LoginPage />,
          enable: true,
        },
        register: {
          path: "register",
          element: <RegisterPage />,
          enable: true,
        },
      },
    },
    articles: {
      path: "articles",
      pages: {
        detail: {
          path: ":slug",
          element: <ArticleDetail />,
          enable: true,
        },
        create: {
          path: "create",
          element: <ArticleForm mode="create" />,
          enable: true,
        },
        edit: {
          path: ":slug/edit",
          element: <ArticleForm mode="edit" />,
          enable: true,
        },
        my: {
          path: "my",
          element: <MyArticles />,
          enable: true,
        },
      },
    },
    footer: {
      path: "",
      pages: {
        privacy: {
          path: "privacy",
          element: <PrivacyPolicy />,
          enable: true,
        },
        about: {
          path: "about",
          element: <About />,
          enable: true,
        },
        contact: {
          path: "contact",
          element: <Contact />,
          enable: true,
        },
      },
    },
  };
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/articles" element={<ArticlesPage />} />
      <Route path="*" element={<NotFound />} />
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
