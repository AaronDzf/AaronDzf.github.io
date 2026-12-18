import { importImages } from '../../utils/importImages';

const capstoneImages = importImages(
  require.context('../../Assets/images/capstone/', false, /^(?:.*\/)?capstone-[^/]*\.png/)
);

export const CAPSTONE_CONTENT = {
  title: 'Capstone Design Project - BESST',
  youtubeEmbedId: 'jlcd-_b6teo',
  summaryLines: [
    "Capstone Design is an 8 month long design project showcasing Engineering student's solutions to real world problems. Our team designed a web application platform to help Ontario home owners learn about the benefits of home energy storage technology.",
    "The application generated customized infographics using information from a homeowner's energy bill to display visualizations of their potential cost-savings, greenhouse gas emission reduction, and power outage mitigation using home energy storage technology.",
    'My main role was the lead Analyst in which I built the optimization model to transform user energy data into useful insights. More details can be found below in the sample works card.',
  ],
};

export const PRIMARY_SCREENSHOTS = {
  leftColumn: [
    {
      src: capstoneImages['capstone-homepage.png'],
      alt: 'capstone-home',
      tooltip: 'Homepage of website',
      width: '650px',
    },
    {
      src: capstoneImages['capstone-sampleresults.png'],
      alt: 'capstone-sampleresults',
      tooltip: 'Sample infographic results - cost reduction & Greenhouse gases reduction',
      width: '365px',
    },
    {
      src: capstoneImages['capstone-reliabilityfigure.png'],
      alt: 'capstone-reliabilityfigure',
      tooltip: 'Sample infographic results - reliability',
      width: '276px',
    },
  ],
  rightColumn: {
    src: capstoneImages['capstone-inputform.png'],
    alt: 'capstone-inputform',
    tooltip:
      'Website Input Form (Requests energy bill information and geographic location of users)',
    width: '420px',
  },
};

export const ARCHITECTURE_SCREENSHOT = {
  src: capstoneImages['capstone-architecture.png'],
  alt: 'capstone-architecture',
  tooltip: 'Solution architecture',
  width: '650px',
};

export const VERIFY_MODEL_SCREENSHOT = {
  src: capstoneImages['capstone-verifymodel.png'],
  alt: 'capstone-verifymodel',
  tooltip: 'Sample Results of Estimated Electricity Usage',
  width: '470px',
};

export const MODEL_FLOW_IMAGES = [
  {
    src: capstoneImages['capstone-modelsimple.png'],
    alt: 'capstone-modelsimple',
    width: '650px',
  },
  {
    src: capstoneImages['capstone-modelfull.png'],
    alt: 'capstone-modelfull',
    width: '650px',
  },
];

export const FIGURE_SAMPLE_IMAGES = [1, 2, 3, 4].map((index) => ({
  src: capstoneImages[`capstone-figuresample${index}.png`],
  alt: `capstone-figuresample${index}`,
  width: '470px',
}));
