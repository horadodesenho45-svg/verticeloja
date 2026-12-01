function calcularTotal(priceCents, quantity, coupon) {
  const subtotal = quantity * priceCents
  let discount = 0
  if (coupon === 'VERTICE40' && subtotal >= 60000) discount = 4000
  if (coupon === 'VERTICE24' && subtotal >= 2400) discount = Math.round(subtotal * 0.12)
  else if (coupon === 'VERTICE50' && subtotal >= 3000) discount = Math.round(subtotal * 0.13)
  if (coupon === 'LOJA15' && subtotal >= 39000) discount = 1500
  if (coupon === 'DUPLA' && quantity >= 2) discount = Math.round(subtotal / 100)
  return {subtotal, discount, total: subtotal - discount}
}
if (typeof module !== 'undefined') module.exports = calcularTotal
