// Small input-validation helpers shared by controllers.
const isPosInt = (v) => Number.isInteger(Number(v)) && Number(v) > 0 && String(v).trim() !== '';
const toPosInt = (v) => (isPosInt(v) ? Number(v) : null);
const isMoney = (v) => v !== '' && v !== null && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) < 10000000;
const isNonNegInt = (v) => v !== '' && v !== null && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) < 1000000;
const cleanStr = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const GROUPS = ['Men', 'Women', 'Unisex', 'Kids'];

// Returns an error message, or null when the product payload is valid.
function validateProduct(p) {
  if (!p || typeof p !== 'object') return 'Product data is required.';
  if (!cleanStr(p.name, 255)) return 'Product name is required.';
  if (!cleanStr(p.category, 100)) return 'Category is required.';
  if (!isMoney(p.price) || Number(p.price) <= 0) return 'Price must be a positive number.';
  if (p.originalPrice != null && p.originalPrice !== '' && !isMoney(p.originalPrice)) return 'Original price is invalid.';
  if (!isNonNegInt(p.stock)) return 'Stock must be a whole number of zero or more.';
  if (p.reorder_level != null && !isNonNegInt(p.reorder_level)) return 'Reorder level is invalid.';
  if (p.targetGroup && !GROUPS.includes(p.targetGroup)) return 'Target group is invalid.';
  return null;
}

module.exports = { isPosInt, toPosInt, isMoney, isNonNegInt, cleanStr, validateProduct };
