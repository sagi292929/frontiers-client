import { CssBaseline, Typography } from '@mui/material';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import './index.css';

export function App() {
  return (
    <>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route
              index
              element={<Typography component="h1" variant="h4">Welcome</Typography>}
            />
            <Route
              path="*"
              element={<Typography component="h1" variant="h4">Page not found</Typography>}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}
