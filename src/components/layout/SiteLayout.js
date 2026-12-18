import React from 'react';
import { Box, Container, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useScrollToHash from '../../hooks/useScrollToHash';
import DrawerAppBar from './DrawerAppBar';
import NavDrawerContent from './NavDrawerContent';
import SiteBackground from './SiteBackground';

function SiteLayout({ children }) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  useScrollToHash();

  return (
    <div>
      <SiteBackground />
      <DrawerAppBar>
        <NavDrawerContent isDesktop={isDesktop} />
      </DrawerAppBar>
      <Container maxWidth={false} sx={{ position: 'relative', zIndex: 1, marginTop: '64px' }}>
        <Box align="center" sx={{ my: { xs: 4, sm: 10 }, mx: { xs: 0, sm: 2 } }}>
          {children}
        </Box>
      </Container>
    </div>
  );
}

export default SiteLayout;
