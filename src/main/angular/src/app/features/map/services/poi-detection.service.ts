import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface PoiResult {
  id: number;
  type: string;
  lat: number;
  lon: number;
  tags: Record<string, string>;
}

export interface GeocodedAddress {
  fullAddress: string;
  street?: string;
  houseNumber?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

/**
 * POI Detection service - queries Overpass API for nearby points of interest
 * and Nominatim for reverse geocoding. Ported from React Map.jsx detectPOI().
 */
@Injectable({ providedIn: 'root' })
export class PoiDetectionService {
  private http = inject(HttpClient);

  /**
   * Detect POI near given coordinates using Overpass API.
   * Queries nodes/ways/relations within 30m matching shop|amenity|tourism|office|leisure.
   * Returns the element with the most tags (most descriptive).
   */
  detectPOI(lat: number, lng: number): Observable<PoiResult | null> {
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
        way(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
        relation(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
      );
      out body;
      >;
      out skel qt;
    `;

    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;

    return this.http.get<{ elements: any[] }>(url).pipe(
      map(response => {
        if (!response.elements || response.elements.length === 0) {
          return null;
        }

        // Pick element with most tags (most descriptive)
        const poi = response.elements.reduce((prev, current) => {
          const prevTags = Object.keys(prev.tags || {}).length;
          const currentTags = Object.keys(current.tags || {}).length;
          return currentTags > prevTags ? current : prev;
        });

        // Extract coordinates - element may have lat/lon or tags may have them
        let poiLat = poi.lat || (poi.tags && poi.tags['lat']);
        let poiLon = poi.lon || (poi.tags && poi.tags['lon']);

        if (!poiLat || !poiLon) {
          poiLat = lat;
          poiLon = lng;
        }

        return {
          id: poi.id,
          type: poi.type,
          lat: Number(poiLat),
          lon: Number(poiLon),
          tags: poi.tags || {}
        };
      }),
      catchError(error => {
        console.error('Error detecting POI:', error);
        return of(null);
      })
    );
  }

  /**
   * Reverse geocode coordinates using Nominatim API.
   * Ported from React MapPicker.jsx reverseGeocode().
   */
  reverseGeocode(lat: number, lng: number): Observable<GeocodedAddress | null> {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;

    return this.http.get<any>(url).pipe(
      map(data => {
        if (!data || !data.address) {
          return null;
        }

        const addr = data.address;
        const street = addr.road || addr.pedestrian || addr.street || '';
        const houseNumber = addr.house_number || '';
        const city = addr.city || addr.town || addr.village || addr.municipality || '';
        const postalCode = addr.postcode || '';
        const country = addr.country || '';

        const fullAddress = data.display_name || [street, houseNumber, city, postalCode, country].filter(Boolean).join(', ');

        return {
          fullAddress,
          street: street || undefined,
          houseNumber: houseNumber || undefined,
          city: city || undefined,
          postalCode: postalCode || undefined,
          country: country || undefined,
        };
      }),
      catchError(error => {
        console.error('Error reverse geocoding:', error);
        return of(null);
      })
    );
  }
}
