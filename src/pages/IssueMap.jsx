
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import { MapPin, Filter, RefreshCw } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "./IssueMap.css";
import { useLanguage } from "../context/LanguageContext";

const categoryColors = {
  Roads: "#ffb547",
  "Water Supply": "#20cde2",
  Electricity: "#ff6b6b",
  Sanitation: "#9b8cff",
  Other: "#aab8c9"
};

function createIcon(category) {
  const color = categoryColors[category] || categoryColors.Other;

  return L.divIcon({
    className: "echo-map-marker",
    html: `<div style="
      width: 18px;
      height: 18px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 14px ${color};
    "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

function MapResize() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(timer);
  }, [map]);

  return null;
}

function IssueMap() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const [reports, setReports] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    "Roads",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Other"
  ];

  const categoryNames = {
    All: "सर्व",
    Roads: "रस्ते",
    "Water Supply": "पाणीपुरवठा",
    Electricity: "वीज",
    Sanitation: "स्वच्छता",
    Other: "इतर"
  };

  const statusNames = {
    Unverified: "असत्यापित",
    "Under Review": "तपासणी सुरू",
    Resolved: "निराकरण झाले"
  };

  function loadReports() {
    const saved = JSON.parse(
      localStorage.getItem("echoReports") || "[]"
    );
    setReports(saved);
  }

  useEffect(() => {
    loadReports();
  }, []);

  const filteredReports = reports.filter((report) => {
    return (
      selectedCategory === "All" ||
      report.category === selectedCategory
    );
  });

  return (
    <main className="issue-map-page">

      <div className="issue-map-heading">
        <span className="map-tag">ECHO · KHED TALUKA</span>

        <h1>
          {isMarathi ? "समुदाय समस्या नकाशा" : "COMMUNITY ISSUE MAP"}
        </h1>

        <p>
          {isMarathi
            ? "खेड तालुक्यातील नोंदवलेल्या स्थानिक समस्या नकाशावर पहा."
            : "Explore reported community issues across Khed Taluka."}
        </p>
      </div>

      <div className="map-dashboard">

        <aside className="map-sidebar">

          <div className="sidebar-title">
            <Filter size={19} />
            <h3>{isMarathi ? "नकाशा फिल्टर" : "Map Filters"}</h3>
          </div>

          <label htmlFor="category-filter">
            {isMarathi ? "समस्येचा प्रकार" : "Issue Category"}
          </label>

          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {isMarathi ? categoryNames[category] : category}
              </option>
            ))}
          </select>

          <div className="map-report-count">
            <span>
              {isMarathi ? "दाखवलेल्या तक्रारी" : "Displayed Reports"}
            </span>
            <h2>{filteredReports.length}</h2>
          </div>

          <button className="refresh-map" onClick={loadReports}>
            <RefreshCw size={16} />
            {isMarathi ? "तक्रारी रिफ्रेश करा" : "Refresh Reports"}
          </button>

          <div className="map-legend">
            <h4>{isMarathi ? "नकाशा चिन्हे" : "Map Legend"}</h4>

            {Object.entries(categoryColors).map(([category, color]) => (
              <div className="legend-item" key={category}>
                <span style={{ background: color }}></span>
                {isMarathi ? categoryNames[category] : category}
              </div>
            ))}
          </div>

        </aside>

        <section className="map-area">

          <MapContainer
            center={[17.718, 73.397]}
            zoom={11}
            scrollWheelZoom={true}
            className="issue-leaflet-map"
          >
            <MapResize />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredReports.map((report) => {
              const lat = Number(report.latitude);
              const lng = Number(report.longitude);

              if (
                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                lat < -90 ||
                lat > 90 ||
                lng < -180 ||
                lng > 180
              ) {
                return null;
              }

              return (
                <Marker
                  key={report.id}
                  position={[lat, lng]}
                  icon={createIcon(report.category)}
                >
                  <Popup>
                    <strong>{report.title}</strong>
                    <br />
                    {isMarathi ? "प्रकार:" : "Category:"}{" "}
                    {isMarathi
                      ? categoryNames[report.category] || report.category
                      : report.category}
                    <br />
                    {isMarathi ? "गाव:" : "Village:"} {report.village}
                    <br />
                    {isMarathi ? "स्थिती:" : "Status:"}{" "}
                    {isMarathi
                      ? statusNames[report.status] || report.status
                      : report.status}
                    <br />
                    {isMarathi ? "संदर्भ क्रमांक:" : "Reference:"} {report.id}
                  </Popup>
                </Marker>
              );
            })}

          </MapContainer>

          <div className="map-overlay-count">
            <MapPin size={16} />
            {filteredReports.length}{" "}
            {isMarathi ? "तक्रारी" : "Reports"}
          </div>

        </section>

      </div>

      <p className="map-note">
        {isMarathi
          ? "वैध अक्षांश आणि रेखांश उपलब्ध असलेल्या तक्रारीच नकाशावर दिसतील. ठिकाण निवडले नसलेल्या जुन्या तक्रारी दिसणार नाहीत."
          : "Report markers appear when valid latitude and longitude coordinates are available. Existing reports without coordinates won't appear yet."}
      </p>

    </main>
  );
}

export default IssueMap;
