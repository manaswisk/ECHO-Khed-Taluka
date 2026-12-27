
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  FileText,
  Image as ImageIcon,
  Hash,
  Tag,
  Clock
} from "lucide-react";
import "./ReportDetails.css";
import { useLanguage } from "../context/LanguageContext";

function ReportDetails() {
  const { id } = useParams();
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function loadReport() {
      try {
        const savedReports = JSON.parse(
          localStorage.getItem("echoReports") || "[]"
        );

        const foundReport = Array.isArray(savedReports)
          ? savedReports.find(item => String(item.id) === String(id))
          : null;

        setReport(foundReport || null);
      } catch {
        setReport(null);
      } finally {
        setLoading(false);
      }
    }

    loadReport();

    window.addEventListener("storage", loadReport);
    window.addEventListener("focus", loadReport);

    return () => {
      window.removeEventListener("storage", loadReport);
      window.removeEventListener("focus", loadReport);
    };
  }, [id]);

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

  function formatDate(date) {
    if (!date) return isMarathi ? "उपलब्ध नाही" : "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return isMarathi ? "उपलब्ध नाही" : "Not available";
    }

    return parsedDate.toLocaleString(
      isMarathi ? "mr-IN" : "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  function getStatusClass(status) {
    switch (status) {
      case "Resolved":
        return "details-status-resolved";
      case "Under Review":
        return "details-status-review";
      case "Verified":
        return "details-status-verified";
      default:
        return "details-status-unverified";
    }
  }

  if (loading) {
    return (
      <main className="report-details-page">
        <p>{isMarathi ? "लोड होत आहे..." : "Loading report..."}</p>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="report-details-page">
        <div className="details-not-found">
          <FileText size={48} />
          <h1>
            {isMarathi ? "तक्रार सापडली नाही" : "Report Not Found"}
          </h1>
          <p>
            {isMarathi
              ? "हा ECHO संदर्भ क्रमांक उपलब्ध नाही."
              : "This ECHO tracking ID could not be found."}
          </p>
          <Link to="/my-reports" className="details-back-btn">
            <ArrowLeft size={17} />
            {isMarathi ? "माझ्या तक्रारी" : "Back to My Reports"}
          </Link>
        </div>
      </main>
    );
  }

  const status = report.status || "Unverified";

  return (
    <main className="report-details-page">
      <Link to="/my-reports" className="details-back-link">
        <ArrowLeft size={17} />
        {isMarathi ? "माझ्या तक्रारींकडे परत जा" : "Back to My Reports"}
      </Link>

      <div className="details-heading">
        <span className="section-tag">
          {isMarathi ? "तक्रार ट्रॅकिंग" : "REPORT TRACKING"}
        </span>

        <h1>
          {isMarathi ? "तक्रारीची संपूर्ण माहिती" : "Report Details"}
        </h1>

        <p>
          {isMarathi
            ? "तुम्ही नोंदवलेल्या समस्येची संपूर्ण माहिती येथे पाहा."
            : "View the complete information about your submitted issue."}
        </p>
      </div>

      <section className="details-main-card">
        <div className="details-top-row">
          <span className="details-category">
            <Tag size={15} />
            {categoryNames[report.category] || report.category || "Other"}
          </span>

          <span className={`details-status ${getStatusClass(status)}`}>
            {statusNames[status] || status}
          </span>
        </div>

        <h2 className="details-report-title">
          {report.title || (isMarathi ? "शीर्षक नाही" : "Untitled Report")}
        </h2>

        <div className="details-tracking">
          <Hash size={18} />
          <div>
            <span>
              {isMarathi ? "ECHO संदर्भ क्रमांक" : "ECHO TRACKING ID"}
            </span>
            <strong>{report.id || "—"}</strong>
          </div>
        </div>

        <div className="details-divider" />

        <div className="details-information">
          <div className="details-info-item">
            <span className="details-info-icon"><MapPin size={19} /></span>
            <div>
              <label>{isMarathi ? "गाव" : "Village"}</label>
              <p>{report.village || "—"}</p>
            </div>
          </div>

          <div className="details-info-item">
            <span className="details-info-icon"><MapPin size={19} /></span>
            <div>
              <label>{isMarathi ? "ठिकाण" : "Location"}</label>
              <p>{report.location || (isMarathi ? "दिलेली नाही" : "Not provided")}</p>
            </div>
          </div>

          <div className="details-info-item">
            <span className="details-info-icon"><CalendarDays size={19} /></span>
            <div>
              <label>{isMarathi ? "नोंदणीची तारीख" : "Submission Date"}</label>
              <p>{formatDate(report.submittedAt)}</p>
            </div>
          </div>

          <div className="details-info-item">
            <span className="details-info-icon"><Clock size={19} /></span>
            <div>
              <label>{isMarathi ? "सध्याची स्थिती" : "Current Status"}</label>
              <p>{statusNames[status] || status}</p>
            </div>
          </div>
        </div>

        <div className="details-divider" />

        <div className="details-description">
          <h3>
            <FileText size={19} />
            {isMarathi ? "समस्येचे वर्णन" : "Issue Description"}
          </h3>
          <p>
            {report.description ||
              (isMarathi ? "वर्णन उपलब्ध नाही." : "No description provided.")}
          </p>
        </div>

        {(report.latitude != null || report.longitude != null) && (
          <>
            <div className="details-divider" />

            <div className="details-coordinates">
              <h3>
                <MapPin size={19} />
                {isMarathi ? "नकाशावरील निर्देशांक" : "Map Coordinates"}
              </h3>
              <p>
                Latitude: {report.latitude ?? "—"} | Longitude: {report.longitude ?? "—"}
              </p>
            </div>
          </>
        )}
      </section>

      <section className="details-photo-section">
        <h2>
          <ImageIcon size={21} />
          {isMarathi ? "अपलोड केलेला फोटो" : "Uploaded Photo"}
        </h2>

        {report.photoData ? (
          <div className="details-photo-card">
            <img
              src={report.photoData}
              alt={report.photoName || "Uploaded report"}
            />
            <p>{report.photoName || (isMarathi ? "तक्रारीचा फोटो" : "Report photo")}</p>
          </div>
        ) : (
          <div className="details-no-photo">
            <ImageIcon size={30} />
            <p>
              {isMarathi
                ? "या तक्रारीसोबत फोटो अपलोड केलेला नाही."
                : "No photo was uploaded with this report."}
            </p>
          </div>
        )}
      </section>

      <Link to="/my-reports" className="details-bottom-link">
        <ArrowLeft size={17} />
        {isMarathi ? "माझ्या तक्रारींकडे परत जा" : "Back to My Reports"}
      </Link>
    </main>
  );
}

export default ReportDetails;
