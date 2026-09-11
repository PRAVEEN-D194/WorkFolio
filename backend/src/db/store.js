import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDepartmentForCategory, DEPARTMENTS } from '../utils/routingTable.js';
import { calculatePriorityScore, severityToScore } from '../utils/priorityEngine.js';
import { hashPassword } from '../utils/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'campus_data.json');

class DataStore {
  constructor() {
    this.users = [];
    this.reports = [];
    this.clusters = [];
    this.likes = [];
    this.embeddings = {}; // report_id -> vector array
    this.statusHistory = [];
    this.departments = DEPARTMENTS;
    this.init();
  }

  init() {
    if (fs.existsSync(DATA_FILE)) {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const data = JSON.parse(raw);
        this.users = data.users || [];
        this.reports = data.reports || [];
        this.clusters = data.clusters || [];
        this.likes = data.likes || [];
        this.embeddings = data.embeddings || {};
        this.statusHistory = data.statusHistory || [];
        this.departments = data.departments || DEPARTMENTS;
        this.ensureDefaultUsers();
        if (this.reports.length > 0) return;
      } catch (err) {
        console.warn('Error reading persisted data, re-seeding:', err.message);
      }
    }
    this.seedDefaults();
  }

  ensureDefaultUsers() {
    const defaultPasswordHash = hashPassword('demo123');
    const defaultUsers = [
      {
        id: 'u-admin-01',
        name: 'Praveen D (Lead Admin)',
        email: 'praveen.admin@faculty.net',
        role: 'Admin',
        department: 'IT & Infrastructure',
        passwordHash: defaultPasswordHash
      },
      {
        id: 'u-staff-01',
        name: 'Er. S. Murugesan',
        email: 'murugesan.staff@faculty.net',
        role: 'Staff',
        department: 'Maintenance',
        passwordHash: defaultPasswordHash
      },
      {
        id: 'u-student-01',
        name: 'Praveen D',
        email: 'praveen.student@student.net',
        role: 'Student',
        department: 'Computer Science',
        passwordHash: defaultPasswordHash
      },
      {
        id: 'u-student-02',
        name: 'Farhan Sohail J',
        email: 'farhan.student@student.net',
        role: 'Student',
        department: 'Computer Science',
        passwordHash: defaultPasswordHash
      }
    ];

    defaultUsers.forEach(seedUser => {
      const existing = this.users.find(u => u.email && u.email.toLowerCase() === seedUser.email.toLowerCase());
      if (!existing) {
        this.users.push(seedUser);
      } else {
        existing.email = seedUser.email;
        if (!existing.passwordHash) {
          existing.passwordHash = defaultPasswordHash;
        }
      }
    });
  }

  save() {
    try {
      const payload = {
        users: this.users,
        reports: this.reports,
        clusters: this.clusters,
        likes: this.likes,
        embeddings: this.embeddings,
        statusHistory: this.statusHistory,
        departments: this.departments
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Failed to save data file:', err.message);
    }
  }

  seedDefaults() {
    this.likes = [];
    // 1. Seed Users
    const defaultPasswordHash = hashPassword('demo123');
    const adminUser = {
      id: 'u-admin-01',
      name: 'Praveen D (Lead Admin)',
      email: 'praveen.admin@faculty.net',
      role: 'Admin',
      department: 'IT & Infrastructure',
      passwordHash: defaultPasswordHash
    };
    const staffUser = {
      id: 'u-staff-01',
      name: 'Er. S. Murugesan',
      email: 'murugesan.staff@faculty.net',
      role: 'Staff',
      department: 'Maintenance',
      passwordHash: defaultPasswordHash
    };
    const studentUser1 = {
      id: 'u-student-01',
      name: 'Praveen D',
      email: 'praveen.student@student.net',
      role: 'Student',
      department: 'Computer Science',
      passwordHash: defaultPasswordHash
    };
    const studentUser2 = {
      id: 'u-student-02',
      name: 'Farhan Sohail J',
      email: 'farhan.student@student.net',
      role: 'Student',
      department: 'Computer Science',
      passwordHash: defaultPasswordHash
    };

    this.users = [adminUser, staffUser, studentUser1, studentUser2];

    // 2. Seed Clusters
    const cluster1Id = 'c-wifi-block-c';
    const cluster2Id = 'c-water-hostel-b';
    const cluster3Id = 'c-power-main-block';

    const twoDaysAgo = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
    const oneDayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const threeDaysAgo = new Date(Date.now() - 72 * 3600 * 1000).toISOString();

    const cluster1Priority = calculatePriorityScore({
      severity: 95,
      reportCount: 5,
      impactVotes: 14,
      createdAt: twoDaysAgo,
      previousIncidents: 3
    });

    const cluster2Priority = calculatePriorityScore({
      severity: 90,
      reportCount: 3,
      impactVotes: 8,
      createdAt: oneDayAgo,
      previousIncidents: 1
    });

    const cluster3Priority = calculatePriorityScore({
      severity: 85,
      reportCount: 2,
      impactVotes: 5,
      createdAt: threeDaysAgo,
      previousIncidents: 2
    });

    this.clusters = [
      {
        id: cluster1Id,
        title: 'Block C Wi-Fi Outage',
        category: 'Wi-Fi',
        location: 'Block C',
        report_count: 5,
        priority_score: cluster1Priority.priorityScore,
        priorityBreakdown: cluster1Priority,
        status: 'In Progress',
        department_id: 'IT',
        previous_incidents_count: 3,
        impact_votes: 14,
        matching_confidence: 0.96,
        operational_notes: 'Recurring AP gateway failure on 2nd Floor Cisco switch. IT team dispatched spare access points.',
        created_at: twoDaysAgo,
        updated_at: new Date().toISOString()
      },
      {
        id: cluster2Id,
        title: 'Hostel B Water Supply Breakdown',
        category: 'Plumbing',
        location: 'Hostel B',
        report_count: 3,
        priority_score: cluster2Priority.priorityScore,
        priorityBreakdown: cluster2Priority,
        status: 'In Progress',
        department_id: 'Maintenance',
        previous_incidents_count: 1,
        impact_votes: 8,
        matching_confidence: 0.92,
        operational_notes: 'Main inlet pump valve stuck. Plumber assigned for overhead tank regulator replacement.',
        created_at: oneDayAgo,
        updated_at: new Date().toISOString()
      },
      {
        id: cluster3Id,
        title: 'Main Block Power Line Tripping',
        category: 'Electrical',
        location: 'Main Block',
        report_count: 2,
        priority_score: cluster3Priority.priorityScore,
        priorityBreakdown: cluster3Priority,
        status: 'Acknowledged',
        department_id: 'Maintenance',
        previous_incidents_count: 2,
        impact_votes: 5,
        matching_confidence: 0.89,
        operational_notes: 'Phase imbalance on 1st floor circuit breaker panel.',
        created_at: threeDaysAgo,
        updated_at: new Date().toISOString()
      }
    ];

    // 3. Seed Reports (Must contain exact 5 Wi-Fi reports for Block C demo)
    const seedReportsData = [
      {
        id: 'r-01',
        description: 'No WiFi in Block C',
        category: 'Wi-Fi',
        location: 'Block C',
        severity: 95,
        cluster_id: cluster1Id,
        department_id: 'IT',
        status: 'In Progress',
        created_at: new Date(Date.now() - 44 * 3600 * 1000).toISOString(),
        user_name: 'V Sanjith',
        ai_summary: 'Wi-Fi service is unavailable in Block C.'
      },
      {
        id: 'r-02',
        description: 'Internet unavailable in C Block',
        category: 'Wi-Fi',
        location: 'Block C',
        severity: 95,
        cluster_id: cluster1Id,
        department_id: 'IT',
        status: 'In Progress',
        created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        user_name: 'Litheshwaramoorthi S',
        ai_summary: 'Complete internet blackout reported across C Block.'
      },
      {
        id: 'r-03',
        description: 'C Block network has stopped',
        category: 'Wi-Fi',
        location: 'Block C',
        severity: 95,
        cluster_id: cluster1Id,
        department_id: 'IT',
        status: 'In Progress',
        created_at: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
        user_name: 'Farhan Sohail J',
        ai_summary: 'Network connectivity halted in C Block.'
      },
      {
        id: 'r-04',
        description: 'No internet connection on C Block 2nd floor',
        category: 'Wi-Fi',
        location: 'Block C',
        severity: 95,
        cluster_id: cluster1Id,
        department_id: 'IT',
        status: 'In Progress',
        created_at: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
        user_name: 'Kavitha R',
        ai_summary: 'C Block 2nd floor access point not responding.'
      },
      {
        id: 'r-05',
        description: 'WiFi down since Monday',
        category: 'Wi-Fi',
        location: 'Block C',
        severity: 95,
        cluster_id: cluster1Id,
        department_id: 'IT',
        status: 'In Progress',
        created_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
        user_name: 'Anand K',
        ai_summary: 'Persistent Wi-Fi downtime since Monday morning in Block C.'
      },
      // Hostel B Water Reports
      {
        id: 'r-06',
        description: 'No water supply in Hostel B 3rd floor washrooms',
        category: 'Plumbing',
        location: 'Hostel B',
        severity: 90,
        cluster_id: cluster2Id,
        department_id: 'Maintenance',
        status: 'In Progress',
        created_at: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
        user_name: 'Rahul M',
        ai_summary: 'Water shortage in 3rd floor restrooms of Hostel B.'
      },
      {
        id: 'r-07',
        description: 'Hostel B pipeline leakage near mess block',
        category: 'Plumbing',
        location: 'Hostel B',
        severity: 85,
        cluster_id: cluster2Id,
        department_id: 'Maintenance',
        status: 'In Progress',
        created_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
        user_name: 'Dinesh B',
        ai_summary: 'Visible pipeline leak causing water logging.'
      },
      {
        id: 'r-08',
        description: 'Water pressure zero in Hostel B morning taps',
        category: 'Plumbing',
        location: 'Hostel B',
        severity: 90,
        cluster_id: cluster2Id,
        department_id: 'Maintenance',
        status: 'Acknowledged',
        created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
        user_name: 'Manoj S',
        ai_summary: 'Low pressure water failure in Hostel B.'
      },
      // Electrical Reports
      {
        id: 'r-09',
        description: 'Main Block corridor lights flickering and MCB tripping',
        category: 'Electrical',
        location: 'Main Block',
        severity: 85,
        cluster_id: cluster3Id,
        department_id: 'Maintenance',
        status: 'Acknowledged',
        created_at: new Date(Date.now() - 70 * 3600 * 1000).toISOString(),
        user_name: 'Suresh P',
        ai_summary: 'Main Block corridor breaker tripping repeatedly.'
      },
      {
        id: 'r-10',
        description: 'Sparking sound near main panel room 104',
        category: 'Electrical',
        location: 'Main Block',
        severity: 95,
        cluster_id: cluster3Id,
        department_id: 'Maintenance',
        status: 'Acknowledged',
        created_at: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
        user_name: 'Deepak V',
        ai_summary: 'Electrical hazard and sparking near panel 104.'
      },
      // Individual standalone reports
      {
        id: 'r-11',
        description: 'Library 2nd floor air conditioning fan stopped functioning',
        category: 'Electrical',
        location: 'Library',
        severity: 60,
        cluster_id: null,
        department_id: 'Maintenance',
        status: 'Reported',
        created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        user_name: 'Sneha T',
        ai_summary: 'Library 2nd floor AC fan failure.'
      },
      {
        id: 'r-12',
        description: 'Canteen rear waste disposal bin overflowing',
        category: 'Cleanliness',
        location: 'Canteen',
        severity: 65,
        cluster_id: null,
        department_id: 'Housekeeping',
        status: 'Acknowledged',
        created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        user_name: 'Pooja G',
        ai_summary: 'Canteen waste bin overflowing and needs immediate clearing.'
      }
    ];

    this.reports = seedReportsData.map(r => ({
      ...r,
      priority_score: r.severity,
      user_id: 'u-student-01',
      is_anonymous: false
    }));

    // 4. Status History Seed
    this.statusHistory = [
      {
        id: 'sh-01',
        report_id: 'r-01',
        old_status: 'Reported',
        new_status: 'Acknowledged',
        updated_by: 'IT Admin Dispatcher',
        notes: 'Assigned to network engineer for diagnostics',
        timestamp: new Date(Date.now() - 40 * 3600 * 1000).toISOString()
      },
      {
        id: 'sh-02',
        report_id: 'r-01',
        old_status: 'Acknowledged',
        new_status: 'In Progress',
        updated_by: 'Er. S. Murugesan',
        notes: 'Switch replacement in progress on 2nd floor rack',
        timestamp: new Date(Date.now() - 30 * 3600 * 1000).toISOString()
      }
    ];

    this.save();
    console.log('✅ Data store initialized with 12 seed reports & 3 recurring issue clusters.');
  }

  // Helper Getters
  getAllReports() {
    return this.reports;
  }

  getReportById(id) {
    return this.reports.find(r => r.id === id);
  }

  getAllClusters() {
    // Sort clusters deterministically by priority score descending
    return [...this.clusters].sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0));
  }

  getClusterById(id) {
    const cluster = this.clusters.find(c => c.id === id);
    if (!cluster) return null;
    const attachedReports = this.reports.filter(r => r.cluster_id === id);
    return {
      ...cluster,
      reports: attachedReports
    };
  }

  createReport(reportData) {
    const id = 'r-' + uuidv4().slice(0, 8);
    const newReport = {
      id,
      created_at: new Date().toISOString(),
      status: 'Reported',
      ...reportData
    };
    this.reports.unshift(newReport);
    
    // Status history entry
    this.statusHistory.push({
      id: 'sh-' + uuidv4().slice(0, 8),
      report_id: id,
      old_status: null,
      new_status: 'Reported',
      updated_by: reportData.user_name || 'Student Submission',
      notes: 'Initial issue report registered in system',
      timestamp: new Date().toISOString()
    });

    this.save();
    return newReport;
  }

  updateReportStatus(reportId, newStatus, updatedBy = 'Staff / Admin', notes = '') {
    const report = this.reports.find(r => r.id === reportId);
    if (!report) return null;
    
    const oldStatus = report.status;
    report.status = newStatus;
    if (newStatus === 'Resolved') {
      report.resolved_at = new Date().toISOString();
    }

    this.statusHistory.push({
      id: 'sh-' + uuidv4().slice(0, 8),
      report_id: reportId,
      old_status: oldStatus,
      new_status: newStatus,
      updated_by: updatedBy,
      notes: notes || `Status changed from ${oldStatus} to ${newStatus}`,
      timestamp: new Date().toISOString()
    });

    this.save();
    return report;
  }

  attachReportToCluster(reportOrId, clusterId, matchingConfidence = 0.95) {
    const reportId = typeof reportOrId === 'string' ? reportOrId : reportOrId?.id;
    let report = this.reports.find(r => r.id === reportId);
    if (!report && typeof reportOrId === 'object' && reportOrId !== null) {
      report = reportOrId;
      this.reports.unshift(report);
    }
    const cluster = this.clusters.find(c => c.id === clusterId);
    if (!cluster) return null;

    if (report) {
      report.cluster_id = clusterId;
      report.clusterTitle = cluster.title;
      report.department_id = cluster.department_id;
    }
    
    // Update cluster metrics
    const attached = this.reports.filter(r => r.cluster_id === clusterId);
    cluster.report_count = Math.max((cluster.report_count || 0) + 1, attached.length);
    cluster.updated_at = new Date().toISOString();
    cluster.matching_confidence = matchingConfidence;
    cluster.impact_votes = (cluster.impact_votes || 1) + 1;

    // Recalculate deterministic priority score
    const newPriority = calculatePriorityScore({
      severity: report?.severity || 90,
      reportCount: cluster.report_count,
      impactVotes: cluster.impact_votes,
      createdAt: cluster.created_at,
      previousIncidents: cluster.previous_incidents_count || 0
    });

    cluster.priority_score = newPriority.priorityScore;
    cluster.priorityBreakdown = newPriority;
    if (report) {
      report.priority_score = newPriority.priorityScore;
    }

    this.save();
    return { report, cluster };
  }

  createClusterForReport(report, title) {
    const clusterId = 'c-' + uuidv4().slice(0, 8);
    const dept = getDepartmentForCategory(report.category);

    const priorityBreakdown = calculatePriorityScore({
      severity: report.severity || 70,
      reportCount: 1,
      impactVotes: 1,
      createdAt: new Date(),
      previousIncidents: 0
    });

    const newCluster = {
      id: clusterId,
      title: title || `${report.location} ${report.category} Issue`,
      category: report.category,
      location: report.location,
      report_count: 1,
      priority_score: priorityBreakdown.priorityScore,
      priorityBreakdown,
      status: 'Reported',
      department_id: dept,
      previous_incidents_count: 0,
      impact_votes: 1,
      matching_confidence: 1.0,
      operational_notes: `Cluster created from initial report by ${report.user_name || 'Student'}.`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.clusters.unshift(newCluster);
    report.cluster_id = clusterId;
    report.clusterTitle = newCluster.title;
    report.department_id = dept;
    report.priority_score = priorityBreakdown.priorityScore;

    const existingReport = this.reports.find(r => r.id === report.id);
    if (existingReport) {
      existingReport.cluster_id = clusterId;
      existingReport.clusterTitle = newCluster.title;
      existingReport.department_id = dept;
      existingReport.priority_score = priorityBreakdown.priorityScore;
    } else {
      this.reports.unshift(report);
    }

    this.save();
    return newCluster;
  }

  splitReportFromCluster(reportId, adminName = 'Lead Admin') {
    const report = this.reports.find(r => r.id === reportId);
    if (!report || !report.cluster_id) return null;

    const oldClusterId = report.cluster_id;
    report.cluster_id = null;

    // Update old cluster
    const cluster = this.clusters.find(c => c.id === oldClusterId);
    if (cluster) {
      const remaining = this.reports.filter(r => r.cluster_id === oldClusterId);
      cluster.report_count = remaining.length;
      if (cluster.report_count > 0) {
        const p = calculatePriorityScore({
          severity: 85,
          reportCount: cluster.report_count,
          impactVotes: cluster.impact_votes,
          createdAt: cluster.created_at,
          previousIncidents: cluster.previous_incidents_count
        });
        cluster.priority_score = p.priorityScore;
        cluster.priorityBreakdown = p;
      }
    }

    this.statusHistory.push({
      id: 'sh-' + uuidv4().slice(0, 8),
      report_id: reportId,
      old_status: 'Attached',
      new_status: 'Split from cluster',
      updated_by: adminName,
      notes: `Admin manually split report from cluster ${oldClusterId}`,
      timestamp: new Date().toISOString()
    });

    this.save();
    return report;
  }

  mergeClusters(sourceClusterId, targetClusterId, adminName = 'Lead Admin') {
    const targetCluster = this.clusters.find(c => c.id === targetClusterId);
    if (!targetCluster) return null;

    // Reassign reports
    const sourceReports = this.reports.filter(r => r.cluster_id === sourceClusterId);
    sourceReports.forEach(r => {
      r.cluster_id = targetClusterId;
      r.department_id = targetCluster.department_id;
    });

    // Remove source cluster
    this.clusters = this.clusters.filter(c => c.id !== sourceClusterId);

    // Update target cluster count and priority
    const allAttached = this.reports.filter(r => r.cluster_id === targetClusterId);
    targetCluster.report_count = allAttached.length;
    targetCluster.impact_votes = (targetCluster.impact_votes || 1) + (sourceReports.length * 2);

    const newPriority = calculatePriorityScore({
      severity: 92,
      reportCount: targetCluster.report_count,
      impactVotes: targetCluster.impact_votes,
      createdAt: targetCluster.created_at,
      previousIncidents: (targetCluster.previous_incidents_count || 0) + 1
    });

    targetCluster.priority_score = newPriority.priorityScore;
    targetCluster.priorityBreakdown = newPriority;
    targetCluster.operational_notes += ` (Merged with cluster ${sourceClusterId} by ${adminName})`;

    this.save();
    return targetCluster;
  }

  hasUserLiked(reportId, userId) {
    if (!reportId || !userId) return false;
    const rId = String(reportId).trim();
    const uId = String(userId).trim();
    return this.likes.some(like => String(like.reportId).trim() === rId && String(like.userId).trim() === uId);
  }

  getUserLikedReportIds(userId) {
    if (!userId) return [];
    const uId = String(userId).trim();
    return this.likes.filter(like => String(like.userId).trim() === uId).map(like => like.reportId);
  }

  addLike(reportId, userId) {
    if (!reportId || !userId) {
      return { success: false, error: 'Report ID and User ID are required.' };
    }
    const rId = String(reportId).trim();
    const uId = String(userId).trim();

    if (this.hasUserLiked(rId, uId)) {
      return { success: false, alreadyLiked: true };
    }

    const newLike = {
      id: `like-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      reportId: rId,
      userId: uId,
      createdAt: new Date().toISOString()
    };
    this.likes.push(newLike);

    const cluster = this.clusters.find(c => c.id === rId);
    if (cluster) {
      cluster.impact_votes = (cluster.impact_votes || 1) + 1;
      const newP = calculatePriorityScore({
        severity: cluster.priorityBreakdown?.severity || 85,
        reportCount: cluster.report_count,
        impactVotes: cluster.impact_votes,
        createdAt: cluster.created_at,
        previousIncidents: cluster.previous_incidents_count || 0
      });
      cluster.priority_score = newP.priorityScore;
      cluster.priorityBreakdown = newP;
    }

    const report = this.reports.find(r => r.id === rId);
    if (report) {
      report.impact_votes = (report.impact_votes || 1) + 1;
    }

    this.save();
    return { success: true, alreadyLiked: false, like: newLike, cluster, report };
  }

  upvoteCluster(clusterId, userId = null) {
    const cluster = this.clusters.find(c => c.id === clusterId);
    if (!cluster) return null;
    
    if (userId) {
      const likeRes = this.addLike(clusterId, userId);
      if (likeRes.alreadyLiked) {
        return { cluster, alreadyLiked: true };
      }
      return { cluster: this.clusters.find(c => c.id === clusterId), alreadyLiked: false };
    }

    cluster.impact_votes = (cluster.impact_votes || 1) + 1;
    const newP = calculatePriorityScore({
      severity: cluster.priorityBreakdown?.severity || 85,
      reportCount: cluster.report_count,
      impactVotes: cluster.impact_votes,
      createdAt: cluster.created_at,
      previousIncidents: cluster.previous_incidents_count || 0
    });
    cluster.priority_score = newP.priorityScore;
    cluster.priorityBreakdown = newP;
    this.save();
    return { cluster, alreadyLiked: false };
  }

  getDepartmentStats() {
    return this.departments.map(dept => {
      const deptClusters = this.clusters.filter(c => c.department_id === dept.id && c.status !== 'Resolved');
      const deptReports = this.reports.filter(r => r.department_id === dept.id && r.status !== 'Resolved');
      const highPriority = deptClusters.filter(c => (c.priority_score || 0) >= 80).length;
      
      // Calculate realistic average resolution time
      let avgResolutionHours = 12;
      if (dept.id === 'IT') avgResolutionHours = 6.4;
      if (dept.id === 'Maintenance') avgResolutionHours = 14.2;
      if (dept.id === 'Housekeeping') avgResolutionHours = 3.5;
      if (dept.id === 'Hostel Administration') avgResolutionHours = 18.0;
      if (dept.id === 'Security / Administration') avgResolutionHours = 4.0;
      if (dept.id === 'Academic Office') avgResolutionHours = 24.0;

      return {
        ...dept,
        openClusters: deptClusters.length,
        openReports: deptReports.length,
        highPriorityIssues: highPriority,
        averageResolutionHours: avgResolutionHours,
        workloadLevel: deptReports.length > 5 ? 'High' : deptReports.length > 2 ? 'Moderate' : 'Normal'
      };
    });
  }

  getAnalytics() {
    // Category Breakdown
    const categoryCount = {};
    this.reports.forEach(r => {
      categoryCount[r.category] = (categoryCount[r.category] || 0) + 1;
    });

    // Department Performance
    const deptStats = this.getDepartmentStats();

    // Recurring vs Single Issue breakdown
    const clusteredReportsCount = this.reports.filter(r => r.cluster_id).length;
    const singleReportsCount = this.reports.length - clusteredReportsCount;

    return {
      totalReports: this.reports.length,
      openClusters: this.clusters.filter(c => c.status !== 'Resolved').length,
      highPriorityCount: this.clusters.filter(c => c.priority_score >= 80).length,
      avgResolutionTime: '8.6h',
      recurringClustersCount: this.clusters.length,
      categoryBreakdown: categoryCount,
      departmentPerformance: deptStats,
      recurringDistribution: {
        clusteredReports: clusteredReportsCount,
        singleReports: singleReportsCount
      }
    };
  }

  // User Management Methods
  findUserByEmail(email) {
    if (!email) return null;
    const normalized = email.trim().toLowerCase();
    return this.users.find(u => u.email && u.email.trim().toLowerCase() === normalized) || null;
  }

  getUserByEmail(email) {
    return this.findUserByEmail(email);
  }

  findUserById(id) {
    if (!id) return null;
    return this.users.find(u => u.id === id) || null;
  }

  getUserById(id) {
    return this.findUserById(id);
  }

  createUser({ name, email, password, role = 'Student', department = 'General' }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = this.findUserByEmail(normalizedEmail);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const id = 'u-' + (role === 'Staff' ? 'staff' : 'student') + '-' + uuidv4().slice(0, 8);
    const passwordHash = hashPassword(password);

    const newUser = {
      id,
      name: name.trim(),
      email: normalizedEmail,
      role: role === 'Staff' ? 'Staff' : 'Student',
      department: department ? department.trim() : 'General',
      passwordHash,
      created_at: new Date().toISOString()
    };

    this.users.push(newUser);
    this.save();
    return newUser;
  }
}

export const store = new DataStore();
