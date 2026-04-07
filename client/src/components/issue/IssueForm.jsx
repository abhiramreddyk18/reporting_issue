import { useState } from "react";

import { uploadImage } from "../../services/uploadService.js";
import { ISSUE_CATEGORIES } from "../../utils/constants.js";
import { getErrorMessage } from "../../utils/helpers.js";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";

const initialForm = {
  title: "",
  description: "",
  category: "pothole",
  lat: "",
  lng: "",
  address: "",
  imageUrl: ""
};

const parseCoordinatesFromText = (value = "") => {
  const coordinatePatterns = [
    /(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/,
    /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
    /ll=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
    /q=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/
  ];

  for (const pattern of coordinatePatterns) {
    const match = value.match(pattern);

    if (match) {
      return {
        lat: match[1],
        lng: match[2]
      };
    }
  }

  return null;
};

const IssueForm = ({ onSubmit, isSubmitting }) => {
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [mapLink, setMapLink] = useState("");
  const [uploadState, setUploadState] = useState({
    isUploading: false,
    error: ""
  });
  const [locationState, setLocationState] = useState({
    isDetecting: false,
    error: "",
    success: ""
  });

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationState({
        isDetecting: false,
        error: "Geolocation is not supported in this browser",
        success: ""
      });
      return;
    }

    setLocationState({
      isDetecting: true,
      error: "",
      success: ""
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        }));
        setLocationState({
          isDetecting: false,
          error: "",
          success: "Current location added."
        });
      },
      (error) => {
        setLocationState({
          isDetecting: false,
          error: error.message || "Unable to fetch your location",
          success: ""
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  };

  const handleMapLinkPaste = (value) => {
    setMapLink(value);

    const coordinates = parseCoordinatesFromText(value);

    if (!coordinates) {
      setLocationState((current) => ({
        ...current,
        error: value ? "Could not read coordinates from that map link yet." : "",
        success: ""
      }));
      return;
    }

    setForm((current) => ({
      ...current,
      lat: coordinates.lat,
      lng: coordinates.lng
    }));
    setLocationState({
      isDetecting: false,
      error: "",
      success: "Coordinates imported from map link."
    });
  };

  const handleUpload = async () => {
    if (!imageFile) {
      return;
    }

    setUploadState({
      isUploading: true,
      error: ""
    });

    try {
      const data = await uploadImage(imageFile);
      setForm((current) => ({ ...current, imageUrl: data.imageUrl }));
      setUploadState({
        isUploading: false,
        error: ""
      });
    } catch (error) {
      setUploadState({
        isUploading: false,
        error: getErrorMessage(error, "Failed to upload image")
      });
    }
  };

  const submitForm = async (event) => {
    event.preventDefault();
    await onSubmit(form);
  };

  return (
    <form className="card form-stack" onSubmit={submitForm}>
      <Input id="title" label="Issue title" value={form.title} onChange={(event) => handleChange("title", event.target.value)} />
      <Input
        id="description"
        label="Description"
        as="textarea"
        rows="5"
        value={form.description}
        onChange={(event) => handleChange("description", event.target.value)}
      />

      <label className="field" htmlFor="category">
        <span>Category</span>
        <select
          id="category"
          className="input"
          value={form.category}
          onChange={(event) => handleChange("category", event.target.value)}
        >
          {ISSUE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <div className="card location-card">
        <div className="location-card-header">
          <div>
            <h3>Location</h3>
            <p className="muted">Use your current location, paste a map link, or enter coordinates manually.</p>
          </div>
          <Button type="button" variant="secondary" onClick={handleUseCurrentLocation} disabled={locationState.isDetecting}>
            {locationState.isDetecting ? "Detecting..." : "Use my current location"}
          </Button>
        </div>

        <Input
          id="map-link"
          label="Google Maps or OpenStreetMap link"
          placeholder="Paste a map link or coordinates like 17.3850, 78.4867"
          value={mapLink}
          onChange={(event) => handleMapLinkPaste(event.target.value)}
        />

        {locationState.error ? <small className="field-error">{locationState.error}</small> : null}
        {locationState.success ? <small className="success-text">{locationState.success}</small> : null}

        <div className="grid-two">
          <Input
            id="lat"
            label="Latitude"
            placeholder="Auto-filled when location is detected"
            value={form.lat}
            onChange={(event) => handleChange("lat", event.target.value)}
          />
          <Input
            id="lng"
            label="Longitude"
            placeholder="Auto-filled when location is detected"
            value={form.lng}
            onChange={(event) => handleChange("lng", event.target.value)}
          />
        </div>
      </div>

      <Input
        id="address"
        label="Address or landmark"
        placeholder="Ex: Near the community park, opposite bus stop"
        value={form.address}
        onChange={(event) => handleChange("address", event.target.value)}
      />

      <div className="field">
        <span>Issue image</span>
        <input type="file" accept="image/*" className="input" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
        <div className="inline-actions">
          <Button type="button" variant="secondary" onClick={handleUpload} disabled={!imageFile || uploadState.isUploading}>
            {uploadState.isUploading ? "Uploading..." : "Upload image"}
          </Button>
          {form.imageUrl ? <small className="success-text">Image uploaded successfully.</small> : null}
        </div>
        {uploadState.error ? <small className="field-error">{uploadState.error}</small> : null}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Create issue"}
      </Button>
    </form>
  );
};

export default IssueForm;
