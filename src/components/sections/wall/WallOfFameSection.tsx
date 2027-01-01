'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import {
  Box,
  Typography,
  Paper,
  useTheme,
  Grow,
  Stack,
  alpha,
  TextField,
  Button,
  CircularProgress,
  Avatar,
  Container,
  Snackbar,
  Alert,
  LinearProgress,
  ButtonBase,
  useMediaQuery,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import CheckIcon from '@mui/icons-material/Check';
import TimerIcon from '@mui/icons-material/Timer';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PushPinIcon from '@mui/icons-material/PushPin';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';

const EMOJIS = [
  '🔥',
  '💻',
  '🎨',
  '✨',
  '🤘',
  '🚀',
  '🍕',
  '❤️',
  '💡',
  '⚡',
  '🧠',
  '👾',
];
const EMOJI_NAMES = [
  'Fire',
  'Laptop',
  'Artist palette',
  'Sparkles',
  'Rock on',
  'Rocket',
  'Pizza',
  'Heart',
  'Light bulb',
  'Lightning',
  'Brain',
  'Alien monster',
];
const COLORS = [
  '#FF4D4D', // Red
  '#FF9F43', // Orange
  '#FECA57', // Yellow
  '#1DD1A1', // Green
  '#48DBFB', // Light Blue
  '#5F27CD', // Purple
  '#F368E0', // Pink
];
const COLOR_NAMES = [
  'Red',
  'Orange',
  'Yellow',
  'Green',
  'Light blue',
  'Purple',
  'Pink',
];
const FALLBACK_COLOR = '#61dafb';

interface Entry {
  id: string;
  name: string;
  message: string;
  emoji: string;
  color: string;
  timestamp: number;
}

// Stored entries are not trusted: a bad field must never crash the page
const toEntry = (raw: unknown, idx: number): Entry | null => {
  if (!raw || typeof raw !== 'object') return null;
  const { id, name, message, emoji, color, timestamp } = raw as Record<
    string,
    unknown
  >;
  return {
    id: typeof id === 'string' && id ? id : `entry-${idx}`,
    name: typeof name === 'string' ? name : 'Anonymous',
    message: typeof message === 'string' ? message : '',
    emoji: typeof emoji === 'string' ? emoji : '🔥',
    color:
      typeof color === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)
        ? color
        : FALLBACK_COLOR,
    timestamp: typeof timestamp === 'number' ? timestamp : 0,
  };
};

const fieldLabelSx = {
  ml: 1,
  mb: 1,
  display: 'block',
  color: 'text.secondary',
};

const subscribeNoop = () => () => {};

const getRotation = (id: string) => {
  if (!id) return 0;
  const num = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (num % 6) - 3;
};

const WallOfFameSection = () => {
  const theme = useTheme();
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🔥');
  const [selectedColor, setSelectedColor] = useState(COLORS[5]);
  // false during server rendering and hydration, true afterwards
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [accordionExpanded, setAccordionExpanded] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [initialCooldown, setInitialCooldown] = useState<number>(0);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(
      () => setCooldownSeconds(cooldownSeconds - 1),
      1000,
    );
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/wall')
      .then(async (res) => {
        const data: unknown = await res.json();
        if (!res.ok || !Array.isArray(data)) throw new Error('Bad response');
        if (cancelled) return;
        const loaded = data.map(toEntry).filter((e) => e !== null);
        // Keep anything posted while the list was still loading
        setEntries((prev) => [
          ...prev.filter((p) => !loaded.some((l) => l.id === p.id)),
          ...loaded,
        ]);
      })
      .catch((e) => {
        console.error(e);
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setLoading(true);
    setLoadError(false);
    setReloadKey((key) => key + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage || submitting || cooldownSeconds > 0)
      return;
    setSubmitting(true);
    setErrorMsg(null);

    const post = {
      name: trimmedName,
      message: trimmedMessage,
      emoji: selectedEmoji,
      color: selectedColor,
    };
    const tmpId = `tmp_${Date.now()}`;
    setEntries((prev) => [
      { ...post, id: tmpId, timestamp: Date.now() },
      ...prev,
    ]);
    const rollBack = () =>
      setEntries((prev) => prev.filter((entry) => entry.id !== tmpId));

    try {
      const res = await fetch('/api/wall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(post),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        rollBack();
        const error =
          typeof data?.error === 'string'
            ? data.error
            : 'Failed to post message.';
        if (res.status === 429) {
          const secondsMatch = error.match(/(\d+)/);
          const seconds = secondsMatch ? parseInt(secondsMatch[0], 10) : 5;
          setCooldownSeconds(seconds);
          setInitialCooldown(seconds);
        }
        setErrorMsg(error);
        return;
      }

      const saved = toEntry(data, 0);
      if (saved) {
        setEntries((prev) =>
          prev.map((entry) => (entry.id === tmpId ? saved : entry)),
        );
      }
      setName('');
      setMessage('');
      setAccordionExpanded(false);
      setSuccessMsg('Thank you for adding a post to the wall!');
      scrollAnchorRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    } catch {
      rollBack();
      setErrorMsg('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const buttonTextColor = selectedColor === '#5F27CD' ? '#fff' : '#000';

  return (
    <Box
      sx={{
        py: 4,
        px: { xs: 2, sm: 4, md: 10 },
        minHeight: '100vh',
        position: 'relative',
        backgroundImage: `radial-gradient(${alpha(theme.palette.text.primary, 0.1)} 1px, transparent 1px)`,
        backgroundSize: '30px 30px',
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack
          direction="column"
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "center",
            mb: 6
          }}>
          <Stack
            direction="row"
            spacing={2}
            sx={{
              alignItems: "center",
              justifyContent: "center",
              mb: 8
            }}>
            <RocketLaunchIcon sx={{ fontSize: '2rem' }} color="primary" />
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: "900",
                letterSpacing: "-0.02em",
                fontSize: "2rem"
              }}>
              Wall of Fame
            </Typography>
          </Stack>

          <Typography
            variant="h6"
            sx={{
              color: "text.secondary",
              textAlign: "center",
              maxWidth: 600,
              fontWeight: 500,
              lineHeight: 1.6
            }}>
            Leave your mark on the digital wall. <br />
            Inspire, joke, or just say hello!
          </Typography>
        </Stack>

        {/* Accordion Submission Form */}
        <Accordion
          elevation={0}
          expanded={accordionExpanded}
          onChange={(_, expanded) => setAccordionExpanded(expanded)}
          sx={{
            mb: { xs: 6, md: 8 },
            borderRadius: '24px !important',
            border: `1px solid ${theme.palette.divider}`,
            background: alpha(theme.palette.background.paper, 0.6),
            backdropFilter: 'blur(20px)',
            boxShadow: theme.shadows[4],
            overflow: 'hidden',
            '&:before': { display: 'none' },
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme.shadows[10],
              borderColor: theme.palette.primary.main,
            },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{
              px: { xs: 2, md: 4 },
              py: 1,
              bgcolor: alpha(theme.palette.primary.main, 0.05),
            }}
          >
            <Stack direction="row" spacing={2} sx={{
              alignItems: "center"
            }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                <SendIcon fontSize="small" />
              </Avatar>
              <Typography
                sx={{
                  fontWeight: "700",
                  color: "text.primary"
                }}>
                Write something new
              </Typography>
            </Stack>
          </AccordionSummary>
          <AccordionDetails
            sx={{
              px: { xs: 2, sm: 3, md: 5 },
              pb: { xs: 2, sm: 3, md: 5 },
              pt: 4,
            }}
          >
            <form onSubmit={handleSubmit}>
              <Stack spacing={4}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      component="label"
                      htmlFor="wall-name"
                      variant="caption"
                      sx={[{
                        fontWeight: "bold"
                      }, ...(Array.isArray(fieldLabelSx) ? fieldLabelSx : [fieldLabelSx])]}>
                      YOUR NAME
                    </Typography>
                    <TextField
                      id="wall-name"
                      placeholder="Captain Anonymous"
                      autoComplete="name"
                      slotProps={{ htmlInput: { maxLength: 25 } }}
                      fullWidth
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          bgcolor: 'background.paper',
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      sx={[{
                        fontWeight: "bold"
                      }, ...(Array.isArray(fieldLabelSx) ? fieldLabelSx : [fieldLabelSx])]}>
                      PICK A COLOR
                    </Typography>
                    <Box
                      role="group"
                      aria-label="Pick a color"
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.divider}`,
                        display: 'flex',
                        gap: 1.5,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                      }}
                    >
                      {COLORS.map((col, i) => (
                        <ButtonBase
                          key={col}
                          onClick={() => setSelectedColor(col)}
                          aria-label={COLOR_NAMES[i]}
                          aria-pressed={selectedColor === col}
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            bgcolor: col,
                            transition: 'transform 0.2s',
                            transform:
                              selectedColor === col ? 'scale(1.2)' : 'scale(1)',
                            boxShadow:
                              selectedColor === col
                                ? `0 0 10px ${col}`
                                : 'none',
                            border:
                              selectedColor === col
                                ? '2px solid white'
                                : 'none',
                            '&.Mui-focusVisible': {
                              outline: `2px solid ${theme.palette.text.primary}`,
                              outlineOffset: 2,
                            },
                          }}
                        >
                          {selectedColor === col && (
                            <CheckIcon
                              sx={{
                                color: 'white',
                                fontSize: 14,
                                filter:
                                  'drop-shadow(0 1px 2px rgba(0,0,0,0.5))',
                              }}
                            />
                          )}
                        </ButtonBase>
                      ))}
                    </Box>
                  </Box>
                </Stack>

                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: "bold",
                      ml: 1,
                      mb: 1,
                      display: 'block',
                      color: 'text.secondary'
                    }}>
                    VIBE CHECK
                  </Typography>
                  <Box
                    role="group"
                    aria-label="Vibe check"
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: 'background.paper',
                      border: `1px solid ${theme.palette.divider}`,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                    }}
                  >
                    {EMOJIS.map((emo, i) => (
                      <Button
                        key={emo}
                        aria-label={EMOJI_NAMES[i]}
                        aria-pressed={selectedEmoji === emo}
                        onClick={() => setSelectedEmoji(emo)}
                        sx={{
                          minWidth: 40,
                          height: 40,
                          borderRadius: 2,
                          fontSize: '1.2rem',
                          bgcolor:
                            selectedEmoji === emo
                              ? alpha(theme.palette.primary.main, 0.1)
                              : 'transparent',
                          border:
                            selectedEmoji === emo
                              ? `1px solid ${theme.palette.primary.main}`
                              : '1px solid transparent',
                          filter:
                            selectedEmoji === emo
                              ? 'grayscale(0)'
                              : 'grayscale(1)',
                          opacity: selectedEmoji === emo ? 1 : 0.6,
                          transition: 'all 0.2s',
                          '&:hover': {
                            transform: 'scale(1.1)',
                            filter: 'grayscale(0)',
                            opacity: 1,
                          },
                        }}
                      >
                        {emo}
                      </Button>
                    ))}
                  </Box>
                </Box>

                <Box>
                  <Typography
                    component="label"
                    htmlFor="wall-message"
                    variant="caption"
                    sx={[{
                      fontWeight: "bold"
                    }, ...(Array.isArray(fieldLabelSx) ? fieldLabelSx : [fieldLabelSx])]}>
                    YOUR MESSAGE
                  </Typography>
                  <TextField
                    id="wall-message"
                    placeholder="Share something awesome..."
                    slotProps={{ htmlInput: { maxLength: 280 } }}
                    multiline
                    rows={3}
                    fullWidth
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                      },
                    }}
                  />
                </Box>

                <Box sx={{ textAlign: 'right' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={
                      submitting ||
                      !name.trim() ||
                      !message.trim() ||
                      cooldownSeconds > 0
                    }
                    endIcon={
                      submitting ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : cooldownSeconds > 0 ? (
                        <TimerIcon />
                      ) : (
                        <SendIcon />
                      )
                    }
                    sx={{
                      py: 1.5,
                      px: 4,
                      borderRadius: 3,
                      fontWeight: 800,
                      textTransform: 'none',
                      fontSize: '1rem',
                      boxShadow: `0 8px 20px ${alpha(selectedColor, 0.4)}`,
                      bgcolor:
                        cooldownSeconds > 0
                          ? theme.palette.action.disabledBackground
                          : selectedColor,
                      color: buttonTextColor,
                      '&:hover': {
                        bgcolor: selectedColor,
                        filter: 'brightness(0.9)',
                        transform: 'translateY(-2px)',
                        boxShadow: `0 12px 24px ${alpha(selectedColor, 0.5)}`,
                      },
                    }}
                  >
                    {submitting
                      ? 'Sending...'
                      : cooldownSeconds > 0
                        ? `Wait ${formatTime(cooldownSeconds)}`
                        : 'Post to Wall'}
                  </Button>
                  {cooldownSeconds > 0 && (
                    <LinearProgress
                      variant="determinate"
                      value={(cooldownSeconds / initialCooldown) * 100}
                      sx={{
                        mt: 2,
                        height: 6,
                        borderRadius: 3,
                        bgcolor: alpha(theme.palette.grey[500], 0.2),
                        '& .MuiLinearProgress-bar': {
                          bgcolor: selectedColor,
                          borderRadius: 3,
                        },
                      }}
                    />
                  )}
                </Box>
              </Stack>
            </form>
          </AccordionDetails>
        </Accordion>

        <div ref={scrollAnchorRef} />

        {loadError && (
          <Alert
            severity="error"
            sx={{ mb: 4, borderRadius: 3 }}
            action={
              <Button color="inherit" size="small" onClick={retryLoad}>
                Retry
              </Button>
            }
          >
            Couldn&apos;t load the wall.
          </Alert>
        )}

        {loading ? (
          <Stack
            sx={{
              alignItems: "center",
              py: 10
            }}>
            <CircularProgress
              thickness={5}
              size={60}
              sx={{ color: theme.palette.text.secondary }}
              aria-label="Loading posts"
            />
          </Stack>
        ) : entries.length === 0 ? (
          !loadError && (
            <Typography
              sx={{
                textAlign: "center",
                color: "text.secondary",
                py: 6
              }}>
              Be the first to post
            </Typography>
          )
        ) : (
          <Box
            sx={{
              columnCount: { xs: 1, sm: 2, md: 3 },
              columnGap: 3,
            }}
          >
            {entries.map((entry, idx) => {
              // Determine rotation once based on ID
              const rotation = getRotation(entry.id);

              return (
                <Grow
                  in
                  key={entry.id}
                  timeout={reduceMotion ? 0 : Math.min(idx, 8) * 100 + 200}
                >
                  <Box
                    sx={{
                      breakInside: 'avoid',
                      mb: 4,
                      position: 'relative',
                      pt: 2, // Space for the pin
                    }}
                  >
                    {/* The Push Pin */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 2,
                        filter: 'drop-shadow(2px 4px 2px rgba(0,0,0,0.2))',
                      }}
                    >
                      <PushPinIcon
                        sx={{
                          color: '#E74C3C',
                          fontSize: 32,
                          transform: 'rotate(15deg)',
                        }}
                      />
                    </Box>

                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        position: 'relative',
                        borderRadius: 4,
                        background: alpha(theme.palette.background.paper, 0.7),
                        backdropFilter: 'blur(10px)',
                        borderTop: `6px solid ${entry.color}`, // The glowing top border
                        boxShadow: theme.shadows[3],
                        transform: `rotate(${rotation}deg)`,
                        transition:
                          'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        overflow: 'hidden',
                        '&:hover': {
                          transform: `scale(1.03) rotate(0deg)`,
                          zIndex: 10,
                          boxShadow: `0 20px 40px -10px ${alpha(entry.color, 0.3)}`,
                          '& .quote-icon': {
                            transform: 'scale(1.2) rotate(-10deg)',
                            opacity: 0.15,
                          },
                        },
                      }}
                    >
                      {/* Watermark Icon */}
                      <FormatQuoteIcon
                        className="quote-icon"
                        sx={{
                          position: 'absolute',
                          bottom: -10,
                          right: 10,
                          fontSize: 80,
                          color: entry.color,
                          opacity: 0.05,
                          transform: 'rotate(0deg)',
                          transition: 'all 0.5s ease',
                          pointerEvents: 'none',
                        }}
                      />

                      {/* Header */}
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{
                          alignItems: "flex-start",
                          mb: 2
                        }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(entry.color, 0.15),
                            color: entry.color,
                            fontWeight: 900,
                            width: 44,
                            height: 44,
                            border: `2px solid ${alpha(entry.color, 0.3)}`,
                          }}
                        >
                          {Array.from(entry.name)[0]?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ pt: 0.5 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: "800",
                              lineHeight: 1.1
                            }}>
                            {entry.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: "600",
                              color: "text.secondary",
                              opacity: 0.7
                            }}>
                            {mounted
                              ? new Date(entry.timestamp).toLocaleString(
                                  undefined,
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                  },
                                )
                              : '...'}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{ fontSize: '2rem', ml: 'auto !important' }}
                        >
                          {entry.emoji}
                        </Typography>
                      </Stack>

                      {/* Message */}
                      <Box sx={{ position: 'relative', zIndex: 1 }}>
                        <Typography
                          variant="body1"
                          sx={{
                            color: "text.primary",
                            lineHeight: 1.6,
                            fontWeight: 500,
                            wordBreak: 'break-word',
                            fontSize: '1.05rem'
                          }}>
                          &quot;{entry.message}&quot;
                        </Typography>
                      </Box>
                    </Paper>
                  </Box>
                </Grow>
              );
            })}
          </Box>
        )}
      </Container>

      <Snackbar
        open={!!errorMsg}
        autoHideDuration={4000}
        onClose={() => setErrorMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={() => setErrorMsg(null)}
          sx={{ borderRadius: 3, width: '100%' }}
        >
          {errorMsg}
        </Alert>
      </Snackbar>

      {/* Success Snackbar (Thank you message) */}
      <Snackbar
        open={!!successMsg}
        autoHideDuration={5000}
        onClose={() => setSuccessMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccessMsg(null)}
          sx={{
            borderRadius: 3,
            width: '100%',
            bgcolor: '#1DD1A1',
            color: '#000',
            '& .MuiAlert-icon, & .MuiAlert-action': { color: '#000' },
          }}
        >
          {successMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default WallOfFameSection;
