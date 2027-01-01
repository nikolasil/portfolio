'use client';

import React from 'react';
import {
  Box,
  Typography,
  Stack,
  Paper,
  useTheme,
  Chip,
  Divider,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SchoolIcon from '@mui/icons-material/School';

const educationData = [
  {
    title: 'National and Kapodistrian University of Athens',
    subtitle: 'BSc in Computer Science',
    department: 'Department of Informatics and Telecommunications',
    date: '09/2018 – 02/2023',
    grade: '7.36/10 (~3.0 GPA)',
    skills: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'React'],
    details: [
      'Data Structures, Algorithms & Problem Solving',
      'Artificial Intelligence & Machine Learning',
      'Multithreading & Shared Memory',
      'Computer Networks',
    ],
  },
  {
    title: 'High School',
    subtitle: 'Science Direction',
    date: '2016 – 2018',
    details: ['General studies with a science focus.'],
  },
];

const EducationItem = ({
  edu,
  index,
}: {
  edu: (typeof educationData)[0];
  index: number;
}) => {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        '@keyframes educationIn': {
          from: { opacity: 0, scale: '0.9' },
          to: { opacity: 1, scale: '1' },
        },
        '@media (prefers-reduced-motion: no-preference)': {
          animation: `educationIn ${500 + index * 200}ms ease backwards`,
        },
        p: { xs: 3, md: 4 },
        borderRadius: 4,
        border: `1px solid ${theme.palette.divider}`,
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: "flex-start"
        }}>
        <Box>
          <Typography
            variant="h5"
            component="h2"
            gutterBottom
            sx={{
              fontWeight: "800",
              color: "primary.main",
              fontSize: "1.3rem"
            }}>
            {edu.title}
          </Typography>
          <Typography variant="subtitle1" component="p" sx={{
            fontWeight: "600"
          }}>
            {edu.subtitle}
          </Typography>
          {edu.department && (
            <Typography variant="body2" sx={{
              color: "text.secondary"
            }}>
              {edu.department}
            </Typography>
          )}
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            color: 'text.secondary',
            minWidth: 'fit-content'
          }}>
          <CalendarTodayIcon fontSize="small" />
          <Typography variant="caption" sx={{
            fontWeight: "bold"
          }}>
            {edu.date}
          </Typography>
        </Stack>
      </Stack>

      <Divider sx={{ my: 2 }} />

      {edu.grade && (
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold' }}>
          Grade:{' '}
          <Box component="span" sx={{
            color: "primary.main"
          }}>
            {edu.grade}
          </Box>
        </Typography>
      )}

      {edu.skills && (
        <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {edu.skills.map((skill) => (
            <Chip
              key={skill}
              label={skill}
              size="small"
              variant="outlined"
              sx={{ borderRadius: 1 }}
            />
          ))}
        </Box>
      )}

      <Box component="ul" sx={{ pl: 2, m: 0, '& li': { mb: 0.5 } }}>
        {edu.details.map((detail, i) => (
          <Box component="li" key={i}>
            <Typography variant="body2" sx={{
              color: "text.secondary"
            }}>
              {detail}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

const EducationSection = () => {
  return (
    <Box
      sx={{
        py: 4,
        px: { xs: 2, sm: 4, md: 10 },
        maxWidth: '1000px',
        margin: '0 auto',
      }}
    >
      <Stack
        direction="column"
        spacing={2}
        sx={{
          alignItems: "center",
          justifyContent: "center",
          mb: 8
        }}>
        <Stack direction="row" spacing={2} sx={{
          alignItems: "center"
        }}>
          <SchoolIcon sx={{ fontSize: '2rem' }} color="primary" />
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: "900",
              letterSpacing: "-0.02em",
              fontSize: "2rem"
            }}>
            Education
          </Typography>
        </Stack>

        {/* Added Education Summary */}
        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            textAlign: "center",
            maxWidth: '600px',
            lineHeight: 1.6
          }}>
          A solid academic foundation in Computer Science with a focus on
          software engineering, algorithmic problem solving, and modern web
          technologies.
        </Typography>
      </Stack>

      <Stack spacing={4} sx={{
        position: "relative"
      }}>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            left: -24,
            top: 0,
            bottom: 0,
            width: '2px',
            bgcolor: 'divider',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: -4,
              width: 10,
              height: 10,
              borderRadius: '50%',
              bgcolor: 'primary.main',
            },
          }}
        />

        {educationData.map((edu, idx) => (
          <EducationItem key={idx} edu={edu} index={idx} />
        ))}
      </Stack>
    </Box>
  );
};

export default EducationSection;
