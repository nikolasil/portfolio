'use client';

import { usePathname } from 'next/navigation';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
// UI Imports
import {
  IconButton,
  Tooltip,
  Paper,
  Typography,
  Divider,
  Box,
  Fade,
} from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  createStar,
  startStarfield,
  type InteractionMode,
  type StarfieldState,
} from './starfield/engine';
import { useAnimationPaused } from './starfield/useAnimationPaused';

// --- Icons ---
const IconAttract = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3v12" />
    <path d="M18 3v12" />
    <path d="M3 9l3 3 3-3" />
    <path d="M15 9l3 3 3-3" />
  </svg>
);
const IconRepulse = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 15v-6" />
    <path d="M18 15v-6" />
    <path d="M3 15l3-3 3 3" />
    <path d="M15 15l3-3 3 3" />
  </svg>
);
const IconNone = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);
const IconPlus = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconMinus = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconSettings = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);
const IconClose = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconMeteor = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 22l1-1" />
    <path d="M5 19l1-1" />
    <path d="M8 16l1-1" />
    <circle cx="17" cy="7" r="5" />
    <path d="M12 12l2.5 2.5" />
  </svg>
);

interface StarDotsBackgroundProps {
  starCount?: number;
  maxSpeed?: number;
  twinkle?: boolean;
  connectDistance?: number;
  shootingStarFrequency?: number;
  initialInteractionMode?: InteractionMode;
  starColor?: string;
  bgColor?: string;
  showControls?: boolean;
}

const MIN_STARS = 200;
const MAX_STARS = 600;
const STEP_STARS = 20;

const StarDotsBackground = React.memo(
  ({
    starCount = 360,
    maxSpeed = 0.8,
    twinkle = true,
    connectDistance = 160,
    shootingStarFrequency = 0.005,
    initialInteractionMode = 'repulse',
    starColor,
    bgColor,
    showControls = true,
  }: StarDotsBackgroundProps) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const pathname = usePathname();
    const isHomePage = pathname === '/';
    const finalMaxSpeed = isMobile ? maxSpeed / 2 : maxSpeed;
    const isDark = theme.palette.mode === 'dark';
    const finalRgb = starColor || (isDark ? '200, 220, 255' : '60, 60, 80');
    const finalBg = bgColor || (isDark ? '#050508' : '#f0f2f5');
    const mobileQuery = theme.breakpoints.down('md').replace('@media ', '');

    const [mode, setMode] = useState<InteractionMode>(initialInteractionMode);
    // null until the user changes the count with the controls
    const [customCount, setCustomCount] = useState<number | null>(null);
    const displayCount = customCount ?? starCount;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [paused, setPaused] = useAnimationPaused();

    const modeRef = useRef(mode);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const redrawRef = useRef<() => void>(() => {});
    const stateRef = useRef<StarfieldState>({
      stars: [],
      shootingStars: [],
      mouse: { x: -1000, y: -1000, clickBurst: false },
      w: 0,
      h: 0,
      clock: 0,
      seededMobile: null,
    });

    useEffect(() => {
      modeRef.current = mode;
    }, [mode]);

    const handleAdjustStars = useCallback(
      (amount: number) => {
        const state = stateRef.current;
        const currentLen = state.stars.length;
        const newLen = Math.min(
          MAX_STARS,
          Math.max(MIN_STARS, currentLen + amount),
        );
        if (newLen === currentLen) return;

        if (newLen > currentLen) {
          for (let i = currentLen; i < newLen; i++) {
            state.stars.push(createStar(state.w, state.h, finalMaxSpeed));
          }
        } else {
          state.stars.splice(newLen);
        }
        setCustomCount(newLen);
        redrawRef.current();
      },
      [finalMaxSpeed],
    );

    const handleSpawnMeteor = useCallback(() => {
      const state = stateRef.current;
      state.shootingStars.push({
        x: Math.random() * state.w,
        y: -50,
        len: Math.random() * 150 + 100,
        speed: Math.random() * 15 + 12,
        size: Math.random() * 2 + 1,
        color: finalRgb,
      });
    }, [finalRgb]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const starfield = startStarfield(canvas, {
        state: stateRef.current,
        getMode: () => modeRef.current,
        mobileQuery,
        paused,
        rgb: finalRgb,
        background: finalBg,
        starCount,
        maxSpeed,
        connectDistance,
        twinkle,
        shootingStarFrequency,
        onReseed: () => setCustomCount(null),
      });
      if (!starfield) return;
      redrawRef.current = starfield.redraw;
      return () => {
        redrawRef.current = () => {};
        starfield.stop();
      };
    }, [
      mobileQuery,
      paused,
      finalRgb,
      finalBg,
      starCount,
      maxSpeed,
      connectDistance,
      twinkle,
      shootingStarFrequency,
    ]);

    const pauseLabel = paused
      ? 'Play background animation'
      : 'Pause background animation';

    return (
      <>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: -1,
            pointerEvents: 'none',
            background: finalBg,
          }}
        />

        {/* Kept in the bottom-left corner, clear of the other fixed controls */}
        <Tooltip title={pauseLabel} placement="right">
          <IconButton
            aria-label={pauseLabel}
            onClick={() => setPaused(!paused)}
            sx={{
              position: 'fixed',
              bottom: 4,
              left: { xs: 2, md: 8 },
              zIndex: 21,
              width: { xs: 24, md: 32 },
              height: { xs: 24, md: 32 },
              p: 0,
              color: 'text.primary',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              opacity: 0.6,
              '&:hover, &.Mui-focusVisible': {
                opacity: 1,
                bgcolor: 'background.paper',
              },
              '& svg': { fontSize: { xs: 16, md: 20 } },
            }}
          >
            {paused ? <PlayArrowIcon /> : <PauseIcon />}
          </IconButton>
        </Tooltip>

        {!isMobile && showControls && isHomePage && (
          <>
            {/* Tip, shown alongside the open controls */}
            <Fade in={isMenuOpen} timeout={600} mountOnEnter unmountOnExit>
              <Paper
                elevation={12}
                sx={{
                  position: 'fixed',
                  bottom: 90,
                  right: 24,
                  zIndex: 22,
                  padding: '16px 20px',
                  borderRadius: '16px',
                  maxWidth: 220,
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.primary.main}44`,
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -8,
                    right: 20,
                    width: 16,
                    height: 16,
                    bgcolor: 'inherit',
                    transform: 'rotate(45deg)',
                    borderRight: `1px solid ${theme.palette.primary.main}44`,
                    borderBottom: `1px solid ${theme.palette.primary.main}44`,
                  },
                }}
              >
                <Typography
                  variant="subtitle2"
                  component="p"
                  gutterBottom
                  sx={{
                    fontWeight: 700
                  }}
                >
                  Interactive Stars! ✨
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    opacity: 0.8
                  }}>
                  Use these controls to change star density, gravity modes, or
                  spawn meteors.
                </Typography>
              </Paper>
            </Fade>

            <Tooltip
              title={isMenuOpen ? 'Close Controls' : 'Configure Stars'}
              placement="left"
            >
              <IconButton
                onClick={() => setIsMenuOpen((prev) => !prev)}
                sx={{
                  position: 'fixed',
                  bottom: 24,
                  right: 24,
                  zIndex: 21,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(0,0,0,0.05)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid',
                  borderColor:
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(0,0,0,0.1)',
                  color: theme.palette.text.primary,
                  transition: 'all 0.3s ease',
                  opacity: 0.6,
                  '&:hover': {
                    opacity: 1,
                    transform: 'scale(1.1) rotate(90deg)',
                  },
                }}
              >
                {isMenuOpen ? <IconClose /> : <IconSettings />}
              </IconButton>
            </Tooltip>

            <Fade in={isMenuOpen} mountOnEnter unmountOnExit>
              <Paper
                elevation={6}
                sx={{
                  position: 'fixed',
                  bottom: 32,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 20,
                  padding: '8px 24px',
                  borderRadius: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  backdropFilter: 'blur(16px) saturate(180%)',
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'rgba(20, 20, 35, 0.4)'
                      : 'rgba(255, 255, 255, 0.4)',
                  border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.3)'}`,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5
                  }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      opacity: 0.6,
                      fontSize: '0.65rem',
                      mr: 0.5,
                      letterSpacing: 1,
                    }}
                  >
                    MODE
                  </Typography>
                  <Tooltip title="Attract" arrow>
                    <IconButton
                      size="small"
                      onClick={() => setMode('attract')}
                      sx={{
                        color:
                          mode === 'attract'
                            ? theme.palette.primary.main
                            : 'inherit',
                        opacity: mode === 'attract' ? 1 : 0.5,
                        transition: 'all 0.2s',
                      }}
                    >
                      <IconAttract />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Repulse" arrow>
                    <IconButton
                      size="small"
                      onClick={() => setMode('repulse')}
                      sx={{
                        color:
                          mode === 'repulse'
                            ? theme.palette.secondary.main
                            : 'inherit',
                        opacity: mode === 'repulse' ? 1 : 0.5,
                        transition: 'all 0.2s',
                      }}
                    >
                      <IconRepulse />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="None" arrow>
                    <IconButton
                      size="small"
                      onClick={() => setMode('none')}
                      sx={{
                        opacity: mode === 'none' ? 1 : 0.5,
                        transition: 'all 0.2s',
                      }}
                    >
                      <IconNone />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ mx: 1, borderColor: 'rgba(150,150,150,0.3)' }}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5
                  }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      opacity: 0.6,
                      fontSize: '0.65rem',
                      mr: 0.5,
                      letterSpacing: 1,
                    }}
                  >
                    STARS
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label="Fewer stars"
                    onClick={() => handleAdjustStars(-STEP_STARS)}
                    disabled={displayCount <= MIN_STARS}
                    sx={{ opacity: displayCount <= MIN_STARS ? 0.3 : 0.7 }}
                  >
                    <IconMinus />
                  </IconButton>
                  <Typography
                    variant="body2"
                    sx={{
                      minWidth: 40,
                      textAlign: 'center',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                    }}
                  >
                    {displayCount}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label="More stars"
                    onClick={() => handleAdjustStars(STEP_STARS)}
                    disabled={displayCount >= MAX_STARS}
                    sx={{ opacity: displayCount >= MAX_STARS ? 0.3 : 0.7 }}
                  >
                    <IconPlus />
                  </IconButton>
                </Box>
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ mx: 1, borderColor: 'rgba(150,150,150,0.3)' }}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5
                  }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      opacity: 0.6,
                      fontSize: '0.65rem',
                      mr: 0.5,
                      letterSpacing: 1,
                    }}
                  >
                    SPAWN
                  </Typography>
                  <Tooltip title="Spawn Meteor" arrow>
                    <IconButton
                      size="small"
                      aria-label="Spawn Meteor"
                      onClick={handleSpawnMeteor}
                      sx={{
                        opacity: 0.7,
                        '&:hover': {
                          opacity: 1,
                          color: theme.palette.warning.main,
                        },
                      }}
                    >
                      <IconMeteor />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Paper>
            </Fade>
          </>
        )}
      </>
    );
  },
);

StarDotsBackground.displayName = 'StarDotsBackground';
export default StarDotsBackground;
