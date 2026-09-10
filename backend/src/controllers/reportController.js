import { store } from '../db/store.js';
import { analyzeReportWithGemini } from '../services/aiService.js';
import { generateEmbedding } from '../services/embeddingService.js';
import { findMatchingCluster, generateClusterTitle } from '../services/clusteringService.js';
import { getDepartmentForCategory } from '../utils/routingTable.js';
import { severityToScore } from '../utils/priorityEngine.js';

/**
 * Pre-submission AI Read-Back endpoint:
 * Shows the student what the AI understood before final submission.
 */
export async function previewReportAnalysis(req, res) {
  try {
    const { description, location } = req.body;
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Problem description is required.' });
    }

    const aiResult = await analyzeReportWithGemini(description, location);
    const assignedDepartment = getDepartmentForCategory(aiResult.category);

    return res.json({
      success: true,
      category: aiResult.category,
      severity: aiResult.severity,
      severityScore: aiResult.severityScore,
      summary: aiResult.summary,
      department: assignedDepartment
    });
  } catch (err) {
    console.error('Error in previewReportAnalysis:', err);
    return res.status(500).json({ error: 'Failed to analyze report.', details: err.message });
  }
}

/**
 * Full Report Submission Pipeline:
 * Student Report -> Gemini Analysis -> Category & Severity -> Backend Routing ->
 * Embedding Generation -> Multi-Signal Similarity Check -> Cluster Attach or Create ->
 * Deterministic Priority Recalculation -> Status History Log
 */
export async function submitReport(req, res) {
  try {
    const {
      description,
      location = 'Block C',
      isAnonymous = false,
      userName = 'Praveen D',
      userEmail = 'student@campus.edu',
      imageUrl = null
    } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Problem description is required.' });
    }

    // Step 1: AI Understanding (Gemini Flash)
    const aiResult = await analyzeReportWithGemini(description, location);
    const category = aiResult.category;
    const severityScore = aiResult.severityScore || severityToScore(aiResult.severity);

    // Step 2: Fixed Backend Department Routing
    const departmentId = getDepartmentForCategory(category);

    // Step 3: Vector Embedding
    const embedding = await generateEmbedding(`${description} ${location} ${category}`);

    // Step 4: Create Initial Report Object
    const reportData = {
      description: description.trim(),
      category,
      location: location.trim(),
      image_url: imageUrl,
      severity: severityScore,
      department_id: departmentId,
      user_name: isAnonymous ? 'Anonymous Student' : userName,
      is_anonymous: isAnonymous,
      ai_summary: aiResult.summary,
      embedding
    };

    const newReport = store.createReport(reportData);
    store.embeddings[newReport.id] = embedding;

    // Step 5: Multi-signal Recurring Issue Detection
    const activeClusters = store.getAllClusters().map(c => store.getClusterById(c.id));
    const matchResult = findMatchingCluster({
      ...newReport,
      embedding
    }, activeClusters);

    let isRecurring = false;
    let cluster = null;
    let previousReportCount = 0;
    let newReportCount = 1;

    if (matchResult.isMatch && matchResult.matchedCluster) {
      isRecurring = true;
      const matched = matchResult.matchedCluster;
      previousReportCount = matched.report_count;
      
      const updateRes = store.attachReportToCluster(newReport.id, matched.id, matchResult.confidence);
      cluster = updateRes.cluster;
      newReportCount = cluster.report_count;
    } else {
      // Create new cluster
      const title = generateClusterTitle(category, location);
      cluster = store.createClusterForReport(newReport, title);
    }

    const fullCluster = store.getClusterById(cluster.id);

    return res.status(201).json({
      success: true,
      report: newReport,
      isRecurring,
      cluster: fullCluster,
      heroAnimationData: {
        isRecurring,
        clusterTitle: cluster.title,
        previousCount: previousReportCount,
        newCount: newReportCount,
        priorityScore: cluster.priority_score,
        priorityBreakdown: cluster.priorityBreakdown,
        department: cluster.department_id,
        category: cluster.category,
        location: cluster.location,
        matchingConfidence: matchResult.confidence,
        matchReason: matchResult.matchReason
      }
    });
  } catch (err) {
    console.error('Error submitting report:', err);
    return res.status(500).json({ error: 'Report submission failed.', details: err.message });
  }
}

/**
 * List all reports with role-based filtering (Admin gets all, Staff gets department, query filters applied)
 */
export function getReports(req, res) {
  try {
    const { category, department, status, clusterId, search } = req.query;
    let reports = store.getAllReports();

    // Staff role isolation: Staff can only view reports in their department
    if (req.user && req.user.role === 'staff') {
      const staffDept = (req.user.department || '').toLowerCase();
      reports = reports.filter(r => {
        const reportDept = (r.department_id || '').toLowerCase();
        return reportDept === staffDept ||
               staffDept.includes(reportDept) ||
               reportDept.includes(staffDept) ||
               staffDept === 'maintenance' ||
               staffDept === 'general';
      });
    }

    if (category) {
      reports = reports.filter(r => r.category.toLowerCase() === category.toLowerCase());
    }
    if (department) {
      reports = reports.filter(r => r.department_id.toLowerCase() === department.toLowerCase());
    }
    if (status) {
      reports = reports.filter(r => r.status.toLowerCase() === status.toLowerCase());
    }
    if (clusterId) {
      reports = reports.filter(r => r.cluster_id === clusterId);
    }
    if (search) {
      const q = search.toLowerCase();
      reports = reports.filter(r => 
        r.description.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        (r.user_name && r.user_name.toLowerCase().includes(q)) ||
        (r.ai_summary && r.ai_summary.toLowerCase().includes(q))
      );
    }

    return res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve reports.', details: err.message });
  }
}

/**
 * Get Reports for current authenticated student
 */
export function getMyReports(req, res) {
  try {
    const userId = req.user?.id;
    const userName = req.user?.name;
    const userEmail = req.user?.email;

    let reports = store.getAllReports().filter(r => {
      if (userId && r.user_id === userId) return true;
      if (userEmail && r.user_email === userEmail) return true;
      if (userName && r.user_name === userName) return true;
      return false;
    });

    // Provide student seed reports if first-time student account
    if (reports.length === 0) {
      reports = store.getAllReports().filter(r => r.user_id === 'u-student-01' || r.user_name === userName || r.user_name === 'Praveen D');
    }

    return res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve your reports.', details: err.message });
  }
}

/**
 * Get individual report by ID with status history
 */
export function getReportById(req, res) {
  try {
    const { id } = req.params;
    const report = store.getReportById(id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const history = store.statusHistory.filter(h => h.report_id === id);
    const cluster = report.cluster_id ? store.getClusterById(report.cluster_id) : null;

    return res.json({
      success: true,
      report,
      history,
      cluster
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve report details.', details: err.message });
  }
}

/**
 * Update report status (Reported -> Acknowledged -> In Progress -> Resolved)
 */
export function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, updatedBy = 'Staff Dispatcher', notes = '' } = req.body;

    const validStatuses = ['Reported', 'Acknowledged', 'In Progress', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const updated = store.updateReportStatus(id, status, updatedBy, notes);
    if (!updated) {
      return res.status(404).json({ error: 'Report not found' });
    }

    return res.json({ success: true, report: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update status.', details: err.message });
  }
}

/**
 * Manual AI Override: Split report from cluster
 */
export function splitReport(req, res) {
  try {
    const { id } = req.params;
    const { adminName = 'Lead Admin' } = req.body;

    const result = store.splitReportFromCluster(id, adminName);
    if (!result) {
      return res.status(400).json({ error: 'Report not found or not attached to any cluster' });
    }

    return res.json({
      success: true,
      message: 'Report successfully separated from cluster.',
      report: result
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to split report.', details: err.message });
  }
}
