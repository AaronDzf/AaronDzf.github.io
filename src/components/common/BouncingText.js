import React from 'react';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { keyframes } from '@mui/system';

const bounce = keyframes`
  0%   { transform: scale(1, 1) translateY(0); }
  10%  { transform: scale(1.1, 0.9) translateY(0); }
  30%  { transform: scale(0.9, 1.1) translateY(-30px); }
  50%  { transform: scale(1.05, 0.95) translateY(0); }
  58%  { transform: scale(1, 1) translateY(-7px); }
  65%  { transform: scale(1, 1) translateY(0); }
  100% { transform: scale(1, 1) translateY(0); }
`;

const AnimatedChar = styled('span', {
  shouldForwardProp: (prop) => prop !== 'delay',
})(({ delay }) => ({
  display: 'inline-block',
  animation: `${bounce} 2s infinite ease`,
  animationDelay: delay,
}));

function BouncingText({ text }) {
  return (
    <Typography variant="h2" sx={{ m: 1 }}>
      <span aria-label={text}>
        {text.split('').map((char, index) => (
          <AnimatedChar
            key={`${char}-${index}`}
            aria-hidden="true"
            delay={`${0.5 + index / 10}s`}
          >
            {char}
          </AnimatedChar>
        ))}
      </span>
    </Typography>
  );
}

export default BouncingText;
