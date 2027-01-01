'use client';

import React, { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Image from 'next/image';
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  useTheme,
  Paper,
  Grow,
  IconButton,
  alpha,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Send,
  LinkedIn,
  GitHub,
  Email,
  LocationOn,
  Phone,
  AutoAwesome, // For a nice template icon
} from '@mui/icons-material';
import { useSearchParams } from 'next/navigation';

// --- Types ---
type ContactErrors = {
  name: string;
  email: string;
  message: string;
};

// --- Templates ---
const QUICK_TEMPLATES = [
  {
    id: "hiring_inquiry",
    label: 'Hiring Inquiry',
    text: 'Hi Nikolas, I saw your portfolio and would love to discuss a potential role at our company...',
  },
  {
    id: "project_collaboration",
    label: 'Project Collaboration',
    text: "Hey! I have an interesting project idea and was wondering if you'd be open to collaborating...",
  },
  {
    id: "say_hello",
    label: 'Saying Hello',
    text: 'Hi Nikolas, just wanted to reach out and connect after seeing your work!',
  },
  {
    id: "bug_report",
    label: 'Report a Bug',
    text: 'Hi Nikolas, I think I found a bug! I was on the [Page Name] and noticed that...',
  },
];

const EMPTY_FORM = { name: '', email: '', message: '', _honeypot: '' };
const NO_ERRORS: ContactErrors = { name: '', email: '', message: '' };

// Reads ?form_id on its own, so only this component waits for the client
// and the rest of the page is still server-rendered.
const FormIdReader = ({ onFormId }: { onFormId: (id: string) => void }) => {
  const formId = useSearchParams().get('form_id');

  useEffect(() => {
    if (formId) onFormId(formId);
  }, [formId, onFormId]);

  return null;
};

// --- Sub-components for cleaner JSX ---
const InfoItem = ({
  icon,
  title,
  value,
  href,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  href?: string;
  color: string;
}) => {
  return (
    <Stack direction="row" spacing={2} sx={{
      alignItems: "center"
    }}>
      <Box
        aria-hidden="true"
        sx={{
          display: 'flex',
          p: 1,
          borderRadius: '50%',
          bgcolor: alpha(color, 0.1),
          color: color,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            display: "block"
          }}>
          {title}
        </Typography>
        <Typography
          variant="body1"
          component={href ? 'a' : 'p'}
          href={href}
          sx={{
            fontWeight: "bold",
            textDecoration: 'none',
            color: 'inherit'
          }}>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
};

const ContactSection = () => {
  const theme = useTheme();

  // --- State ---
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactErrors>(NO_ERRORS);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });

  const [announcement, setAnnouncement] = useState('');

  const lastSentRef = useRef(0);
  const sendingRef = useRef(false);
  const appliedFormIdRef = useRef<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // --- Logic ---
  const validate = () => {
    const newErrors: ContactErrors = { name: '', email: '', message: '' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (form.name.trim().length < 2) {
      newErrors.name = 'Name is too short';
    }
    if (!emailRegex.test(form.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (form.message.trim().length < 10) {
      newErrors.message = 'Please write a bit more (min 10 chars)';
    }

    setErrors(newErrors);

    const firstInvalid = newErrors.name
      ? nameRef
      : newErrors.email
        ? emailRef
        : newErrors.message
          ? messageRef
          : null;
    firstInvalid?.current?.focus();
    return !firstInvalid;
  };

  const showResult = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
    setAnnouncement(message);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactErrors]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setAnnouncement('');

    if (Date.now() - lastSentRef.current < 20000) {
      showResult('Slow down! Please wait 20s.', 'error');
      return;
    }

    if (!validate()) return;
    sendingRef.current = true;
    setLoading(true);

    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        showResult(
          typeof data?.message === 'string'
            ? data.message
            : 'Failed to send message. Try again later.',
          'error',
        );
        return;
      }

      showResult('Message sent successfully! 🚀', 'success');
      lastSentRef.current = Date.now();
      setForm(EMPTY_FORM);
    } catch (err) {
      console.debug(err);
      showResult(
        'Network error. Check your connection and try again.',
        'error',
      );
    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  };

  const handleTemplateClick = (text: string) => {
    setForm((prev) => ({ ...prev, message: text }));
    setErrors((prev) => ({ ...prev, message: '' }));
  };

  // Applies the URL template once per form_id value, never over typed text
  const applyFormId = useCallback((formId: string) => {
    if (appliedFormIdRef.current === formId) return;
    appliedFormIdRef.current = formId;

    const template = QUICK_TEMPLATES.find((t) => t.id === formId);
    if (!template) return;

    setForm((prev) => {
      const untouched =
        !prev.message || QUICK_TEMPLATES.some((t) => t.text === prev.message);
      return untouched ? { ...prev, message: template.text } : prev;
    });
  }, []);

  return (
    <Box
      sx={{
        py: 4,
        px: { xs: 2, md: 8 },
        maxWidth: '1200px',
        margin: '0 auto',
      }}
    >
      <Suspense fallback={null}>
        <FormIdReader onFormId={applyFormId} />
      </Suspense>
      <Stack
        direction="row"
        spacing={2}
        sx={{
          alignItems: "center",
          justifyContent: "center",
          mb: 4
        }}>
        <Phone sx={{ fontSize: '2rem' }} color="primary" />
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontWeight: "900",
            letterSpacing: "-0.02em",
            fontSize: "2rem"
          }}>
          Contact
        </Typography>
      </Stack>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={8}
        sx={{
          alignItems: "center"
        }}
      >
        {/* Left Side: Contact Info */}
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="h3"
            component="h2"
            gutterBottom
            sx={{
              fontWeight: "900",
              letterSpacing: '-0.02em'
            }}>
            Let&apos;s{' '}
            <span style={{ color: theme.palette.primary.main }}>Connect</span>!
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              mb: 4,
              fontSize: '1rem',
              lineHeight: 1.6
            }}>
            I&apos;m currently open to new opportunities and collaborations.
            Whether you have a question or just want to say hi, I&apos;ll try my
            best to get back to you!
          </Typography>

          <Stack spacing={3} sx={{
            mb: 6
          }}>
            <InfoItem
              icon={<Email />}
              title="Email Me"
              value="iliopoulos.info@gmail.com"
              href="mailto:iliopoulos.info@gmail.com"
              color={theme.palette.primary.main}
            />
            <InfoItem
              icon={<Phone />}
              title="Call Me"
              value="+1 (516) 263 5151"
              href="tel:+15162635151"
              color={theme.palette.success.main}
            />
            <InfoItem
              icon={<LocationOn />}
              title="Location"
              value="New York, United States"
              color={theme.palette.secondary.main}
            />
          </Stack>

          <Typography variant="subtitle2" gutterBottom sx={{
            fontWeight: "bold"
          }}>
            Follow Me:
          </Typography>

          <Stack spacing={2}>
            <Stack direction="row" spacing={2} sx={{
              alignItems: "center"
            }}>
              <IconButton
                component="a"
                href="https://www.linkedin.com/in/nikolasiliopoulos/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn (opens in new tab)"
                color="primary"
                sx={{
                  p: 0,
                  '&:hover': { transform: 'translateY(-2px)' },
                  transition: '0.2s',
                }}
              >
                <LinkedIn fontSize="large" />
              </IconButton>
              <IconButton
                component="a"
                href="https://github.com/nikolasil"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub (opens in new tab)"
                sx={{
                  p: 0,
                  '&:hover': { transform: 'translateY(-2px)' },
                  transition: '0.2s',
                }}
              >
                <GitHub fontSize="large" />
              </IconButton>
            </Stack>

            <Stack direction="row" spacing={1} useFlexGap sx={{
              flexWrap: "wrap"
            }}>
              {[
                {
                  href: 'https://stackoverflow.com/users/13285897',
                  src: 'https://img.shields.io/badge/-StackOverflow-FE7A16?style=flat&logo=stack-overflow&logoColor=white',
                  alt: 'Stack Overflow',
                },
                {
                  href: 'https://kaggle.com/nikolasil2000',
                  src: 'https://img.shields.io/badge/-Kaggle-20BEFF?style=flat&logo=kaggle&logoColor=white',
                  alt: 'Kaggle',
                },
                {
                  href: 'https://www.leetcode.com/nikolasil2000',
                  src: 'https://img.shields.io/badge/-LeetCode-FFA116?style=flat&logo=leetcode&logoColor=white',
                  alt: 'LeetCode',
                },
              ].map((badge, idx) => (
                <Box
                  key={idx}
                  component="a"
                  href={badge.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: 'inline-block',
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'scale(1.05)' },
                    lineHeight: 0,
                  }}
                >
                  <Image
                    src={badge.src}
                    alt={badge.alt}
                    height={25}
                    width={100}
                    unoptimized
                    style={{ height: '25px', width: 'auto' }}
                  />
                </Box>
              ))}
              {/* Discord has no profile URL for a username, so it is text */}
              <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
              }}>
                <Image
                  src="https://img.shields.io/badge/-Discord-5865F2?style=flat&logo=discord&logoColor=white"
                  alt="Discord"
                  height={25}
                  width={100}
                  unoptimized
                  style={{ height: '25px', width: 'auto' }}
                />
                <Typography variant="body2" component="span">
                  nikolasil#9639
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {/* Right Side: Contact Form */}
        <Box sx={{ flex: 1.2, width: '100%' }}>
          <Grow in appear={false}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 5 },
                borderRadius: 4,
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: alpha(theme.palette.background.paper, 0.8),
                backdropFilter: 'blur(10px)',
                transition: 'box-shadow 0.3s ease-in-out',
                '&:hover': {
                  boxShadow: `0 20px 40px ${alpha(theme.palette.common.black, 0.05)}`,
                },
              }}
            >
              <form onSubmit={handleSubmit} noValidate>
                <input
                  type="text"
                  name="_honeypot"
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  value={form._honeypot}
                  onChange={handleChange}
                />
                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    required
                    autoComplete="name"
                    inputRef={nameRef}
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                    variant="filled"
                    value={form.name}
                    onChange={handleChange}
                    error={!!errors.name}
                    helperText={errors.name}
                  />
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    inputRef={emailRef}
                    slotProps={{ htmlInput: { maxLength: 254 } }}
                    variant="filled"
                    value={form.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                  />

                  {/* Pre-filled Templates Section */}
                  <Box>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: "center",
                        mb: 1.5
                      }}>
                      <AutoAwesome
                        sx={{
                          fontSize: '1rem',
                          color: theme.palette.primary.main,
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: "bold",
                          color: "text.secondary"
                        }}>
                        QUICK TEMPLATES
                      </Typography>
                    </Stack>
                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      sx={{
                        flexWrap: "wrap"
                      }}
                    >
                      {QUICK_TEMPLATES.map((temp) => (
                        <Button
                          key={temp.label}
                          variant="outlined"
                          size="small"
                          onClick={() => handleTemplateClick(temp.text)}
                          sx={{
                            fontSize: '0.75rem',
                            textTransform: 'none',
                            borderRadius: '12px',
                            borderStyle: 'dashed',
                            color: 'text.secondary',
                            borderColor: 'divider',
                            '&:hover': {
                              borderColor: theme.palette.primary.main,
                              bgcolor: alpha(theme.palette.primary.main, 0.05),
                            },
                          }}
                        >
                          {temp.label}
                        </Button>
                      ))}
                    </Stack>
                  </Box>

                  <TextField
                    fullWidth
                    label="Your Message"
                    name="message"
                    required
                    inputRef={messageRef}
                    slotProps={{ htmlInput: { maxLength: 5000 } }}
                    multiline
                    rows={4}
                    variant="filled"
                    value={form.message}
                    onChange={handleChange}
                    error={!!errors.message}
                    helperText={errors.message}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    endIcon={
                      loading ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <Send />
                      )
                    }
                    sx={{
                      py: 1.8,
                      borderRadius: 2,
                      fontWeight: 'bold',
                      textTransform: 'none',
                      fontSize: '1rem',
                      boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
                      '&:hover': {
                        boxShadow: `0 12px 24px ${alpha(theme.palette.primary.main, 0.4)}`,
                      },
                    }}
                  >
                    {loading ? 'Sending...' : 'Send Message'}
                  </Button>
                </Stack>
              </form>
            </Paper>
          </Grow>
        </Box>
      </Stack>

      <Box
        role="status"
        aria-live="polite"
        sx={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {announcement}
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          role="none"
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ContactSection;
