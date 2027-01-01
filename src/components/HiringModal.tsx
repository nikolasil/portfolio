'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
  Box,
  Fade,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlineOutlined';
import { usePathname, useRouter } from 'next/navigation';

const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_KEY = 'popup_shown_this_session';
const DISMISSED_AT_KEY = 'hiring_modal_dismissed_at';
// Set by "Don't show this again": permanent.
const NEVER_KEY = 'hiring_modal_dismissed';
const DELAY_MS = 8000;

// Fallback for when storage is unavailable.
let shownThisLoad = false;

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked or full: nothing to remember.
  }
}

export function isSnoozed(key: string) {
  const dismissedAt = Number(readStored(key));
  return dismissedAt > 0 && Date.now() - dismissedAt < SNOOZE_MS;
}

/** Claims the single popup slot of this browser session. */
export function claimPopupSlot() {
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

export default function HiringModal() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const blocked = pathname === '/contact' || pathname.startsWith('/admin');
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (blocked) return;
    if (readStored(NEVER_KEY) || isSnoozed(DISMISSED_AT_KEY)) return;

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
  }, [blocked]);

  const handleClose = (forever = false) => {
    setOpen(false);
    writeStored(DISMISSED_AT_KEY, String(Date.now()));
    if (forever) writeStored(NEVER_KEY, 'true');
  };

  const handleNavigation = () => {
    handleClose();
    router.push('/contact?form_id=hiring_inquiry');
  };

  return (
    <Dialog
      open={open && !blocked}
      onClose={() => handleClose()}
      slots={{ transition: Fade }}
      transitionDuration={500}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            padding: 1,
            maxWidth: '440px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pr: 1, pt: 1 }}>
        <IconButton
          onClick={() => handleClose()}
          size="small"
          aria-label="Close"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogTitle sx={{ textAlign: 'center', pt: 0 }}>
        <WorkOutlineIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
        <Typography
          variant="h5"
          component="span"
          sx={{
            display: "block",
            fontWeight: "800"
          }}>
          Open to Opportunities
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center' }}>
        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            lineHeight: 1.6
          }}>
          I’m currently seeking new opportunities in{' '}
          <strong>Software Engineering</strong>. Whether you have a role in mind
          or just want to talk tech, my inbox is open.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 3, pb: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleNavigation}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 'bold',
            py: 1.2,
          }}
        >
          Get in Touch
        </Button>
        <Button
          fullWidth
          onClick={() => handleClose(true)}
          color="inherit"
          sx={{ textTransform: 'none', fontSize: '0.85rem', opacity: 0.7 }}
        >
          Don&apos;t show this again
        </Button>
      </DialogActions>
    </Dialog>
  );
}
