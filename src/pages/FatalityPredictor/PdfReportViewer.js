import React, { useState } from 'react';
import { Container, SvgIcon, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { NavigateBefore, NavigateNext, PictureAsPdf } from '@mui/icons-material';
import { pdfjs } from 'react-pdf';
import { Document, Page } from 'react-pdf/dist/esm/entry.webpack';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import pdfDocument from '../../Assets/files/SeverityReport.pdf';
import useWindowWidth from '../../hooks/useWindowWidth';
import {
  COLLISION_FIGURES,
  MIN_PDF_VIEWPORT_WIDTH,
  PDF_VIEWER_OPTIONS,
  PREDICTOR_CONTENT,
} from './predictorData';
import './PdfReportViewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const DocumentFrame = styled(Container)(({ theme }) => ({
  padding: theme.spacing(0),
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translateX(-50%) translateY(-50%)',
  border: '3px solid rgba(0, 0, 0, 0.5)',
  boxShadow: '0 30px 40px 0 rgba(16, 36, 94, 0.2)',
  width: 'max-content',
}));

function LoadingPlaceholder() {
  return (
    <div style={{ position: 'relative' }}>
      <img
        className="predictor-figure predictor-figure--loading"
        src={COLLISION_FIGURES[PREDICTOR_CONTENT.loadingPlaceholderFigure]}
        alt="Loading report preview"
        width="450"
      />
    </div>
  );
}

function MobilePdfFallback() {
  return (
    <>
      <Typography variant="body2">PDF cannot be displayed on mobile device</Typography>
      <Typography variant="body2">Please use Desktop/Tablet or link below</Typography>
      <a
        href={PREDICTOR_CONTENT.githubPdfUrl}
        className="icon"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Severity Report PDF"
      >
        <SvgIcon fontSize="large" sx={{ mt: '5px', mx: '1px', color: 'white' }}>
          <PictureAsPdf />
        </SvgIcon>
      </a>
    </>
  );
}

function PdfReportViewer() {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const windowWidth = useWindowWidth();

  const changePage = (offset) => {
    setPageNumber((prevPage) => prevPage + offset);
  };

  if (windowWidth !== null && windowWidth < MIN_PDF_VIEWPORT_WIDTH) {
    return <MobilePdfFallback />;
  }

  return (
    <DocumentFrame disableGutters>
      <Document
        file={pdfDocument}
        onLoadSuccess={({ numPages: totalPages }) => setNumPages(totalPages)}
        onLoadError={console.error}
        options={PDF_VIEWER_OPTIONS}
        loading={LoadingPlaceholder}
      >
        <Page
          key={pageNumber}
          pageNumber={pageNumber}
          renderAnnotationLayer={false}
          height={770}
          width={595}
        />
        <div className="page-controls">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => changePage(-1)}
            aria-label="Previous page"
          >
            <NavigateBefore />
          </button>
          <span>
            Page {pageNumber} of {numPages}
          </span>
          <button
            type="button"
            disabled={!numPages || pageNumber >= numPages}
            onClick={() => changePage(1)}
            aria-label="Next page"
          >
            <NavigateNext />
          </button>
        </div>
      </Document>
    </DocumentFrame>
  );
}

export default PdfReportViewer;
