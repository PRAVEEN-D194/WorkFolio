import { store } from '../db/store.js';

/**
 * Get all clusters sorted deterministically by priority score
 */
export function getClusters(req, res) {
  try {
    const { category, department, status } = req.query;
    let clusters = store.getAllClusters();

    if (category) {
      clusters = clusters.filter(c => c.category.toLowerCase() === category.toLowerCase());
    }
    if (department) {
      clusters = clusters.filter(c => c.department_id.toLowerCase() === department.toLowerCase());
    }
    if (status) {
      clusters = clusters.filter(c => c.status.toLowerCase() === status.toLowerCase());
    }

    // Attach brief summary of reports count & breakdown
    const fullClusters = clusters.map(c => store.getClusterById(c.id));

    return res.json({
      success: true,
      count: fullClusters.length,
      clusters: fullClusters
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve clusters.', details: err.message });
  }
}

/**
 * Get detailed cluster info by ID with all attached reports and memory log
 */
export function getClusterById(req, res) {
  try {
    const { id } = req.params;
    const cluster = store.getClusterById(id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found' });
    }

    return res.json({
      success: true,
      cluster
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve cluster.', details: err.message });
  }
}

/**
 * Manual AI Override: Merge source cluster into target cluster
 */
export function mergeClusters(req, res) {
  try {
    const { id: sourceClusterId } = req.params;
    const { targetClusterId, adminName = 'Lead Admin' } = req.body;

    if (!targetClusterId) {
      return res.status(400).json({ error: 'Target cluster ID is required for merging' });
    }

    if (sourceClusterId === targetClusterId) {
      return res.status(400).json({ error: 'Cannot merge a cluster into itself' });
    }

    const merged = store.mergeClusters(sourceClusterId, targetClusterId, adminName);
    if (!merged) {
      return res.status(404).json({ error: 'Source or target cluster not found' });
    }

    return res.json({
      success: true,
      message: `Cluster ${sourceClusterId} successfully merged into ${targetClusterId}.`,
      cluster: store.getClusterById(targetClusterId)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to merge clusters.', details: err.message });
  }
}

/**
 * Student "I have this problem too" Upvote Endpoint
 * Increases impact votes and recalculates priority score
 */
export function upvoteCluster(req, res) {
  try {
    const { id } = req.params;
    const cluster = store.upvoteCluster(id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found' });
    }

    return res.json({
      success: true,
      message: 'Vote recorded. Impact and priority score recalculated.',
      cluster: store.getClusterById(id)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to record upvote.', details: err.message });
  }
}
