import { describe, it, expect } from 'vitest';
import { workerSearchService } from '../web/src/services/workerSearchService';
import { LAUNCH_CITY } from '../shared/constants/locations';

describe('SMART KAAM - GPS Nearby Search & Distance Radius (Section 6)', () => {
  const centerLat = LAUNCH_CITY.centerCoordinates.latitude;  // 28.4089
  const centerLng = LAUNCH_CITY.centerCoordinates.longitude; // 77.3178

  it('filters workers within 5 km radius from Faridabad Center', () => {
    const results = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 5
    });

    expect(results.length).toBeGreaterThan(0);
    results.forEach(worker => {
      expect(worker.distanceKm).toBeLessThanOrEqual(5.0);
    });
  });

  it('expands result set when radius increases to 50 km', () => {
    const results5km = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 5
    });

    const results50km = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 50
    });

    expect(results50km.length).toBeGreaterThanOrEqual(results5km.length);
  });

  it('enforces confidential address protection in search output', () => {
    const results = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 10
    });

    results.forEach(worker => {
      expect(worker.location.addressConfidential).toBe(true);
      expect(worker.location.sector).toBeTruthy();
      expect(worker.location.city).toBe('Faridabad');
    });
  });

  it('sorts workers accurately by distance (closest first)', () => {
    const results = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 20,
      sortBy: 'distance'
    });

    for (let i = 1; i < results.length; i++) {
      expect(results[i].distanceKm).toBeGreaterThanOrEqual(results[i - 1].distanceKm);
    }
  });

  it('sorts workers accurately by rating (highest first)', () => {
    const results = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 50,
      sortBy: 'rating'
    });

    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].ratingAverage).toBeGreaterThanOrEqual(results[i].ratingAverage);
    }
  });

  it('accurately finds registered Electrician by search query (electrician / बिजली / इलेक्ट्रीशियन)', () => {
    // English query
    const resultsEn = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 20,
      searchQuery: 'electrician'
    });
    expect(resultsEn.length).toBeGreaterThan(0);
    expect(resultsEn.some(w => w.primaryRole === 'ELECTRICIAN')).toBe(true);

    // Hindi query (बिजली)
    const resultsHi = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 20,
      searchQuery: 'बिजली'
    });
    expect(resultsHi.length).toBeGreaterThan(0);
    expect(resultsHi.some(w => w.primaryRole === 'ELECTRICIAN')).toBe(true);

    // Hindi trade term (इलेक्ट्रीशियन)
    const resultsHiTrade = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 20,
      searchQuery: 'इलेक्ट्रीशियन'
    });
    expect(resultsHiTrade.length).toBeGreaterThan(0);
    expect(resultsHiTrade.some(w => w.primaryRole === 'ELECTRICIAN')).toBe(true);
  });

  it('accurately filters workers by categoryId (electrician)', () => {
    const results = workerSearchService.searchNearbyWorkers({
      latitude: centerLat,
      longitude: centerLng,
      radiusKm: 20,
      categoryId: 'electrician'
    });

    expect(results.length).toBeGreaterThan(0);
    results.forEach(w => {
      expect(w.primaryRole).toBe('ELECTRICIAN');
    });
  });
});

