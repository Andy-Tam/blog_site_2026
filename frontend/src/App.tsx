import React from 'react';
import { BrowserRouter, Routes, Route, Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  CssBaseline,
} from '@mui/material';
import HomePage from './pages/HomePage';
import CreateArticle from './pages/CreateArticle';

export default function App() {
  return (
    <BrowserRouter>
      <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <CssBaseline />

        {/* 共用頂部導覽列 */}
        <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: 'white' }}>
          <Container maxWidth="md">
            <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
              <Typography
                variant="h6"
                fontWeight="bold"
                component={RouterLink}
                to="/"
                sx={{
                  letterSpacing: '-0.5px',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                dev.blog
              </Typography>

              <Button
                variant="contained"
                disableElevation
                component={RouterLink}
                to="/create"
              >
                + 撰寫文章
              </Button>
            </Toolbar>
          </Container>
        </AppBar>

        {/* 路由切換區域 */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateArticle />} />
        </Routes>
      </Box>
    </BrowserRouter>
  );
}