
import { useMemo, useState, useEffect } from "react";

import {
  FileText,
  Clock3,
  ShieldCheck,
  CircleCheck,
  FilePlus2,
  ClipboardList,
  ChartNoAxesColumnIncreasing,
  MapPin,
  Search
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import StatCard from "../components/StatCard";
import khedVillages from "../data/khedVillages";
import "leaflet/dist/leaflet.css";
import "../styles/Home.css";
import { useLanguage } from "../context/LanguageContext";

function Home() {
  const { t } = useLanguage();

  const [reports, setReports] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("echoReports") || "[]"
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadReports = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("echoReports") || "[]"
        );
        setReports(Array.isArray(saved) ? saved : []);
      } catch {
        setReports([]);
      }
    };

    window.addEventListener("storage", loadReports);
    window.addEventListener("focus", loadReports);

    return () => {
      window.removeEventListener("storage", loadReports);
      window.removeEventListener("focus", loadReports);
    };
  }, []);

  const villageSuggestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    return khedVillages
      .filter(
        (village) =>
          village.en.toLowerCase().includes(query) ||
          village.mr.includes(search.trim())
      )
      .slice(0, 8);
  }, [search]);

  const totalReports = reports.length;

  const unverifiedReports = reports.filter(
    (report) => report.status === "Unverified"
  ).length;

  const underReviewReports = reports.filter(
    (report) => report.status === "Under Review"
  ).length;

  const verifiedReports = reports.filter(
    (report) => report.status === "Verified"
  ).length;

  const resolvedReports = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const stats = [
    {
      title: t("totalReports"),
      count: totalReports,
      description: "Community submissions received",
      icon: FileText,
      color: "#25c9e0"
    },
    {
      title: t("unverified"),
      count: unverifiedReports,
      description: "Awaiting review",
      icon: Clock3,
      color: "#e9bd45"
    },
    {
      title: "Under Review",
      count: underReviewReports,
      description: "Reports being investigated",
      icon: Clock3,
      color: "#e9bd45"
    },
    {
      title: "Verified",
      count: verifiedReports,
      description: "Confirmed reports",
      icon: ShieldCheck,
      color: "#42d994"
    },
    {
      title: t("resolved"),
      count: resolvedReports,
      description: "Resolved reports",
      icon: CircleCheck,
      color: "#42d994"
    }
  ];

  const actions = [
    {
      title: t("reportIssue"),
      description: "Submit local issues without an account",
      icon: FilePlus2,
      href: "/report"
    },
    {
      title: t("myReports"),
      description: "Follow the status of submitted reports",
      icon: ClipboardList,
      href: "/my-reports"
    },
    {
      title: t("analytics"),
      description: "Discover patterns from available data",
      icon: ChartNoAxesColumnIncreasing,
      href: "/insights"
    }
  ];

  function handleVillageSelect(village) {
    window.location.href =
      `/explore?village=${encodeURIComponent(village.en)}`;
  }

  return (
    <main className="home-page">

      <div className="top-actions">
        <a href="/report" className="outline-btn">
          {t("reportIssue")}
        </a>

        <a href="/explore" className="primary-btn">
          Explore Khed
        </a>
      </div>

      <section className="home-grid">

        {/* LEFT SECTION */}
        <div className="dashboard-section">

          <div className="section-heading">
            <h2>{t("dashboard")}</h2>
            <p>
              Explore community reports and regional
              information through real world data.
            </p>
          </div>

          <div className="stats-grid">
            {stats.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </div>

          <div className="community-panel">
            <h3>Your Community. Your Voice</h3>

            <p>
              Help improve your community by reporting
              local issues and exploring regional insights.
            </p>

            <div className="action-grid">
              {actions.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    href={item.href}
                    className="action-card"
                    key={item.title}
                  >
                    <Icon size={23} />
                    <h4>{item.title}</h4>
                    <span>{item.description}</span>
                  </a>
                );
              })}
            </div>
          </div>

        </div>

        {/* CENTRE SECTION */}
        <div className="hero-section">

          <h1>
            Understand Your Region.
            <br />
            Shape Its Future.
          </h1>

          <p>
            A regional intelligence platform connecting
            communities, geographical information and
            civic insights across Khed Taluka.
          </p>

          <div className="marathi-content">
            <h2>
              आपला परिसर समजून
              <br />
              घ्या. भविष्य घडवा.
            </h2>

            <p>
              खेड तालुक्यातील नागरिक, भौगोलिक माहिती
              आणि स्थानिक समस्यांना जोडणारे डिजिटल व्यासपीठ.
            </p>
          </div>

        </div>

        {/* RIGHT SECTION */}
        <div className="explore-section" id="explore">

          <h2>Explore Khed Taluka</h2>

          <p>
            Discover villages, geographical information
            and community submitted reports.
          </p>

          {/* FULL MAP */}
          <div className="map-container">
            <MapContainer
              center={[17.718, 73.397]}
              zoom={11}
              scrollWheelZoom={true}
              className="khed-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker position={[17.718, 73.397]}>
                <Popup>
                  Khed, Ratnagiri, Maharashtra
                </Popup>
              </Marker>
            </MapContainer>
          </div>

          {/* MAP CAPTION */}
          <p className="map-caption">
            Region: Khed Taluka | District: Ratnagiri
          </p>

          {/* SEARCH BELOW MAP */}
          <div className="home-village-search-section">

            <div className="home-search-heading">
              <MapPin size={19} />
              <div>
                <h3>Find a Village</h3>
                <p>Search in English or Marathi</p>
              </div>
            </div>

            <div className="home-village-search-wrap">

              <div className="home-village-search">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search village in Khed Taluka..."
                  aria-label="Search village"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      villageSuggestions.length > 0
                    ) {
                      handleVillageSelect(villageSuggestions[0]);
                    }
                  }}
                />

                {search && (
                  <button
                    type="button"
                    className="home-search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {search.trim() && (
                <div className="home-village-suggestions">

                  {villageSuggestions.length > 0 ? (
                    villageSuggestions.map((village) => (
                      <button
                        type="button"
                        key={village.en}
                        onClick={() => handleVillageSelect(village)}
                      >
                        <MapPin size={15} />
                        <span>
                          {village.en} / {village.mr}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p>No village found. Try another name.</p>
                  )}

                </div>
              )}

            </div>

            <a href="/explore" className="home-all-villages-link">
              Explore all villages →
            </a>

          </div>

          <div className="home-full-map-link">
            <a href="/issue-map" className="primary-btn">
              Explore Full Map
            </a>
          </div>

        </div>

      </section>

    </main>
  );
}

export default Home;
