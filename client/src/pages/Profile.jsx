import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Loader from "../components/common/Loader.jsx";
import IssueList from "../components/issue/IssueList.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import useAuth from "../hooks/useAuth.js";
import { fetchMyIssues } from "../services/issueService.js";
import { uploadImage } from "../services/uploadService.js";
import { getErrorMessage } from "../utils/helpers.js";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    bio: "",
    city: "",
    profileImageUrl: ""
  });

  useEffect(() => {
    setForm({
      name: user?.name || "",
      bio: user?.bio || "",
      city: user?.city || "",
      profileImageUrl: user?.profileImageUrl || ""
    });
  }, [user]);

  useEffect(() => {
    if (!success) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSuccess("");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [success]);

  useEffect(() => {
    const loadMyIssues = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchMyIssues();
        setIssues(data.issues || []);
      } catch (loadError) {
        setError(getErrorMessage(loadError, "Failed to load your issues"));
      } finally {
        setIsLoading(false);
      }
    };

    loadMyIssues();
  }, []);

  const handleUpload = async () => {
    if (!imageFile) {
      return;
    }

    setIsUploading(true);
    setError("");
    setSuccess("");

    try {
      const data = await uploadImage(imageFile);
      setForm((current) => ({
        ...current,
        profileImageUrl: data.imageUrl
      }));
      setSuccess("Profile image uploaded. Save profile to keep it.");
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, "Failed to upload profile image"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateProfile(form);
      setSuccess("Profile updated successfully.");
      setIsEditing(false);
      setImageFile(null);
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Failed to update profile"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartEdit = () => {
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setForm({
      name: user?.name || "",
      bio: user?.bio || "",
      city: user?.city || "",
      profileImageUrl: user?.profileImageUrl || ""
    });
    setImageFile(null);
    setError("");
    setSuccess("");
    setIsEditing(false);
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap">
        <div className="container profile-page">
          <section className="content-stack profile-content">
            <div className="card highlight-card">
              <p className="eyebrow">Your profile</p>
              <div className="profile-hero">
                <div className="profile-avatar-wrap">
                  {form.profileImageUrl ? (
                    <img src={form.profileImageUrl} alt={user?.name || "Profile"} className="profile-avatar" />
                  ) : (
                    <div className="profile-avatar profile-avatar-fallback">{user?.name?.charAt(0) || "U"}</div>
                  )}
                </div>
                <div>
                  <h1>{user?.name}</h1>
                  <p className="muted">This is your personal issue space. Track the issues you have reported and continue the discussion around them.</p>
                </div>
              </div>
              <div className="stats-grid">
                <div className="card stat-card">
                  <span className="stat-label">Email</span>
                  <strong>{user?.email}</strong>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">Reported issues</span>
                  <strong>{issues.length}</strong>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">Next step</span>
                  <strong>{user?.city || "Complete your profile details"}</strong>
                </div>
              </div>
            </div>

            <section className="card form-stack">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Profile details</p>
                  <h2>{isEditing ? "Edit your profile" : "Your public identity"}</h2>
                </div>
                {!isEditing ? (
                  <Button type="button" variant="secondary" onClick={handleStartEdit}>
                    Edit profile
                  </Button>
                ) : null}
              </div>

              {!isEditing ? (
                <div className="profile-view-grid">
                  <div className="profile-view-card">
                    {user?.profileImageUrl ? (
                      <img src={user.profileImageUrl} alt={user.name || "Profile"} className="profile-avatar profile-avatar-large" />
                    ) : (
                      <div className="profile-avatar profile-avatar-large profile-avatar-fallback">{user?.name?.charAt(0) || "U"}</div>
                    )}
                  </div>

                  <div className="profile-details-list">
                    <div className="detail-row">
                      <span>Full name</span>
                      <strong>{user?.name || "Not added"}</strong>
                    </div>
                    <div className="detail-row">
                      <span>Email</span>
                      <strong>{user?.email || "Not added"}</strong>
                    </div>
                    <div className="detail-row">
                      <span>City</span>
                      <strong>{user?.city || "Not added"}</strong>
                    </div>
                    <div className="detail-row detail-row-bio">
                      <span>Bio</span>
                      <strong>{user?.bio || "No bio added yet."}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <form className="form-stack" onSubmit={handleSave}>
                  <div className="profile-edit-grid">
                    <div className="field">
                      <span>Profile photo</span>
                      {form.profileImageUrl ? <img src={form.profileImageUrl} alt="Profile preview" className="profile-avatar profile-avatar-large" /> : null}
                      <input type="file" className="input" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
                      <Button type="button" variant="secondary" onClick={handleUpload} disabled={!imageFile || isUploading}>
                        {isUploading ? "Uploading..." : "Upload profile image"}
                      </Button>
                    </div>

                    <div className="form-stack">
                      <Input
                        id="profile-name"
                        label="Full name"
                        value={form.name}
                        onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                      />
                      <Input
                        id="profile-city"
                        label="City or area"
                        placeholder="Ex: Hyderabad"
                        value={form.city}
                        onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                      />
                      <Input
                        id="profile-bio"
                        label="Bio"
                        as="textarea"
                        rows="5"
                        placeholder="Tell people what kind of local or environmental issues you care about."
                        value={form.bio}
                        onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                      />
                    </div>
                  </div>

                  {error ? <div className="error-banner">{error}</div> : null}
                  {success ? <div className="success-text">{success}</div> : null}

                  <div className="inline-actions">
                    <Button type="submit" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save profile"}
                    </Button>
                    <Button type="button" variant="ghost" onClick={handleCancelEdit}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              {!isEditing && error ? <div className="error-banner">{error}</div> : null}
              {!isEditing && success ? <div className="success-text">{success}</div> : null}
            </section>

            <div className="section-head">
              <div>
                <p className="eyebrow">Your posts</p>
                <h2>Issues reported by you</h2>
              </div>
              <Link to="/issues/new" className="text-link">
                Report another issue
              </Link>
            </div>

            {isLoading ? <Loader message="Loading your issues..." /> : null}
            {error ? <div className="error-banner">{error}</div> : null}
            {!isLoading && !error ? <IssueList issues={issues} /> : null}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
