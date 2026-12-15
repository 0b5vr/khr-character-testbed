/** Checks whether the hint allows drawing in a view with the given roles. */
export function isVisibilityHintRoleVisible(roles: readonly string[], view: readonly string[]): boolean {
  if (roles.includes('always')) {
    return true;
  }

  const recognizedRoles = roles.filter(role => role === 'first_person' || role === 'third_person');
  if (recognizedRoles.length === 0) {
    return true;
  }

  return recognizedRoles.some(role => view.includes(role));
}
