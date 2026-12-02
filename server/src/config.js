/**
 * TalentFlow Central Configuration
 * Single source of truth for port and origin settings.
 * Never hardcode these values in any other file.
 */
module.exports = {
  PORT: process.env.PORT || 5000,
  CLIENT_ORIGINS: ['http://localhost:3000', 'http://localhost:5173'],
};
