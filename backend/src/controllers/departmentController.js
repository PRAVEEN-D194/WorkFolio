import { store } from '../db/store.js';

export function getDepartments(req, res) {
  try {
    const departments = store.getDepartmentStats();
    return res.json({
      success: true,
      count: departments.length,
      departments
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve department stats.', details: err.message });
  }
}
