
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  MapPin,
  X,
  CheckCircle2
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMapEvents
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Report.css";
import { useLanguage } from "../context/LanguageContext";
import khedVillages from "../data/khedVillages";

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6))
      });
    }
  });

  return position ? (
    <CircleMarker
      center={[position.lat, position.lng]}
      radius={9}
      pathOptions={{
        color: "#20cde2",
        fillColor: "#20cde2",
        fillOpacity: 0.8
      }}
    />
  ) : null;
}

// Compress images before saving them in browser storage.
async function compressImage(file) {
  const imageBitmap = await createImageBitmap(file);

  const maxDimension = 1200;
  const scale = Math.min(
    1,
    maxDimension / Math.max(imageBitmap.width, imageBitmap.height)
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imageBitmap.width * scale);
  canvas.height = Math.round(imageBitmap.height * scale);

  const context = canvas.getContext("2d");

  if (!context) {
    imageBitmap.close();
    throw new Error("Image processing failed.");
  }

  context.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height);
  imageBitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Image compression failed."));
          return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Image reading failed."));
        reader.readAsDataURL(blob);
      },
      "image/jpeg",
      0.72
    );
  });
}

function Report() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isMarathi = language === "mr";

  const [form, setForm] = useState({
    title: "",
    village: "",
    category: "",
    description: "",
    location: ""
  });

  const [locationCoords, setLocationCoords] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { en: "Roads", mr: "रस्ते" },
    { en: "Water Supply", mr: "पाणीपुरवठा" },
    { en: "Electricity", mr: "वीज" },
    { en: "Sanitation", mr: "स्वच्छता" },
    { en: "Other", mr: "इतर" }
  ];

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(
        isMarathi
          ? "कृपया प्रतिमा फाइल अपलोड करा."
          : "Please upload a valid image file."
      );
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        isMarathi
          ? "प्रतिमेचा आकार 5 MB पेक्षा कमी असावा."
          : "Image must be smaller than 5 MB."
      );
      e.target.value = "";
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  }

  function removePhoto() {
    setPhoto(null);
    setPreview("");
    setError("");

    const fileInput = document.getElementById("report-photo");
    if (fileInput) fileInput.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    const cleanForm = {
      title: form.title.trim(),
      village: form.village,
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim()
    };

    if (
      !cleanForm.title ||
      !cleanForm.village ||
      !cleanForm.category ||
      !cleanForm.description ||
      !cleanForm.location
    ) {
      setError(
        isMarathi
          ? "कृपया सर्व आवश्यक माहिती भरा."
          : "Please complete all required fields."
      );
      return;
    }

    if (!locationCoords) {
      setError(
        isMarathi
          ? "कृपया नकाशावर समस्येचे ठिकाण निवडा."
          : "Please select the issue location on the map."
      );
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      let photoData = null;

      if (photo) {
        photoData = await compressImage(photo);
      }

      let existingReports = [];

      try {
        const saved = JSON.parse(
          localStorage.getItem("echoReports") || "[]"
        );

        existingReports = Array.isArray(saved) ? saved : [];
      } catch {
        existingReports = [];
      }

      const report = {
        ...cleanForm,
        latitude: locationCoords.lat,
        longitude: locationCoords.lng,
        id: "ECHO-" + Date.now(),
        status: "Unverified",
        submittedAt: new Date().toISOString(),
        photoName: photo?.name || null,
        photoData
      };

      localStorage.setItem(
        "echoReports",
        JSON.stringify([...existingReports, report])
      );

      navigate("/confirmation", {
        state: { reportId: report.id }
      });
    } catch (submitError) {
      console.error("Report submission failed:", submitError);

      setError(
        isMarathi
          ? "तक्रार जतन करता आली नाही. ब्राउझर स्टोरेजमध्ये जागा तपासा आणि पुन्हा प्रयत्न करा."
          : "Could not save the report. Check your browser storage space and try again."
      );

      setIsSubmitting(false);
    }
  }

  return (
    <main className="report-page">

      <div className="report-heading">
        <h1>
          {isMarathi ? "समस्या नोंदवा" : "REPORT AN ISSUE"}
        </h1>

        <p>
          {isMarathi
            ? "खेड तालुक्यातील स्थानिक समस्या नोंदवून आपल्या परिसराच्या विकासात योगदान द्या."
            : "Help improve your community by reporting local issues across Khed Taluka."}
        </p>

        {!isMarathi && (
          <p className="marathi-subtitle">
            खेड तालुक्यातील स्थानिक समस्या नोंदवून
            आपल्या परिसराच्या विकासात योगदान द्या.
          </p>
        )}
      </div>

      <form className="report-form" onSubmit={handleSubmit}>

        <span className="public-label">
          {isMarathi
            ? "सार्वजनिक तक्रार नोंदणी · खाते आवश्यक नाही"
            : "PUBLIC REPORTING · NO ACCOUNT REQUIRED"}
        </span>

        <label htmlFor="report-title">
          {isMarathi ? "समस्येचे शीर्षक" : "Issue Title"}
        </label>

        <input
          id="report-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder={isMarathi ? "समस्येचे शीर्षक लिहा" : "Enter issue title"}
          maxLength={100}
          required
        />

        <label htmlFor="report-village">
          {isMarathi ? "गावाचे नाव" : "Village Name"}
        </label>

        <select
          id="report-village"
          name="village"
          value={form.village}
          onChange={handleChange}
          required
        >
          <option value="">
            {isMarathi ? "खेड तालुक्यातील गाव निवडा" : "Select Village in Khed Taluka"}
          </option>

          {khedVillages.map((village, index) => (
            <option key={`${village.en}-${index}`} value={village.en}>
              {isMarathi ? village.mr : village.en}
            </option>
          ))}
        </select>

        <label htmlFor="report-category">
          {isMarathi ? "समस्येचा प्रकार" : "Issue Category"}
        </label>

        <select
          id="report-category"
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="">
            {isMarathi ? "समस्येचा प्रकार निवडा" : "Select Category"}
          </option>

          {categories.map((category) => (
            <option key={category.en} value={category.en}>
              {isMarathi ? category.mr : category.en}
            </option>
          ))}
        </select>

        <label htmlFor="report-description">
          {isMarathi ? "समस्येचे वर्णन" : "Description"}
        </label>

        <textarea
          id="report-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder={
            isMarathi
              ? "समस्येचे तपशीलवार वर्णन करा..."
              : "Describe the issue..."
          }
          rows="4"
          maxLength={1000}
          required
        />

        <div className="report-character-count">
          {form.description.length}/1000
        </div>

        <label htmlFor="report-location">
          {isMarathi ? "ठिकाण" : "Location"}
        </label>

        <input
          id="report-location"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder={
            isMarathi
              ? "ठिकाण किंवा जवळची खूण लिहा"
              : "Enter location or landmark"
          }
          maxLength={200}
          required
        />

        <div className="location-picker-section">

          <h3>
            <MapPin size={18} />
            {isMarathi ? "समस्येचे ठिकाण निवडा" : "Select Issue Location"}
          </h3>

          <p>
            {isMarathi
              ? "समस्येचे अचूक ठिकाण दर्शवण्यासाठी नकाशावर क्लिक करा."
              : "Click on the map to mark the exact location of the issue."}
          </p>

          <MapContainer
            center={[17.718, 73.397]}
            zoom={11}
            className="report-location-map"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <LocationPicker
              position={locationCoords}
              setPosition={setLocationCoords}
            />
          </MapContainer>

          {locationCoords && (
            <p className="selected-coordinates">
              <CheckCircle2 size={15} />
              {isMarathi ? "निवडलेले स्थान:" : "Selected location:"}{" "}
              {locationCoords.lat}, {locationCoords.lng}
            </p>
          )}

        </div>

        <label>
          {isMarathi ? "फोटो अपलोड करा (पर्यायी)" : "Upload Photograph (Optional)"}
        </label>

        <label className="upload-box" htmlFor="report-photo">
          <UploadCloud size={34} />

          <span>
            {photo
              ? photo.name
              : isMarathi
                ? "समस्येचा फोटो निवडा"
                : "Choose supporting photograph"}
          </span>

          <small>
            {isMarathi ? "कमाल आकार 5 MB" : "Maximum size: 5 MB"}
          </small>

          <input
            id="report-photo"
            type="file"
            accept="image/*"
            onChange={handlePhoto}
            hidden
          />
        </label>

        {preview && (
          <div className="photo-preview-container">
            <img
              src={preview}
              alt="Selected report"
              className="photo-preview"
            />

            <button
              type="button"
              className="remove-photo"
              onClick={removePhoto}
              aria-label="Remove selected photo"
            >
              <X size={16} />
              {isMarathi ? "फोटो काढा" : "Remove Photo"}
            </button>
          </div>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="submit-report"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? (isMarathi ? "सबमिट होत आहे..." : "Submitting...")
            : (isMarathi ? "तक्रार सबमिट करा" : "Submit Report")}
        </button>

      </form>
    </main>
  );
}

export default Report;
