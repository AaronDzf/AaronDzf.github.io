import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import siteTheme from '../../theme/siteTheme';
import BurnRatePage from './BurnRatePage';

jest.mock('./components/LeafletMapCanvas', () => () => <div data-testid="mock-leaflet-map" />);

function renderPage() {
  window.localStorage.clear();
  Element.prototype.scrollIntoView = jest.fn();
  return render(
    <ThemeProvider theme={siteTheme}>
      <MemoryRouter initialEntries={['/burnrate']}>
        <BurnRatePage />
      </MemoryRouter>
    </ThemeProvider>
  );
}

test('renders BurnRate case study, route comparison, and switches across all demo tabs', () => {
  renderPage();

  expect(screen.getByRole('heading', { level: 1, name: 'BurnRate' })).toBeInTheDocument();
  expect(screen.getByTestId('mock-leaflet-map')).toBeInTheDocument();
  expect(screen.getByText('Via Gardiner Expwy & Hwy 427')).toBeInTheDocument();
  expect(screen.getByText('Via Queensway & South Kingsway')).toBeInTheDocument();
  expect(document.body.textContent).not.toContain('NaN');

  // Switch to Trips and verify 3 seeded trips + replay
  const phoneNav = screen.getByRole('navigation', { name: 'BurnRate demo navigation' });
  userEvent.click(within(phoneNav).getByRole('button', { name: 'Trips' }));
  expect(screen.getByText('Trip History')).toBeInTheDocument();
  const replayBtns = screen.getAllByRole('button', { name: /Replay on Map/i });
  expect(replayBtns).toHaveLength(3);
  userEvent.click(replayBtns[0]);
  expect(screen.getByText(/Replay: Pearson Airport/i)).toBeInTheDocument();
  userEvent.click(screen.getByRole('button', { name: 'Done' }));

  // Switch to Garage, pick RAV4 Hybrid, switch units to USD
  userEvent.click(within(phoneNav).getByRole('button', { name: 'Garage' }));
  userEvent.click(screen.getByRole('button', { name: /2024 Toyota RAV4 Hybrid/i }));
  userEvent.selectOptions(
    screen.getByLabelText('Region and unit profile'),
    'US_IMPERIAL'
  );
  const phone = screen.getByRole('region', { name: 'BurnRate interactive mobile demo' });
  userEvent.click(within(phoneNav).getByRole('button', { name: 'Cockpit' }));
  expect(within(phone).getByText(/MPG/)).toBeInTheDocument();
  expect(within(phone).getByText(/\/gal/)).toBeInTheDocument();

  // Launch reconcile-receipt scenario launcher and apply Costco sample receipt
  userEvent.click(screen.getByRole('button', { name: /Reconcile a gas receipt/i }));
  expect(within(phone).getByText(/\$1\.469\/L CAD/)).toBeInTheDocument();
  expect(within(phone).getByText(/converted from cents/i)).toBeInTheDocument();
  expect(within(phone).getByText(/EMA calibration/i)).toBeInTheDocument();
  userEvent.click(within(phone).getByRole('button', { name: /Save Receipt & Update Trips/i }));
  expect(within(phone).getByText(/Saved Costco Gas #538/i)).toBeInTheDocument();
  expect(within(phone).getAllByText(/updated 3 trips/i).length).toBeGreaterThanOrEqual(1);
  // Second Costco fill triggers PreferenceLearningEngine pin suggestion
  expect(within(phone).getByText(/Pin as preferred brand/i)).toBeInTheDocument();

  // Run simulated drive, toggle red light, save trip
  userEvent.click(screen.getByRole('button', { name: /Run a simulated drive/i }));
  expect(within(phone).getByText('Live Trip Cost')).toBeInTheDocument();
  userEvent.click(within(phone).getByRole('button', { name: /Red Light/i }));
  expect(within(phone).getByText(/Stopped in traffic/i)).toBeInTheDocument();
  userEvent.click(within(phone).getByRole('button', { name: /End & Save/i }));
  expect(within(phone).getByText(/Recorded Trip Cost/i)).toBeInTheDocument();

  // Reset demo shows authentic guest-only welcome screen
  userEvent.click(screen.getByRole('button', { name: /Reset Demo Session/i }));
  expect(within(phone).getByText(/Web demo edition · Guest only/i)).toBeInTheDocument();
  userEvent.click(within(phone).getByRole('button', { name: 'Enter as Guest' }));
  expect(within(phone).getByText('Route Comparison')).toBeInTheDocument();
  expect(document.body.textContent).not.toContain('NaN');
});
