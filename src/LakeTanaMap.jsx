import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function LakeTanaMap() {
  const lakeTanaPosition = [11.65, 37.35];

  return (
    <div style={{ width: "100%", height: "450px" }}>
      <MapContainer
        center={lakeTanaPosition}
        zoom={11}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={lakeTanaPosition}>
          <Popup>
            <h3>Lake Tana</h3>
            <p>Discover the beauty of Lake Tana, Bahir Dar!</p>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default LakeTanaMap;