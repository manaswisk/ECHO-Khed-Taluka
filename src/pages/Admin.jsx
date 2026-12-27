
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  FileText,
  Clock,
  CheckCircle2,
  Search,
  Filter,
  ArrowUpDown,
  MapPin,
  CalendarDays,
  Image as ImageIcon,
  RotateCcw,
  X,
  Download,
  LogOut
} from "lucide-react";

import "./Admin.css";
import { useLanguage } from "../context/LanguageContext";

function Admin() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // LOGOUT
  function handleLogout() {
    sessionStorage.removeItem("echoAdminAuthenticated");
    navigate("/admin-login", { replace: true });
  }

  // LOAD REPORTS
  useEffect(() => {
    function loadReports() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("echoReports") || "[]"
        );

        setReports(Array.isArray(saved) ? saved : []);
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

  // CLOSE PHOTO MODAL WITH ESCAPE
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setSelectedPhoto(null);
      }
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  // UPDATE REPORT STATUS
  function updateStatus(id, newStatus) {
    const updatedReports = reports.map(report =>
      report.id === id
        ? { ...report, status: newStatus }
        : report
    );

    try {
      localStorage.setItem(
        "echoReports",
        JSON.stringify(updatedReports)
      );

      setReports(updatedReports);
    } catch (error) {
      console.error("Unable to save report status:", error);

      alert(
        isMarathi
          ? "स्थिती जतन करता आली नाही."
          : "Unable to save report status."
      );
    }
  }

  // STATUS TRANSLATION
  function translateStatus(status) {
    if (!isMarathi) return status;

    const names = {
      All: "सर्व",
      Unverified: "असत्यापित",
      "Under Review": "तपासणी सुरू",
      Verified: "सत्यापित",
      Resolved: "निराकरण झाले"
    };

    return names[status] || status;
  }

  // DATE FORMATTING
  function formatDate(dateValue) {
    if (!dateValue) {
      return isMarathi ? "उपलब्ध नाही" : "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return isMarathi ? "उपलब्ध नाही" : "Not available";
    }

    return date.toLocaleString(
      isMarathi ? "mr-IN" : "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  // DASHBOARD COUNTS
  const unverified = reports.filter(
    report => !report.status || report.status === "Unverified"
  ).length;

  const underReview = reports.filter(
    report => report.status === "Under Review"
  ).length;

  const verified = reports.filter(
    report => report.status === "Verified"
  ).length;

  const resolved = reports.filter(
    report => report.status === "Resolved"
  ).length;

  const pending = unverified + underReview;

  // CATEGORY LIST
  const categories = useMemo(() => {
    return [
      ...new Set(
        reports
          .map(report => report.category)
          .filter(Boolean)
      )
    ].sort();
  }, [reports]);

  // SEARCH, FILTER AND SORT
  const filteredReports = useMemo(() => {
    return reports
      .filter(report =>
        filter === "All" ||
        (report.status || "Unverified") === filter
      )
      .filter(report =>
        categoryFilter === "All" ||
        report.category === categoryFilter
      )
      .filter(report => {
        const searchText = [
          report.title,
          report.village,
          report.id,
          report.category,
          report.description,
          report.location
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchText.includes(
          search.toLowerCase().trim()
        );
      })
      .slice()
      .sort((a, b) => {
        const dateA =
          new Date(a.submittedAt || 0).getTime() || 0;

        const dateB =
          new Date(b.submittedAt || 0).getTime() || 0;

        return sortOrder === "newest"
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [reports, filter, categoryFilter, search, sortOrder]);

  // RESET FILTERS
  function resetFilters() {
    setSearch("");
    setFilter("All");
    setCategoryFilter("All");
    setSortOrder("newest");
  }

  // EXPORT REPORTS
  function exportReports(scope = "filtered") {
    const dataToExport =
      scope === "all" ? reports : filteredReports;

    if (dataToExport.length === 0) {
      alert(
        isMarathi
          ? "डाउनलोड करण्यासाठी तक्रारी नाहीत."
          : "No reports to export."
      );
      return;
    }

    const headers = [
      "ECHO ID",
      "Title",
      "Description",
      "Village",
      "Category",
      "Location",
      "Latitude",
      "Longitude",
      "Submission Date",
      "Status",
      "Photo Name"
    ];

    function escapeCSV(value) {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const rows = dataToExport.map(report => [
      report.id,
      report.title,
      report.description,
      report.village,
      report.category,
      report.location,
      report.latitude,
      report.longitude,
      report.submittedAt,
      report.status || "Unverified",
      report.photoName
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map(row =>
        row.map(escapeCSV).join(",")
      )
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;

    link.download =
      `ECHO_Khed_${scope === "all" ? "All" : "Filtered"}_Reports_${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="admin-page">

      {/* HEADING */}

      <div className="admin-heading">
        <span className="admin-tag">
          <ShieldCheck size={16} />
          {isMarathi ? "ECHO व्यवस्थापन" : "ECHO MANAGEMENT"}
        </span>

        <h1>
          {isMarathi ? "प्रशासक डॅशबोर्ड" : "ADMIN DASHBOARD"}
        </h1>

        <p>
          {isMarathi
            ? "खेड तालुक्यातील समुदायाच्या तक्रारींचे निरीक्षण आणि व्यवस्थापन करा."
            : "Monitor and manage community reports across Khed Taluka."}
        </p>

        {/* LOGOUT BUTTON */}

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          {isMarathi ? "लॉगआउट" : "Logout"}
        </button>
      </div>

      {/* STATISTICS */}

      <section className="admin-stats">

        <div className="admin-stat">
          <FileText />
          <span>{isMarathi ? "एकूण तक्रारी" : "Total Reports"}</span>
          <h2>{reports.length}</h2>
        </div>

        <div className="admin-stat">
          <Clock />
          <span>{isMarathi ? "प्रलंबित" : "Pending Reports"}</span>
          <h2>{pending}</h2>
        </div>

        <div className="admin-stat">
          <Search />
          <span>{isMarathi ? "तपासणी सुरू" : "Under Review"}</span>
          <h2>{underReview}</h2>
        </div>

        <div className="admin-stat">
          <CheckCircle2 />
          <span>{isMarathi ? "सत्यापित" : "Verified"}</span>
          <h2>{verified}</h2>
        </div>

        <div className="admin-stat">
          <CheckCircle2 />
          <span>{isMarathi ? "निराकरण झाले" : "Resolved"}</span>
          <h2>{resolved}</h2>
        </div>

      </section>

      {/* REPORT MANAGEMENT */}

      <section className="admin-reports">

        <div className="admin-list-heading">

          <div>
            <h2>
              {isMarathi ? "तक्रारी व्यवस्थापित करा" : "Manage Reports"}
            </h2>

            <p>
              {isMarathi
                ? "तक्रारी तपासा, फिल्टर करा आणि त्यांची सद्यस्थिती अपडेट करा."
                : "Review, filter and update community reports."}
            </p>
          </div>

          <div className="admin-heading-actions">

            <span className="admin-result-count">
              {filteredReports.length}{" "}
              {isMarathi ? "तक्रारी" : "Reports"}
            </span>

            <button
              type="button"
              className="admin-export-btn"
              onClick={() => exportReports("filtered")}
              disabled={filteredReports.length === 0}
            >
              <Download size={16} />
              {isMarathi ? "फिल्टर केलेले डाउनलोड" : "Export Filtered"}
            </button>

            <button
              type="button"
              className="admin-export-btn admin-export-all"
              onClick={() => exportReports("all")}
              disabled={reports.length === 0}
            >
              <Download size={16} />
              {isMarathi ? "सर्व डाउनलोड" : "Export All"}
            </button>

          </div>

        </div>

        {/* SEARCH AND FILTERS */}

        <div className="admin-controls">

          <div className="admin-search">
            <Search size={18} />

            <input
              type="search"
              placeholder={
                isMarathi
                  ? "शीर्षक, गाव किंवा संदर्भ क्रमांक शोधा..."
                  : "Search title, village or reference ID..."
              }
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="admin-filter-control">
            <Filter size={17} />

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">
                {isMarathi ? "सर्व स्थिती" : "All Statuses"}
              </option>

              <option value="Unverified">
                {translateStatus("Unverified")}
              </option>

              <option value="Under Review">
                {translateStatus("Under Review")}
              </option>

              <option value="Verified">
                {translateStatus("Verified")}
              </option>

              <option value="Resolved">
                {translateStatus("Resolved")}
              </option>
            </select>
          </div>

          <div className="admin-filter-control">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">
                {isMarathi ? "सर्व श्रेणी" : "All Categories"}
              </option>

              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-filter-control">
            <ArrowUpDown size={17} />

            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value)}
              aria-label="Sort reports"
            >
              <option value="newest">
                {isMarathi ? "नवीन प्रथम" : "Newest First"}
              </option>

              <option value="oldest">
                {isMarathi ? "जुने प्रथम" : "Oldest First"}
              </option>
            </select>
          </div>

        </div>

        {/* RESET FILTERS */}

        {(search ||
          filter !== "All" ||
          categoryFilter !== "All" ||
          sortOrder !== "newest") && (

          <button
            type="button"
            className="admin-reset"
            onClick={resetFilters}
          >
            <RotateCcw size={14} />
            {isMarathi ? "फिल्टर रीसेट करा" : "Reset Filters"}
          </button>
        )}

        {/* EMPTY STATE */}

        {filteredReports.length === 0 ? (

          <div className="admin-empty">
            <FileText size={42} />

            <h3>
              {isMarathi
                ? "कोणत्याही तक्रारी आढळल्या नाहीत"
                : "No reports found"}
            </h3>

            <p>
              {isMarathi
                ? "दुसरा शोध शब्द किंवा फिल्टर वापरून पहा."
                : "Try another search or filter."}
            </p>
          </div>

        ) : (

          <div className="admin-report-list">

            {filteredReports.map(report => {
              const currentStatus =
                report.status || "Unverified";

              return (
                <article
                  className="admin-report-card"
                  key={report.id}
                >

                  <div className="admin-report-info">

                    <div className="admin-report-topline">

                      <span className="admin-category">
                        {report.category ||
                          (isMarathi ? "इतर" : "Other")}
                      </span>

                      <span
                        className={`admin-status-badge status-${currentStatus
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {translateStatus(currentStatus)}
                      </span>

                    </div>

                    <h3>
                      {report.title ||
                        (isMarathi
                          ? "शीर्षक उपलब्ध नाही"
                          : "Untitled Report")}
                    </h3>

                    <p className="admin-description">
                      {report.description ||
                        (isMarathi
                          ? "वर्णन उपलब्ध नाही."
                          : "No description provided.")}
                    </p>

                    {/* REPORT INFORMATION */}

                    <div className="admin-report-meta">

                      <span>
                        <MapPin size={14} />
                        {isMarathi ? "गाव:" : "Village:"}{" "}
                        {report.village || "—"}
                      </span>

                      {report.location && (
                        <span>
                          <MapPin size={14} />
                          {isMarathi ? "ठिकाण:" : "Location:"}{" "}
                          {report.location}
                        </span>
                      )}

                      <span>
                        <FileText size={14} />
                        {isMarathi ? "संदर्भ:" : "Ref:"}{" "}
                        {report.id}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(report.submittedAt)}
                      </span>

                      {report.photoName && (
                        <span>
                          <ImageIcon size={14} />
                          {report.photoName}
                        </span>
                      )}

                      {report.latitude != null &&
                        report.longitude != null && (
                          <span>
                            <MapPin size={14} />
                            {Number(report.latitude).toFixed(5)},{" "}
                            {Number(report.longitude).toFixed(5)}
                          </span>
                        )}

                    </div>

                    {/* PHOTO PREVIEW */}

                    {report.photoData && (
                      <button
                        type="button"
                        className="admin-photo-button"
                        onClick={() =>
                          setSelectedPhoto({
                            src: report.photoData,
                            name: report.photoName || "Report photo",
                            id: report.id
                          })
                        }
                      >
                        <ImageIcon size={16} />

                        {isMarathi
                          ? "तक्रारीचा फोटो पहा"
                          : "View Report Photo"}
                      </button>
                    )}

                    {/* FULL DETAILS */}

                    <Link
                      to={`/report-details/${encodeURIComponent(report.id)}`}
                      className="admin-details-link"
                    >
                      <FileText size={15} />

                      {isMarathi
                        ? "संपूर्ण माहिती पहा"
                        : "View Full Details"}
                    </Link>

                  </div>

                  {/* STATUS UPDATE */}

                  <div className="admin-status-control">

                    <label htmlFor={`status-${report.id}`}>
                      {isMarathi
                        ? "स्थिती अपडेट करा"
                        : "Update Status"}
                    </label>

                    <select
                      id={`status-${report.id}`}
                      value={currentStatus}
                      onChange={e =>
                        updateStatus(report.id, e.target.value)
                      }
                    >
                      <option value="Unverified">
                        {translateStatus("Unverified")}
                      </option>

                      <option value="Under Review">
                        {translateStatus("Under Review")}
                      </option>

                      <option value="Verified">
                        {translateStatus("Verified")}
                      </option>

                      <option value="Resolved">
                        {translateStatus("Resolved")}
                      </option>

                    </select>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

      {/* ADMIN NOTICE */}

      <p className="admin-notice">
        {isMarathi
          ? "डेमो प्रशासक पॅनेल · बदल फक्त या ब्राउझरमध्ये जतन केले जातात."
          : "Demo administrator panel · Changes are saved in this browser only."}
      </p>

      {/* PHOTO MODAL */}

      {selectedPhoto && (

        <div
          className="admin-photo-overlay"
          onClick={() => setSelectedPhoto(null)}
          role="presentation"
        >

          <div
            className="admin-photo-modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              isMarathi ? "तक्रारीचा फोटो" : "Report photo"
            }
            onClick={e => e.stopPropagation()}
          >

            <button
              type="button"
              className="admin-photo-close"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
            >
              <X size={22} />
            </button>

            <h3>{selectedPhoto.name}</h3>

            <p>
              {isMarathi ? "संदर्भ क्रमांक:" : "Report ID:"}{" "}
              {selectedPhoto.id}
            </p>

            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.name}
            />

          </div>

        </div>
      )}

    </main>
  );
}

export default Admin;
