import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import { createAppTheme } from './utils/theme';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import MappingPage from './pages/MappingPage';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  // 获取当前主题模式
  const themeMode = useSelector((state: RootState) => state.theme.mode);
  // 创建主题
  const theme = createAppTheme(themeMode);
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="mapping" element={<MappingPage />} />
            {/* 其他路由使用占位页面 */}
            <Route path="maps" element={<PlaceholderPage />} />
            <Route path="services" element={<PlaceholderPage />} />
            <Route path="markers" element={<PlaceholderPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
