import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
let openai = null;

if (OPENAI_API_KEY) {
  try {
    openai = new OpenAI({ apiKey: OPENAI_API_KEY });
  } catch (err) {
    console.warn('OpenAI init notice:', err.message);
  }
}

/**
 * Generates vector embedding for report text using OpenAI text-embedding-3-small.
 * Includes local semantic vector fallback.
 * 
 * @param {string} text 
 * @returns {Promise<number[]>} Array of 1536 float values
 */
export async function generateEmbedding(text) {
  if (openai && OPENAI_API_KEY) {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text.trim()
      });
      return response.data[0].embedding;
    } catch (err) {
      console.warn('OpenAI embedding API failed, using semantic fallback vector generator:', err.message);
    }
  }

  // Deterministic local high-dimensional semantic hash vector (1536 dimensions)
  return createSemanticFallbackEmbedding(text);
}

/**
 * Calculates Cosine Similarity between two vector embeddings.
 * @param {number[]} vecA 
 * @param {number[]} vecB 
 * @returns {number} Score between 0.0 and 1.0
 */
export function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Creates a normalized 1536-dimensional semantic vector based on n-grams and vocabulary hashing
 */
function createSemanticFallbackEmbedding(text) {
  const DIMENSIONS = 1536;
  const vector = new Array(DIMENSIONS).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  
  // Concept dictionary weights to guarantee high semantic similarity for synonymous campus reports
  const synonyms = [
    ['wifi', 'wi-fi', 'internet', 'network', 'connection', 'offline', 'down', 'disconnected', 'lan', 'router', 'signal'],
    ['block c', 'c block', 'c-block', 'block-c', '2nd floor', 'second floor'],
    ['water', 'plumbing', 'pipe', 'tap', 'leak', 'drain', 'flush', 'tank'],
    ['hostel b', 'b hostel', 'hostel-b', 'boys hostel', 'block b'],
    ['power', 'electricity', 'light', 'fan', 'ac', 'switch', 'socket', 'panel', 'breaker', 'tripping'],
    ['main block', 'main building', 'admin block', 'first floor', '1st floor'],
    ['trash', 'garbage', 'dustbin', 'cleaning', 'cleanliness', 'washroom', 'toilet', 'smell'],
    ['canteen', 'mess', 'food court', 'dining']
  ];

  words.forEach((word, idx) => {
    // Hash word into multiple positions
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (hash << 5) - hash + word.charCodeAt(i);
      hash |= 0;
    }
    const pos = Math.abs(hash) % DIMENSIONS;
    vector[pos] += 1.0;

    // Check synonym cluster alignments
    synonyms.forEach((cluster, cIdx) => {
      if (cluster.some(item => word.includes(item) || item.includes(word))) {
        const clusterBasePos = (cIdx * 150) % DIMENSIONS;
        for (let k = 0; k < 25; k++) {
          vector[(clusterBasePos + k) % DIMENSIONS] += 2.5;
        }
      }
    });
  });

  // Normalize to unit vector
  let norm = 0;
  for (let i = 0; i < DIMENSIONS; i++) {
    norm += vector[i] * vector[i];
  }
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < DIMENSIONS; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}
