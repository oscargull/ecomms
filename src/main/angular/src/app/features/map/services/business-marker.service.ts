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

/** Business type → icon path mapping */
const ICON_MAP: Record<string, string> = {
  amenity_restaurant: '/building_icons/amenity_restaurant.png',
  amenity_cafe: '/building_icons/amenity_cafe.png',
  amenity_bar: '/building_icons/amenity_bar.png',
  amenity_fast_food: '/building_icons/amenity_fast_food.png',
  amenity_pharmacy: '/building_icons/amenity_pharmacy.png',
  shop_supermarket: '/building_icons/shop_supermarket.png',
  shop_convenience: '/building_icons/shop_convenience.png',
  shop_bakery: '/building_icons/shop_bakery.png',
  shop_butcher: '/building_icons/shop_butcher.png',
  shop_greengrocer: '/building_icons/shop_greengrocer.png',
};

export function getNegocioIconPath(tipo: string | null | undefined): string {
  if (!tipo) return '/building_icons/other.png';
  return ICON_MAP[String(tipo).toLowerCase()] || '/building_icons/other.png';
}
