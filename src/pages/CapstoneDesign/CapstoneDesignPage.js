import React, { useMemo, useState } from 'react';
import { Collapse, Container, Typography } from '@mui/material';
import Grid2 from '@mui/material/Unstable_Grid2';
import ImageGallery from '../../components/common/ImageGallery';
import ImageTooltip from '../../components/common/ImageTooltip';
import ProjectCard from '../../components/common/ProjectCard';
import SectionBox from '../../components/common/SectionBox';
import SectionButton from '../../components/common/SectionButton';
import YouTubeEmbed from '../../components/media/YouTubeEmbed';
import {
  ARCHITECTURE_SCREENSHOT,
  CAPSTONE_CONTENT,
  FIGURE_SAMPLE_IMAGES,
  MODEL_FLOW_IMAGES,
  PRIMARY_SCREENSHOTS,
  VERIFY_MODEL_SCREENSHOT,
} from './capstoneData';
import './CapstoneDesign.css';

function CapstoneFigure({ src, alt, width, tooltip }) {
  const image = (
    <img className="capstone-figure" src={src} alt={alt} width={width} height="auto" />
  );

  return tooltip ? <ImageTooltip title={tooltip}>{image}</ImageTooltip> : image;
}

function CapstoneDesignPage() {
  const [showDetails, setShowDetails] = useState(false);

  const modelSlides = useMemo(
    () =>
      MODEL_FLOW_IMAGES.map((item) => (
        <CapstoneFigure key={item.alt} src={item.src} alt={item.alt} width={item.width} />
      )),
    []
  );

  const figureSampleSlides = useMemo(
    () =>
      FIGURE_SAMPLE_IMAGES.map((item) => (
        <CapstoneFigure key={item.alt} src={item.src} alt={item.alt} width={item.width} />
      )),
    []
  );

  return (
    <SectionBox width="90%" height="100%" display="flex">
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid2 container spacing={3}>
          <Grid2 xs={12}>
            <h2 className="project-title">{CAPSTONE_CONTENT.title}</h2>
          </Grid2>

          <Grid2 xs={12} lg={7}>
            <ProjectCard>
              <YouTubeEmbed embedId={CAPSTONE_CONTENT.youtubeEmbedId} title="BESST Capstone Demo" />
            </ProjectCard>
          </Grid2>

          <Grid2 xs={12} lg={5}>
            <ProjectCard>
              <Typography variant="h5">Summary</Typography>
              <Typography variant="body1" sx={{ textAlign: { xs: 'left', md: 'center' } }}>
                {CAPSTONE_CONTENT.summaryLines.map((line, index) => (
                  <React.Fragment key={line}>
                    {line}
                    {index < CAPSTONE_CONTENT.summaryLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </Typography>
            </ProjectCard>
          </Grid2>

          <Grid2 xs={12}>
            <ProjectCard>
              <Typography variant="h5">Work Samples</Typography>
              <Grid2 container>
                <Grid2 xs={12} lg={7}>
                  {PRIMARY_SCREENSHOTS.leftColumn.map((shot) => (
                    <CapstoneFigure key={shot.alt} {...shot} />
                  ))}
                </Grid2>
                <Grid2 xs={12} lg={5}>
                  <CapstoneFigure {...PRIMARY_SCREENSHOTS.rightColumn} />
                </Grid2>

                <SectionButton onClick={() => setShowDetails((prev) => !prev)}>
                  {showDetails ? 'See Less' : 'See More'}
                </SectionButton>

                <Grid2 container>
                  <Grid2 xs={12} lg={7}>
                    <Collapse in={showDetails}>
                      <Typography variant="h6">Solution Design</Typography>
                      <CapstoneFigure {...ARCHITECTURE_SCREENSHOT} />
                      <ImageTooltip title="Optimization model flow diagram">
                        <ImageGallery items={modelSlides} />
                      </ImageTooltip>
                    </Collapse>
                  </Grid2>
                  <Grid2 xs={12} lg={5}>
                    <Collapse in={showDetails}>
                      <Typography variant="h6">Sample Results Assessments</Typography>
                      <ImageTooltip title="Comparisons of Cost Savings & Greenhouse Gas Reductions Sample Results - Detailed">
                        <ImageGallery items={figureSampleSlides} />
                      </ImageTooltip>
                      <CapstoneFigure {...VERIFY_MODEL_SCREENSHOT} />
                    </Collapse>
                  </Grid2>
                </Grid2>
              </Grid2>
            </ProjectCard>
          </Grid2>
        </Grid2>
      </Container>
    </SectionBox>
  );
}

export default CapstoneDesignPage;
