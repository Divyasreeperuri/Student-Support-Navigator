export function generateRequestId(existingIds: string[] = []): string {
  const year = new Date().getFullYear();
  const existingSet = new Set(existingIds);

  for (let attempt = 0; attempt < 25; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SSN-${year}-${num}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  return `SSN-${year}-${Date.now().toString().slice(-4)}`;
}
