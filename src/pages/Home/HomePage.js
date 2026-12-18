import React from 'react';
import { Container, Typography } from '@mui/material';
import BouncingText from '../../components/common/BouncingText';
import SectionBox from '../../components/common/SectionBox';
import { ABOUT_CONTENT, HERO_CONTENT } from '../../data/profile';
import portrait368 from '../../Assets/images/portrait/portrait-368.jpg';
import portrait552 from '../../Assets/images/portrait/portrait-552.jpg';
import portrait736 from '../../Assets/images/portrait/portrait-736.jpg';
import portrait1104 from '../../Assets/images/portrait/portrait-1104.jpg';
import ExperienceTimeline from './ExperienceTimeline';
import SocialLinks from './SocialLinks';

const ORIGINAL_PORTRAIT_SRC = '/assets/aistudio/portrait_f6dc3cfe.jpeg';
const PORTRAIT_SRC_SET = [
  `${portrait368} 368w`,
  `${portrait552} 552w`,
  `${portrait736} 736w`,
  `${portrait1104} 1104w`,
  `${ORIGINAL_PORTRAIT_SRC} 1856w`,
].join(', ');

function MultilineText({ lines }) {
  return (
    <div style={{ maxWidth: '68ch', margin: '0 auto' }}>
      {lines.map((line, index) => (
        <Typography
          key={line}
          variant="body1"
          sx={{
            mt: index === 0 ? 4 : 3,
            mb: index === lines.length - 1 ? 5 : 0,
            px: { xs: 0.5, sm: 2 },
            lineHeight: 1.75,
            textAlign: { xs: 'left', md: 'center' },
          }}
        >
          {line}
        </Typography>
      ))}
    </div>
  );
}

function HomePage() {
  return (
    <div>
      <section id="front">
        <BouncingText text={HERO_CONTENT.indicator} />
        <Typography variant="h3" sx={{ mt: 1, mb: 8 }}>
          {HERO_CONTENT.prompt}
        </Typography>
        <div className="portrait">
          <div className="portrait-frame">
            <img
              id="dp"
              className="portrait-image"
              src={ORIGINAL_PORTRAIT_SRC}
              srcSet={PORTRAIT_SRC_SET}
              sizes="(max-width: 450px) 280px, 368px"
              width={368}
              height={440}
              alt={HERO_CONTENT.portraitAlt}
            />
          </div>
        </div>
      </section>

      <section id="about-me">
        <SectionBox height="100%" width="80%" sx={{ p: { xs: '2rem 1rem', sm: '3rem 1.5rem' } }}>
          <Container sx={{ px: { xs: 0.5, sm: 3 } }}>
            <Typography variant="h3">{ABOUT_CONTENT.whoAmIHeading}</Typography>
            <MultilineText lines={ABOUT_CONTENT.whoAmILines} />

            <Typography variant="h3" sx={{ m: 5 }}>
              {ABOUT_CONTENT.whatIsThisHeading}
            </Typography>
            <MultilineText lines={ABOUT_CONTENT.whatIsThisLines} />

            <SocialLinks />

            <Typography variant="h3">{ABOUT_CONTENT.timelineHeading}</Typography>
            <ExperienceTimeline />
          </Container>
        </SectionBox>
      </section>
    </div>
  );
}

export default HomePage;
