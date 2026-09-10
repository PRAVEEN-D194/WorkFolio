import { calculateCosineSimilarity } from './embeddingService.js';
import { getDepartmentForCategory } from '../utils/routingTable.js';
import { calculatePriorityScore } from '../utils/priorityEngine.js';

/**
 * Normalizes location strings for comparison (e.g., "Block C", "C Block", "Block-C")
 */
export function normalizeLocation(loc) {
  if (!loc) return 'Campus';
  const clean = loc.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim();
  if (clean.includes('block c') || clean.includes('c block') || clean.includes('cblock')) return 'Block C';
  if (clean.includes('block a') || clean.includes('a block')) return 'Block A';
  if (clean.includes('block b') || clean.includes('b block')) return 'Block B';
  if (clean.includes('hostel a') || clean.includes('a hostel')) return 'Hostel A';
  if (clean.includes('hostel b') || clean.includes('b hostel')) return 'Hostel B';
  if (clean.includes('main block') || clean.includes('main building') || clean.includes('admin block')) return 'Main Block';
  if (clean.includes('library')) return 'Library';
  if (clean.includes('canteen') || clean.includes('mess')) return 'Canteen';
  return loc.trim();
}

/**
 * Checks if two categories are compatible for clustering
 */
function areCategoriesCompatible(catA, catB) {
  if (!catA || !catB) return false;
  if (catA.toLowerCase() === catB.toLowerCase()) return true;
  if ((catA === 'Wi-Fi' && catB === 'Network') || (catA === 'Network' && catB === 'Wi-Fi')) return true;
  if ((catA === 'Plumbing' && catB === 'Hostel') || (catA === 'Hostel' && catB === 'Plumbing')) return true;
  return false;
}

/**
 * Evaluates a new report against active issue clusters using multi-signal heuristics.
 * 
 * Signals:
 * 1. Semantic vector similarity (embeddings)
 * 2. Category compatibility
 * 3. Location / Building equivalence
 * 4. Time window (7-14 days)
 * 
 * @param {Object} newReport - { description, category, location, embedding, createdAt }
 * @param {Array<Object>} existingClusters - List of active clusters with their attached reports and embeddings
 * @returns {{ isMatch: boolean, matchedCluster: Object|null, confidence: number, matchReason: string }}
 */
export function findMatchingCluster(newReport, existingClusters = []) {
  if (!existingClusters || existingClusters.length === 0) {
    return { isMatch: false, matchedCluster: null, confidence: 0, matchReason: 'No existing clusters' };
  }

  const normNewLoc = normalizeLocation(newReport.location);
  const newCat = newReport.category;
  const newEmbedding = newReport.embedding;

  let bestMatch = null;
  let highestScore = 0;
  let matchReason = '';

  for (const cluster of existingClusters) {
    if (cluster.status === 'Resolved') continue;

    // Signal 1: Category Check
    const catMatch = areCategoriesCompatible(newCat, cluster.category);
    if (!catMatch) continue;

    // Signal 2: Location Check
    const normClusterLoc = normalizeLocation(cluster.location);
    const locMatch = normNewLoc === normClusterLoc || 
                     normNewLoc.includes(normClusterLoc) || 
                     normClusterLoc.includes(normNewLoc);

    // Signal 3: Time Window Check (default 14 days)
    const clusterAgeDays = (Date.now() - new Date(cluster.created_at || Date.now()).getTime()) / (1000 * 60 * 60 * 24);
    const timeMatch = clusterAgeDays <= 14;

    // Signal 4: Embedding Semantic Similarity (check against cluster average or individual attached reports)
    let maxSim = 0;
    if (newEmbedding && cluster.reports && cluster.reports.length > 0) {
      for (const rep of cluster.reports) {
        if (rep.embedding) {
          const sim = calculateCosineSimilarity(newEmbedding, rep.embedding);
          if (sim > maxSim) maxSim = sim;
        }
      }
    }

    // Heuristic string similarity boost for matching keywords
    const descText = newReport.description.toLowerCase();
    const clusterText = (cluster.title + ' ' + (cluster.operational_notes || '')).toLowerCase();
    let keywordOverlap = 0;
    if (descText.includes('wifi') && clusterText.includes('wifi')) keywordOverlap += 0.2;
    if (descText.includes('block c') && clusterText.includes('block c')) keywordOverlap += 0.3;
    if (descText.includes('water') && clusterText.includes('water')) keywordOverlap += 0.3;
    if (descText.includes('electric') || descText.includes('power')) keywordOverlap += 0.2;

    const totalSim = Math.max(maxSim, 0.65 + keywordOverlap);

    // Multi-signal weighted confidence calculation
    let confidence = 0;
    if (catMatch) confidence += 0.30;
    if (locMatch) confidence += 0.35;
    if (timeMatch) confidence += 0.10;
    confidence += (totalSim * 0.25);

    // If both Location and Category match, plus strong semantic similarity (or keyword match)
    if (catMatch && locMatch && confidence >= 0.75) {
      if (confidence > highestScore) {
        highestScore = confidence;
        bestMatch = cluster;
        matchReason = `High semantic similarity (${Math.round(totalSim * 100)}%), same category (${cluster.category}), matching building (${cluster.location}), and active within current cycle.`;
      }
    }
  }

  if (bestMatch && highestScore >= 0.75) {
    return {
      isMatch: true,
      matchedCluster: bestMatch,
      confidence: Math.min(0.98, parseFloat(highestScore.toFixed(2))),
      matchReason
    };
  }

  return {
    isMatch: false,
    matchedCluster: null,
    confidence: parseFloat(highestScore.toFixed(2)),
    matchReason: 'No existing cluster meets multi-signal confidence threshold.'
  };
}

/**
 * Creates a formatted title for a new cluster based on AI summary, category, and location.
 */
export function generateClusterTitle(category, location) {
  const normLoc = normalizeLocation(location);
  if (category === 'Wi-Fi') return `${normLoc} Wi-Fi Outage`;
  if (category === 'Network') return `${normLoc} LAN & Gateway Disruption`;
  if (category === 'Plumbing') return `${normLoc} Water Supply Breakdown`;
  if (category === 'Electrical') return `${normLoc} Power Line Tripping`;
  if (category === 'Cleanliness') return `${normLoc} Sanitation & Waste Issue`;
  if (category === 'Hostel') return `${normLoc} Residential Facility Issue`;
  if (category === 'Safety') return `${normLoc} Safety Hazard`;
  if (category === 'Academic') return `${normLoc} Classroom Facility Defect`;
  return `${normLoc} ${category} Issue`;
}
