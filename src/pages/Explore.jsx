
import { useEffect, useMemo, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";

import L from "leaflet";

import {
  Search,
  Plus,
  Minus,
  LocateFixed,
  RotateCcw,
  MapPin,
  Map as MapIcon,
  ExternalLink
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import khedVillages from "../data/khedVillages";

import "leaflet/dist/leaflet.css";
import "./Explore.css";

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
    html: `<div style="width:18px;height:18px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 0 14px ${color};"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

function MapControls() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => clearTimeout(timer);
  }, [map]);

  return (
    <div className="explore-map-controls">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        title="Zoom In"
      >
        <Plus size={18} />
      </button>

      <button
        type="button"
        onClick={() => map.zoomOut()}
        title="Zoom Out"
      >
        <Minus size={18} />
      </button>

      <button
        type="button"
        onClick={() => map.setView([17.718, 73.397], 11)}
        title="Reset Map View"
      >
        <LocateFixed size={18} />
      </button>
    </div>
  );
}

function getInitialVillage() {
  const requestedVillage = new URLSearchParams(
    window.location.search
  ).get("village");

  if (!requestedVillage) return null;

  return (
    khedVillages.find(
      (village) =>
        village.en.toLowerCase() === requestedVillage.trim().toLowerCase() ||
        village.mr === requestedVillage.trim()
    ) || null
  );
}

function updateVillageUrl(villageName) {
  const newUrl = new URL(window.location.href);

  if (villageName) {
    newUrl.searchParams.set("village", villageName);
  } else {
    newUrl.searchParams.delete("village");
  }

  window.history.replaceState({}, "", newUrl);
}

function Explore() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const totalVillages = khedVillages.length;

  const initialVillage = useMemo(
    () => getInitialVillage(),
    []
  );

  const [reports, setReports] = useState([]);

  const [search, setSearch] = useState(
    initialVillage
      ? `${initialVillage.en} / ${initialVillage.mr}`
      : ""
  );

  const [selectedVillage, setSelectedVillage] = useState(
    initialVillage?.en || ""
  );

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  const categories = [
    "Roads",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Other"
  ];

  const statuses = [
    "Unverified",
    "Under Review",
    "Verified",
    "Resolved"
  ];

  const categoryNames = {
    Roads: "रस्ते",
    "Water Supply": "पाणीपुरवठा",
    Electricity: "वीज",
    Sanitation: "स्वच्छता",
    Other: "इतर"
  };

  const statusNames = {
    Unverified: "असत्यापित",
    "Under Review": "तपासणी सुरू",
    Verified: "पडताळलेले",
    Resolved: "निराकरण झाले"
  };

  function loadReports() {
    try {
      const saved = JSON.parse(
        localStorage.getItem("echoReports") || "[]"
      );

      setReports(Array.isArray(saved) ? saved : []);
    } catch (error) {
      console.error("Unable to load ECHO reports:", error);
      setReports([]);
    }
  }

  useEffect(() => {
    loadReports();

    const handleStorage = (event) => {
      if (event.key === "echoReports") {
        loadReports();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", loadReports);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", loadReports);
    };
  }, []);

  const villageSuggestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query || selectedVillage) {
      return [];
    }

    return khedVillages.filter((village) => {
      return (
        village.en.toLowerCase().includes(query) ||
        village.mr.includes(search.trim())
      );
    });
  }, [search, selectedVillage]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const reportVillage = (report.village || "")
        .trim()
        .toLowerCase();

      const selectedVillageData = khedVillages.find(
        (village) => village.en === selectedVillage
      );

      const matchesVillage =
        !selectedVillage ||
        reportVillage === selectedVillage.toLowerCase() ||
        reportVillage === selectedVillageData?.mr.toLowerCase();

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(report.category);

      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(report.status || "Unverified");

      return (
        matchesVillage &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [
    reports,
    selectedVillage,
    selectedCategories,
    selectedStatuses
  ]);

  const selectedVillageReportCount = useMemo(() => {
    if (!selectedVillage) return 0;

    return reports.filter((report) => {
      const reportVillage = (report.village || "")
        .trim()
        .toLowerCase();

      const villageData = khedVillages.find(
        (village) => village.en === selectedVillage
      );

      return (
        reportVillage === selectedVillage.toLowerCase() ||
        reportVillage === villageData?.mr.toLowerCase()
      );
    }).length;
  }, [reports, selectedVillage]);

  function toggleFilter(value, current, setter) {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  function selectVillage(village) {
    setSelectedVillage(village.en);
    setSearch(`${village.en} / ${village.mr}`);

    updateVillageUrl(village.en);
  }

  function clearVillageSearch() {
    setSearch("");
    setSelectedVillage("");
    updateVillageUrl("");
  }

  function resetFilters() {
    setSearch("");
    setSelectedVillage("");
    setSelectedCategories([]);
    setSelectedStatuses([]);

    updateVillageUrl("");
  }

  const hasActiveFilters =
    selectedVillage ||
    selectedCategories.length > 0 ||
    selectedStatuses.length > 0;

  return (
    <main className="explore-page">

      {/* PAGE HEADING */}
      <div className="explore-heading">

        <span className="explore-tag">
          <MapIcon size={15} />
          ECHO · KHED TALUKA
        </span>

        <h1>
          {isMarathi
            ? "खेड तालुका एक्सप्लोर करा"
            : "Explore Khed Taluka"}
        </h1>

        <span className="explore-subtitle">
          {isMarathi ? "भौगोलिक दृश्य" : "GEOGRAPHICAL VIEW"}
        </span>

        <p>
          {isMarathi
            ? "खेडमधील गावे, भौगोलिक माहिती आणि समुदायाच्या तक्रारी जाणून घ्या."
            : "Discover villages, geographical information and community reports across Khed."}
        </p>

      </div>

      <div className="explore-layout">

        {/* SIDEBAR */}
        <aside className="explore-sidebar">

          <div className="explore-sidebar-title">

            <h2>
              {isMarathi ? "नकाशा फिल्टर" : "MAP FILTERS"}
            </h2>

            <p className="village-count">
              {isMarathi
                ? `एकूण गावे: ${totalVillages}`
                : `Total Villages: ${totalVillages}`}
            </p>

          </div>

          {/* VILLAGE SEARCH */}
          <div className="explore-search">

            <Search size={17} />

            <input
              type="text"
              placeholder={
                isMarathi ? "गाव शोधा..." : "Search Village..."
              }
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedVillage("");
                updateVillageUrl("");
              }}
            />

            {search && (
              <button
                type="button"
                className="explore-search-clear"
                onClick={clearVillageSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

          </div>

          {/* VILLAGE SUGGESTIONS */}
          {search.trim() && !selectedVillage && (
            <div className="explore-village-suggestions">

              {villageSuggestions.length > 0 ? (
                villageSuggestions.slice(0, 10).map((village) => (
                  <button
                    type="button"
                    key={village.en}
                    onClick={() => selectVillage(village)}
                  >
                    {village.en} / {village.mr}
                  </button>
                ))
              ) : (
                <p>
                  {isMarathi
                    ? "गाव सापडले नाही."
                    : "No village found."}
                </p>
              )}

            </div>
          )}

          {/* SELECTED VILLAGE */}
          {selectedVillage && (
            <p className="explore-selected-village">
              {isMarathi
                ? "निवडलेले गाव:"
                : "Selected village:"}{" "}
              {search}
              <br />
              {isMarathi
                ? `एकूण तक्रारी: ${selectedVillageReportCount}`
                : `Total Reports: ${selectedVillageReportCount}`}
            </p>
          )}

          {/* CATEGORY FILTER */}
          <div className="explore-filter-section">

            <h3>
              {isMarathi
                ? "समस्येच्या प्रकारानुसार"
                : "FILTER BY CATEGORY"}
            </h3>

            {categories.map((category) => (
              <label
                className="explore-filter-option"
                key={category}
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() =>
                    toggleFilter(
                      category,
                      selectedCategories,
                      setSelectedCategories
                    )
                  }
                />

                <span
                  className="explore-color-dot"
                  style={{
                    background: categoryColors[category]
                  }}
                />

                {isMarathi
                  ? categoryNames[category]
                  : category}
              </label>
            ))}

          </div>

          {/* STATUS FILTER */}
          <div className="explore-filter-section">

            <h3>
              {isMarathi
                ? "तक्रारींची स्थिती"
                : "REPORT STATUS"}
            </h3>

            {statuses.map((status) => (
              <label
                className="explore-filter-option"
                key={status}
              >
                <input
                  type="checkbox"
                  checked={selectedStatuses.includes(status)}
                  onChange={() =>
                    toggleFilter(
                      status,
                      selectedStatuses,
                      setSelectedStatuses
                    )
                  }
                />

                {isMarathi
                  ? statusNames[status]
                  : status}
              </label>
            ))}

          </div>

          {/* RESET FILTERS */}
          <button
            type="button"
            className="explore-reset-btn"
            onClick={resetFilters}
          >
            <RotateCcw size={15} />

            {isMarathi
              ? "फिल्टर रीसेट करा"
              : "Reset Filter"}
          </button>

          {/* MAP INFORMATION */}
          <div className="explore-map-info">

            <h3>
              {isMarathi
                ? "नकाशाची माहिती"
                : "MAP INFORMATION"}
            </h3>

            <p>
              <strong>
                {isMarathi ? "प्रदेश:" : "Region:"}
              </strong>{" "}
              Khed Taluka
            </p>

            <p>
              <strong>
                {isMarathi ? "जिल्हा:" : "District:"}
              </strong>{" "}
              Ratnagiri
            </p>

            <p>
              <strong>
                {isMarathi ? "राज्य:" : "State:"}
              </strong>{" "}
              Maharashtra
            </p>

            <span>
              {isMarathi
                ? "इंटरॅक्टिव्ह नकाशा: OpenStreetMap"
                : "Interactive Map: OpenStreetMap"}
            </span>

            <a
              href="https://www.scribd.com/document/334499977/TH-RTG-Khed-pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="explore-source-link"
            >
              <span>
                {isMarathi
                  ? "खेड तालुका गाव नकाशा आणि यादी (PDF)"
                  : "Khed Taluka Village Map and List (PDF)"}
              </span>

              <ExternalLink size={13} />
            </a>

          </div>

        </aside>

        {/* MAP SECTION */}
        <section className="explore-map-section">

          <div className="explore-map-topbar">

            <span>
              <MapPin size={16} />

              {filteredReports.length}{" "}
              {isMarathi ? "तक्रारी" : "Reports"}
            </span>

            <button
              type="button"
              onClick={loadReports}
            >
              <RotateCcw size={15} />

              {isMarathi ? "रिफ्रेश" : "Refresh"}
            </button>

          </div>

          <div className="explore-map-wrapper">

            <MapContainer
              center={[17.718, 73.397]}
              zoom={11}
              scrollWheelZoom={true}
              className="explore-leaflet-map"
            >

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapControls />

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

                      {report.village}
                      <br />

                      {isMarathi
                        ? categoryNames[report.category] ||
                          report.category
                        : report.category}
                      <br />

                      {isMarathi
                        ? statusNames[report.status] ||
                          report.status
                        : report.status || "Unverified"}

                    </Popup>
                  </Marker>
                );
              })}

            </MapContainer>

          </div>

          <div className="explore-map-footer">

            {filteredReports.length === 0 ? (
              <p>
                {hasActiveFilters
                  ? isMarathi
                    ? "या निवडलेल्या गावासाठी किंवा फिल्टरसाठी कोणत्याही तक्रारी उपलब्ध नाहीत."
                    : "No reports found for this village or the selected filters."
                  : isMarathi
                    ? "अजून कोणत्याही तक्रारी उपलब्ध नाहीत."
                    : "No community reports are available yet."}
              </p>
            ) : (
              <p>
                {isMarathi
                  ? "नकाशावरील चिन्हे उपलब्ध तक्रारींचे स्थान दर्शवतात."
                  : "Map markers show the locations of available community reports."}
              </p>
            )}

          </div>

        </section>

      </div>

      {/* REPORT STATUS CARDS */}
      <section className="explore-status-section">

        <h2>
          {isMarathi
            ? "समुदाय तक्रारींची स्थिती"
            : "COMMUNITY REPORT STATUS"}
        </h2>

        <div className="explore-status-grid">

          {statuses.map((status) => {
            const count = reports.filter(
              (report) =>
                (report.status || "Unverified") === status
            ).length;

            return (
              <div
                className="explore-status-card"
                key={status}
              >

                <span>
                  {isMarathi
                    ? statusNames[status]
                    : status}
                </span>

                <strong>{count}</strong>

              </div>
            );
          })}

        </div>

      </section>

    </main>
  );
}

export default Explore;
