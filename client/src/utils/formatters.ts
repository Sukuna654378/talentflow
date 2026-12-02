/**
 * TalentFlow Localization Utils
 * Handles French date and currency formatting for the entire platform.
 */

/**
 * Formats a date string or object to DD/MM/YYYY
 * @param {string|Date} date 
 * @returns {string}
 */
export const formatDateFR = (date: string | Date | null | undefined): string => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Formats a number to Moroccan/French currency format: 19 950,00 MAD
 * @param {number} amount 
 * @returns {string}
 */
export const formatMAD = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '0,00 MAD';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + ' MAD';
};
