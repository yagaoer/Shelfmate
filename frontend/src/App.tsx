import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Provider } from 'react-redux';
import { store } from './store';
import theme from './theme';
import Layout from './layouts/Layout';
import HomePage from './pages/HomePage';
import MappingPage from './pages/MappingPage';
import GrappingPage from './pages/GrappingPage';
import NavigatePage from './pages/NavigatePage';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/mapping" element={<MappingPage />} />
              <Route path="/grapping" element={<GrappingPage />} />
              <Route path="/navigate" element={<NavigatePage />} />
            </Routes>
          </Layout>
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
