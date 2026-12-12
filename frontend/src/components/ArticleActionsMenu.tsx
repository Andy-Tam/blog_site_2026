import { useState, type MouseEvent } from "react";
import { Link as RouterLink } from "react-router-dom";
import { IconButton, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { locale } from "../config/locale";

interface ArticleActionsMenuProps {
  /** Edit page path, e.g. /articles/:slug/edit */
  editTo: string;
  /** Router state forwarded to the edit page (e.g. return origin). */
  editState?: unknown;
  onDelete: () => void;
}

function MoreVertIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="12" cy="19" r="1.8" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

/**
 * 3-dot article actions menu (edit / delete), shared by the article
 * detail page and My Articles cards. Icons are inline SVG because the
 * project has no @mui/icons-material dependency.
 */
export default function ArticleActionsMenu({
  editTo,
  editState,
  onDelete,
}: ArticleActionsMenuProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    // Keep whole-card clicks from firing when the menu is used on a card.
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <IconButton
        size="small"
        onClick={handleOpen}
        aria-label={locale.article.articleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        sx={{
          color: "text.secondary",
          width: 40,
          height: 40,
          position: "relative",
          zIndex: 2,
        }}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        <MenuItem
          component={RouterLink}
          to={editTo}
          state={editState}
          onClick={handleClose}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
            <EditIcon />
          </ListItemIcon>
          {locale.article.edit}
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            onDelete();
          }}
          sx={{ color: "error.main" }}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
            <DeleteIcon />
          </ListItemIcon>
          {locale.article.trash}
        </MenuItem>
      </Menu>
    </>
  );
}
