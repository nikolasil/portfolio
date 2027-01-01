'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  Box,
  Button,
  Chip,
  ButtonBase,
  Collapse,
  Paper,
  Stack,
  Typography,
  Badge,
  IconButton,
  Grid,
  alpha,
  useTheme,
  Switch,
  FormControlLabel,
  TextField,
  InputAdornment,
  Fab,
  Zoom,
  useScrollTrigger,
  Tooltip,
} from '@mui/material';
import LaunchIcon from '@mui/icons-material/Launch';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import GitHubIcon from '@mui/icons-material/GitHub';
import StarIcon from '@mui/icons-material/Star';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ComputerIcon from '@mui/icons-material/Computer';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { projectsData, type Project, type ProjectsData } from '@/data/projects';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ScrollTop() {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  };

  return (
    <Zoom in={trigger}>
      <Box
        onClick={handleClick}
        role="presentation"
        sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1000 }}
      >
        <Fab color="primary" size="small" aria-label="scroll back to top">
          <KeyboardArrowUpIcon />
        </Fab>
      </Box>
    </Zoom>
  );
}

const ProjectCard = ({ proj, index }: { proj: Project; index: number }) => {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        '@keyframes cardIn': {
          from: { opacity: 0, scale: '0.9' },
          to: { opacity: 1, scale: '1' },
        },
        '@media (prefers-reduced-motion: no-preference)': {
          // 'backwards' so the finished animation never overrides hover styles
          animation: `cardIn ${400 + index * 100}ms ease backwards`,
        },
        p: { xs: 2.5, sm: 3 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        border: `1px solid ${proj.important ? alpha(theme.palette.primary.main, 0.3) : theme.palette.divider}`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        background: proj.important
          ? `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
          : `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        '&:hover': {
          borderColor: theme.palette.primary.main,
          transform: { md: 'translateY(-4px)', xs: 'none' },
          boxShadow: `0 8px 20px ${alpha(theme.palette.common.black, 0.05)}`,
        },
      }}
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 2
        }}>
        <Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{
              mb: 1,
              alignItems: "center"
            }}>
            {proj.important && (
              <Chip
                icon={<StarIcon sx={{ fontSize: '12px !important' }} />}
                label="Featured"
                size="small"
                color="primary"
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  px: 0.5,
                }}
              />
            )}
            {proj.context && (
              <Chip
                icon={<SchoolIcon sx={{ fontSize: '12px !important' }} />}
                label="University"
                size="small"
                variant="outlined"
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  px: 0.5,
                }}
              />
            )}
          </Stack>
          <Typography
            variant="h6"
            component="h3"
            sx={{
              fontWeight: "800",
              lineHeight: 1.3,
              fontSize: { xs: '1.1rem', sm: '1.25rem' }
            }}>
            {proj.title}
          </Typography>
          {proj.context && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                display: 'block',
                mt: 0.5,
                fontWeight: 600
              }}>
              {proj.context}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} sx={{
          alignItems: "center"
        }}>
          {proj.liveUrl && (
            <Tooltip title="Live Preview Available">
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#4caf50',
                  boxShadow: `0 0 0 0 ${alpha('#4caf50', 0.7)}`,
                  animation: 'pulse 2s infinite',
                  '@media (prefers-reduced-motion: reduce)': {
                    animation: 'none',
                  },
                  '@keyframes pulse': {
                    '0%': { boxShadow: `0 0 0 0 ${alpha('#4caf50', 0.7)}` },
                    '70%': { boxShadow: `0 0 0 6px ${alpha('#4caf50', 0)}` },
                    '100%': { boxShadow: `0 0 0 0 ${alpha('#4caf50', 0)}` },
                  },
                }}
              />
            </Tooltip>
          )}
          {proj.githubUrl?.includes('github') && (
            <GitHubIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
          )}
        </Stack>
      </Stack>

      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          mb: 'auto',
          minHeight: '60px'
        }}>
        {proj.desc}
      </Typography>

      <Box sx={{ mt: 3 }}>
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{
            flexWrap: "wrap",
            mb: 2
          }}>
          {proj.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              variant="outlined"
              sx={{
                fontSize: '0.65rem',
                height: 20,
                borderColor: alpha(theme.palette.primary.main, 0.2),
                bgcolor: alpha(theme.palette.primary.main, 0.03),
              }}
            />
          ))}
        </Stack>

        <Stack direction="row" spacing={1.5}>
          {proj.githubUrl && (
            <Button
              fullWidth
              href={proj.githubUrl}
              target="_blank"
              rel="noopener"
              aria-label={`Source: ${proj.title} (opens in new tab)`}
              variant="outlined"
              size="small"
              startIcon={<GitHubIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 'bold',
                py: 1,
                borderColor: alpha(theme.palette.divider, 0.8),
                color: 'text.primary',
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  bgcolor: alpha(theme.palette.primary.main, 0.02),
                },
              }}
            >
              Source
            </Button>
          )}
          {proj.liveUrl && (
            <Button
              fullWidth
              href={proj.liveUrl}
              target="_blank"
              rel="noopener"
              aria-label={`Live Demo: ${proj.title} (opens in new tab)`}
              variant="contained"
              size="small"
              disableElevation
              startIcon={<VisibilityIcon sx={{ fontSize: 16 }} />}
              endIcon={<LaunchIcon sx={{ fontSize: 14 }} />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 'bold',
                py: 1,
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              }}
            >
              Live Demo
            </Button>
          )}
        </Stack>
      </Box>
    </Paper>
  );
};

const PortfolioSection = () => {
  const theme = useTheme();
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [selectedTags, setselectedTags] = useState<string[]>([]);
  const [showImportantOnly, setShowImportantOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(
    Object.keys(projectsData)[0],
  );
  const filterBarRef = useRef<HTMLDivElement>(null);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    Object.values(projectsData).forEach((projects) => {
      projects.forEach((proj) => proj.tags.forEach((t) => tagSet.add(t)));
    });
    return Array.from(tagSet).sort();
  }, []);

  const filteredProjectsData = useMemo(() => {
    const filtered: ProjectsData = {};
    const query = searchQuery.toLowerCase();
    if (query.length == 1) return projectsData;

    Object.entries(projectsData).forEach(([key, projects]) => {
      const matches = projects.filter((proj) => {
        const matchesTag =
          selectedTags.length === 0 ||
          selectedTags.every((t) => proj.tags.includes(t));
        const matchesImportance = !showImportantOnly || proj.important;
        const matchesSearch =
          proj.title.toLowerCase().includes(query) ||
          proj.desc.toLowerCase().includes(query);

        return matchesTag && matchesImportance && matchesSearch;
      });
      if (matches.length > 0) filtered[key] = matches;
    });
    return filtered;
  }, [selectedTags, showImportantOnly, searchQuery]);

  const goToCategory = (key: string) => {
    setActiveCategory(key);
    const heading = document.getElementById(`${key}-heading`);
    const bar = filterBarRef.current;
    if (!heading) return;
    if (bar) {
      // Measured on click because the bar grows when the tag panel is open
      const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
      heading.style.scrollMarginTop = `${stickyTop + bar.offsetHeight + 16}px`;
    }
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
      block: 'start',
    });
  };

  const availableTags = useMemo(() => {
    const available = new Set<string>();
    const allProjects = Object.values(projectsData).flat();

    allTags.forEach((tag) => {
      if (selectedTags.includes(tag)) {
        available.add(tag);
        return;
      }
      const potentialSelection = [...selectedTags, tag];
      const hasResults = allProjects.some(
        (proj) =>
          potentialSelection.every((t) => proj.tags.includes(t)) &&
          (!showImportantOnly || proj.important),
      );
      if (hasResults) available.add(tag);
    });
    return available;
  }, [allTags, selectedTags, showImportantOnly]);

  const toggleTag = (tag: string) => {
    setselectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  return (
    <Box
      sx={{
        py: 4,
        px: { xs: 2, sm: 4, md: 8 },
        maxWidth: '1400px',
        margin: '0 auto',
        overflowX: 'clip',
      }}
    >
      <Stack
        sx={{
          alignItems: "center",
          mb: 6
        }}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
            justifyContent: "center",
            mb: 4
          }}>
          <ComputerIcon sx={{ fontSize: '2rem' }} color="primary" />
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: "900",
              letterSpacing: "-0.02em",
              fontSize: "2rem"
            }}>
            Portfolio
          </Typography>
        </Stack>
        <Typography
          variant="subtitle1"
          component="p"
          sx={{
            color: "text.secondary",
            textAlign: "center",
            maxWidth: 600,
            px: 2
          }}>
          A collection of my work ranging from Low-Level Systems in C to Modern
          AI Applications.
        </Typography>
      </Stack>

      <Paper
        ref={filterBarRef}
        elevation={0}
        sx={{
          p: 2,
          mb: 4,
          borderRadius: { xs: 3, md: 4 },
          border: `1px solid ${theme.palette.divider}`,
          position: 'sticky',
          top: { xs: 72, md: 80 },
          zIndex: 10,
          backdropFilter: 'blur(10px)',
          bgcolor: alpha(theme.palette.background.paper, 0.8),
        }}
      >
        <Grid container spacing={1.5} sx={{
          alignItems: "center"
        }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 10 },
                },
                htmlInput: { 'aria-label': 'Search projects' },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                justifyContent: { xs: 'space-between', md: 'flex-end' },
                alignItems: "center"
              }}>
              <Badge badgeContent={selectedTags.length} color="primary">
                <Button
                  variant={filtersVisible ? 'contained' : 'outlined'}
                  startIcon={<FilterAltIcon />}
                  onClick={() => setFiltersVisible(!filtersVisible)}
                  aria-expanded={filtersVisible}
                  aria-controls="project-tag-filters"
                  sx={{
                    borderRadius: 10,
                    px: { xs: 2, md: 3 },
                    fontSize: { xs: '0.8rem', md: '0.875rem' },
                  }}
                >
                  Tags
                </Button>
              </Badge>
              <FormControlLabel
                sx={{ mr: 0 }}
                control={
                  <Switch
                    size="small"
                    checked={showImportantOnly}
                    onChange={(e) => setShowImportantOnly(e.target.checked)}
                  />
                }
                label={
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: "700",
                      fontSize: '0.8rem'
                    }}>
                    Featured
                  </Typography>
                }
              />
              {(selectedTags.length > 0 ||
                searchQuery ||
                showImportantOnly) && (
                <Tooltip title="Clear All Filters">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setselectedTags([]);
                      setSearchQuery('');
                      setShowImportantOnly(false);
                    }}
                    color="error"
                  >
                    <ClearAllIcon />
                  </IconButton>
                </Tooltip>
              )}
              {!(
                selectedTags.length > 0 ||
                searchQuery ||
                showImportantOnly
              ) && (
                <IconButton
                  size="small"
                  onClick={() => {
                    setselectedTags([]);
                    setSearchQuery('');
                    setShowImportantOnly(false);
                  }}
                  color="success"
                  disabled
                >
                  <ClearAllIcon />
                </IconButton>
              )}
            </Stack>
          </Grid>
        </Grid>
        <Collapse in={filtersVisible}>
          <Box
            id="project-tag-filters"
            sx={{
              // Keeps a long tag list reachable while the bar is sticky
              maxHeight: '40vh',
              overflowY: 'auto',
              pt: 2,
              mt: 2,
              borderTop: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{
                flexWrap: "wrap",
                justifyContent: "center"
              }}>
              {allTags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onClick={() => toggleTag(tag)}
                  aria-pressed={selectedTags.includes(tag)}
                  color={selectedTags.includes(tag) ? 'primary' : 'default'}
                  variant={selectedTags.includes(tag) ? 'filled' : 'outlined'}
                  disabled={
                    !availableTags.has(tag) && !selectedTags.includes(tag)
                  }
                  sx={{ borderRadius: 1, fontSize: '0.75rem' }}
                />
              ))}
            </Stack>
          </Box>
        </Collapse>
      </Paper>

      <Box
        component="nav"
        aria-label="Project categories"
        sx={{ mb: 4, width: '100%', overflowX: 'auto' }}
      >
        <Box sx={{ display: 'flex', width: 'max-content', mx: 'auto' }}>
          {Object.keys(projectsData).map((key) => {
            const categoryName = projectsData[key][0].catShort;
            const count = filteredProjectsData[key]?.length ?? 0;
            const active = key === activeCategory;

            return (
              <ButtonBase
                key={key}
                disabled={count === 0}
                aria-current={active ? 'true' : undefined}
                onClick={() => goToCategory(key)}
                sx={{
                  typography: 'button',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  minHeight: 48,
                  px: 2,
                  whiteSpace: 'nowrap',
                  color: active ? 'primary.main' : 'text.secondary',
                  borderBottom: '3px solid',
                  borderColor: active ? 'primary.main' : 'transparent',
                  '&.Mui-disabled': { color: 'text.disabled' },
                  '&.Mui-focusVisible': { bgcolor: 'action.focus' },
                }}
              >
                {`${categoryName} (${count})`}
              </ButtonBase>
            );
          })}
        </Box>
      </Box>

      {Object.entries(filteredProjectsData).map(([key, projects]) => (
        <Box key={key} id={key} sx={{ mb: 10 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 4,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              gap: 1,
            }}
          >
            <Typography
              id={`${key}-heading`}
              tabIndex={-1}
              variant="h5"
              component="h2"
              sx={{
                fontWeight: "800",
                scrollMarginTop: { xs: 210, md: 170 },
                whiteSpace: { xs: 'normal', sm: 'nowrap' },
                fontSize: { xs: '1.25rem', sm: '1.5rem' },
                display: 'flex',
                alignItems: 'center'
              }}>
              {projects[0].cat}
              <Chip
                label={projects.length}
                size="small"
                sx={{
                  ml: 2,
                  fontWeight: 'bold',
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                }}
              />
            </Typography>
            <Box
              sx={{
                height: '1px',
                flexGrow: 1,
                bgcolor: 'divider',
                minWidth: { xs: '100%', sm: 'auto' },
              }}
            />
          </Box>
          <Grid container spacing={3}>
            {projects.map((proj, pIdx) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={proj.id}>
                <ProjectCard proj={proj} index={pIdx} />
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
      <ScrollTop />
    </Box>
  );
};

export default PortfolioSection;
