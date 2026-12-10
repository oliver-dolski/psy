// Wpisy przykładowe do testów logiki (format API z README).
let n = 0;
const spacer = (data, bailey, zola, extra = {}) => ({
  id: 's' + ++n, typ: 'spacer', data, zmieniono: n, kto: 'A', trening: false,
  psy: { ...(bailey ? { bailey } : {}), ...(zola ? { zola } : {}) }, ...extra,
});
const cwiczenie = (data, cw, pies, poziom, ocena, extra = {}) => ({ id: 'c' + ++n, typ: 'cwiczenie', data, zmieniono: n, kto: 'B', cwiczenie: cw, pies, poziom, ocena, ...extra });
module.exports = { spacer, cwiczenie };
