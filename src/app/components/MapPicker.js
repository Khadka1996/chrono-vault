'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import styles from './MapPicker.module.css';

// Dynamically import Leaflet to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then(mod => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then(mod => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then(mod => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then(mod => mod.Popup),
  { ssr: false }
);

// Component to handle map view updates
const MapViewUpdater = dynamic(
  () => import('react-leaflet').then(mod => {
    const { useMap } = mod;
    return function MapViewUpdater({ center }) {
      const map = useMap();
      
      useEffect(() => {
        if (center && map) {
          map.setView([center[1], center[0]], map.getZoom());
        }
      }, [center, map]);
      
      return null;
    };
  }),
  { ssr: false }
);

// Fix for marker icons in Next.js
const fixLeafletIcon = () => {
  if (typeof window !== 'undefined') {
    const L = require('leaflet');
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }
};

/**
 * MapPicker Component
 * Allows users to select address location on interactive map
 * Features:
 * - Click map to set location
 * - Display coordinates (lng, lat)
 * - Reverse geocoding to get address
 * - Drag marker to update location
 */
export default function MapPicker({ 
  initialCoordinates = null, 
  onLocationSelect = null,
  onAddressChange = null 
}) {
  const [mounted, setMounted] = useState(false);
  const [coordinates, setCoordinates] = useState([85.3240, 27.7172]); // Default: Kathmandu [lng, lat]
  const [address, setAddress] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [markerPosition, setMarkerPosition] = useState([85.3240, 27.7172]); // [lng, lat]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle client-side mounting
  useEffect(() => {
    setMounted(true);
    fixLeafletIcon();
    
    // Set initial coordinates if provided
    if (initialCoordinates && Array.isArray(initialCoordinates) && initialCoordinates.length === 2) {
      setCoordinates(initialCoordinates);
      setMarkerPosition(initialCoordinates);
      
      // Reverse geocode initial coordinates
      reverseGeocode(initialCoordinates[0], initialCoordinates[1]);
    }
  }, []);

  // Update when initialCoordinates prop changes
  useEffect(() => {
    if (mounted && initialCoordinates && Array.isArray(initialCoordinates) && initialCoordinates.length === 2) {
      setCoordinates(initialCoordinates);
      setMarkerPosition(initialCoordinates);
      reverseGeocode(initialCoordinates[0], initialCoordinates[1]);
    }
  }, [initialCoordinates, mounted]);

  /**
   * Reverse geocode coordinates to get address
   */
  const reverseGeocode = async (lng, lat) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      if (!response.ok) throw new Error('Geocoding failed');
      const data = await response.json();
      
      // Format address nicely
      let formattedAddress = '';
      if (data.address) {
        const parts = [];
        if (data.address.road) parts.push(data.address.road);
        if (data.address.city || data.address.town || data.address.village) {
          parts.push(data.address.city || data.address.town || data.address.village);
        }
        if (data.address.state) parts.push(data.address.state);
        if (data.address.country) parts.push(data.address.country);
        formattedAddress = parts.join(', ');
      }
      
      const addr = formattedAddress || data.display_name || '';
      setAddress(addr);
      setSearchAddress(addr);
      if (onAddressChange) onAddressChange(addr);
    } catch (err) {
      setError('Failed to get address');
      console.error('Reverse geocode error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle map click to select location
   */
  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setCoordinates([lng, lat]);
    setMarkerPosition([lng, lat]);
    reverseGeocode(lng, lat);
    if (onLocationSelect) onLocationSelect([lng, lat]);
  };

  /**
   * Handle marker drag
   */
  const handleMarkerDragEnd = (e) => {
    const { lat, lng } = e.target.getLatLng();
    setCoordinates([lng, lat]);
    setMarkerPosition([lng, lat]);
    reverseGeocode(lng, lat);
    if (onLocationSelect) onLocationSelect([lng, lat]);
  };

  /**
   * Search address and update map
   */
  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!searchAddress.trim()) return;

    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchAddress)}&format=json&limit=1`
      );
      if (!response.ok) {
        setError('Search failed');
        return;
      }
      
      const data = await response.json();
      if (!data || data.length === 0) {
        setError('Address not found');
        return;
      }
      
      const result = data[0];
      const newCoords = [parseFloat(result.lon), parseFloat(result.lat)];
      setCoordinates(newCoords);
      setMarkerPosition(newCoords);
      setAddress(result.display_name);
      setSearchAddress(result.display_name);
      if (onLocationSelect) onLocationSelect(newCoords);
      if (onAddressChange) onAddressChange(result.display_name);
    } catch (err) {
      setError('Failed to search address');
      console.error('Address search error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything on the server
  if (!mounted) {
    return (
      <div className={styles.mapPickerContainer}>
        <div className={styles.header}>
          <h3>Select Location on Map</h3>
          <p className={styles.hint}>Loading map...</p>
        </div>
        <div className={styles.mapPlaceholder}>
          <div className={styles.loader}></div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.mapPickerContainer}>
      <div className={styles.header}>
        <h3>Select Location on Map</h3>
        <p className={styles.hint}>Click on map to set location or search by address</p>
      </div>

      {/* Address Search */}
      <div className={styles.searchForm}>
        <input
          type="text"
          value={searchAddress}
          onChange={(e) => setSearchAddress(e.target.value)}
          placeholder="Search address..."
          className={styles.searchInput}
          disabled={loading}
        />
        <button
          type="button"
          onClick={handleAddressSearch}
          className={styles.searchBtn}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {/* Map */}
      <div className={styles.mapWrapper}>
        <MapContainer
          center={[markerPosition[1], markerPosition[0]]} // Leaflet uses [lat, lng]
          zoom={13}
          className={styles.map}
          onClick={handleMapClick}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            position={[markerPosition[1], markerPosition[0]]} // Leaflet uses [lat, lng]
            draggable={true}
            eventHandlers={{
              dragend: handleMarkerDragEnd
            }}
          >
            <Popup>
              <div>
                <p><strong>Coordinates:</strong></p>
                <p>Lat: {markerPosition[1].toFixed(6)}</p>
                <p>Lng: {markerPosition[0].toFixed(6)}</p>
                {address && (
                  <>
                    <p><strong>Address:</strong></p>
                    <p className={styles.popupAddress}>{address}</p>
                  </>
                )}
              </div>
            </Popup>
          </Marker>
          <MapViewUpdater center={[markerPosition[1], markerPosition[0]]} />
        </MapContainer>
      </div>

      {/* Coordinates Display */}
      <div className={styles.coordinatesDisplay}>
        <div className={styles.coord}>
          <label>Longitude:</label>
          <span>{coordinates[0].toFixed(6)}</span>
        </div>
        <div className={styles.coord}>
          <label>Latitude:</label>
          <span>{coordinates[1].toFixed(6)}</span>
        </div>
      </div>

      {/* Selected Address */}
      {address && (
        <div className={styles.selectedAddress}>
          <label>Selected Address:</label>
          <p>{address}</p>
        </div>
      )}
    </div>
  );
}