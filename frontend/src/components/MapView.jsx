import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import PriorityBadge from './PriorityBadge';
import { Filter, Layers, Navigation } from 'lucide-react';

const BUILDING_COORDINATES = {
  'Block C': [12.9748, 79.1595],
  'Block A': [12.9720, 79.1570],
  'Block B': [12.9735, 79.1580],
  'Main Block': [12.9710, 79.1590],
  'Hostel A': [12.9695, 79.1610],
  'Hostel B': [12.9680, 79.1625],
  'Library': [12.9725, 79.1605],
  'Canteen': [12.9705, 79.1575]
};

const DEFAULT_CENTER = [12.9718, 79.1595];

export default function MapView({ clusters = [], reports = [], height = '500px' }) {
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterDepartment, setFilterDepartment] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');

  // Filter items
  const filteredClusters = clusters.filter(c => {
    if (filterCategory !== 'ALL' && c.category !== filterCategory) return false;
    if (filterDepartment !== 'ALL' && c.department_id !== filterDepartment) return false;
    if (filterPriority === 'HIGH' && (c.priority_score || 0) < 80) return false;
    if (filterPriority === 'MID' && ((c.priority_score || 0) < 60 || (c.priority_score || 0) >= 80)) return false;
    if (filterPriority === 'LOW' && (c.priority_score || 0) >= 60) return false;
    return true;
  });

  const getMarkerColor = (score) => {
    if (score >= 80) return '#C1432A'; // signal-high
    if (score >= 60) return '#C98A2C'; // signal-mid
    return '#3E7C59'; // signal-low
  };

  return (
    <div className="space-y-3">
      
      {/* Map Filter Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-surface border border-border rounded-panel text-xs font-mono">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-ink-muted" />
          <span className="font-semibold text-ink font-heading">Signal Filters:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-bg border border-border rounded-input px-2 py-1 text-ink focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Wi-Fi">Wi-Fi</option>
            <option value="Network">Network</option>
            <option value="Electrical">Electrical</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Cleanliness">Cleanliness</option>
            <option value="Hostel">Hostel</option>
            <option value="Safety">Safety</option>
          </select>

          {/* Department */}
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="bg-bg border border-border rounded-input px-2 py-1 text-ink focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            <option value="IT">IT</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Housekeeping">Housekeeping</option>
            <option value="Hostel Administration">Hostel Admin</option>
            <option value="Security / Administration">Security</option>
          </select>

          {/* Priority */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-bg border border-border rounded-input px-2 py-1 text-ink focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority (≥80)</option>
            <option value="MID">Mid Priority (60-79)</option>
            <option value="LOW">Low Priority (&lt;60)</option>
          </select>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-[11px]">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-signal-high inline-block"></span> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-signal-mid inline-block"></span> Mid
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-signal-low inline-block"></span> Low
          </span>
        </div>
      </div>

      {/* Interactive Map Container */}
      <div className="relative rounded-panel overflow-hidden border border-border shadow-xs" style={{ height }}>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={16}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Campus Static Building reference pins */}
          {Object.entries(BUILDING_COORDINATES).map(([name, coords]) => (
            <CircleMarker
              key={name}
              center={coords}
              radius={6}
              pathOptions={{ color: '#93A09B', fillColor: '#ECEEEC', fillOpacity: 0.6, weight: 1 }}
            >
              <Popup>
                <div className="font-mono text-xs">
                  <strong>{name}</strong>
                  <div className="text-gray-500 text-[10px]">Campus Facility Zone</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Dynamic Recurring Issue Clusters */}
          {filteredClusters.map((cluster) => {
            const coords = BUILDING_COORDINATES[cluster.location] || DEFAULT_CENTER;
            const color = getMarkerColor(cluster.priority_score || 0);
            const radius = Math.max(12, Math.min(26, 12 + (cluster.report_count || 1) * 2.5));

            return (
              <CircleMarker
                key={cluster.id}
                center={coords}
                radius={radius}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: 0.5,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="p-1 font-sans text-xs space-y-2 min-w-[200px]">
                    <div className="flex items-center justify-between border-b pb-1">
                      <span className="font-heading font-bold text-gray-900 text-sm">{cluster.title}</span>
                    </div>

                    <div className="space-y-1 font-mono text-[11px] text-gray-600">
                      <div>Location: <strong className="text-gray-800">{cluster.location}</strong></div>
                      <div>Department: <strong className="text-gray-800">{cluster.department_id}</strong></div>
                      <div>Attached Reports: <strong className="text-gray-900 font-bold">{cluster.report_count}</strong></div>
                      <div className="flex items-center justify-between pt-1">
                        <span>Priority Score:</span>
                        <strong className="text-gray-900 font-bold">{cluster.priority_score}/100</strong>
                      </div>
                    </div>

                    {cluster.operational_notes && (
                      <div className="text-[10px] text-gray-500 bg-gray-50 p-1.5 rounded border">
                        {cluster.operational_notes}
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

    </div>
  );
}
