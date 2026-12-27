
import { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    explore: "Explore",
    report: "Report Issue",
    myReports: "My Reports",
    insights: "Insights",
    about: "About",
    admin: "Admin",
    language: "मराठी",
    dashboard: "COMMUNITY DASHBOARD",
    reportIssue: "REPORT AN ISSUE",
    submitReport: "Submit Report",
    selectVillage: "Select Village",
    selectCategory: "Select Category",
    description: "Description",
    location: "Location",
    uploadPhoto: "Upload Photograph",
    totalReports: "Total Reports",
    unverified: "Unverified",
    underReview: "Under Review",
    resolved: "Resolved",
    recentReports: "Recent Reports",
    communityMap: "Community Issue Map",
    analytics: "Analytics & Insights"
  },

  mr: {
    explore: "एक्सप्लोर",
    report: "समस्या नोंदवा",
    myReports: "माझ्या तक्रारी",
    insights: "विश्लेषण",
    about: "आमच्याबद्दल",
    admin: "प्रशासक",
    language: "English",
    dashboard: "समुदाय डॅशबोर्ड",
    reportIssue: "समस्या नोंदवा",
    submitReport: "तक्रार सबमिट करा",
    selectVillage: "गाव निवडा",
    selectCategory: "समस्येचा प्रकार निवडा",
    description: "समस्येचे वर्णन",
    location: "ठिकाण",
    uploadPhoto: "फोटो अपलोड करा",
    totalReports: "एकूण तक्रारी",
    unverified: "असत्यापित",
    underReview: "तपासणी सुरू",
    resolved: "निराकरण झाले",
    recentReports: "अलीकडील तक्रारी",
    communityMap: "समुदाय समस्या नकाशा",
    analytics: "विश्लेषण आणि माहिती"
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(
    localStorage.getItem("echoLanguage") || "en"
  );

  function toggleLanguage() {
    const nextLanguage = language === "en" ? "mr" : "en";
    setLanguage(nextLanguage);
    localStorage.setItem("echoLanguage", nextLanguage);
  }

  function t(key) {
    return translations[language][key] || key;
  }

  return (
    <LanguageContext.Provider
      value={{ language, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
