import { CssBaseline, Typography } from '@mui/material';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MapView } from './components/map/MapView';
import { ServerGate } from './components/ServerGate';
import './index.css';

export function App() {
  return (
    <>
      <CssBaseline />
      <ServerGate>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MapView center={[0, 0]} zoom={2} />} />
            <Route
              path="*"
              element={<Typography component="h1" variant="h4">Page not found</Typography>}
            />
          </Routes>
        </BrowserRouter>
      </ServerGate>
    </>
  );
}
