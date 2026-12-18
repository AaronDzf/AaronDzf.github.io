import React from 'react';
import { Paper, Stack, SvgIcon } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';
import { GitHub, Instagram, LinkedIn } from '@mui/icons-material';
import { SOCIAL_LINKS } from '../../data/profile';

const ICON_BY_PLATFORM = {
  linkedin: <LinkedIn />,
  github: <GitHub />,
  instagram: <Instagram />,
};

const SocialBadge = styled(Paper)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.primary.light, 0.9),
  border: '1px solid rgba(240, 194, 204, 0.2)',
  borderRadius: '10px',
  boxShadow: 'none',
  padding: theme.spacing(2),
  textAlign: 'center',
  color: theme.palette.text.primary,
  transition: 'transform 160ms ease, border-color 160ms ease, color 160ms ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    borderColor: theme.palette.secondary.main,
    color: theme.palette.secondary.light,
  },
}));

function SocialLinks() {
  return (
    <Stack direction="row" spacing={6} justifyContent="center" marginBottom={6}>
      {SOCIAL_LINKS.map(({ id, platform, url }) => (
        <SocialBadge key={id}>
          <a
            href={url}
            className="icon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={platform}
          >
            <SvgIcon fontSize="large" sx={{ color: 'inherit' }}>
              {ICON_BY_PLATFORM[id]}
            </SvgIcon>
          </a>
        </SocialBadge>
      ))}
    </Stack>
  );
}

export default SocialLinks;
