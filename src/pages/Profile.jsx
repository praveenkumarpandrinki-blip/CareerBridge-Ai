import React, { useState, useEffect } from 'react';

import {
  UserRound,
  GraduationCap,
  Code,
  Globe,
  Pencil,
  Save,
  Award
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/profile/me';

const emptyProfile = {
  name: '',
  email: '',
  phone: '',
  location: '',
  degree: '',
  university: '',
  graduation_year: '',
  experience: '',
  bio: '',
  skills: '',
  linkedin: '',
  github: '',
  career_goal: '',
  preferred_country: ''
};

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState(emptyProfile);
  const [savedProfile, setSavedProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Fetch profile from MySQL
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load profile.');
        }

        const user = data.user;

        const loadedProfile = {
          ...emptyProfile,
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || '',
          degree: user.degree || '',
          university: user.university || '',
          graduation_year: user.graduation_year?.toString() || '',
          experience: user.experience || '',
          bio: user.bio || '',
          skills: user.skills || '',
          linkedin: user.linkedin || '',
          github: user.github || '',
          career_goal: user.career_goal || '',
          preferred_country: user.preferred_country || ''
        };

        setProfile(loadedProfile);
        setSavedProfile(loadedProfile);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const updateProfile = (field, value) => {
    setProfile(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const skills = profile.skills
    .split(',')
    .map(skill => skill.trim())
    .filter(Boolean);

  const completionFields = [
    profile.name,
    profile.email,
    profile.phone,
    profile.location,
    profile.degree,
    profile.university,
    profile.bio,
    profile.skills,
    profile.career_goal,
    profile.preferred_country
  ];

  const completedFields = completionFields.filter(
    field => String(field).trim() !== ''
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) * 100
  );

  // Save profile to MySQL
  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: profile.phone,
          location: profile.location,
          degree: profile.degree,
          university: profile.university,
          graduation_year: profile.graduation_year || null,
          experience: profile.experience,
          bio: profile.bio,
          skills: profile.skills,
          linkedin: profile.linkedin,
          github: profile.github,
          career_goal: profile.career_goal,
          preferred_country: profile.preferred_country
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save profile.');
      }

      setSavedProfile(profile);
      setEditing(false);
      setMessage('Your profile has been saved successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(savedProfile);
    setEditing(false);
    setError('');
    setMessage('');
  };

  if (loading) {
    return (
      <div className="page-content">
        <h2>Loading your profile...</h2>
      </div>
    );
  }

  return (
    <div className="page-content profile-page">

      <div className="profile-welcome">
        <div>
          <span className="welcome-label">
            YOUR PROFESSIONAL IDENTITY
          </span>

          <h1>My Profile</h1>

          <p>
            Build your professional profile and showcase
            your skills to potential employers.
          </p>
        </div>

        <button
          className="profile-edit-button"
          onClick={() => {
            if (editing) {
              handleSave();
            } else {
              setEditing(true);
              setMessage('');
              setError('');
            }
          }}
          disabled={saving}
        >
          {editing ? <Save size={17} /> : <Pencil size={17} />}
          {saving ? 'Saving...' : editing ? 'Save Changes' : 'Edit Profile'}
        </button>
      </div>

      {error && (
        <div className="auth-error">
          {error}
        </div>
      )}

      {message && (
        <div className="auth-success">
          {message}
        </div>
      )}

      <div className="profile-layout">

        <div className="profile-main-column">

          {/* PERSONAL INFORMATION */}
          <section className="section-card profile-personal-card">

            <div className="profile-card-heading">
              <h2>Personal Information</h2>

              {editing && (
                <span className="editing-label">Editing</span>
              )}
            </div>

            <div className="profile-personal-header">

              <div className="profile-large-avatar">
                <UserRound size={38} />
              </div>

              <div>
                <h2>{profile.name || 'Add Your Name'}</h2>
                <p>{profile.career_goal || 'Career Goal'}</p>
                <span>{profile.location || 'Add Your Location'}</span>
              </div>

            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  disabled
                  value={profile.name}
                  placeholder="Your registered name"
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  placeholder="Your registered email"
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  disabled={!editing}
                  value={profile.phone}
                  onChange={e => updateProfile('phone', e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="profile-field">
                <label>Location</label>
                <input
                  disabled={!editing}
                  value={profile.location}
                  onChange={e => updateProfile('location', e.target.value)}
                  placeholder="Enter your location"
                />
              </div>

            </div>

            <div className="profile-field profile-bio-field">
              <label>Professional Summary</label>
              <textarea
                disabled={!editing}
                value={profile.bio}
                onChange={e => updateProfile('bio', e.target.value)}
                placeholder="Write a short professional summary..."
                rows={4}
              />
            </div>

          </section>

          {/* EDUCATION */}
          <section className="section-card profile-section">

            <div className="profile-card-heading">
              <h2>
                <GraduationCap size={20} />
                Education
              </h2>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Degree</label>
                <input
                  disabled={!editing}
                  value={profile.degree}
                  onChange={e => updateProfile('degree', e.target.value)}
                  placeholder="Enter your degree"
                />
              </div>

              <div className="profile-field">
                <label>University</label>
                <input
                  disabled={!editing}
                  value={profile.university}
                  onChange={e => updateProfile('university', e.target.value)}
                  placeholder="Enter university name"
                />
              </div>

              <div className="profile-field">
                <label>Graduation Year</label>
                <input
                  disabled={!editing}
                  value={profile.graduation_year}
                  onChange={e => updateProfile('graduation_year', e.target.value)}
                  placeholder="2028"
                />
              </div>

              <div className="profile-field">
                <label>Experience</label>
                <input
                  disabled={!editing}
                  value={profile.experience}
                  onChange={e => updateProfile('experience', e.target.value)}
                  placeholder="Fresher / Internship"
                />
              </div>

            </div>

          </section>

          {/* TECHNICAL SKILLS */}
          <section className="section-card profile-section">

            <div className="profile-card-heading">
              <h2>
                <Code size={20} />
                Technical Skills
              </h2>
            </div>

            <div className="profile-skills">
              {skills.map((skill, index) => (
                <span className="profile-skill" key={`${skill}-${index}`}>
                  {skill}
                </span>
              ))}

              {skills.length === 0 && (
                <p>No skills added yet.</p>
              )}
            </div>

            {editing && (
              <div className="profile-field profile-skills-input">
                <label>Skills (separate with commas)</label>
                <input
                  value={profile.skills}
                  onChange={e => updateProfile('skills', e.target.value)}
                  placeholder="Java, Python, React..."
                />
              </div>
            )}

          </section>

          {/* CAREER PREFERENCES */}
          <section className="section-card profile-section">

            <div className="profile-card-heading">
              <h2>
                <Globe size={20} />
                Career Preferences
              </h2>
            </div>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Career Goal</label>
                <input
                  disabled={!editing}
                  value={profile.career_goal}
                  onChange={e => updateProfile('career_goal', e.target.value)}
                  placeholder="Software Developer"
                />
              </div>

              <div className="profile-field">
                <label>Preferred Country</label>
                <input
                  disabled={!editing}
                  value={profile.preferred_country}
                  onChange={e => updateProfile('preferred_country', e.target.value)}
                  placeholder="Germany"
                />
              </div>

            </div>

          </section>

          {/* BOTTOM ACTIONS */}
          {editing && (
            <div className="profile-bottom-actions">

              <button
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="profile-edit-button"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="profile-side-column">

          <section className="section-card completion-card">

            <h3>Profile Completion</h3>

            <div className="completion-circle">
              <div>
                <strong>{completion}%</strong>
                <span>Complete</span>
              </div>
            </div>

            <p>
              Complete your profile to present a stronger
              professional identity.
            </p>

            <div className="completion-progress">
              <div style={{ width: `${completion}%` }} />
            </div>

            <span className="completion-count">
              {completedFields} of {completionFields.length} sections completed
            </span>

          </section>

          {/* PROFESSIONAL LINKS */}
          <section className="section-card profile-links-card">

            <h3>Professional Links</h3>

            <div className="profile-field">
              <label>
                <Globe size={15} />
                LinkedIn URL
              </label>

              <input
                disabled={!editing}
                value={profile.linkedin}
                onChange={e => updateProfile('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </div>

            <div className="profile-field">
              <label>
                <Code size={15} />
                GitHub URL
              </label>

              <input
                disabled={!editing}
                value={profile.github}
                onChange={e => updateProfile('github', e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>

          </section>

          {/* PROFILE TIP */}
          <section className="section-card profile-tip-card">

            <div className="profile-tip-icon">
              <Award size={22} />
            </div>

            <h3>Stand Out</h3>

            <p>
              Add your projects, internships, certifications
              and achievements to strengthen your profile.
            </p>

          </section>

        </aside>

      </div>

    </div>
  );
}