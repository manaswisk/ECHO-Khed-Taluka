
import { Link, useLocation } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Confirmation() {
  const location = useLocation();
  const reportId = location.state?.reportId;
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  return (
    <main className="confirmation-page">
      <CircleCheck size={75} color="#20cde2" strokeWidth={1.3} />

      <h1>
        {isMarathi
          ? "तक्रार यशस्वीरित्या नोंदवली!"
          : "Report Submitted Successfully!"}
      </h1>

      <p>
        {isMarathi
          ? "तुमची तक्रार प्राप्त झाली आहे आणि पडताळणीची प्रतीक्षा आहे."
          : "Your report has been received and is awaiting verification."}
      </p>

      {reportId && (
        <p className="confirmation-id">
          {isMarathi ? "संदर्भ क्रमांक:" : "Reference ID:"} {reportId}
        </p>
      )}

      <div className="confirmation-actions">
        <Link to="/" className="primary-btn">
          {isMarathi ? "मुख्यपृष्ठावर जा" : "Back to Home"}
        </Link>

        <span className="status-badge">
          {isMarathi ? "असत्यापित" : "Unverified"}
        </span>
      </div>
    </main>
  );
}

export default Confirmation;
