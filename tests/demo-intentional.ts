export function intentionalMarkError(
  demoId: string,
  value: string | null,
  role: string | null,
): string | null {
  if (value !== "preview") {
    return `${demoId} data-demo-intentional must be exactly "preview"`;
  }
  if (role === "tab") {
    return `${demoId} must not mark a tab as data-demo-intentional`;
  }
  return null;
}
