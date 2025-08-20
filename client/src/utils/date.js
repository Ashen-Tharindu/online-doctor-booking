export const toDisplayDate = (iso) => {
  try { return new Date(iso).toLocaleDateString(); } catch { return iso; }
};
