export const DEFAULT_EMOJI = '🔥';
export const DEFAULT_COLOR = '#61dafb';

const NAME_LENGTH = 25;
const MESSAGE_LENGTH = 280;
const EMOJI_LENGTH = 8;

export const isValidEmoji = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= EMOJI_LENGTH;

export const isValidColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(value);

export interface WallFields {
  name?: string;
  message?: string;
  emoji?: string;
  color?: string;
}

/**
 * Checks and cleans the user-editable fields that are present. Returns null if
 * any is not a string, or if name or message is blank.
 */
export function parseWallFields(
  body: Record<string, unknown>,
): WallFields | null {
  const { name, message, emoji, color } = body;
  const fields: WallFields = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) return null;
    fields.name = name.trim().substring(0, NAME_LENGTH);
  }
  if (message !== undefined) {
    if (typeof message !== 'string' || !message.trim()) return null;
    fields.message = message.trim().substring(0, MESSAGE_LENGTH);
  }
  if (emoji !== undefined) {
    if (typeof emoji !== 'string') return null;
    fields.emoji = isValidEmoji(emoji) ? emoji : DEFAULT_EMOJI;
  }
  if (color !== undefined) {
    if (typeof color !== 'string') return null;
    fields.color = isValidColor(color) ? color : DEFAULT_COLOR;
  }
  return fields;
}
