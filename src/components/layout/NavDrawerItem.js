import React, { useState } from 'react';
import { Popover, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { CAT_DIALOGUE } from '../../data/navigation';
import indicatorImg from '../../Assets/images/catpopover.png';

const PopoverMessage = styled(Typography)(({ theme }) => ({
  background: theme.palette.secondary.dark,
  border: '1px solid rgba(240, 194, 204, 0.22)',
  padding: theme.spacing(2, 3),
}));

function NavDrawerItem({ variant, text, description, useRandomDialogue = false }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setDialogueIndex(Math.floor(Math.random() * CAT_DIALOGUE.length));
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const popoverText = useRandomDialogue ? CAT_DIALOGUE[dialogueIndex] : description;

  return (
    <>
      <Typography
        variant={variant}
        aria-owns={open ? 'mouse-over-popover' : undefined}
        aria-haspopup="true"
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
      >
        {text}
      </Typography>
      {open && (
        <img
          src={indicatorImg}
          alt="menu-indicator"
          style={{
            position: 'absolute',
            left: anchorEl.offsetWidth + 15,
            top: '0px',
          }}
        />
      )}
      <Popover
        id="mouse-over-popover"
        sx={{ pointerEvents: 'none' }}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'center',
          horizontal: anchorEl ? anchorEl.offsetWidth + 65 : 0,
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
        onClose={handleClose}
        disableRestoreFocus
      >
        <PopoverMessage variant="body1">{popoverText}</PopoverMessage>
      </Popover>
    </>
  );
}

export default NavDrawerItem;
