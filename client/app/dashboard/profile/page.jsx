"use client";

import { useState, useEffect } from "react";
import { User, Building2, Link2, Lock, X, Instagram, Facebook, Globe, Camera, MapPin } from "lucide-react";
import { useAuth } from "../../../lib/auth/AuthContext";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { getUserById, updateUser } from "../../../services/userService";
import Avatar from "../../../components/both/Avatar";
import { toast } from "react-hot-toast";
import { useLanguage } from "../../../lib/i18n/LanguageContext";

const labelClass = "field-label";
const inputClass = "dash-field";
const sectionCard = "panel form-panel";
const sectionTitle = "panel-title";
const sectionIcon = "h-5 w-5 shrink-0";
const primaryBtn = "btn btn-primary";
const ghostBtn = "btn btn-secondary";

const ProfileComponent = () => {
  const { t } = useLanguage();
  const { userId, updateUserState, changePassword, token } = useAuth();
  const [user, setUser] = useState(null);
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

  const getToken = () => token || localStorage.getItem("token");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    description: "",
    companyName: "",
    email: "",
    socialMedia: {
      instagram: "",
      facebook: "",
      twitter: "",
      website: "",
      linkedin: "",
    },
    sellerType: "private",
    phoneNumbers: [{ phone: "", countryCode: "pl" }],
    location: { type: "Point", coordinates: [51.5074, -0.1278] },
  });

  const [imageFile, setImageFile] = useState(null);
  const [cpCurrent, setCpCurrent] = useState("");
  const [cpNew, setCpNew] = useState("");
  const [cpConfirm, setCpConfirm] = useState("");
  const [cpLoading, setCpLoading] = useState(false);
  const [isCpOpen, setIsCpOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!cpCurrent || !cpNew || !cpConfirm) return;
    if (cpNew !== cpConfirm) {
      toast.error("New passwords do not match.");
      return;
    }
    setCpLoading(true);
    try {
      const res = await changePassword(cpCurrent, cpNew);
      if (res?.success) {
        setCpCurrent("");
        setCpNew("");
        setCpConfirm("");
        setIsCpOpen(false);
        toast.success("Password changed successfully.");
      } else {
        toast.error(res?.error || "Failed to change password.");
      }
    } finally {
      setCpLoading(false);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      if (!userId) return;
      try {
        const userData = await getUserById(userId, getToken);
        setUser(userData);
        setFormData({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          description: userData.description || "",
          companyName: userData.companyName || "",
          email: userData.email || "",
          socialMedia: {
            instagram: userData.socialMedia?.instagram || "",
            facebook: userData.socialMedia?.facebook || "",
            twitter: userData.socialMedia?.twitter || "",
            website: userData.socialMedia?.website || "",
            linkedin: userData.socialMedia?.linkedin || "",
          },
          sellerType: userData.sellerType || "private",
          phoneNumbers: userData.phoneNumbers?.length
            ? userData.phoneNumbers.map((phone) => ({
                phone,
                countryCode: phone.startsWith("+48") ? "pl" : "us",
              }))
            : [{ phone: "", countryCode: "pl" }],
          location: {
            type: "Point",
            coordinates: userData.location?.coordinates || [51.5074, -0.1278],
          },
        });
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };
    loadUser();
  }, [userId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name in formData.socialMedia) {
      setFormData({
        ...formData,
        socialMedia: { ...formData.socialMedia, [name]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (
        !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
          file.type
        )
      ) {
        toast.error("Invalid file type. Please upload JPG, PNG, WebP, or GIF.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image too large. Max size is 5MB.");
        return;
      }
      setImageFile(file);
      setUser((prevUser) => ({
        ...prevUser,
        image: URL.createObjectURL(file),
      }));
    }
  };

  const handlePhoneNumberChange = (index, value, country) => {
    const newPhoneNumbers = [...formData.phoneNumbers];
    newPhoneNumbers[index] = {
      phone: value,
      countryCode: country.countryCode,
    };
    setFormData({ ...formData, phoneNumbers: newPhoneNumbers });
  };

  const addPhoneNumber = () => {
    if (formData.phoneNumbers.length < 4) {
      setFormData({
        ...formData,
        phoneNumbers: [
          ...formData.phoneNumbers,
          { phone: "", countryCode: "pl" },
        ],
      });
    }
  };

  const removePhoneNumber = (index) => {
    if (formData.phoneNumbers.length > 1) {
      setFormData({
        ...formData,
        phoneNumbers: formData.phoneNumbers.filter((_, i) => i !== index),
      });
    }
  };

  const formatImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (/^(https?:\/\/|blob:|cloudinary\.com)/.test(imagePath)) return imagePath;
    if (imagePath.startsWith("/")) return imagePath;
    return `${(API_BASE || "").replace(/\/$/, "")}/${imagePath.replace(
      /^[/\\]+/,
      ""
    )}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...formData,
        phoneNumbers: formData.phoneNumbers
          .map((item) => item.phone)
          .filter((phone) => phone.trim() !== ""),
      };
      if (data.sellerType && !["private", "company"].includes(data.sellerType)) {
        data.sellerType = "private";
      }
      if (imageFile) data.image = imageFile;

      const result = await updateUser(data, getToken);
      if (result.user) {
        setUser(result.user);
        updateUserState(result.user);
      }
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };


  if (!user) {
    return (
      <div className="empty-panel">
        <h2>Wczytywanie profilu…</h2>
        <p>Zaloguj się, jeśli formularz się nie pojawi.</p>
        <a className="btn btn-primary" href="/sign-in">Zaloguj się</a>
      </div>
    );
  }

  const displayName = [formData.firstName, formData.lastName].filter(Boolean).join(" ") || user.companyName || "Twój profil";
  const typeLabel = formData.sellerType === "company" ? "Schronisko lub fundacja" : "Prywatny opiekun";
  const photo = formatImageUrl(user?.image || user?.profilePicture);

  return (
    <>
      <header className="page-heading profile-heading">
        <div>
          <h1>Mój profil</h1>
          <p>Opowiedz o sobie i ułatw innym kontakt z Tobą.</p>
        </div>
      </header>
      <div className="profile-layout">
        <aside className="panel profile-card">
          <div className="profile-identity">
            <div className="profile-avatar">
              <span className="avatar">{photo ? <img src={photo} alt="" /> : <User />}</span>
            </div>
            <h2>{displayName}</h2>
            <p className="profile-location"><MapPin /><span>{user?.location?.city || "Dodaj swoją miejscowość"}</span></p>
            <span className="profile-type-badge"><Building2 /><span>{typeLabel}</span></span>
          </div>
          <div className="profile-photo-actions">
            <input id="profile-avatar-file" type="file" accept="image/*" hidden onChange={handleImageUpload} />
            <button type="button" className="btn btn-secondary" onClick={() => document.getElementById("profile-avatar-file")?.click()}>
              <Camera />Zmień zdjęcie
            </button>
            <p>JPG, PNG lub WebP · do 5 MB</p>
          </div>
        </aside>
        <form className="profile-form" onSubmit={handleSubmit}>
          <section className="panel profile-section">
            <header className="profile-section-heading"><span><User /></span><div><h2>Dane opiekuna</h2><p>Podstawowe informacje o Tobie.</p></div></header>
            <div className="form-grid">
              <label className="field"><span>Imię</span><input name="firstName" value={formData.firstName} onChange={handleInputChange} required /></label>
              <label className="field"><span>Nazwisko</span><input name="lastName" value={formData.lastName} onChange={handleInputChange} required /></label>
              <label className="field"><span>Adres e-mail</span><input type="email" value={formData.email} disabled /></label>
              <div className="field">
                <span>Typ opiekuna</span>
                <div className="profile-contact-options">
                  <button type="button" className="btn btn-secondary" aria-pressed={formData.sellerType === "private"} onClick={() => setFormData({ ...formData, sellerType: "private" })}><User />Prywatny</button>
                  <button type="button" className="btn btn-secondary" aria-pressed={formData.sellerType === "company"} onClick={() => setFormData({ ...formData, sellerType: "company" })}><Building2 />Schronisko</button>
                </div>
              </div>
              {formData.sellerType === "company" && (
                <label className="field"><span>Nazwa schroniska</span><input name="companyName" value={formData.companyName} onChange={handleInputChange} /></label>
              )}
              <div className="field">
                <span>Telefon</span>
                {formData.phoneNumbers.map((phone, index) => (
                  <div key={index} className="field">
                    <PhoneInput country={phone.countryCode?.toLowerCase() || "pl"} onlyCountries={["pl"]} value={phone.phone} onChange={(value, country) => handlePhoneNumberChange(index, value, country)} />
                    {formData.phoneNumbers.length > 1 && <button type="button" className="icon-btn" aria-label="Usuń numer" onClick={() => removePhoneNumber(index)}><X /></button>}
                  </div>
                ))}
                {formData.phoneNumbers.length < 4 && <button type="button" className="btn btn-secondary" onClick={addPhoneNumber}>Dodaj numer</button>}
              </div>
            </div>
          </section>
          <section className="panel profile-section">
            <header className="profile-section-heading"><span><User /></span><div><h2>Kilka słów o Tobie</h2><p>Pomóż przyszłym opiekunom lepiej Cię poznać.</p></div></header>
            <label className="field">
              <span>Twoja historia ze zwierzętami</span>
              <textarea name="description" value={formData.description} onChange={handleInputChange} maxLength={1500} placeholder="Opowiedz o swoim doświadczeniu i zwierzętach." />
            </label>
          </section>
          <section className="panel profile-section">
            <header className="profile-section-heading"><span><Link2 /></span><div><h2>Linki</h2><p>Miejsca, gdzie można Cię znaleźć.</p></div></header>
            <div className="form-grid">
              {[{ key: "instagram", label: "Instagram" }, { key: "facebook", label: "Facebook" }, { key: "website", label: "Strona" }].map(({ key, label }) => (
                <label className="field" key={key}><span>{label}</span><input type="url" name={key} value={formData.socialMedia[key]} onChange={handleInputChange} placeholder="https://" /></label>
              ))}
            </div>
          </section>
          <div className="profile-form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCpOpen(true)}><Lock />Zmień hasło</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Zapisywanie…" : "Zapisz zmiany"}</button>
          </div>
        </form>
      </div>
      {isCpOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", background: "rgba(0,0,0,.45)", padding: 16 }}>
          <form className="panel form-panel" onSubmit={handleChangePassword} style={{ width: "min(460px, 100%)", padding: 24 }}>
            <h2>Zmień hasło</h2>
            <label className="field"><span>Obecne hasło</span><input type="password" value={cpCurrent} onChange={(event) => setCpCurrent(event.target.value)} required /></label>
            <label className="field"><span>Nowe hasło</span><input type="password" value={cpNew} onChange={(event) => setCpNew(event.target.value)} minLength={6} required /></label>
            <label className="field"><span>Powtórz nowe hasło</span><input type="password" value={cpConfirm} onChange={(event) => setCpConfirm(event.target.value)} minLength={6} required /></label>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setIsCpOpen(false)}>Anuluj</button>
              <button type="submit" className="btn btn-primary" disabled={cpLoading}>{cpLoading ? "Zapisywanie…" : "Zmień hasło"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ProfileComponent;
