import { describe, it, expect } from 'vitest';
import { encodeGeohash, calculateDistanceKm, formatDistance } from '../shared/utils/geo';
import { LAUNCH_CITY } from '../shared/constants/locations';

describe('SMART KAAM - Geo & Geohash Utilities', () => {
  it('generates consistent geohash for Faridabad coordinates', () => {
    const lat = LAUNCH_CITY.centerCoordinates.latitude;  // 28.4089
    const lng = LAUNCH_CITY.centerCoordinates.longitude; // 77.3178
    const hash = encodeGeohash(lat, lng, 7);

    expect(hash).toBeTruthy();
    expect(hash.length).toBe(7);
    // Two close points in Faridabad Sector 15 share the same geohash prefix
    const hash2 = encodeGeohash(lat + 0.0001, lng + 0.0001, 7);
    expect(hash.substring(0, 5)).toBe(hash2.substring(0, 5));
  });

  it('calculates Haversine distance accurately between Faridabad locations', () => {
    // Sector 15 to Bata Chowk / NIT 1 (~3.2 - 4.5 km)
    const dist = calculateDistanceKm(28.4089, 77.3178, 28.3980, 77.3080);
    expect(dist).toBeGreaterThan(1.0);
    expect(dist).toBeLessThan(6.0);
  });

  it('formats distance correctly in English and Hindi', () => {
    expect(formatDistance(2.4, 'en')).toBe('2.4 km away');
    expect(formatDistance(2.4, 'hi')).toBe('2.4 किमी दूर');
    expect(formatDistance(0.5, 'en')).toBe('500 m away');
    expect(formatDistance(0.5, 'hi')).toBe('500 मीटर दूर');
  });
});

