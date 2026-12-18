import { importImages } from '../../utils/importImages';

export const COLLISION_FIGURES = importImages(
  require.context('../../Assets/images/', false, /^(?:.*\/)?CC_Figure[^/]*\.jpg/)
);

export const PREDICTOR_CONTENT = {
  title: 'Exploring the Fatality of Vehicular Collisions',
  summary:
    'This academic coursework paper is an application of data mining techniques to investigate possible factors of fatality accidents in vehicular collisions. Using a dataset from (STATSCAN, 2017), a fitted logistic regression model was used to predict the fatality of person(s) in a collision based on significant factors screened out after an initial exploratory analysis phase.',
  githubPdfUrl:
    'https://github.com/AaronDzf/AaronDzf.github.io/blob/master/src/Assets/files/SeverityReport.pdf',
  loadingPlaceholderFigure: 'CC_Figure16.jpg',
};

export const PDF_VIEWER_OPTIONS = {
  cMapUrl: 'cmaps/',
  cMapPacked: true,
  standardFontDataUrl: 'standard_fonts/',
};

export const MIN_PDF_VIEWPORT_WIDTH = 600;
