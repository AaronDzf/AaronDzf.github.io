import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import siteTheme from './theme/siteTheme';
import App from './App';

// Mock webpack require.context / react-pdf / leaflet pages so Jest can run without browser map/loader deps.
jest.mock('./pages/BurnRate/BurnRatePage', () => () => <div>BurnRate Page</div>);
jest.mock('./pages/CapstoneDesign/CapstoneDesignPage', () => () => <div>Capstone Page</div>);
jest.mock('./pages/FatalityPredictor/FatalityPredictorPage', () => () => <div>Predictor Page</div>);

function renderWithTheme(ui) {
  return render(<ThemeProvider theme={siteTheme}>{ui}</ThemeProvider>);
}

beforeAll(() => {
  window.scrollTo = jest.fn();
  window.matchMedia =
    window.matchMedia ||
    (() => ({
      matches: true,
      media: '',
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
});

test('renders header, bio, and reverse-chronological experience timeline on home page', () => {
  renderWithTheme(<App />);

  expect(screen.getByText('AARON DAI')).toBeInTheDocument();
  expect(screen.getByText('Who am I?')).toBeInTheDocument();
  expect(screen.getByText('Where have I been?')).toBeInTheDocument();
  expect(screen.getByText('Air Miles/Blue Rewards - BMO')).toBeInTheDocument();
  expect(screen.getByText('Graduated!')).toBeInTheDocument();

  const year2026 = screen.getByText('2026');
  const year2023 = screen.getByText('2023');
  const year2017 = screen.getByText('2017');
  expect(year2026.compareDocumentPosition(year2023)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(year2023.compareDocumentPosition(year2017)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test('opens navigation drawer and navigates to projects including BurnRate', () => {
  renderWithTheme(<App />);

  userEvent.click(screen.getByText('AARON DAI'));
  userEvent.click(screen.getByText('BurnRate'));
  expect(screen.getByText('BurnRate Page')).toBeInTheDocument();

  userEvent.click(screen.getByText('AARON DAI'));
  userEvent.click(screen.getByText('Capstone Design'));
  expect(screen.getByText('Capstone Page')).toBeInTheDocument();
});
