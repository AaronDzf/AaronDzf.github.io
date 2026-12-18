import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout';
import BurnRatePage from './pages/BurnRate/BurnRatePage';
import CapstoneDesignPage from './pages/CapstoneDesign/CapstoneDesignPage';
import FatalityPredictorPage from './pages/FatalityPredictor/FatalityPredictorPage';
import HomePage from './pages/Home/HomePage';

function App() {
  return (
    <BrowserRouter>
      <SiteLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/burnrate" element={<BurnRatePage />} />
          <Route path="/capstone-design" element={<CapstoneDesignPage />} />
          <Route path="/fatality-predictor" element={<FatalityPredictorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SiteLayout>
    </BrowserRouter>
  );
}

export default App;
