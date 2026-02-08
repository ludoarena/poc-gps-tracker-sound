import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const startIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const currentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to update map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

// Calculate distance using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

function App() {
  const [initialPosition, setInitialPosition] = useState(null);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [distance, setDistance] = useState(0);
  const [error, setError] = useState(null);
  const [lastZone, setLastZone] = useState(0); // 0: inside 300m, 1: 300-600m, 2: outside 600m
  
  // Function to speak text using Web Speech API
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      window.speechSynthesis.speak(utterance);
    } else {
      console.log('Speech synthesis not supported');
    }
  };

  // Initialize GPS position
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par votre navigateur");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setInitialPosition(pos);
        setCurrentPosition(pos);
      },
      (err) => {
        setError(`Erreur de géolocalisation: ${err.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }, []);

  // Update position every 15 seconds
  useEffect(() => {
    if (!initialPosition) return;

    const intervalId = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentPosition(newPos);

          // Calculate distance
          const dist = calculateDistance(
            initialPosition.lat,
            initialPosition.lng,
            newPos.lat,
            newPos.lng
          );
          setDistance(dist);

          // Check zone crossing
          let currentZone;
          if (dist < 300) {
            currentZone = 0;
          } else if (dist < 600) {
            currentZone = 1;
          } else {
            currentZone = 2;
          }

          // Play sound if zone changed
          if (currentZone !== lastZone) {
            if (currentZone === 1 || (lastZone === 1 && currentZone === 0)) {
              // Crossing 300m boundary
              speak("Attention, vous entrez dans la zone interdite");
            } else if (currentZone === 2 || (lastZone === 2 && currentZone === 1)) {
              // Crossing 600m boundary
              speak("Parfait, vous voilà en zone sécurisée");
            }
            setLastZone(currentZone);
          }
        },
        (err) => {
          console.error('GPS update error:', err);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }, 15000);

    return () => clearInterval(intervalId);
  }, [initialPosition, lastZone]);

  if (error) {
    return (
      <div className="error-container">
        <div className="error-box">
          <h2 className="error-title">⚠️ Erreur</h2>
          <p className="error-text">{error}</p>
        </div>
      </div>
    );
  }

  if (!initialPosition || !currentPosition) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Acquisition du signal GPS...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1 className="title">🧭 Traceur GPS</h1>
      </div>

      <div className="info-panel">
        <div className="info-card">
          <div className="info-label">Position actuelle</div>
          <div className="info-value">
            {currentPosition.lat.toFixed(6)}°, {currentPosition.lng.toFixed(6)}°
          </div>
        </div>

        <div className="info-card">
          <div className="info-label">Distance du point initial</div>
          <div className="info-value">
            {distance.toFixed(2)} m
          </div>
        </div>

        <div className="info-card">
          <div className="info-label">Zone</div>
          <div className="info-value">
            {distance < 300 ? '🟢 Zone intérieure (< 300m)' : 
             distance < 600 ? '🟡 Zone intermédiaire (300-600m)' : 
             '🔴 Zone extérieure (> 600m)'}
          </div>
        </div>
      </div>

      <div className="map-wrapper">
        <MapContainer
          center={[initialPosition.lat, initialPosition.lng]}
          zoom={15}
          className="map-container"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapUpdater center={[currentPosition.lat, currentPosition.lng]} />

          <Circle
            center={[initialPosition.lat, initialPosition.lng]}
            radius={300}
            pathOptions={{
              color: '#2ecc71',
              fillColor: '#2ecc71',
              fillOpacity: 0.15,
              weight: 3
            }}
          />
          <Circle
            center={[initialPosition.lat, initialPosition.lng]}
            radius={600}
            pathOptions={{
              color: '#f39c12',
              fillColor: '#f39c12',
              fillOpacity: 0.1,
              weight: 3
            }}
          />

          <Marker
            position={[initialPosition.lat, initialPosition.lng]}
            icon={startIcon}
          >
            <Popup>
              <strong>Point de départ</strong><br />
              Lat: {initialPosition.lat.toFixed(6)}<br />
              Lng: {initialPosition.lng.toFixed(6)}
            </Popup>
          </Marker>

          <Marker
            position={[currentPosition.lat, currentPosition.lng]}
            icon={currentIcon}
          >
            <Popup>
              <strong>Position actuelle</strong><br />
              Lat: {currentPosition.lat.toFixed(6)}<br />
              Lng: {currentPosition.lng.toFixed(6)}<br />
              Distance: {distance.toFixed(2)} m
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      <div className="footer">
        <p className="footer-text">
          Mise à jour toutes les 15 secondes • Alertes vocales aux franchissements de zones
        </p>
      </div>
    </div>
  );
}

export default App;
