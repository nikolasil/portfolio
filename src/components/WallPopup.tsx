'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Snackbar,
  Alert,
  Button,
  Typography,
  Box,
  IconButton,
  Slide,
  SlideProps,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MapsUgcIcon from '@mui/icons-material/MapsUgc';

const VISITED_KEY = 'hasVisitedWall';
const DISMISSED_AT_KEY = 'wall_popup_dismissed_at';
const SESSION_KEY = 'popup_shown_this_session';
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;
const DELAY_MS = 20000;

// Fallback for when storage is unavailable.
let shownThisLoad = false;

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked or full: nothing to remember.
  }
}

function isSnoozed(key: string) {
  const dismissedAt = Number(readStored(key));
  return dismissedAt > 0 && Date.now() - dismissedAt < SNOOZE_MS;
}

/** Allows the popup once per browser session. */
function claimPopupSlot() {
  if (shownThisLoad) return false;
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return false;
    sessionStorage.setItem(SESSION_KEY, 'true');
  } catch {
    // Fall back to the in-memory flag.
  }
  shownThisLoad = true;
  return true;
}

function TransitionUp(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

export default function WallPopup() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const blocked = pathname === '/wall' || pathname.startsWith('/admin');
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (pathname === '/wall') writeStored(VISITED_KEY, 'true');
    if (blocked) return;
    if (readStored(VISITED_KEY) || isSnoozed(DISMISSED_AT_KEY)) return;

    // Count from the first eligible page, not from the latest navigation.
    startedAt.current ??= Date.now();
    const remaining = DELAY_MS - (Date.now() - startedAt.current);
    const timer = setTimeout(
      () => {
        if (claimPopupSlot()) setOpen(true);
      },
      Math.max(0, remaining),
    );
    return () => clearTimeout(timer);
  }, [pathname, blocked]);

  const dismiss = () => {
    setOpen(false);
    writeStored(DISMISSED_AT_KEY, String(Date.now()));
  };

  const handleClose = (
    event?: React.SyntheticEvent | Event | null,
    reason?: string,
  ) => {
    if (reason === 'clickaway') return;
    dismiss();
  };

  const handleNavigate = () => {
    writeStored(VISITED_KEY, 'true');
    dismiss();
    router.push('/wall');
  };

  return (
    <Snackbar
      open={open && !blocked}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slots={{ transition: TransitionUp }}
      sx={{ mb: { xs: 2, sm: 4 }, mr: { xs: 0, sm: 2 } }}
    >
      <Alert
        role="status"
        icon={<MapsUgcIcon fontSize="medium" />}
        severity="info"
        variant="outlined"
        sx={{
          width: '100%',
          minWidth: '300px',
          backgroundColor: 'background.paper',
          color: 'text.primary',
          boxShadow: 6,
          alignItems: 'center',
          border: '1px solid',
          borderColor: 'divider',
          '& .MuiAlert-icon': {
            color: 'primary.main',
          },
        }}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Button
              color="primary"
              size="small"
              variant="contained"
              onClick={handleNavigate}
              sx={{ textTransform: 'none', fontWeight: 'bold', px: 2 }}
            >
              Visit
            </Button>
            <IconButton
              size="small"
              aria-label="Close"
              color="inherit"
              onClick={handleClose}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        }
      >
        <Box>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, lineHeight: 1.2 }}
          >
            Check out the Wall of Fame!
          </Typography>
          <Typography variant="caption" sx={{
            color: "text.secondary"
          }}>
            See what others have left behind. Leave your own message too!
          </Typography>
        </Box>
      </Alert>
    </Snackbar>
  );
}
