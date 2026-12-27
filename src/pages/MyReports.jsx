
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  MapPin,
  CalendarDays,
  ArrowLeft,
  Search,
  Filter,
  Image as ImageIcon,
  X
} from "lucide-react";
import "./MyReports.css";
import { useLanguage } from "../context/LanguageContext";

function MyReports() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    function loadReports() {
      try {
        const savedReports = JSON.parse(
          localStorage.getItem("echoReports") || "[]"
        );
        setReports(Array.isArray(savedReports) ? savedReports : []);
      } catch {
        setReports([]);
      }
    }

    loadReports();
    window.addEventListener("storage", loadReports);
    window.addEventListener("focus", loadReports);

    return () => {
      window.removeEventListener("storage", loadReports);
      window.removeEventListener("focus", loadReports);
    };
  }, []);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") setSelectedPhoto(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const total = reports.length;

  const unverified = reports.filter(
    r => !r.status || r.status === "Unverified"
  ).length;

  const underReview = reports.filter(
    r => r.status === "Under Review"
  ).length;

  const resolved = reports.filter(
    r => r.status === "Resolved"
  ).length;

  const statusNames = {
    Unverified: isMarathi ? "असत्यापित" : "Unverified",
    "Under Review": isMarathi ? "तपासणी सुरू" : "Under Review",
    Verified: isMarathi ? "पडताळलेले" : "Verified",
    Resolved: isMarathi ? "निराकरण झाले" : "Resolved"
  };

  const categoryNames = {
    Roads: isMarathi ? "रस्ते" : "Roads",
    "Water Supply": isMarathi ? "पाणीपुरवठा" : "Water Supply",
    Electricity: isMarathi ? "वीज" : "Electricity",
    Sanitation: isMarathi ? "स्वच्छता" : "Sanitation",
    Other: isMarathi ? "इतर" : "Other"
  };

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports
      .filter(report => {
        const matchesSearch =
          !query ||
          String(report.id || "").toLowerCase().includes(query) ||
          String(report.title || "").toLowerCase().includes(query) ||
          String(report.village || "").toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "All" ||
          (statusFilter === "Unverified"
            ? !report.status || report.status === "Unverified"
            : report.status === statusFilter);

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.submittedAt || 0) -
          new Date(a.submittedAt || 0)
      );
  }, [reports, search, statusFilter]);

  function translateStatus(status) {
    return statusNames[status] || statusNames.Unverified;
  }

  function formatDate(date) {
    if (!date) return isMarathi ? "उपलब्ध नाही" : "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return isMarathi ? "उपलब्ध नाही" : "Not available";
    }

    return parsedDate.toLocaleDateString(
      isMarathi ? "mr-IN" : "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  }

  function getStatusClass(status) {
    switch (status) {
      case "Resolved":
        return "status-resolved";
      case "Under Review":
        return "status-review";
      case "Verified":
        return "status-verified";
      default:
        return "status-unverified";
    }
  }

  return (
    <main className="my-reports-page">

      <div className="my-reports-heading">
        <span className="section-tag">
          {isMarathi ? "समुदाय डॅशबोर्ड" : "COMMUNITY DASHBOARD"}
        </span>

        <h1>{isMarathi ? "माझ्या तक्रारी" : "MY REPORTS"}</h1>

        <p>
          {isMarathi
            ? "ECHO वर नोंदवलेल्या स्थानिक समस्यांचा मागोवा घ्या."
            : "Track the local issues you have submitted to ECHO."}
        </p>
      </div>

      <section className="reports-summary">
        <div>
          <span>{isMarathi ? "एकूण तक्रारी" : "Total Reports"}</span>
          <h2>{total}</h2>
        </div>

        <div>
          <span>{isMarathi ? "प्रलंबित तक्रारी" : "Pending Reports"}</span>
          <h2>{unverified + underReview}</h2>
        </div>

        <div>
          <span>{isMarathi ? "निराकरण झाले" : "Resolved"}</span>
          <h2>{resolved}</h2>
        </div>
      </section>

      <section className="reports-list">

        <div className="reports-list-heading">
          <div>
            <h2>
              {isMarathi ? "नोंदवलेल्या तक्रारी" : "Submitted Reports"}
            </h2>
            <p>
              {isMarathi
                ? `${filteredReports.length} तक्रारी दाखवत आहे`
                : `Showing ${filteredReports.length} of ${total} reports`}
            </p>
          </div>

          <Link to="/report" className="new-report-btn">
            {isMarathi ? "+ नवीन तक्रार" : "+ New Report"}
          </Link>
        </div>

        {reports.length > 0 && (
          <div className="reports-toolbar">

            <div className="reports-search">
              <Search size={18} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={
                  isMarathi
                    ? "ID, शीर्षक किंवा गाव शोधा..."
                    : "Search by ID, title or village..."
                }
              />
            </div>

            <div className="reports-filter">
              <Filter size={17} />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">
                  {isMarathi ? "सर्व स्थिती" : "All Statuses"}
                </option>
                <option value="Unverified">
                  {isMarathi ? "असत्यापित" : "Unverified"}
                </option>
                <option value="Under Review">
                  {isMarathi ? "तपासणी सुरू" : "Under Review"}
                </option>
                <option value="Verified">
                  {isMarathi ? "पडताळलेले" : "Verified"}
                </option>
                <option value="Resolved">
                  {isMarathi ? "निराकरण झाले" : "Resolved"}
                </option>
              </select>
            </div>

          </div>
        )}

        {reports.length === 0 ? (

          <div className="empty-reports">
            <FileText size={48} />
            <h3>
              {isMarathi ? "अद्याप कोणत्याही तक्रारी नाहीत" : "No reports yet"}
            </h3>
            <p>
              {isMarathi
                ? "तुम्ही नोंदवलेल्या तक्रारी येथे दिसतील."
                : "Your submitted reports will appear here."}
            </p>
            <Link to="/report">
              {isMarathi
                ? "तुमची पहिली तक्रार नोंदवा"
                : "Submit your first report"}
            </Link>
          </div>

        ) : filteredReports.length === 0 ? (

          <div className="empty-reports">
            <Search size={42} />
            <h3>
              {isMarathi ? "तक्रारी सापडल्या नाहीत" : "No matching reports"}
            </h3>
            <p>
              {isMarathi
                ? "शोध किंवा फिल्टर बदलून पुन्हा प्रयत्न करा."
                : "Try changing your search or status filter."}
            </p>
            <button
              className="clear-report-filters"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
            >
              {isMarathi ? "फिल्टर रीसेट करा" : "Clear Filters"}
            </button>
          </div>

        ) : (

          filteredReports.map(report => (

            <article className="report-item" key={report.id}>

              <div className="report-item-top">
                <span className="report-category">
                  {categoryNames[report.category] || report.category || "Other"}
                </span>

                <span className={`report-status ${getStatusClass(report.status)}`}>
                  {translateStatus(report.status)}
                </span>
              </div>

              <h3>
                {report.title || (isMarathi ? "शीर्षक नाही" : "Untitled Report")}
              </h3>

              <p>{report.description || ""}</p>

              <div className="report-meta">
                <span>
                  <MapPin size={15} />
                  {report.village || "—"}
                  {report.location ? ` · ${report.location}` : ""}
                </span>

                <span>
                  <CalendarDays size={15} />
                  {formatDate(report.submittedAt)}
                </span>
              </div>

              <div className="report-reference">
                <span>
                  {isMarathi ? "ECHO संदर्भ क्रमांक" : "ECHO TRACKING ID"}
                </span>
                <strong>{report.id || "—"}</strong>
              </div>

              <div className="report-actions">
                <Link
                  to={`/report-details/${encodeURIComponent(report.id)}`}
                  className="view-details-btn"
                >
                  {isMarathi ? "संपूर्ण माहिती पहा" : "View Details"}
                </Link>
              </div>

              {report.photoData && (
                <button
                  type="button"
                  className="report-photo-button"
                  onClick={() =>
                    setSelectedPhoto({
                      src: report.photoData,
                      name: report.photoName || "Report photo"
                    })
                  }
                >
                  <ImageIcon size={17} />
                  {isMarathi ? "फोटो पहा" : "View Uploaded Photo"}
                </button>
              )}

            </article>

          ))

        )}

      </section>

      <Link to="/" className="back-home">
        <ArrowLeft size={16} />
        {isMarathi ? "मुख्यपृष्ठावर परत जा" : "Back to Home"}
      </Link>

      {selectedPhoto && (
        <div
          className="report-photo-overlay"
          onClick={() => setSelectedPhoto(null)}
          role="presentation"
        >
          <div
            className="report-photo-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isMarathi ? "तक्रारीचा फोटो" : "Report photo"}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="report-photo-close"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
            >
              <X size={22} />
            </button>

            <h3>{selectedPhoto.name}</h3>
            <img src={selectedPhoto.src} alt={selectedPhoto.name} />
          </div>
        </div>
      )}

    </main>
  );
}

export default MyReports;
