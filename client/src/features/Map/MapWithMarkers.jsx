import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import polyline from "@mapbox/polyline";
import "./map.css";

const officeLocation = {
  lat: 19.10648622237719,
  lng: 72.88903565304773,
};

const defaultIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  shadowSize: [41, 41],
});

const createLabelIcon = (labelText) =>
  L.divIcon({
    className: "custom-label",
    html: `<div class="label-box">${labelText}</div>`,
    iconSize: [100, 30],
    iconAnchor: [50, -10],
  });

const Routing = ({ from, to }) => {
  const map = useMap();
  const [routeCoords, setRouteCoords] = useState([]);

  useEffect(() => {
    if (!from || !to) return;

    const fetchRoute = async () => {
      try {
        const res = await fetch(
          `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${import.meta.env.VITE_ORS_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              coordinates: [
                [from.lng, from.lat],
                [to.lng, to.lat],
              ],
            }),
          }
        );

        const data = await res.json();
        const encoded = data.routes?.[0]?.geometry;

        if (!encoded) {
          console.warn("No route geometry returned:", data);
          return;
        }

        const decoded = polyline.decode(encoded);
        const leafletCoords = decoded.map(([lat, lng]) => [lat, lng]);
        setRouteCoords(leafletCoords);
        map.fitBounds(leafletCoords);
      } catch (error) {
        console.error("OpenRouteService routing failed:", error);
      }
    };

    fetchRoute();
  }, [from, to, map]);

  return routeCoords.length > 0 ? (
    <Polyline positions={routeCoords} color="blue" weight={4} />
  ) : null;
};

const MapWithMarkers = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [locationLabel, setLocationLabel] = useState("Your Location");

  useEffect(() => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation({ lat, lng });

        // Reverse geocoding with Geoapify
        try {
          const res = await fetch(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${import.meta.env.VITE_GEOAPIFY_API_KEY}`
          );
          const data = await res.json();
          const props = data.features?.[0]?.properties;

          const label =
            props?.name ||
            props?.street ||
            props?.suburb ||
            props?.district ||
            props?.city ||
            "Your Location";

          setLocationLabel(label);
        } catch (error) {
          console.error("Geoapify reverse geocoding failed:", error);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        alert("Please allow location access.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return (
    <div style={{ width: "100%", height: "400px" }}>
      <MapContainer
        center={officeLocation}
        zoom={13}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Office Marker + Label */}
        <Marker position={officeLocation} icon={defaultIcon} />
        <Marker position={officeLocation} icon={createLabelIcon("Gundecha Oclave")} />

        {/* User Marker + Label */}
        {userLocation && (
          <>
            <Marker position={userLocation} icon={defaultIcon} />
            <Marker position={userLocation} icon={createLabelIcon(locationLabel)} />
            <Routing from={userLocation} to={officeLocation} />
          </>
        )}
      </MapContainer>
    </div>
  );
};

export default MapWithMarkers;
