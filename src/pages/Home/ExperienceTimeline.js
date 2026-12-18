import React from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineItem,
  TimelineOppositeContent,
  TimelineSeparator,
} from '@mui/lab';
import { EXPERIENCE_TIMELINE } from '../../data/experience';

const SPAN_CONNECTOR_SX = { backgroundColor: 'rgba(224, 159, 36, 0.45)' };

function TimelineEntry({ entry, align = 'inherit' }) {
  if (!entry) {
    return null;
  }

  return (
    <Box sx={{ textAlign: align }}>
      <Typography variant="body1" sx={{ fontWeight: 600, lineHeight: 1.35 }}>
        {entry.role}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.35, mt: 0.25 }}>
        {entry.organization}
      </Typography>
      {entry.period && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 0.5,
            color: 'text.secondary',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {entry.period}
        </Typography>
      )}
    </Box>
  );
}

function MobileTimeline() {
  return (
    <Timeline
      sx={{
        mt: 2,
        px: 0,
        py: 1,
        '& .MuiTimelineItem-root::before': {
          display: 'none',
        },
      }}
    >
      {EXPERIENCE_TIMELINE.map(({ year, left, right, spanToNext }, index) => {
        const isLast = index === EXPERIENCE_TIMELINE.length - 1;
        // Stack later-in-year roles (right, e.g. Fall) above earlier roles (left, e.g. Winter)
        const entries = [right, left].filter(Boolean);
        const isMilestoneOnly = entries.length === 0;

        return (
          <TimelineItem
            key={year}
            sx={{
              minHeight: spanToNext ? 92 : isMilestoneOnly ? 44 : 'auto',
            }}
          >
            <TimelineSeparator sx={{ minWidth: '52px' }}>
              <Typography
                variant="h6"
                sx={{
                  fontSize: '1.05rem',
                  lineHeight: 1.4,
                  fontVariantNumeric: 'tabular-nums',
                  pb: isLast ? 0 : 0.75,
                }}
              >
                {year}
              </Typography>
              {!isLast && <TimelineConnector sx={spanToNext ? SPAN_CONNECTOR_SX : undefined} />}
            </TimelineSeparator>
            <TimelineContent
              sx={{
                py: 0,
                pl: 2.5,
                pr: 0,
                pb: isLast ? 0 : isMilestoneOnly ? 1 : 3.5,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: spanToNext ? 'center' : 'flex-start',
                gap: 2,
              }}
            >
              {entries.map((entry) => (
                <TimelineEntry
                  key={`${year}-${entry.role}-${entry.organization}`}
                  entry={entry}
                  align="left"
                />
              ))}
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}

function DesktopTimeline() {
  return (
    <Timeline sx={{ mt: 2, px: { sm: 0.5, md: 2 } }}>
      {EXPERIENCE_TIMELINE.map(({ year, left, right, spanToNext }, index) => {
        const isLast = index === EXPERIENCE_TIMELINE.length - 1;
        const isMilestoneOnly = !left && !right;

        return (
          <TimelineItem
            key={year}
            sx={{
              minHeight: spanToNext ? 116 : isMilestoneOnly ? 52 : 90,
            }}
          >
            <TimelineOppositeContent
              sx={{
                px: { sm: 1.5, md: 2 },
                ...(spanToNext ? { alignSelf: 'center', pt: 2 } : {}),
              }}
            >
              <TimelineEntry entry={left} />
            </TimelineOppositeContent>
            <TimelineSeparator>
              <Typography variant="h6" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {year}
              </Typography>
              {!isLast && <TimelineConnector sx={spanToNext ? SPAN_CONNECTOR_SX : undefined} />}
            </TimelineSeparator>
            <TimelineContent
              sx={{
                px: { sm: 1.5, md: 2 },
                ...(spanToNext ? { alignSelf: 'center', pt: 2 } : {}),
              }}
            >
              <TimelineEntry entry={right} />
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}

function ExperienceTimeline() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return isMobile ? <MobileTimeline /> : <DesktopTimeline />;
}

export default ExperienceTimeline;
