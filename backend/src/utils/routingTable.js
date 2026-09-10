/**
 * Fixed Backend Department Routing Table
 * 
 * IMPORTANT:
 * The Gemini model must NEVER directly decide the department.
 * AI determines category -> Backend routing table maps category to Department.
 */

export const CATEGORY_DEPARTMENT_MAP = {
  'Wi-Fi': 'IT',
  'Network': 'IT',
  'Electrical': 'Maintenance',
  'Plumbing': 'Maintenance',
  'Cleanliness': 'Housekeeping',
  'Hostel': 'Hostel Administration',
  'Safety': 'Security / Administration',
  'Academic': 'Academic Office'
};

export const DEPARTMENTS = [
  { id: 'IT', name: 'IT & Infrastructure', head: 'Dr. R. Arunkumar', email: 'it.admin@campus.edu' },
  { id: 'Maintenance', name: 'Facilities & Maintenance', head: 'Er. S. Murugesan', email: 'maintenance@campus.edu' },
  { id: 'Housekeeping', name: 'Campus Cleanliness & Housekeeping', head: 'Mrs. K. Vasanthi', email: 'housekeeping@campus.edu' },
  { id: 'Hostel Administration', name: 'Hostel Management Office', head: 'Prof. N. Balaji', email: 'hostel.warden@campus.edu' },
  { id: 'Security / Administration', name: 'Campus Safety & Vigilance', head: 'Maj. V. Rajendran', email: 'security@campus.edu' },
  { id: 'Academic Office', name: 'Academic Affairs & Records', head: 'Dr. P. Sharmila', email: 'academics@campus.edu' }
];

export const VALID_CATEGORIES = [
  'Wi-Fi',
  'Network',
  'Electrical',
  'Plumbing',
  'Cleanliness',
  'Hostel',
  'Safety',
  'Academic'
];

/**
 * Maps an AI-detected category to its designated Department ID.
 * @param {string} category 
 * @returns {string} Department ID
 */
export function getDepartmentForCategory(category) {
  if (!category) return 'Maintenance';
  
  // Direct match
  if (CATEGORY_DEPARTMENT_MAP[category]) {
    return CATEGORY_DEPARTMENT_MAP[category];
  }
  
  // Normalized lookup
  const cleanCat = category.trim().toLowerCase();
  for (const [cat, dept] of Object.entries(CATEGORY_DEPARTMENT_MAP)) {
    if (cleanCat.includes(cat.toLowerCase()) || cat.toLowerCase().includes(cleanCat)) {
      return dept;
    }
  }
  
  if (cleanCat.includes('wifi') || cleanCat.includes('internet') || cleanCat.includes('lan') || cleanCat.includes('server')) {
    return 'IT';
  }
  if (cleanCat.includes('water') || cleanCat.includes('pipe') || cleanCat.includes('leak') || cleanCat.includes('drain')) {
    return 'Maintenance';
  }
  if (cleanCat.includes('power') || cleanCat.includes('light') || cleanCat.includes('fan') || cleanCat.includes('ac') || cleanCat.includes('wire')) {
    return 'Maintenance';
  }
  if (cleanCat.includes('trash') || cleanCat.includes('dust') || cleanCat.includes('garbage') || cleanCat.includes('washroom') || cleanCat.includes('clean')) {
    return 'Housekeeping';
  }
  if (cleanCat.includes('room') || cleanCat.includes('mess') || cleanCat.includes('warden') || cleanCat.includes('dorm')) {
    return 'Hostel Administration';
  }
  if (cleanCat.includes('guard') || cleanCat.includes('theft') || cleanCat.includes('gate') || cleanCat.includes('camera') || cleanCat.includes('emergency')) {
    return 'Security / Administration';
  }

  return 'Maintenance';
}
