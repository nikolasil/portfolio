import { ImageResponse } from 'next/og';
import {
  DEFAULT_TITLE,
  JOB_TITLE,
  OG_SIZE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

export const alt = DEFAULT_TITLE;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 96,
          background: '#0d0d0d',
          color: '#ffffff',
        }}
      >
        <div
          style={{
            width: 160,
            height: 10,
            background: '#00e5ff',
            marginBottom: 48,
          }}
        />
        <div style={{ fontSize: 80 }}>{SITE_NAME}</div>
        <div style={{ fontSize: 44, color: '#00e5ff', marginTop: 24 }}>
          {JOB_TITLE}
        </div>
        <div style={{ fontSize: 32, color: '#aaaaaa', marginTop: 72 }}>
          {new URL(SITE_URL).host}
        </div>
      </div>
    ),
    size,
  );
}
