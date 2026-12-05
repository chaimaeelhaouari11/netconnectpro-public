import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './PartnerMap.css';
import type { Partner } from '../services/api';
import L from 'leaflet';

interface PartnerMapProps {
  partners: Partner[];
  onSelectPartner: (partner: Partner) => void;
}

const CITY_COORDINATES: Record<string, [number, number]> = {
  'Casablanca': [33.5731, -7.5898],
  'Rabat': [34.0209, -6.8416],
  'Marrakech': [31.6295, -7.9811],
  'Tanger': [35.7595, -5.8340],
  'Agadir': [30.4202, -9.5982],
  'Fès': [34.0331, -5.0003],
  'Meknès': [33.8924, -5.5590],
  'Oujda': [34.6814, -1.9086],
  'Kénitra': [34.2610, -6.5802],
  'Tétouan': [35.5785, -5.3684],
  'Safi': [32.2994, -9.2372],
  'El Jadida': [33.2316, -8.5007],
  'Nador': [35.1667, -2.9333],
  'Beni Mellal': [32.3373, -6.3498],
  'Mohammedia': [33.6822, -7.3884],
  'Mohammédia': [33.6822, -7.3884],
  'Taza': [34.2100, -4.0100],
  'Khouribga': [32.8833, -6.9167],
  'Settat': [33.0000, -7.6167],
  'Errachidia': [31.9314, -4.4244],
  'Dakhla': [23.6848, -15.9579],
  'Laayoune': [27.1253, -13.1625],
  'Laâyoune': [27.1253, -13.1625],
  'Salé': [34.0333, -6.8167],
  'Sale': [34.0333, -6.8167],
  'Témara': [33.9291, -6.9143],
  'Guelmim': [28.9870, -10.0574],
  'Khénifra': [32.9333, -5.6667],
  'Béni Mellal': [32.3373, -6.3498],
  'Ouarzazate': [30.9335, -6.8932],
  'Sidi Ifni': [29.3800, -10.1730],
};

/** Create a custom city pin icon with name + count badge */
function createCityIcon(cityName: string, count: number): L.DivIcon {
  const size = count > 50 ? 52 : count > 20 ? 46 : count > 5 ? 40 : 34;
  const fontSize = size < 40 ? '10px' : '11px';
  const nameFontSize = cityName.length > 8 ? '8px' : '9px';

  return L.divIcon({
    className: '',
    html: `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
      ">
        <div style="
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border: 2.5px solid white;
          box-shadow: 0 3px 10px rgba(99,102,241,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 800;
          font-size: ${fontSize};
          font-family: 'Inter', sans-serif;
          transition: transform 0.2s;
        ">
          ${count}
        </div>
        <div style="
          background: rgba(15,15,30,0.82);
          color: white;
          font-size: ${nameFontSize};
          font-weight: 700;
          font-family: 'Inter', sans-serif;
          padding: 2px 5px;
          border-radius: 4px;
          margin-top: 3px;
          white-space: nowrap;
          backdrop-filter: blur(4px);
          box-shadow: 0 1px 4px rgba(0,0,0,0.3);
          letter-spacing: 0.02em;
        ">
          ${cityName}
        </div>
        <div style="
          width: 0;
          height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-top: 5px solid rgba(15,15,30,0.82);
          margin-top: -1px;
        "></div>
      </div>
    `,
    iconSize: [size + 20, size + 30],
    iconAnchor: [(size + 20) / 2, size + 30],
    popupAnchor: [0, -(size + 30)],
  });
}

const PartnerMap: React.FC<PartnerMapProps> = ({ partners, onSelectPartner }) => {
  const partnersByCity = useMemo(() => {
    const groups: Record<string, Partner[]> = {};
    partners.forEach(p => {
      const city = p.ville?.trim() || 'Inconnu';
      if (!groups[city]) groups[city] = [];
      groups[city].push(p);
    });
    return groups;
  }, [partners]);

  const mapCenter: [number, number] = [31.7917, -7.0926];
  const mapZoom = 6;

  return (
    <div className="card animate-slide-up" style={{ padding: '1rem', height: '600px', zIndex: 0 }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-lg)' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {Object.entries(partnersByCity).map(([city, cityPartners]) => {
          let coords = CITY_COORDINATES[city];
          if (!coords) {
            const key = Object.keys(CITY_COORDINATES).find(
              k => k.toLowerCase() === city.toLowerCase()
            );
            if (key) coords = CITY_COORDINATES[key];
          }

          if (!coords) return null;

          const cityIcon = createCityIcon(city, cityPartners.length);

          return (
            <Marker key={city} position={coords} icon={cityIcon}>
              <Popup className="partner-map-popup">
                <div style={{ minWidth: '220px' }}>
                  <h3 style={{
                    fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.6rem 0',
                    color: '#6366f1', borderBottom: '2px solid #6366f1',
                    paddingBottom: '0.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <span>📍 {city}</span>
                    <span style={{
                      background: '#6366f1', color: 'white', borderRadius: '20px',
                      padding: '2px 10px', fontSize: '0.8rem'
                    }}>{cityPartners.length}</span>
                  </h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: '180px', overflowY: 'auto' }}>
                    {cityPartners.slice(0, 10).map(p => (
                      <li key={p.id} style={{ padding: '0.45rem 0', borderBottom: '1px solid #e5e7eb' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{p.denomination}</div>
                        <div style={{ fontSize: '0.73rem', color: '#6b7280', marginBottom: '0.25rem' }}>{p.activite}</div>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '0.15rem 0.5rem', fontSize: '0.72rem', height: 'auto' }}
                          onClick={() => onSelectPartner(p)}
                        >
                          Voir profil →
                        </button>
                      </li>
                    ))}
                    {cityPartners.length > 10 && (
                      <li style={{ padding: '0.5rem 0', fontSize: '0.78rem', color: '#9ca3af', textAlign: 'center', fontStyle: 'italic' }}>
                        + {cityPartners.length - 10} autres sociétés...
                      </li>
                    )}
                  </ul>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default PartnerMap;
