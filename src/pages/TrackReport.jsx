
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Hash,
  FileText,
  Clock,
  CheckCircle2,
  Circle,
  ArrowLeft,
  MapPin,
  CalendarDays,
  AlertCircle
} from "lucide-react";
import "./TrackReport.css";
import { useLanguage } from "../context/LanguageContext";

function TrackReport() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const [trackingId, setTrackingId] = useState("");
  const [report, setReport] = useState(null);
  const [searched, setSearched] = useState(false);

  const stages = [
    {
      name: "Unverified",
      mr: "असत्यापित",
      description: "Your report has been submitted.",
      descriptionMr: "तुमची तक्रार नोंदवली गेली आहे.",
      icon: FileText
    },
    {
      name: "Under Review",
      mr: "तपासणी सुरू",
      description: "Your report is being reviewed.",
      descriptionMr: "तुमच्या तक्रारीची तपासणी सुरू आहे.",
      icon: Clock
    },
    {
      name: "Verified",
      mr: "पडताळलेले",
      description: "Your report has been verified.",
      descriptionMr: "तुमच्या तक्रारीची पडताळणी झाली आहे.",
      icon: CheckCircle2
    },
    {
      name: "Resolved",
      mr: "निराकरण झाले",
      description: "The reported issue has been resolved.",
      descriptionMr: "नोंदवलेल्या समस्येचे निराकरण झाले आहे.",
      icon: CheckCircle2
    }
  ];

  function findReport(event) {
    event.preventDefault();

    const query = trackingId.trim();
    setSearched(true);
    setReport(null);

    if (!query) return;

    try {
      const savedReports = JSON.parse(
        localStorage.getItem("echoReports") || "[]"
      );

      if (!Array.isArray(savedReports)) return;

      const found = savedReports.find(
        item =>
          String(item.id || "").toLowerCase() === query.toLowerCase()
      );

      setReport(found || null);
    } catch {
      setReport(null);
    }
  }

  function formatDate(date) {
    if (!date) return isMarathi ? "उपलब्ध नाही" : "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return isMarathi ? "उपलब्ध नाही" : "Not available";
    }

    return parsed.toLocaleDateString(
      isMarathi ? "mr-IN" : "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric"
      }
    );
  }

  const currentStatus = report?.status || "Unverified";
  const currentIndex = stages.findIndex(
    stage => stage.name === currentStatus
  );
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <main className="track-report-page">

      <div className="track-heading">
        <span className="section-tag">
          {isMarathi ? "ECHO तक्रार सेवा" : "ECHO REPORT SERVICES"}
        </span>

        <h1>
          {isMarathi ? "तक्रारीचा मागोवा घ्या" : "Track Your Report"}
        </h1>

        <p>
          {isMarathi
            ? "तुमचा ECHO संदर्भ क्रमांक टाकून तक्रारीची सद्यस्थिती तपासा."
            : "Enter your ECHO Tracking ID to check the current status of your report."}
        </p>
      </div>

      <section className="track-search-card">
        <div className="track-search-icon">
          <Search size={25} />
        </div>

        <h2>
          {isMarathi ? "तुमचा संदर्भ क्रमांक टाका" : "Enter Your Tracking ID"}
        </h2>

        <p>
          {isMarathi
            ? "तुमच्या तक्रार नोंदणीवेळी मिळालेला ECHO ID वापरा."
            : "Use the ECHO ID you received when submitting your report."}
        </p>

        <form onSubmit={findReport} className="track-search-form">
          <div className="track-input-wrapper">
            <Hash size={19} />
            <input
              type="text"
              value={trackingId}
              onChange={e => setTrackingId(e.target.value)}
              placeholder="Example: ECHO-123456789"
              aria-label="ECHO Tracking ID"
            />
          </div>

          <button type="submit">
            <Search size={17} />
            {isMarathi ? "शोधा" : "Track Report"}
          </button>
        </form>
      </section>

      {searched && !report && (
        <div className="track-error">
          <AlertCircle size={25} />
          <div>
            <h3>
              {isMarathi ? "तक्रार सापडली नाही" : "Report Not Found"}
            </h3>
            <p>
              {isMarathi
                ? "कृपया संदर्भ क्रमांक तपासून पुन्हा प्रयत्न करा."
                : "Please check your Tracking ID and try again."}
            </p>
          </div>
        </div>
      )}

      {report && (
        <section className="track-result">

          <div className="track-result-heading">
            <div>
              <span className="track-result-label">
                {isMarathi ? "तक्रार सापडली" : "REPORT FOUND"}
              </span>
              <h2>{report.title || (isMarathi ? "शीर्षक नाही" : "Untitled Report")}</h2>
            </div>

            <span className="track-current-status">
              {isMarathi
                ? stages[activeIndex].mr
                : stages[activeIndex].name}
            </span>
          </div>

          <div className="track-report-meta">
            <div>
              <Hash size={17} />
              <span>{report.id}</span>
            </div>

            <div>
              <MapPin size={17} />
              <span>{report.village || "—"}</span>
            </div>

            <div>
              <CalendarDays size={17} />
              <span>{formatDate(report.submittedAt)}</span>
            </div>
          </div>

          <div className="track-progress-section">
            <h3>
              {isMarathi ? "तक्रारीची प्रगती" : "Report Progress"}
            </h3>

            <div className="track-timeline">
              {stages.map((stage, index) => {
                const completed = index <= activeIndex;
                const active = index === activeIndex;
                const StageIcon = stage.icon;

                return (
                  <div
                    className={`track-stage ${completed ? "completed" : ""} ${active ? "active" : ""}`}
                    key={stage.name}
                  >
                    <div className="track-stage-marker">
                      {completed ? (
                        <StageIcon size={19} />
                      ) : (
                        <Circle size={19} />
                      )}
                    </div>

                    <div className="track-stage-content">
                      <h4>
                        {isMarathi ? stage.mr : stage.name}
                        {active && (
                          <span className="track-you-are-here">
                            {isMarathi ? "सध्याची स्थिती" : "Current Status"}
                          </span>
                        )}
                      </h4>

                      <p>
                        {isMarathi
                          ? stage.descriptionMr
                          : stage.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to={`/report-details/${encodeURIComponent(report.id)}`}
            className="track-details-link"
          >
            <FileText size={18} />
            {isMarathi ? "संपूर्ण तक्रार माहिती पहा" : "View Complete Report Details"}
          </Link>

        </section>
      )}

      <div className="track-bottom-links">
        <Link to="/my-reports">
          <ArrowLeft size={16} />
          {isMarathi ? "माझ्या तक्रारी" : "My Reports"}
        </Link>

        <Link to="/">
          {isMarathi ? "मुख्यपृष्ठ" : "Home"}
        </Link>
      </div>

    </main>
  );
}

export default TrackReport;
