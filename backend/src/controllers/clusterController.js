import mongoose from 'mongoose';
import { store } from '../db/store.js';
import Like from '../models/Like.js';

/**
 * Get all clusters sorted deterministically by priority score
 * Dynamically queries MongoDB likes collection for the current user and returns isLikedByCurrentUser
 */
export async function getClusters(req, res) {
  try {
    const { category, department, status } = req.query;
    let clusters = store.getAllClusters();
    const user = req.user;

    const userMatches = new Set();
    if (user) {
      if (user._id) userMatches.add(String(user._id).trim());
      if (user.id) userMatches.add(String(user.id).trim());
      if (user.email) userMatches.add(String(user.email).trim().toLowerCase());
    }
    const userMatchArray = Array.from(userMatches);

    if (category) {
      clusters = clusters.filter(c => c.category.toLowerCase() === category.toLowerCase());
    }
    if (department) {
      clusters = clusters.filter(c => c.department_id.toLowerCase() === department.toLowerCase());
    }
    if (status) {
      clusters = clusters.filter(c => c.status.toLowerCase() === status.toLowerCase());
    }

    // Load MongoDB likes for current user if connected
    const dbLikedSet = new Set();
    if (user && Like.db && Like.db.readyState === 1 && userMatchArray.length > 0) {
      try {
        const userLikes = await Like.find({
          userId: { $in: userMatchArray }
        }).lean();

        userLikes.forEach(l => {
          if (l.reportId) dbLikedSet.add(String(l.reportId).trim());
          if (l.problemId) dbLikedSet.add(String(l.problemId).trim());
        });
      } catch (dbErr) {
        console.warn('MongoDB Like find in getClusters warning:', dbErr.message);
      }
    }

    // Attach brief summary of reports count, priority breakdown & hasLiked / isLikedByCurrentUser flags
    const fullClusters = clusters.map(c => {
      const full = store.getClusterById(c.id);
      const cIdStr = String(c.id).trim();

      const isLikedInDb = dbLikedSet.has(cIdStr);
      const isLikedInStore = userMatchArray.some(uId => store.hasUserLiked(c.id, uId));
      const isLiked = Boolean(isLikedInDb || isLikedInStore);
      const count = full.impact_votes || 1;

      return {
        ...full,
        _id: full.id,
        id: full.id,
        likeCount: count,
        likesCount: count,
        impact_votes: count,
        hasLiked: isLiked,
        isLikedByCurrentUser: isLiked
      };
    });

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
export async function getClusterById(req, res) {
  try {
    const { id } = req.params;
    const cluster = store.getClusterById(id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found' });
    }

    const user = req.user;
    const userMatches = new Set();
    if (user) {
      if (user._id) userMatches.add(String(user._id).trim());
      if (user.id) userMatches.add(String(user.id).trim());
      if (user.email) userMatches.add(String(user.email).trim().toLowerCase());
    }
    const userMatchArray = Array.from(userMatches);
    const idStr = String(id).trim();

    let hasLiked = false;

    if (user && userMatchArray.length > 0) {
      if (Like.db && Like.db.readyState === 1) {
        try {
          const dbLike = await Like.findOne({
            $or: [
              { reportId: idStr, userId: { $in: userMatchArray } },
              { problemId: idStr, userId: { $in: userMatchArray } }
            ]
          });
          if (dbLike) hasLiked = true;
        } catch (e) {
          // fallback to store
        }
      }
      if (!hasLiked) {
        hasLiked = userMatchArray.some(uId => store.hasUserLiked(id, uId));
      }
    }

    const count = cluster.impact_votes || 1;

    return res.json({
      success: true,
      cluster: {
        ...cluster,
        _id: cluster.id,
        id: cluster.id,
        hasLiked,
        isLikedByCurrentUser: hasLiked,
        likeCount: count,
        likesCount: count,
        impact_votes: count
      }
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
 * Student "Like" / Impact Vote Endpoint
 * Enforces strictly ONE LIKE PER STUDENT PER REPORT/CLUSTER.
 * Prevents duplicates via MongoDB unique compound index (reportId + userId) and in-memory store.
 */
export async function upvoteCluster(req, res) {
  try {
    const { id } = req.params;
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to like this report.'
      });
    }

    const userIdStr = String(user._id || user.id || '').trim();
    const userEmailStr = user.email ? String(user.email).trim().toLowerCase() : '';
    const idStr = String(id).trim();

    const userMatches = new Set();
    if (userIdStr) userMatches.add(userIdStr);
    if (user._id) userMatches.add(String(user._id).trim());
    if (user.id) userMatches.add(String(user.id).trim());
    if (userEmailStr) userMatches.add(userEmailStr);
    const userMatchArray = Array.from(userMatches);

    const cluster = store.getClusterById(idStr);
    if (!cluster) {
      return res.status(404).json({
        success: false,
        message: 'Cluster/Report not found.'
      });
    }

    // 1. Check MongoDB if connected
    let alreadyLikedInDB = false;
    if (Like.db && Like.db.readyState === 1) {
      try {
        const existingLike = await Like.findOne({
          $or: [
            { reportId: idStr, userId: { $in: userMatchArray } },
            { problemId: idStr, userId: { $in: userMatchArray } }
          ]
        });
        if (existingLike) {
          alreadyLikedInDB = true;
        }
      } catch (dbErr) {
        // Fallback to store validation
      }
    }

    // 2. Check local store
    const alreadyLikedInStore = userMatchArray.some(uId => store.hasUserLiked(idStr, uId));

    if (alreadyLikedInDB || alreadyLikedInStore) {
      const currentCount = cluster.impact_votes || 1;
      return res.status(400).json({
        success: false,
        alreadyLiked: true,
        message: 'You have already liked this report. A student can give at most one like per report.',
        cluster: {
          ...cluster,
          hasLiked: true,
          isLikedByCurrentUser: true,
          likeCount: currentCount,
          impact_votes: currentCount
        },
        likesCount: currentCount,
        likeCount: currentCount,
        hasLiked: true,
        isLikedByCurrentUser: true
      });
    }

    // 3. Persist Like in MongoDB with unique compound index protection
    const primaryUserId = userIdStr || userEmailStr;

    if (Like.db && Like.db.readyState === 1) {
      try {
        await Like.create({
          reportId: idStr,
          problemId: idStr,
          userId: primaryUserId,
          createdAt: new Date()
        });
      } catch (dbErr) {
        if (dbErr.code === 11000) {
          const currentCount = cluster.impact_votes || 1;
          return res.status(400).json({
            success: false,
            alreadyLiked: true,
            message: 'You have already liked this report.',
            cluster: {
              ...cluster,
              hasLiked: true,
              isLikedByCurrentUser: true,
              likeCount: currentCount,
              impact_votes: currentCount
            },
            likesCount: currentCount,
            likeCount: currentCount,
            hasLiked: true,
            isLikedByCurrentUser: true
          });
        }
      }
    }

    // 4. Record like in store exactly once
    store.addLike(idStr, primaryUserId);
    // Also mark aliases in store if available without double-incrementing count
    userMatchArray.forEach(aliasId => {
      if (aliasId !== primaryUserId && !store.hasUserLiked(idStr, aliasId)) {
        store.likes.push({
          id: `alias-like-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          reportId: idStr,
          problemId: idStr,
          userId: aliasId,
          createdAt: new Date().toISOString()
        });
      }
    });
    store.save();


    const updatedCluster = store.getClusterById(idStr);
    const finalCount = updatedCluster?.impact_votes || 1;

    return res.json({
      success: true,
      message: 'Like registered successfully. Institutional priority score recalculated.',
      hasLiked: true,
      isLikedByCurrentUser: true,
      likesCount: finalCount,
      likeCount: finalCount,
      cluster: {
        ...updatedCluster,
        hasLiked: true,
        isLikedByCurrentUser: true,
        likeCount: finalCount,
        impact_votes: finalCount
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'Failed to record like.',
      details: err.message
    });
  }
}

/**
 * Get all liked report IDs for the authenticated user
 */
export async function getMyLikes(req, res) {
  try {
    const user = req.user;
    if (!user) {
      return res.json({ success: true, likedIds: [] });
    }

    const userMatches = new Set();
    if (user._id) userMatches.add(String(user._id).trim());
    if (user.id) userMatches.add(String(user.id).trim());
    if (user.email) userMatches.add(String(user.email).trim().toLowerCase());
    const userMatchArray = Array.from(userMatches);

    const likedIds = new Set();
    userMatchArray.forEach(uId => {
      store.getUserLikedReportIds(uId).forEach(id => likedIds.add(id));
    });

    if (Like.db && Like.db.readyState === 1 && userMatchArray.length > 0) {
      try {
        const dbLikes = await Like.find({ userId: { $in: userMatchArray } }).lean();
        dbLikes.forEach(l => {
          if (l.reportId) likedIds.add(String(l.reportId).trim());
          if (l.problemId) likedIds.add(String(l.problemId).trim());
        });
      } catch (dbErr) {
        // use store set
      }
    }

    return res.json({
      success: true,
      likedIds: Array.from(likedIds)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch likes.', details: err.message });
  }
}



