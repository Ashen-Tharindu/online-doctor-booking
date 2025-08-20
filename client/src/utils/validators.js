export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');
export const required = (v) => (v !== undefined && v !== null && String(v).trim().length > 0);
