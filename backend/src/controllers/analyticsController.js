import { store } from '../db/store.js';

export function getAnalytics(req, res) {
  try {
    const analytics = store.getAnalytics();
    return res.json({
      success: true,
      analytics
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve analytics data.', details: err.message });
  }
}
