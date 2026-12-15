/**
 * Checks that a visibility hint has one or more distinct, nonempty role strings.
 * Logs a warning when the loader should skip the hint.
 */
export function validateVisibilityRoles(roles: unknown): roles is string[] {
  if (!Array.isArray(roles)) {
    console.warn('Visibility roles must be an array. Skipping hint.');
    return false;
  }

  if (roles.length === 0) {
    console.warn('Visibility roles must contain at least one role. Skipping hint.');
    return false;
  }

  if (roles.some(role => typeof role !== 'string')) {
    console.warn('Visibility roles must contain only strings. Skipping hint.');
    return false;
  }

  if (roles.includes('')) {
    console.warn('Visibility roles must not contain empty strings. Skipping hint.');
    return false;
  }

  if (new Set(roles).size !== roles.length) {
    console.warn('Visibility roles must be distinct. Skipping hint.');
    return false;
  }

  return true;
}
