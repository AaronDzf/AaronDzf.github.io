import React, { useState } from 'react';
import { AppBar, Box, Drawer, Toolbar, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { SITE_TITLE } from '../../data/profile';

function DrawerAppBar({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDrawer = (open) => (event) => {
    if (event?.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }
    setIsOpen(open);
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        id="app-bar"
        sx={{
          top: 0,
          minHeight: '64px',
          backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.78),
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(240, 194, 204, 0.14)',
        }}
      >
        <Toolbar
          sx={{
            transition: 'background-color 180ms ease',
            '&:hover': {
              backgroundColor: 'rgba(124, 26, 47, 0.24)',
              cursor: 'pointer',
            },
          }}
          onClick={toggleDrawer(true)}
        >
          <Typography variant="h3" sx={{ width: '100%', textAlign: 'center', letterSpacing: '0.04em' }}>
            {SITE_TITLE}
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        PaperProps={{
          sx: {
            overflowY: 'visible',
            backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.96),
            backdropFilter: 'blur(16px)',
            borderRight: '1px solid rgba(240, 194, 204, 0.14)',
          },
        }}
        open={isOpen}
        onClose={toggleDrawer(false)}
      >
        <Box
          role="presentation"
          onClick={toggleDrawer(false)}
          onKeyDown={toggleDrawer(false)}
        >
          {children}
        </Box>
      </Drawer>
    </>
  );
}

export default DrawerAppBar;
