import { useState } from "react";

import { uploadImage } from "../../services/uploadService.js";
import { getErrorMessage } from "../../utils/helpers.js";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";

const ReportForm = ({ onSubmit, isSubmitting }) => {
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async () => {
    if (!imageFile) {
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const data = await uploadImage(imageFile);
      setImageUrl(data.imageUrl);
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, "Failed to upload image"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await onSubmit({
        description,
        imageUrl
      });
      setDescription("");
      setImageFile(null);
      setImageUrl("");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Failed to add report"));
    }
  };

  return (
    <form className="card form-stack" onSubmit={handleSubmit}>
      <h3>Add supporting report</h3>
      <Input
        id="report-description"
        label="Report details"
        as="textarea"
        rows="4"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <div className="field">
        <span>Optional image</span>
        <input type="file" className="input" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
      </div>
      <div className="inline-actions">
        <Button type="button" variant="secondary" onClick={handleUpload} disabled={!imageFile || isUploading}>
          {isUploading ? "Uploading..." : "Upload image"}
        </Button>
        {imageUrl ? <small className="success-text">Image ready.</small> : null}
      </div>
      {error ? <small className="field-error">{error}</small> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Add report"}
      </Button>
    </form>
  );
};

export default ReportForm;
