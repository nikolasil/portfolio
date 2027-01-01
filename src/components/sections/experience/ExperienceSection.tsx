'use client';

import React from 'react';
import {
  Box,
  Typography,
  Stack,
  Paper,
  useTheme,
  Divider,
  alpha,
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';

// Simplified types for cleaner logic
export type Role = {
  title: string;
  date: string;
};

export type ExperienceEntry = {
  company: string;
  location: string;
  dateRange: string;
  roles: Role[];
  details: string[];
};

const experienceData: ExperienceEntry[] = [
  {
    company: 'The Walt Disney Company',
    location: 'New York, NY',
    dateRange: '06/2026 – Present',
    roles: [{ title: 'Software Engineer 2', date: '06/2026 – Present' }],
    details: [
      'Work on the Live Pipeline team, building the live streaming pipeline behind Disney+, Hulu and ESPN+.',
      'Develop services in Go and C++ that deliver live video over MPEG-DASH and HLS.',
      'Focus on scalability and availability, so that streams hold up during the largest live events, including the Super Bowl.',
    ],
  },
  {
    company: 'TÜV AUSTRIA',
    location: 'Athens, Greece',
    dateRange: '06/2024 – 11/2025',
    roles: [{ title: 'Senior Software Engineer', date: '06/2024 – 11/2025' }],
    details: [
      'Collaborated in an agile engineering team to design and build a scalable client portal, enabling users to securely access and manage their data in a distributed environment.',
      'Accelerated platform evolution by integrating multiple tools and services into a unified ecosystem, applying system design principles such as modularization, API standardization and clear service boundaries.',
      'Drove architectural discussions and feature planning, ensuring solutions followed distributed system best practices, used effective design patterns and scaled horizontally to support an 80% traffic surge.',
      'Delivered end-to-end technical ownership across frontend and backend systems using JavaScript and Java Spring Boot, leveraging caching layers (Redis/in-memory caches) to make API responses 45% faster and improve system responsiveness.',
      'Addressed complex technical challenges through performance tuning, dependency refactoring and iterative improvements.',
      'Deployed services using Docker to ensure consistent and portable runtime environments.',
      'Developed robust ETL pipelines using Python and FastAPI, optimizing distributed data extraction, transformation and loading workflows to make processing 70% faster and improve data consistency and reliability across systems.',
    ],
  },
  {
    company: 'Agile Actors',
    location: 'Athens, Greece',
    dateRange: '02/2022 – 06/2024',
    roles: [
      { title: 'Medior Software Engineer', date: '12/2022 – 06/2024' },
      { title: 'Junior Software Engineer', date: '02/2022 – 12/2022' },
    ],
    details: [
      'Led the migration from a monolithic system to a distributed microservice architecture, improving uptime by 40% and significantly improving scalability, reliability and maintainability.',
      'Designed and implemented system design components, including caching strategies with Redis and fault-tolerant services.',
      'Built a distributed web-crawler service for large-scale data enrichment, integrated into an event-driven architecture using Kafka, processing 5M+ messages monthly.',
      'Optimized Spring Boot services with multithreading and custom thread pools to increase throughput by 40% and improve performance.',
      'Developed CI/CD pipelines using Jenkins and Docker and strengthened backend quality through unit testing with Spock.',
    ],
  },
];

const ExperienceSection = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: 4,
        px: { xs: 2, sm: 4, md: 10 },
        maxWidth: '1000px',
        margin: '0 auto',
      }}
    >
      {/* Header with Title and Summary */}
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
          <WorkIcon sx={{ fontSize: '2rem' }} color="primary" />
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: "900",
              letterSpacing: "-0.02em",
              fontSize: "2rem"
            }}>
            Experience
          </Typography>
        </Stack>

        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            textAlign: "center",
            maxWidth: '700px',
            lineHeight: 1.6
          }}>
          Software Engineer working on live video streaming at Disney, with
          extensive experience in architecting distributed systems, migrating
          monoliths to microservices, and delivering high-performance backend
          solutions across various industries.
        </Typography>
      </Stack>

      <Stack spacing={4}>
        {experienceData.map((exp, idx) => (
            <Paper
              key={exp.company}
              elevation={0}
              sx={{
                '@keyframes entryIn': {
                  from: { opacity: 0, transform: 'scale(0.9)' },
                  to: { opacity: 1, transform: 'none' },
                },
                '@media (prefers-reduced-motion: no-preference)': {
                  animation: `entryIn ${500 + idx * 200}ms ease backwards`,
                },
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                border: `1px solid ${theme.palette.divider}`,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '6px',
                  height: '100%',
                  bgcolor: 'primary.main',
                },
              }}
            >
              {/* Company Header */}
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { md: 'center' },
                  mb: 3
                }}>
                <Box>
                  <Stack direction="row" spacing={1} sx={{
                    alignItems: "center"
                  }}>
                    <BusinessIcon color="primary" fontSize="small" />
                    <Typography variant="h5" component="h2" sx={{
                      fontWeight: "800"
                    }}>
                      {exp.company}
                    </Typography>
                  </Stack>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: "center",
                      color: 'text.secondary',
                      mt: 0.5
                    }}>
                    <LocationOnIcon sx={{ fontSize: 16 }} />
                    <Typography variant="body2">{exp.location}</Typography>
                  </Stack>
                </Box>
                <Typography
                  variant="subtitle2"
                  component="p"
                  sx={{
                    fontWeight: "bold",
                    color: 'primary.main',
                    mt: { xs: 1, md: 0 },
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    px: 2,
                    py: 0.5,
                    borderRadius: 10
                  }}>
                  {exp.dateRange}
                </Typography>
              </Stack>

              {/* Roles Timeline */}
              <Box sx={{ mb: 3, pl: 1 }}>
                {exp.roles.map((role, rIdx) => (
                  <Box
                    key={rIdx}
                    sx={{
                      position: 'relative',
                      pl: 3,
                      pb: rIdx === exp.roles.length - 1 ? 0 : 2,
                    }}
                  >
                    {exp.roles.length > 1 && rIdx !== exp.roles.length - 1 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          left: '7px',
                          top: '20px',
                          bottom: 0,
                          width: '2px',
                          bgcolor: 'divider',
                        }}
                      />
                    )}
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        top: '6px',
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: 'primary.main',
                        bgcolor: 'background.paper',
                      }}
                    />

                    <Typography
                      variant="subtitle1"
                      component="h3"
                      sx={{
                        fontWeight: "bold",
                        lineHeight: 1.2
                      }}>
                      {role.title}
                    </Typography>
                    <Typography variant="caption" sx={{
                      color: "text.secondary"
                    }}>
                      {role.date}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* Work Details */}
              <Box
                component="ul"
                sx={{ pl: 2, m: 0, '& li': { mb: 1.5, color: 'text.primary' } }}
              >
                {exp.details.map((detail, i) => (
                  <Box component="li" key={i}>
                    <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                      {detail}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default ExperienceSection;
