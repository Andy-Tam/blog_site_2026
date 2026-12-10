import { createTheme, IconButton } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { locale } from "../config/locale";

type Theme = "light" | "dark";

export const useCustomTheme = () => {
  const [mode, setMode] = useState<Theme>("dark");
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: "#6750a4" },
          ...(mode === "dark"
            ? {
                background: { default: "#16171d", paper: "#1a1a2e" },
                text: { primary: "#f3f4f6", secondary: "#9ca3af" },
              }
            : {
                background: { default: "#f8fafc", paper: "#ffffff" },
                text: { primary: "#0f172a", secondary: "#64748b" },
              }),
        },
      }),
    [mode],
  );

  useEffect(() => {
    const localHistoryTheme = localStorage.getItem("pageTheme") as Theme;
    setMode(localHistoryTheme);
  }, []);

  const onSwitchTheme = () => {
    const newMode = mode === "light" ? "dark" : "light";
    setMode(newMode);
    localStorage.setItem("pageTheme", newMode);
  };
  const IconButtonComponent = () => (
    <IconButton
      onClick={onSwitchTheme}
      color="inherit"
      title={
        mode === "light"
          ? locale.theme.lightModeTitle
          : locale.theme.darkModeTitle
      }
    >
      {mode === "light" ? (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      )}
    </IconButton>
  );
  return { IconButtonComponent, theme, mode };
};
