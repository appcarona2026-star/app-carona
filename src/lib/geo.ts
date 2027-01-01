/** Distância em quilômetros entre dois pontos [latitude, longitude] (fórmula de haversine). */
export function distanciaKm(a: [number, number], b: [number, number]) {
  const r = (g: number) => (g * Math.PI) / 180
  const dLat = r(b[0] - a[0])
  const dLng = r(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
