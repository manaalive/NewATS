/**
 * Centralized date formatting utilities
 */

/**
 * Formats date to USA standard (MM/DD/YYYY)
 * @param {Date|string} dateInput - Date object or ISO string
 * @returns {string} Formatted date in MM/DD/YYYY format
 */
export const formatDateUSA = (dateInput) => {
  if (!dateInput) return 'Not Set';
  
  try {
    const date = new Date(dateInput);
    if (isNaN(date)) return 'Invalid Date';
    
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const year = date.getUTCFullYear();
    
    return `${month}/${day}/${year}`;
  } catch (err) {
    console.error('Date formatting error:', err);
    return 'Invalid Date';
  }
};

/**
 * Formats date to ISO string (YYYY-MM-DD)
 * @param {Date|string} dateInput - Date object or ISO string
 * @returns {string} Formatted date in YYYY-MM-DD format
 */
export const formatDateISO = (dateInput) => {
  if (!dateInput) return 'Not Set';
  
  try {
    const date = new Date(dateInput);
    if (isNaN(date)) return 'Invalid Date';
    
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (err) {
    console.error('Date formatting error:', err);
    return 'Invalid Date';
  }
};
