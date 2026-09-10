import Notification from '../models/Notification.js';

/**
 * Creates a notification record in MongoDB
 */
export async function createNotification({ recipient, problem = null, title, message, type = 'SYSTEM' }) {
  try {
    if (!recipient) return null;
    const notification = await Notification.create({
      recipient,
      problem: problem?._id || problem || null,
      title,
      message,
      type
    });
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
}

/**
 * Notify student that their problem was submitted
 */
export async function notifyProblemSubmitted(problem, user) {
  return await createNotification({
    recipient: user._id || user.id || problem.reportedBy,
    problem: problem._id,
    title: 'Problem Submitted Successfully',
    message: `Your report "${problem.title}" has been registered. AI categorized it as ${problem.category} (${problem.severity} severity).`,
    type: 'PROBLEM_SUBMITTED'
  });
}

/**
 * Notify student and staff when a problem is assigned
 */
export async function notifyProblemAssigned(problem, staffUser) {
  const notifications = [];

  // Notify student
  if (problem.reportedBy) {
    notifications.push(
      createNotification({
        recipient: problem.reportedBy,
        problem: problem._id,
        title: 'Problem Assigned to Staff',
        message: `Your report "${problem.title}" has been assigned to staff member ${staffUser.name || 'a team specialist'}.`,
        type: 'PROBLEM_ASSIGNED'
      })
    );
  }

  // Notify assigned staff
  if (staffUser && (staffUser._id || staffUser.id)) {
    notifications.push(
      createNotification({
        recipient: staffUser._id || staffUser.id,
        problem: problem._id,
        title: 'New Problem Task Assigned',
        message: `You have been assigned to resolve problem "${problem.title}" in ${problem.location?.block || 'Campus'}.`,
        type: 'PROBLEM_ASSIGNED'
      })
    );
  }

  return await Promise.all(notifications);
}

/**
 * Notify student when problem status changes
 */
export async function notifyStatusChanged(problem, oldStatus, newStatus, updatedBy) {
  if (!problem.reportedBy) return null;

  let title = `Status Updated: ${newStatus}`;
  let type = 'STATUS_CHANGED';

  if (newStatus === 'Resolved') {
    title = 'Problem Resolved';
    type = 'PROBLEM_RESOLVED';
  } else if (newStatus === 'Reopened') {
    title = 'Problem Reopened';
    type = 'PROBLEM_REOPENED';
  }

  return await createNotification({
    recipient: problem.reportedBy,
    problem: problem._id,
    title,
    message: `Your report "${problem.title}" status changed from "${oldStatus}" to "${newStatus}" by ${updatedBy?.name || 'Staff'}.`,
    type
  });
}

export default {
  createNotification,
  notifyProblemSubmitted,
  notifyProblemAssigned,
  notifyStatusChanged
};
