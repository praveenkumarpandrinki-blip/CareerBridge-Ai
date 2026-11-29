import React, { useState } from 'react';

import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  Award,
  X,
  LoaderCircle
} from 'lucide-react';

// Technical skills checked in the uploaded resume
const technicalSkills = [
  'Java',
  'Python',
  'JavaScript',
  'React',
  'Node.js',
  'HTML',
  'CSS',
  'SQL',
  'MySQL',
  'MongoDB',
  'Express',
  'C++',
  'C',
  'Git',
  'GitHub',
  'AWS',
  'Docker',
  'Spring Boot',
  'REST API',
  'Data Structures',
  'Machine Learning',
  'Communication'
];

export default function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Handle resume selection
  const handleFile = (file) => {
    if (!file) return;

    const isSupported = /\.(pdf|docx)$/i.test(file.name);

    if (!isSupported) {
      setError('Please upload a PDF or DOCX file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Please upload a resume smaller than 5 MB.');
      return;
    }

    setResume(file);
    setResult(null);
    setError('');
  };

  // Analyze actual uploaded resume
  const analyzeResume = async () => {
    if (!resume) {
      setError('Please upload your resume first.');
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in again to analyze your resume.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('resume', resume);

      const response = await fetch(
        'http://localhost:5000/api/resume/analyze',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Resume analysis failed.'
        );
      }

      const text = data.extractedText || '';
      const normalizedText = text.toLowerCase();

      // Detect technical skills
      const detectedSkills = technicalSkills.filter(skill =>
        normalizedText.includes(skill.toLowerCase())
      );

      // Check resume sections
      const sections = [
        {
          name: 'Education',
          keywords: ['education', 'academic']
        },
        {
          name: 'Experience',
          keywords: ['experience', 'internship']
        },
        {
          name: 'Projects',
          keywords: ['projects', 'project']
        },
        {
          name: 'Skills',
          keywords: ['skills', 'technical skills']
        },
        {
          name: 'Contact Information',
          keywords: ['email', 'phone', 'linkedin']
        }
      ];

      const presentSections = sections.filter(section =>
        section.keywords.some(keyword =>
          normalizedText.includes(keyword)
        )
      );

      const missingSections = sections.filter(section =>
        !presentSections.includes(section)
      );

      // Count words
      const wordCount = text
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

      // Calculate rule-based score
      let score = 0;

      score += Math.min(detectedSkills.length * 4, 40);
      score += presentSections.length * 10;
      score += wordCount >= 150 ? 10 : 0;

      score = Math.min(score, 100);

      // Identify strengths
      const strengths = [];

      if (detectedSkills.length >= 5) {
        strengths.push(
          'Your resume includes several technical skills.'
        );
      }

      if (
        presentSections.some(
          section => section.name === 'Projects'
        )
      ) {
        strengths.push(
          'Your resume contains a projects section.'
        );
      }

      if (
        presentSections.some(
          section => section.name === 'Education'
        )
      ) {
        strengths.push(
          'Your educational background is included.'
        );
      }

      if (
        presentSections.some(
          section => section.name === 'Experience'
        )
      ) {
        strengths.push(
          'Your resume includes experience or internship details.'
        );
      }

      if (strengths.length === 0) {
        strengths.push(
          'Your resume was successfully extracted and is ready for improvement.'
        );
      }

      // Generate recommendations
      const recommendations = [];

      if (missingSections.length > 0) {
        recommendations.push(
          `Consider adding these sections: ${missingSections
            .map(section => section.name)
            .join(', ')}.`
        );
      }

      if (detectedSkills.length < 5) {
        recommendations.push(
          'Include more relevant technical skills that accurately reflect your abilities.'
        );
      }

      if (wordCount < 150) {
        recommendations.push(
          'Add more details about your education, projects and achievements.'
        );
      }

      if (
        !normalizedText.includes('achievement') &&
        !normalizedText.includes('improved') &&
        !normalizedText.includes('%')
      ) {
        recommendations.push(
          'Add measurable achievements and results wherever possible.'
        );
      }

      if (recommendations.length === 0) {
        recommendations.push(
          'Tailor your resume keywords and achievements to each job description.'
        );
      }

      setResult({
        score,
        extractedText: text,
        detectedSkills,
        presentSections: presentSections.map(section => section.name),
        missingSections: missingSections.map(section => section.name),
        strengths,
        recommendations,
        wordCount
      });

    } catch (err) {
      setError(
        err.message || 'Unable to analyze your resume.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Remove selected resume
  const removeResume = () => {
    setResume(null);
    setResult(null);
    setError('');
  };

  return (
    <div className="page-content resume-page">

      {/* Page heading */}
      <div className="dashboard-welcome">
        <div>
          <p className="welcome-label">
            CAREER DEVELOPMENT TOOLS
          </p>

          <h1>Resume Analyzer ✨</h1>

          <p>
            Upload your resume and receive feedback based
            on its actual content.
          </p>
        </div>
      </div>

      {/* Introduction cards */}
      <div className="resume-intro-grid">

        <div className="resume-intro-card">
          <div className="resume-intro-icon">
            <Target size={23} />
          </div>

          <h3>Resume Score</h3>

          <p>
            Get a score based on detected skills and resume sections.
          </p>
        </div>

        <div className="resume-intro-card">
          <div className="resume-intro-icon">
            <TrendingUp size={23} />
          </div>

          <h3>Skill Insights</h3>

          <p>
            Identify technical skills found in your resume.
          </p>
        </div>

        <div className="resume-intro-card">
          <div className="resume-intro-icon">
            <Award size={23} />
          </div>

          <h3>Career Guidance</h3>

          <p>
            Receive suggestions to improve your resume.
          </p>
        </div>

      </div>

      {/* Upload section */}
      <section className="section-card resume-upload-section">

        <div className="section-heading">
          <div>
            <h2>Upload Your Resume</h2>

            <p>
              Supported formats: PDF and DOCX.
              Maximum size: 5 MB.
            </p>
          </div>
        </div>

        {!resume ? (

          <div
            className={`resume-dropzone ${
              dragging ? 'dragging' : ''
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files[0]);
            }}
          >

            <div className="upload-icon">
              <Upload size={30} />
            </div>

            <h3>Drag and drop your resume here</h3>

            <p>Or select a file from your device</p>

            <label className="upload-button">
              <Upload size={17} />
              Choose Resume

              <input
                type="file"
                accept=".pdf,.docx"
                hidden
                onChange={(e) =>
                  handleFile(e.target.files[0])
                }
              />
            </label>

            <span className="upload-security">
              Your file is temporarily processed by the backend.
            </span>

          </div>

        ) : (

          <div className="uploaded-resume">

            <div className="uploaded-file-icon">
              <FileText size={27} />
            </div>

            <div className="uploaded-file-details">
              <h3>{resume.name}</h3>

              <p>
                {(resume.size / 1024).toFixed(1)} KB
              </p>
            </div>

            <button
              className="remove-resume"
              onClick={removeResume}
              aria-label="Remove resume"
              disabled={loading}
            >
              <X size={19} />
            </button>

          </div>

        )}

        {/* Error message */}
        {error && (
          <p className="resume-error">
            <AlertCircle size={17} />
            {error}
          </p>
        )}

        {/* Analyze button */}
        <button
          className="analyze-button"
          onClick={analyzeResume}
          disabled={!resume || loading}
        >

          {loading ? (
            <>
              <LoaderCircle
                className="loading-spinner"
                size={19}
              />

              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={19} />

              Analyze My Resume
            </>
          )}

        </button>

        <p className="resume-disclaimer">
          This version uses rule-based analysis of extracted
          resume text. It is not an official ATS score or an
          AI-generated evaluation.
        </p>

      </section>

      {/* Analysis results */}
      {result && (

        <section className="section-card analysis-results">

          <div className="analysis-success">
            <CheckCircle size={22} />

            <div>
              <h2>Resume Analysis Completed!</h2>

              <p>
                Your uploaded resume was successfully read.
              </p>
            </div>
          </div>

          {/* Score */}
          <div className="resume-score-card">

            <div className="score-circle">
              <span>{result.score}</span>
              <small>/100</small>
            </div>

            <div>
              <h3>
                {result.score >= 75
                  ? 'Good Resume Foundation'
                  : result.score >= 45
                  ? 'Resume Can Be Improved'
                  : 'More Resume Details Needed'}
              </h3>

              <p>
                Score based on detected skills, sections
                and resume length. It is an indicative
                rule-based score.
              </p>

              <p>
                <strong>{result.wordCount}</strong> words detected.
              </p>
            </div>

          </div>

          {/* Detected skills */}
          <h3 className="results-heading">
            Detected Technical Skills
          </h3>

          <div className="detected-skills">

            {result.detectedSkills.length > 0 ? (

              result.detectedSkills.map(skill => (
                <span className="skill-tag" key={skill}>
                  {skill}
                </span>
              ))

            ) : (

              <p>No listed technical skills were detected.</p>

            )}

          </div>

          {/* Resume sections */}
          <h3 className="results-heading">
            Resume Sections
          </h3>

          <div className="insight-grid">

            <div className="insight-card">
              <CheckCircle size={21} />

              <h4>Sections Found</h4>

              <p>
                {result.presentSections.length > 0
                  ? result.presentSections.join(', ')
                  : 'No recognized sections found.'}
              </p>
            </div>

            <div className="insight-card">
              <AlertCircle size={21} />

              <h4>Missing Sections</h4>

              <p>
                {result.missingSections.length > 0
                  ? result.missingSections.join(', ')
                  : 'All checked sections were detected.'}
              </p>
            </div>

          </div>

          {/* Insights */}
          <h3 className="results-heading">
            Resume Insights
          </h3>

          <div className="insight-grid">

            <div className="insight-card">
              <CheckCircle size={21} />

              <h4>Strengths</h4>

              {result.strengths.map((item, index) => (
                <p key={index}>{item}</p>
              ))}
            </div>

            <div className="insight-card">
              <AlertCircle size={21} />

              <h4>Recommendations</h4>

              {result.recommendations.map((item, index) => (
                <p key={index}>{item}</p>
              ))}
            </div>

          </div>

          {/* Formatted extracted resume */}
<h3 className="results-heading">
  Extracted Resume
</h3>

<div className="extracted-resume-text">

  {result.extractedText
    .split(/\r?\n/)
    .filter(line => line.trim())
    .map((line, index) => {
      const cleanedLine = line.trim();

      const isHeading =
        /^(PROFILE|SUMMARY|PERSONAL DETAILS|CONTACT|CONTACT INFORMATION|EDUCATION|TECHNICAL SKILLS|SKILLS|PROJECTS|EXPERIENCE|INTERNSHIP|CERTIFICATIONS|ACHIEVEMENTS|AWARDS)$/i
          .test(cleanedLine.replace(/:$/, ''));

      return isHeading ? (
        <h4 key={index} className="resume-text-heading">
          {cleanedLine}
        </h4>
      ) : (
        <p key={index} className="resume-text-line">
          {cleanedLine}
        </p>
      );
    })}

</div>
          <button
            className="analyze-button"
            onClick={removeResume}
          >
            Analyze Another Resume
          </button>

        </section>

      )}

    </div>
  );
}