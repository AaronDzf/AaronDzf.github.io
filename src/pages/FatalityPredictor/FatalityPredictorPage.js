import React from 'react';
import { Container, Typography } from '@mui/material';
import Grid2 from '@mui/material/Unstable_Grid2';
import ProjectCard from '../../components/common/ProjectCard';
import SectionBox from '../../components/common/SectionBox';
import FigureGallery from './FigureGallery';
import PdfReportViewer from './PdfReportViewer';
import { PREDICTOR_CONTENT } from './predictorData';

function FatalityPredictorPage() {
  return (
    <SectionBox width="90%" height="100%" display="flex">
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid2 container spacing={3}>
          <Grid2 xs={12}>
            <h2 className="project-title">{PREDICTOR_CONTENT.title}</h2>
          </Grid2>
          <Grid2 xs={12} lg={7} order={{ xs: 3, lg: 2 }}>
            <ProjectCard minHeight="797px" minWidth="570px" maxWidth="665px">
              <PdfReportViewer />
            </ProjectCard>
          </Grid2>
          <Grid2 xs={12} lg={5} sx={{ p: 0 }} order={{ xs: 2, lg: 3 }}>
            <Grid2 xs={12}>
              <ProjectCard>
                <Typography variant="h5">Summary</Typography>
                <Typography variant="body2" sx={{ textAlign: { xs: 'left', md: 'center' } }}>
                  {PREDICTOR_CONTENT.summary}
                </Typography>
              </ProjectCard>
            </Grid2>
            <Grid2 xs={12}>
              <ProjectCard maxWidth="483px">
                <FigureGallery />
              </ProjectCard>
            </Grid2>
          </Grid2>
        </Grid2>
      </Container>
    </SectionBox>
  );
}

export default FatalityPredictorPage;
