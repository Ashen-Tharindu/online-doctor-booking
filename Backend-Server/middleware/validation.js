// Extra reusable validators (used on controllers if needed)
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isFutureDate = (d) => {
  try { return new Date(d) >= new Date(new Date().toDateString()); } catch { return false; }
};
const isValidTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t); // HH:mm

module.exports = { isValidEmail, isFutureDate, isValidTime };
