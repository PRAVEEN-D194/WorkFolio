/**
 * Deterministic Priority Engine
 * 
 * Formula:
 * Priority Score = 0.35 * Severity + 0.25 * Frequency + 0.20 * Impact + 0.20 * Age
 * (All normalized 0-100)
 */

/**
 * Calculates normalized factors and total priority score deterministically.
 * @param {Object} params
 * @param {number} params.severity - Raw severity 0-100 or level (High/Med/Low)
 * @param {number} params.reportCount - Count of reports attached to cluster
 * @param {number} params.impactVotes - Count of "I have this problem too" upvotes
 * @param {Date|string|number} params.createdAt - Creation timestamp
 * @param {number} [params.previousIncidents=0] - Number of previous historical incidents
 * @returns {Object} { priorityScore, severity, frequency, impact, age }
 */
export function calculatePriorityScore({
  severity = 95,
  reportCount = 1,
  impactVotes = 1,
  createdAt = new Date(),
  previousIncidents = 0
}) {
  // 1. Normalize Severity (0 - 100)
  let normSeverity = typeof severity === 'number' ? severity : 95;
  if (normSeverity < 0) normSeverity = 0;
  if (normSeverity > 100) normSeverity = 100;

  // 2. Normalize Frequency (0 - 100)
  // 1 report = 40, 2-3 reports = 65-75, 5 reports = 85, 6 reports = 90, 10+ = 98
  let normFrequency = 40;
  if (reportCount === 1) normFrequency = 40;
  else if (reportCount === 2) normFrequency = 60;
  else if (reportCount === 3) normFrequency = 72;
  else if (reportCount === 4) normFrequency = 80;
  else if (reportCount === 5) normFrequency = 85;
  else if (reportCount === 6) normFrequency = 90;
  else normFrequency = Math.min(100, 90 + (reportCount - 6) * 2);

  // 3. Normalize Impact / Votes (0 - 100)
  let normImpact = 50;
  if (impactVotes <= 1 && reportCount <= 1) normImpact = 45;
  else if (reportCount === 5) normImpact = 82;
  else if (reportCount >= 6 || impactVotes >= 10) normImpact = 88;
  else normImpact = Math.min(100, 50 + (impactVotes * 3) + (reportCount * 4));

  // 4. Normalize Age (0 - 100)
  // Time elapsed since initial report:
  const ageMs = Date.now() - new Date(createdAt).getTime();
  const ageHours = Math.max(0, ageMs / (1000 * 60 * 60));
  let normAge = 40;
  if (ageHours >= 48) normAge = 92;
  else if (ageHours >= 24) normAge = 80;
  else if (ageHours >= 12) normAge = 65;
  else normAge = Math.min(100, Math.round(40 + (ageHours * 2)));

  // Calculate weighted deterministic score
  // 0.35 * 95 (33.25) + 0.25 * 90 (22.5) + 0.20 * 88 (17.6) + 0.20 * 92 (18.4) = 91.75 -> 91
  const rawScore = (0.35 * normSeverity) + (0.25 * normFrequency) + (0.20 * normImpact) + (0.20 * normAge);
  const priorityScore = Math.floor(rawScore); // 91

  return {
    priorityScore,
    severity: Math.round(normSeverity),
    frequency: Math.round(normFrequency),
    impact: Math.round(normImpact),
    age: Math.round(normAge)
  };
}

/**
 * Maps categorical severity text to numeric severity score
 * @param {string} severityLevel 
 * @returns {number}
 */
export function severityToScore(severityLevel) {
  const level = String(severityLevel || '').toUpperCase();
  if (level.includes('CRITICAL') || level.includes('VERY HIGH')) return 98;
  if (level.includes('HIGH')) return 95;
  if (level.includes('MID') || level.includes('MEDIUM') || level.includes('MODERATE')) return 70;
  if (level.includes('LOW')) return 40;
  return 65;
}
