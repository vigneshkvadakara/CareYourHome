import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';
import type { AddressInput } from '../types/models';

export type LocationErrorCode = 'denied' | 'unavailable' | 'timeout';

export class LocationError extends Error {
  code: LocationErrorCode;

  constructor(code: LocationErrorCode) {
    super(LOCATION_ERROR_MESSAGES[code]);
    this.name = 'LocationError';
    this.code = code;
  }
}

export const LOCATION_ERROR_MESSAGES: Record<LocationErrorCode, string> = {
  denied:
    'Location permission was not given. You can type your address below, or allow location in Settings.',
  unavailable:
    'We couldn’t detect your location. Please make sure location is turned on, or type your address below.',
  timeout:
    'Finding your location is taking too long. Please try again or type your address below.',
};

Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
  locationProvider: 'auto',
});

async function ensurePermission(): Promise<void> {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Use your location?',
        message:
          'Care Your Home uses your location to fill in your service address.',
        buttonPositive: 'Allow',
        buttonNegative: 'Not now',
      },
    );
    if (result !== PermissionsAndroid.RESULTS.GRANTED) {
      throw new LocationError('denied');
    }
    return;
  }
  await new Promise<void>((resolve, reject) =>
    Geolocation.requestAuthorization(resolve, () =>
      reject(new LocationError('denied')),
    ),
  );
}

interface Coords {
  latitude: number;
  longitude: number;
}

function positionOnce(highAccuracy: boolean, timeout: number): Promise<Coords> {
  return new Promise((resolve, reject) =>
    Geolocation.getCurrentPosition(
      position =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      error => {
        // GeolocationError codes: 1 = denied, 2 = unavailable, 3 = timeout.
        const code: LocationErrorCode =
          error.code === 1 ? 'denied' : error.code === 3 ? 'timeout' : 'unavailable';
        reject(new LocationError(code));
      },
      { enableHighAccuracy: highAccuracy, timeout, maximumAge: 60000 },
    ),
  );
}

/**
 * Tries a quick network-based fix first, then falls back to GPS, which some
 * devices (and emulators) need when no network location is available.
 */
async function currentPosition(): Promise<Coords> {
  try {
    return await positionOnce(false, 8000);
  } catch (e) {
    if (e instanceof LocationError && e.code === 'denied') {
      throw e;
    }
    return positionOnce(true, 15000);
  }
}

interface NominatimAddress {
  house_number?: string;
  building?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  village?: string;
  town?: string;
  city?: string;
  county?: string;
  state_district?: string;
  postcode?: string;
}

/**
 * Reverse geocoding via OpenStreetMap Nominatim (no API key, light usage only).
 * Swap for Google Geocoding or your backend before scaling up.
 */
async function reverseGeocode(coords: Coords): Promise<Partial<AddressInput>> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${coords.latitude}&lon=${coords.longitude}`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'CareYourHomeApp/0.1',
      'Accept-Language': 'en',
    },
  });
  if (!response.ok) {
    return {};
  }
  const json = (await response.json()) as { address?: NominatimAddress };
  const a = json.address ?? {};
  const line1 = [a.house_number, a.building].filter(Boolean).join(', ');
  const street = [a.road, a.neighbourhood ?? a.suburb ?? a.village]
    .filter(Boolean)
    .join(', ');
  const pin = (a.postcode ?? '').replace(/\s/g, '');
  return {
    line1: line1 || undefined,
    street: street || undefined,
    city: a.city ?? a.town ?? a.state_district ?? a.county,
    pin: /^\d{6}$/.test(pin) ? pin : undefined,
  };
}

export interface DetectedLocation {
  coords: Coords;
  fields: Partial<AddressInput>;
}

/** Asks for permission, reads GPS and pre-fills as many address fields as possible. */
export async function detectCurrentAddress(): Promise<DetectedLocation> {
  await ensurePermission();
  const coords = await currentPosition();
  let fields: Partial<AddressInput> = {};
  try {
    fields = await reverseGeocode(coords);
  } catch {
    // Coordinates are still useful to the team even if the lookup fails.
  }
  return { coords, fields };
}
