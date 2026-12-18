import React from 'react';
import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledSectionButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.primary.lightcontrast,
  ...theme.typography.h5,
  padding: theme.spacing(1.5, 3),
  marginTop: theme.spacing(2),
  marginBottom: theme.spacing(2),
  color: theme.palette.text.primary,
  border: '1px solid rgba(240, 194, 204, 0.18)',
  borderRadius: '8px',
  position: 'relative',
  width: '100%',
  height: '100%',
  transition: 'background-color 180ms ease, border-color 180ms ease',
  '&:hover': {
    backgroundColor: theme.palette.secondary.dark,
    borderColor: 'rgba(240, 194, 204, 0.34)',
  },
}));

function SectionButton({ onClick, children }) {
  return <StyledSectionButton onClick={onClick}>{children}</StyledSectionButton>;
}

export default SectionButton;
