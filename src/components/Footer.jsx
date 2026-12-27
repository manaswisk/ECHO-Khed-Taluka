
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import "./Footer.css";

function Footer() {
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img
              src="/echo-logo.webp"
              alt="ECHO - Khed Taluka"
            />
          </Link>

          <p>
            {isMarathi
              ? "खेड तालुक्यातील स्थानिक समस्यांसाठी एक डिजिटल व्यासपीठ."
              : "A digital platform for reporting and tracking community issues in Khed Taluka."}
          </p>
        </div>

        <div className="footer-links">
          <h3>{isMarathi ? "जलद लिंक्स" : "Quick Links"}</h3>
          <Link to="/">{isMarathi ? "मुख्यपृष्ठ" : "Home"}</Link>
          <Link to="/report">{isMarathi ? "समस्या नोंदवा" : "Report Issue"}</Link>
          <Link to="/my-reports">{isMarathi ? "माझ्या तक्रारी" : "My Reports"}</Link>
          <Link to="/track-report">{isMarathi ? "तक्रार ट्रॅक करा" : "Track Report"}</Link>
          <Link to="/issue-map">{isMarathi ? "समस्या नकाशा" : "Issue Map"}</Link>
          <Link to="/insights">{isMarathi ? "विश्लेषण" : "Insights"}</Link>
        </div>

        <div className="footer-about">
          <h3>{isMarathi ? "ECHO बद्दल" : "About ECHO"}</h3>
          <p>
            {isMarathi
              ? "नागरिकांना स्थानिक समस्या नोंदवण्यासाठी आणि त्यांचा मागोवा घेण्यासाठी मदत करणे हे आमचे उद्दिष्ट आहे."
              : "Our goal is to help citizens report local problems and track their progress."}
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ECHO – Khed Taluka.
          {isMarathi ? " सर्व हक्क राखीव." : " All rights reserved."}
        </p>

        <span>
          {isMarathi
            ? "समुदायासाठी, समुदायाद्वारे."
            : "Built for the community, by the community."}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
