import React, { useState } from 'react';
import { Container } from '@mui/material';
import { GalleryNavButton } from '../../components/common/ImageGallery';
import { COLLISION_FIGURES } from './predictorData';

const TOTAL_FIGURES = Object.keys(COLLISION_FIGURES).length;

function CollisionFigure({ index }) {
  const filename = `CC_Figure${index}.jpg`;
  return (
    <img
      className="predictor-figure"
      src={COLLISION_FIGURES[filename]}
      alt={`Collision analysis figure ${index}`}
      width="450"
    />
  );
}

function FigureGallery() {
  const [startIndex, setStartIndex] = useState(1);

  const goToPreviousPair = () => {
    setStartIndex((prev) => Math.max(1, prev - 2));
  };

  const goToNextPair = () => {
    setStartIndex((prev) => (prev + 2 < TOTAL_FIGURES ? prev + 2 : prev));
  };

  return (
    <Container sx={{ position: 'relative', '&:hover .gallery-button': { opacity: 1 } }}>
      <CollisionFigure index={startIndex} />
      <CollisionFigure index={startIndex + 1} />
      <GalleryNavButton direction="prev" onClick={goToPreviousPair} />
      <GalleryNavButton direction="next" onClick={goToNextPair} />
    </Container>
  );
}

export default FigureGallery;
