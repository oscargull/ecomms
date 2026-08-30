/**
 * Business marker service - creates custom Leaflet icons based on business type.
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
  'amenity_restaurant': '/building_icons/amenity_restaurant.png',
  'amenity_cafe': '/building_icons/amenity_cafe.png',
  'amenity_bar': '/building_icons/amenity_bar.png',
  'amenity_fast_food': '/building_icons/amenity_fast_food.png',
  'amenity_pharmacy': '/building_icons/amenity_pharmacy.png',
  'shop_supermarket': '/building_icons/shop_supermarket.png',
  'shop_convenience': '/building_icons/shop_convenience.png',
  'shop_bakery': '/building_icons/shop_bakery.png',
  'shop_butcher': '/building_icons/shop_butcher.png',
  'shop_greengrocer': '/building_icons/shop_greengrocer.png',
};

export function getNegocioIconPath(tipo: string | null | undefined): string {
  if (!tipo) return '/building_icons/other.png';
  return ICON_MAP[String(tipo).toLowerCase()] || '/building_icons/other.png';
}

/**
 * Create a Leaflet icon for a business marker.
 * Must be called after Leaflet is dynamically imported.
 */
export function createBusinessIcon(L: any, tipo: string | null | undefined): any {
  const iconPath = getNegocioIconPath(tipo);
  return new L.Icon({
    iconUrl: iconPath,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
    shadowSize: [41, 41]
  });
}

/** Truck icon for delivery animations (base64 SVG) */
export const DELIVERY_ICON_URL = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTUgMTdDNi4xMDQ1NyAxNyA3IDE2LjEwNDYgNyAxNUM3IDEzLjg5NTQgNi4xMDQ1NyAxMyA1IDEzQzMuODk1NDMgMTMgMyAxMy44OTU0IDMgMTVDMyAxNi4xMDQ2IDMuODk1NDMgMTcgNSAxN1pNNSAxN1YxMUgxOU0xOSAxN0gyMU0xOSAxN0gyMU0xOSAxN0MyMC4xMDQ2IDE3IDIxIDE2LjEwNDYgMjEgMTVDMjEgMTMuODk1NCAyMC4xMDQ2IDEzIDE5IDEzQzE3Ljg5NTQgMTMgMTcgMTMuODk1NCAxNyAxNUMxNyAxNi4xMDQ2IDE3Ljg5NTQgMTcgMTkgMTdaTTUgMTdWNUgxOVYxN00xOSAxN0g1IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=';

/**
 * Create a Leaflet icon for delivery truck animation.
 * Must be called after Leaflet is dynamically imported.
 */
export function createDeliveryIcon(L: any): any {
  return new L.Icon({
    iconUrl: DELIVERY_ICON_URL,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}
