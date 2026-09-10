import { GoogleGenerativeAI } from '@google/generative-ai';
import { PROBLEM_CATEGORIES, PROBLEM_SEVERITIES, PROBLEM_PRIORITIES } from '../models/Problem.js';
import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '';
let genAI = null;

if (GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  } catch (err) {
    console.warn('Gemini client init notice:', err.message);
  }
}

/**
 * Category to Default Department Mapping Table
 */
export const CATEGORY_DEPARTMENT_MAP = {
  'Electrical': 'Electrical',
  'Plumbing': 'Plumbing',
  'Cleanliness': 'Housekeeping',
  'Infrastructure': 'Maintenance',
  'Road & Transport': 'Transport',
  'Internet & Network': 'IT Support',
  'Wi-Fi': 'IT Support',
  'Network': 'IT Support',
  'HVAC': 'Maintenance',
  'Sanitation': 'Housekeeping',
  'Academic': 'Academic',
  'Classroom': 'Academic',
  'Laboratory': 'Academic',
  'Hostel': 'Hostel',
  'Library': 'Library',
  'Security': 'Security',
  'Water Supply': 'Plumbing',
  'Waste Management': 'Housekeeping',
  'Other': 'Administration'
};

/**
 * AI Analysis Pipeline:
 * Analyzes problem description, title, and location to determine:
 * - Category (from 14 controlled enum categories)
 * - Severity (Low, Medium, High, Critical)
 * - Priority (Low, Medium, High, Urgent)
 * - Recommended Department
 * - Summary
 * - Extracted Keywords
 * - Confidence Score
 */
export async function analyzeProblemAI(title = '', description = '', location = '', imageBase64 = null) {
  const combinedText = `${title} ${description} ${typeof location === 'string' ? location : (location.block || '') + ' ' + (location.room || '')}`.trim();

  // 1. If Gemini API Key is available, run Gemini Flash
  if (genAI && GEMINI_API_KEY) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `You are the Campus Problem Intelligence AI Engine for university operations.
Analyze this student incident report:
Title: "${title}"
Description: "${description}"
Location Details: "${typeof location === 'object' ? JSON.stringify(location) : location}"

Authorized Categories (Must choose EXACTLY ONE):
${PROBLEM_CATEGORIES.map(c => `- ${c}`).join('\n')}

Authorized Severity Levels:
- Low (Minor, cosmetic, low inconvenience)
- Medium (Moderate, localized issue, needs attention)
- High (Major disruption, power/water outage, severe impact)
- Critical (Life-threatening, high voltage danger, structural hazard, active fire/flooding)

Authorized Priority Levels:
- Low
- Medium
- High
- Urgent

Respond with ONLY a raw JSON object (no markdown, no backticks, no markdown fence):
{
  "category": "Plumbing",
  "severity": "High",
  "priority": "High",
  "recommendedDepartment": "Plumbing",
  "summary": "Water pipe burst causing floor flooding near Block B.",
  "extractedKeywords": ["water leakage", "pipe burst", "flooding", "Block B"],
  "confidence": 0.94
}`;

      let result;
      if (imageBase64) {
        result = await model.generateContent([
          prompt,
          {
            inlineData: {
              data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
              mimeType: 'image/jpeg'
            }
          }
        ]);
      } else {
        result = await model.generateContent(prompt);
      }

      const responseText = result.response.text().trim();
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed.category && parsed.severity && parsed.summary) {
        const validatedCategory = normalizeCategory(parsed.category);
        return {
          category: validatedCategory,
          severity: validateSeverity(parsed.severity),
          priority: validatePriority(parsed.priority),
          recommendedDepartment: parsed.recommendedDepartment || CATEGORY_DEPARTMENT_MAP[validatedCategory] || 'Maintenance',
          summary: parsed.summary,
          extractedKeywords: Array.isArray(parsed.extractedKeywords) ? parsed.extractedKeywords : extractKeywordsHeuristic(combinedText),
          confidence: typeof parsed.confidence === 'number' ? Math.min(Math.max(parsed.confidence, 0.5), 0.99) : 0.95,
          analyzedAt: new Date()
        };
      }
    } catch (err) {
      console.warn('Gemini API call bypassed or timed out, utilizing heuristic intelligence engine:', err.message);
    }
  }

  // 2. High-performance Deterministic Heuristic Intelligence Engine
  return heuristicAnalyze(title, description, location);
}

/**
 * Normalizes and validates category against the 14 controlled enum values
 */
export function normalizeCategory(raw) {
  if (!raw) return 'Other';
  const str = String(raw).trim().toLowerCase();

  for (const cat of PROBLEM_CATEGORIES) {
    if (cat.toLowerCase() === str) return cat;
  }

  if (str.includes('wifi') || str.includes('wi-fi') || str.includes('internet') || str.includes('lan') || str.includes('router') || str.includes('network')) {
    return 'Internet & Network';
  }
  if (str.includes('water') || str.includes('pipe') || str.includes('leak') || str.includes('tap') || str.includes('drain') || str.includes('flush')) {
    return 'Plumbing';
  }
  if (str.includes('electric') || str.includes('power') || str.includes('wire') || str.includes('light') || str.includes('fan') || str.includes('spark') || str.includes('short circuit') || str.includes('tripped')) {
    return 'Electrical';
  }
  if (str.includes('clean') || str.includes('dust') || str.includes('trash') || str.includes('garbage') || str.includes('smell') || str.includes('washroom') || str.includes('toilet') || str.includes('hygiene')) {
    return 'Cleanliness';
  }
  if (str.includes('hostel') || str.includes('dorm') || str.includes('mess') || str.includes('warden') || str.includes('room bed')) {
    return 'Hostel';
  }
  if (str.includes('road') || str.includes('bus') || str.includes('transport') || str.includes('parking') || str.includes('vehicle') || str.includes('pothole')) {
    return 'Road & Transport';
  }
  if (str.includes('class') || str.includes('projector') || str.includes('board') || str.includes('desk') || str.includes('bench') || str.includes('podium') || str.includes('audio')) {
    return 'Classroom';
  }
  if (str.includes('lab') || str.includes('equipment') || str.includes('oscilloscope') || str.includes('chemical') || str.includes('pc') || str.includes('computer')) {
    return 'Laboratory';
  }
  if (str.includes('library') || str.includes('book') || str.includes('journal')) {
    return 'Library';
  }
  if (str.includes('safe') || str.includes('security') || str.includes('theft') || str.includes('guard') || str.includes('cctv') || str.includes('camera') || str.includes('gate') || str.includes('fire')) {
    return 'Security';
  }
  if (str.includes('waste') || str.includes('bin') || str.includes('dump')) {
    return 'Waste Management';
  }
  if (str.includes('wall') || str.includes('crack') || str.includes('door') || str.includes('window') || str.includes('ceiling') || str.includes('tile') || str.includes('building')) {
    return 'Infrastructure';
  }

  return 'Other';
}

function validateSeverity(sev) {
  if (PROBLEM_SEVERITIES.includes(sev)) return sev;
  const s = String(sev).toLowerCase();
  if (s.includes('crit')) return 'Critical';
  if (s.includes('high')) return 'High';
  if (s.includes('low')) return 'Low';
  return 'Medium';
}

function validatePriority(prio) {
  if (PROBLEM_PRIORITIES.includes(prio)) return prio;
  const p = String(prio).toLowerCase();
  if (p.includes('urg') || p.includes('crit')) return 'Urgent';
  if (p.includes('high')) return 'High';
  if (p.includes('low')) return 'Low';
  return 'Medium';
}

function extractKeywordsHeuristic(text) {
  const stopWords = new Set(['the', 'and', 'is', 'in', 'at', 'of', 'to', 'a', 'for', 'with', 'on', 'this', 'that', 'it', 'from', 'by', 'an', 'be', 'are', 'was']);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
  const frequencies = {};

  for (const word of words) {
    if (word.length > 2 && !stopWords.has(word)) {
      frequencies[word] = (frequencies[word] || 0) + 1;
    }
  }

  return Object.keys(frequencies)
    .sort((a, b) => frequencies[b] - frequencies[a])
    .slice(0, 6);
}

/**
 * Deterministic Heuristic Intelligence Engine
 */
function heuristicAnalyze(title = '', description = '', location = '') {
  const text = `${title} ${description} ${typeof location === 'string' ? location : (location.block || '') + ' ' + (location.room || '')}`.toLowerCase();
  const category = normalizeCategory(text);

  let severity = 'Medium';
  let priority = 'Medium';
  let confidence = 0.92;

  // Critical checks
  if (text.includes('fire') || text.includes('spark') || text.includes('shock') || text.includes('gas') || text.includes('collapse') || text.includes('danger') || text.includes('emergency')) {
    severity = 'Critical';
    priority = 'Urgent';
    confidence = 0.98;
  } else if (text.includes('broken') || text.includes('flooding') || text.includes('outage') || text.includes('down') || text.includes('leak') || text.includes('tripped') || text.includes('slippery')) {
    severity = 'High';
    priority = 'High';
    confidence = 0.94;
  } else if (text.includes('minor') || text.includes('dim') || text.includes('noise') || text.includes('slow') || text.includes('cosmetic')) {
    severity = 'Low';
    priority = 'Low';
    confidence = 0.90;
  }

  const dept = CATEGORY_DEPARTMENT_MAP[category] || 'Maintenance';
  const locStr = typeof location === 'string' ? location : `${location.block || 'Campus Block'} ${location.room || ''}`.trim();
  const summary = `${category} issue detected in ${locStr || 'Campus'}: ${description.slice(0, 100)}${description.length > 100 ? '...' : ''}`;
  const extractedKeywords = extractKeywordsHeuristic(`${title} ${description}`);

  return {
    category,
    severity,
    priority,
    recommendedDepartment: dept,
    summary,
    extractedKeywords,
    confidence,
    analyzedAt: new Date()
  };
}

// Backward compatibility alias
export const analyzeReportWithGemini = async (desc, loc) => {
  const result = await analyzeProblemAI('Problem Report', desc, loc);
  return {
    category: result.category,
    severity: result.severity,
    severityScore: result.severity === 'Critical' ? 100 : result.severity === 'High' ? 95 : result.severity === 'Medium' ? 70 : 40,
    summary: result.summary,
    department: result.recommendedDepartment
  };
};

export default {
  analyzeProblemAI,
  analyzeReportWithGemini,
  CATEGORY_DEPARTMENT_MAP,
  normalizeCategory
};
