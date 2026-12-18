import React from 'react';
import { Box } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

const TRANSIENT_PROPS = new Set(['boxWidth', 'boxHeight', 'boxDisplay', 'boxPadding']);

const StyledSectionBox = styled(Box, {
  shouldForwardProp: (prop) => !TRANSIENT_PROPS.has(prop),
})(({ theme, boxWidth, boxHeight, boxDisplay, boxPadding }) => ({
  width: '100%',
  [theme.breakpoints.up('md')]: {
    width: boxWidth,
  },
  height: boxHeight,
  display: boxDisplay,
  padding: boxPadding,
  backgroundColor: alpha(theme.palette.primary.main, 0.76),
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(240, 194, 204, 0.14)',
  position: 'relative',
  marginTop: '30px',
  marginBottom: '30px',
  borderRadius: '16px',
  boxShadow: '0 24px 60px rgba(8, 2, 4, 0.45)',
  justifyContent: 'center',
}));

function SectionBox({ width, height, display, padding, sx, children }) {
  return (
    <StyledSectionBox
      boxWidth={width}
      boxHeight={height}
      boxDisplay={display}
      boxPadding={padding}
      sx={sx}
    >
      {children}
    </StyledSectionBox>
  );
}

export default SectionBox;
