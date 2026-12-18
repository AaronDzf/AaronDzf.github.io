import React from 'react';
import { Card } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

const TRANSIENT_PROPS = new Set(['smMinHeight', 'smMinWidth', 'smMaxWidth']);

const StyledProjectCard = styled(Card, {
  shouldForwardProp: (prop) => !TRANSIENT_PROPS.has(prop),
})(({ theme, smMinHeight, smMinWidth, smMaxWidth }) => ({
  backgroundColor: alpha(theme.palette.primary.light, 0.78),
  ...theme.typography.body2,
  padding: theme.spacing(3),
  color: theme.palette.text.primary,
  fontWeight: 'medium',
  position: 'relative',
  width: '100%',
  height: '100%',
  minHeight: 'auto',
  minWidth: 'auto',
  maxWidth: 'auto',
  borderRadius: '12px',
  border: '1px solid rgba(240, 194, 204, 0.12)',
  boxShadow: 'none',
  [theme.breakpoints.up('sm')]: {
    minHeight: smMinHeight,
    minWidth: smMinWidth,
    maxWidth: smMaxWidth,
  },
}));

function ProjectCard({ minHeight, minWidth, maxWidth, children }) {
  return (
    <StyledProjectCard
      smMinHeight={minHeight}
      smMinWidth={minWidth}
      smMaxWidth={maxWidth}
    >
      {children}
    </StyledProjectCard>
  );
}

export default ProjectCard;
