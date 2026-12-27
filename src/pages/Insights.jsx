
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import {
  Activity,
  FileText,
  CheckCircle2,
  Clock,
  TrendingUp
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import khedVillages from "../data/khedVillages";
import "./Insights.css";

const STATUS_COLORS = ["#ffb547", "#20cde2", "#5bd69a"];

function Insights() {
  const [reports, setReports] = useState([]);
  const { language } = useLanguage();
  const isMarathi = language === "mr";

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

    // Refresh analytics when reports change in another tab.
    window.addEventListener("storage", loadReports);
    return () => window.removeEventListener("storage", loadReports);
  }, []);

  const total = reports.length;
  const resolved = reports.filter(r => r.status === "Resolved").length;
  const unverified = reports.filter(r => r.status === "Unverified").length;
  const underReview = reports.filter(r => r.status === "Under Review").length;

  const resolutionRate = total
    ? Math.round((resolved / total) * 100)
    : 0;

  const categories = [
    "Roads",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Other"
  ];

  const categoryNames = {
    Roads: isMarathi ? "रस्ते" : "Roads",
    "Water Supply": isMarathi ? "पाणीपुरवठा" : "Water Supply",
    Electricity: isMarathi ? "वीज" : "Electricity",
    Sanitation: isMarathi ? "स्वच्छता" : "Sanitation",
    Other: isMarathi ? "इतर" : "Other"
  };

  const statusNames = {
    Unverified: isMarathi ? "असत्यापित" : "Unverified",
    "Under Review": isMarathi ? "तपासणी सुरू" : "Under Review",
    Resolved: isMarathi ? "निराकरण झाले" : "Resolved"
  };

  const categoryData = categories.map(category => ({
    name: categoryNames[category],
    reports: reports.filter(r => r.category === category).length
  }));

  const statusData = [
    { name: statusNames.Unverified, value: unverified },
    { name: statusNames["Under Review"], value: underReview },
    { name: statusNames.Resolved, value: resolved }
  ].filter(item => item.value > 0);

  // Match reports against the complete village directory.
  const normalize = value =>
    String(value || "").trim().toLowerCase();

  const allVillageData = khedVillages.map(village => {
    const count = reports.filter(report => {
      const reportVillage = normalize(report.village);

      return (
        reportVillage === normalize(village.en) ||
        reportVillage === normalize(village.mr) ||
        reportVillage.includes(normalize(village.en)) ||
        reportVillage.includes(normalize(village.mr))
      );
    }).length;

    return {
      name: isMarathi ? village.mr : village.en,
      reports: count
    };
  });

  // Top 8 villages for the existing chart.
  const villageData = [...allVillageData]
    .sort((a, b) => b.reports - a.reports)
    .slice(0, 8);

  const villagesWithReports = allVillageData.filter(
    village => village.reports > 0
  ).length;

  const recentReports = reports
    .slice()
    .sort(
      (a, b) =>
        new Date(b.submittedAt || 0) -
        new Date(a.submittedAt || 0)
    )
    .slice(0, 5);

  function translateStatus(status) {
    return statusNames[status] || status || statusNames.Unverified;
  }

  return (
    <main className="insights-page">
      <div className="insights-heading">
        <span className="insights-tag">
          <Activity size={16} /> ECHO DATA INTELLIGENCE
        </span>

        <h1>
          {isMarathi ? "विश्लेषण आणि माहिती" : "ANALYTICS & INSIGHTS"}
        </h1>

        <p>
          {isMarathi
            ? "खेड तालुक्यातील प्रत्यक्ष नोंदवलेल्या माहितीच्या आधारे स्थानिक समस्यांचा आढावा घ्या."
            : "Understand community issues through real reporting data from Khed Taluka."}
        </p>
      </div>

      <section className="insights-stats">
        <div className="insight-stat">
          <FileText />
          <span>{isMarathi ? "एकूण तक्रारी" : "Total Reports"}</span>
          <h2>{total}</h2>
        </div>

        <div className="insight-stat">
          <CheckCircle2 />
          <span>{isMarathi ? "निराकरण झालेल्या तक्रारी" : "Resolved Reports"}</span>
          <h2>{resolved}</h2>
        </div>

        <div className="insight-stat">
          <Clock />
          <span>{isMarathi ? "प्रलंबित तक्रारी" : "Pending Reports"}</span>
          <h2>{unverified + underReview}</h2>
        </div>

        <div className="insight-stat">
          <TrendingUp />
          <span>{isMarathi ? "निराकरण दर" : "Resolution Rate"}</span>
          <h2>{resolutionRate}%</h2>
        </div>
      </section>

      <section className="insights-chart-grid">
        <div className="insight-chart-card">
          <h3>{isMarathi ? "समस्येच्या प्रकारानुसार तक्रारी" : "Reports by Category"}</h3>
          <p>
            {isMarathi
              ? "नोंदवलेल्या स्थानिक समस्यांचे वर्गीकरण"
              : "Distribution of reported community issues"}
          </p>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{ top: 15, right: 10, left: -18, bottom: 5 }}
              >
                <CartesianGrid stroke="#263d58" strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  stroke="#aab8c9"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={55}
                />
                <YAxis
                  stroke="#aab8c9"
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#14243d",
                    border: "1px solid #34516c",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />
                <Bar
                  dataKey="reports"
                  name={isMarathi ? "तक्रारी" : "Reports"}
                  fill="#20cde2"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="insight-chart-card">
          <h3>{isMarathi ? "तक्रारींची स्थिती" : "Report Status Distribution"}</h3>
          <p>
            {isMarathi
              ? "सादर केलेल्या तक्रारींची सध्याची प्रगती"
              : "Current progress of submitted reports"}
          </p>

          <div className="chart-container">
            {total === 0 ? (
              <div className="chart-empty">
                {isMarathi
                  ? "अद्याप तक्रारींची माहिती उपलब्ध नाही."
                  : "No report data available yet."}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {statusData.map(entry => {
                      const originalStatus = Object.keys(statusNames).find(
                        key => statusNames[key] === entry.name
                      );

                      return (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[
                            ["Unverified", "Under Review", "Resolved"].indexOf(originalStatus)
                          ]}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#14243d",
                      border: "1px solid #34516c",
                      borderRadius: "8px",
                      color: "#ffffff"
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{
                      color: "#aab8c9",
                      fontSize: "11px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="insight-chart-card village-chart-card">
          <h3>{isMarathi ? "गावानुसार तक्रारी" : "Village-wise Reports"}</h3>
          <p>
            {isMarathi
              ? "सर्वाधिक तक्रारी नोंदवलेल्या गावांची माहिती"
              : "Villages with the highest number of submitted reports"}
          </p>

          <div className="chart-container">
            {villageData.length === 0 ? (
              <div className="chart-empty">
                {isMarathi
                  ? "गावांची माहिती अद्याप उपलब्ध नाही."
                  : "No village data available yet."}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={villageData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid stroke="#263d58" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    stroke="#aab8c9"
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#aab8c9"
                    width={85}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#14243d",
                      border: "1px solid #34516c",
                      borderRadius: "8px",
                      color: "#ffffff"
                    }}
                  />
                  <Bar
                    dataKey="reports"
                    name={isMarathi ? "तक्रारी" : "Reports"}
                    fill="#8b82ff"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Complete village directory statistics */}
      <section className="village-statistics">
        <div className="village-statistics-heading">
          <div>
            <h2>
              {isMarathi ? "खेड तालुका – गावनिहाय आकडेवारी" : "Khed Taluka – Village Statistics"}
            </h2>
            <p>
              {isMarathi
                ? "संपूर्ण गाव यादी आणि प्रत्येक गावातील नोंदवलेल्या तक्रारी."
                : "Complete village directory and reports recorded for each village."}
            </p>
          </div>

          <div className="village-statistics-total">
            <strong>{khedVillages.length}</strong>
            <span>{isMarathi ? "एकूण गावे" : "Total Villages"}</span>
          </div>
        </div>

        <div className="village-statistics-summary">
          <span>
            {isMarathi ? "तक्रारी असलेली गावे" : "Villages with reports"}:{" "}
            <strong>{villagesWithReports}</strong>
          </span>
          <span>
            {isMarathi ? "तक्रारी नसलेली गावे" : "Villages with no reports"}:{" "}
            <strong>{khedVillages.length - villagesWithReports}</strong>
          </span>
        </div>

        <div className="village-statistics-list">
          {allVillageData
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((village, index) => (
              <div className="village-statistics-item" key={`${village.name}-${index}`}>
                <span className="village-statistics-name">
                  {village.name}
                </span>
                <span className="village-statistics-count">
                  {village.reports} {isMarathi ? "तक्रारी" : "reports"}
                </span>
              </div>
            ))}
        </div>
      </section>

      <section className="recent-insights">
        <h2>{isMarathi ? "अलीकडील तक्रारी" : "Recent Reports"}</h2>
        <p>
          {isMarathi
            ? "ECHO वर अलीकडे नोंदवलेल्या स्थानिक समस्या."
            : "Latest community issues submitted to ECHO."}
        </p>

        {recentReports.length === 0 ? (
          <div className="chart-empty">
            {isMarathi
              ? "दाखवण्यासाठी अलीकडील तक्रारी नाहीत."
              : "No recent reports to display."}
          </div>
        ) : (
          recentReports.map(report => (
            <div className="recent-insight-item" key={report.id}>
              <div>
                <h3>{report.title}</h3>
                <span>
                  {report.village} · {categoryNames[report.category] || report.category}
                </span>
              </div>

              <span className="recent-status">
                {translateStatus(report.status)}
              </span>
            </div>
          ))
        )}
      </section>

      <p className="insights-disclaimer">
        {isMarathi
          ? "हे विश्लेषण या ब्राउझरमध्ये साठवलेल्या तक्रारींवर आधारित आहे. हा डेमो डेटा आहे, अधिकृतरीत्या पडताळलेली आकडेवारी नाही."
          : "Analytics are based on reports stored in this browser. They represent submitted demo data, not verified official statistics."}
      </p>
    </main>
  );
}

export default Insights;
