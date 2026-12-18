import React from 'react';
import { Tooltip } from '@mui/material';

function ImageTooltip({ title, children }) {
  return (
    <Tooltip title={title} followCursor>
      {children}
    </Tooltip>
  );
}

export default ImageTooltip;
