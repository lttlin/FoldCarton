'use strict'
function dimensions(w, d, h) {
  return [2 * w + 2 * d + 12, h + 2 * d + 20]
}
if (typeof module !== 'undefined') module.exports = { dimensions }
