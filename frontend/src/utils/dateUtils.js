const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Safely formats an ISO YYYY-MM-DD date string (or timestamp) to "DD MMM YYYY" (e.g., "15 Dec 2026")
 * without timezone shift or "Invalid Date".
 */
export function formatDeadlineDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return 'N/A';
  }
  const isoMatch = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    if (monthIndex >= 0 && monthIndex < 12 && day >= 1 && day <= 31) {
      return `${day} ${MONTHS[monthIndex]} ${year}`;
    }
  }
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}`;
  }
  return 'N/A';
}

export function parseSkillTags(skillsStr) {
  if (!skillsStr || typeof skillsStr !== 'string') return [];
  return skillsStr
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}
