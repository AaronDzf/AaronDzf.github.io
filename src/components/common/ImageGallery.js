import React, { useState } from 'react';
import { Container, IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';
import { NavigateBefore, NavigateNext } from '@mui/icons-material';

const StyledGalleryNavButton = styled(IconButton)({
  width: '10%',
  height: '98%',
  background: 'none',
  borderRadius: 0,
  display: 'flex',
  position: 'absolute',
  padding: 0,
  top: '50%',
  transform: 'translate(0%, -50%)',
  margin: 0,
  opacity: 0,
});

export function GalleryNavButton({ direction, onClick }) {
  const isNext = direction === 'next';

  return (
    <StyledGalleryNavButton
      className="gallery-button"
      size="large"
      aria-label={isNext ? 'Next image' : 'Previous image'}
      sx={isNext ? { right: 0 } : undefined}
      onClick={onClick}
    >
      {isNext ? <NavigateNext /> : <NavigateBefore />}
    </StyledGalleryNavButton>
  );
}

const ImageGallery = React.forwardRef(function ImageGallery({ items, ...rest }, ref) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const showNext = () => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : prev));
  };

  const showPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  return (
    <Container
      ref={ref}
      disableGutters
      sx={{ position: 'relative', '&:hover .gallery-button': { opacity: 1 } }}
      {...rest}
    >
      {items[currentIndex]}
      <GalleryNavButton direction="next" onClick={showNext} />
      <GalleryNavButton direction="prev" onClick={showPrevious} />
    </Container>
  );
});

export default ImageGallery;
