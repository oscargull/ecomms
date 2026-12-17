/**
 * Business icons by type, plus the Zamora map bounds/center.
 * Ported from React utils/helpers.js getNegocioIconPath().
 */

/** Map Zamora bounds */
export const ZAMORA_BOUNDS = {
  southWest: [41.47, -5.79] as [number, number],
  northEast: [41.54, -5.69] as [number, number],
};

export const ZAMORA_CENTER: [number, number] = [41.506, -5.74];

/** Business types with their own icon in public/building_icons; the rest use other.svg. */
const ICONS = new Set([
  'amenity_restaurant',
  'amenity_cafe',
  'amenity_bar',
  'amenity_fast_food',
  'amenity_pharmacy',
  'shop_supermarket',
  'shop_convenience',
  'shop_bakery',
  'shop_butcher',
  'shop_greengrocer',
  'shop_seafood',
  'shop_alcohol',
]);

export function getNegocioIconPath(tipo: string | null | undefined): string {
  const type = String(tipo).toLowerCase();
  return `/building_icons/${ICONS.has(type) ? type : 'other'}.svg`;
}
