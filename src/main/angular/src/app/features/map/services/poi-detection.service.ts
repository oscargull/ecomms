import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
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
 * POI detection against the app's local OSM copy (GET /api/location/poi, vault dec-007),
 * plus Nominatim for reverse geocoding addresses.
 */
@Injectable({ providedIn: 'root' })
export class PoiDetectionService {
  private http = inject(HttpClient);

  /** Most descriptive POI within ~30 m of the point, or null (204) when there is none. */
  detectPOI(lat: number, lng: number): Observable<PoiResult | null> {
    return this.http.get<PoiResult | null>('/api/location/poi', { params: { lat, lng } }).pipe(
      catchError((error) => {
        console.error('Error detecting POI:', error);
        return of(null);
      }),
    );
  }

  /**
   * Reverse geocode coordinates using Nominatim API.
   * Ported from React MapPicker.jsx reverseGeocode().
   */
  reverseGeocode(lat: number, lng: number): Observable<GeocodedAddress | null> {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;

    return this.http.get<any>(url).pipe(
      map((data) => {
        if (!data || !data.address) {
          return null;
        }

        const addr = data.address;
        const street = addr.road || addr.pedestrian || addr.street || '';
        const houseNumber = addr.house_number || '';
        const city = addr.city || addr.town || addr.village || addr.municipality || '';
        const postalCode = addr.postcode || '';
        const country = addr.country || '';

        const fullAddress =
          data.display_name ||
          [street, houseNumber, city, postalCode, country].filter(Boolean).join(', ');

        return {
          fullAddress,
          street: street || undefined,
          houseNumber: houseNumber || undefined,
          city: city || undefined,
          postalCode: postalCode || undefined,
          country: country || undefined,
        };
      }),
      catchError((error) => {
        console.error('Error reverse geocoding:', error);
        return of(null);
      }),
    );
  }
}
