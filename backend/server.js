const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const upload = require('./middleware/uploadMiddleware');

// Resume extraction libraries
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
const mammoth = require('mammoth');
const WordExtractor = require('word-extractor');

const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Authentication routes
app.use('/api/auth', authRoutes);


// GET: Fetch logged-in user's complete profile
app.get('/api/profile/me', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                u.id,
                u.name,
                u.email,
                p.phone,
                p.location,
                p.degree,
                p.university,
                p.graduation_year,
                p.experience,
                p.bio,
                p.skills,
                p.linkedin,
                p.github,
                p.career_goal,
                p.preferred_country
            FROM users u
            LEFT JOIN profiles p ON u.id = p.user_id
            WHERE u.id = ?`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.json({
            success: true,
            message: 'Profile fetched successfully!',
            user: rows[0]
        });

    } catch (error) {
        console.error('Profile fetch error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch profile.'
        });
    }
});


// PUT: Create or update logged-in user's profile
app.put('/api/profile/me', authMiddleware, async (req, res) => {
    try {
        const {
            phone,
            location,
            degree,
            university,
            graduation_year,
            experience,
            bio,
            skills,
            linkedin,
            github,
            career_goal,
            preferred_country
        } = req.body;

        await db.execute(
            `INSERT INTO profiles (
                user_id,
                phone,
                location,
                degree,
                university,
                graduation_year,
                experience,
                bio,
                skills,
                linkedin,
                github,
                career_goal,
                preferred_country
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                phone = VALUES(phone),
                location = VALUES(location),
                degree = VALUES(degree),
                university = VALUES(university),
                graduation_year = VALUES(graduation_year),
                experience = VALUES(experience),
                bio = VALUES(bio),
                skills = VALUES(skills),
                linkedin = VALUES(linkedin),
                github = VALUES(github),
                career_goal = VALUES(career_goal),
                preferred_country = VALUES(preferred_country)`,
            [
                req.user.id,
                phone ?? null,
                location ?? null,
                degree ?? null,
                university ?? null,
                graduation_year ?? null,
                experience ?? null,
                bio ?? null,
                skills ?? null,
                linkedin ?? null,
                github ?? null,
                career_goal ?? null,
                preferred_country ?? null
            ]
        );

        res.json({
            success: true,
            message: 'Profile saved successfully!'
        });

    } catch (error) {
        console.error('Profile update error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to save profile.'
        });
    }
});


// GET: Fetch all jobs from MySQL
app.get('/api/jobs', async (req, res) => {
    try {
        const [jobs] = await db.execute(
            `SELECT
                id,
                company,
                job_title,
                location,
                job_type,
                salary,
                description,
                skills_required,
                application_url,
                created_at
            FROM jobs
            ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            count: jobs.length,
            jobs: jobs
        });

    } catch (error) {
        console.error('Jobs fetch error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch jobs.'
        });
    }
});


// GET: Fetch all scholarships from MySQL
app.get('/api/scholarships', async (req, res) => {
    try {
        const [scholarships] = await db.execute(
            `SELECT
                id,
                name,
                country,
                degree_level,
                funding_type,
                description,
                benefits,
                deadline,
                application_url,
                created_at
            FROM scholarships
            ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            count: scholarships.length,
            scholarships: scholarships
        });

    } catch (error) {
        console.error('Scholarships fetch error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch scholarships.'
        });
    }
});


// GET: Fetch applications of the logged-in user
app.get('/api/applications', authMiddleware, async (req, res) => {
    try {
        const [applications] = await db.execute(
            `SELECT
                a.id,
                a.application_type,
                a.status,
                a.applied_at,
                CASE
                    WHEN a.application_type = 'job' THEN j.company
                    ELSE s.name
                END AS company,
                CASE
                    WHEN a.application_type = 'job' THEN j.job_title
                    ELSE CONCAT(s.degree_level, ' Scholarship')
                END AS role,
                CASE
                    WHEN a.application_type = 'job' THEN 'Job'
                    ELSE 'Scholarship'
                END AS type,
                CASE
                    WHEN a.application_type = 'job' THEN j.application_url
                    ELSE s.application_url
                END AS application_url
            FROM applications a
            LEFT JOIN jobs j ON a.job_id = j.id
            LEFT JOIN scholarships s ON a.scholarship_id = s.id
            WHERE a.user_id = ?
            ORDER BY a.applied_at DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error('Applications fetch error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch applications.'
        });
    }
});


// POST: Add application with duplicate prevention
app.post('/api/applications', authMiddleware, async (req, res) => {
    try {
        const { application_type, job_id, scholarship_id } = req.body;

        if (application_type === 'job') {
            const id = Number(job_id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'A valid job ID is required.'
                });
            }

            const [jobs] = await db.execute(
                'SELECT id FROM jobs WHERE id = ?',
                [id]
            );

            if (jobs.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Job not found.'
                });
            }

            const [existing] = await db.execute(
                `SELECT id FROM applications
                 WHERE user_id = ?
                 AND job_id = ?
                 AND application_type = 'job'`,
                [req.user.id, id]
            );

            if (existing.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'You have already applied for this job.'
                });
            }

            await db.execute(
                `INSERT INTO applications
                (user_id, job_id, application_type)
                VALUES (?, ?, 'job')`,
                [req.user.id, id]
            );

        } else if (application_type === 'scholarship') {
            const id = Number(scholarship_id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'A valid scholarship ID is required.'
                });
            }

            const [scholarships] = await db.execute(
                'SELECT id FROM scholarships WHERE id = ?',
                [id]
            );

            if (scholarships.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Scholarship not found.'
                });
            }

            const [existing] = await db.execute(
                `SELECT id FROM applications
                 WHERE user_id = ?
                 AND scholarship_id = ?
                 AND application_type = 'scholarship'`,
                [req.user.id, id]
            );

            if (existing.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'You have already applied for this scholarship.'
                });
            }

            await db.execute(
                `INSERT INTO applications
                (user_id, scholarship_id, application_type)
                VALUES (?, ?, 'scholarship')`,
                [req.user.id, id]
            );

        } else {
            return res.status(400).json({
                success: false,
                message: 'Application type must be job or scholarship.'
            });
        }

        res.status(201).json({
            success: true,
            message: 'Application saved successfully!'
        });

    } catch (error) {
        console.error('Application save error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to save application.'
        });
    }
});


// DELETE: Delete an application belonging to the logged-in user
app.delete('/api/applications/:id', authMiddleware, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application ID.'
            });
        }

        const [result] = await db.execute(
            'DELETE FROM applications WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found.'
            });
        }

        res.json({
            success: true,
            message: 'Application deleted successfully!'
        });

    } catch (error) {
        console.error('Application delete error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to delete application.'
        });
    }
});


// PUT: Update application status
app.put('/api/applications/:id/status', authMiddleware, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            'Submitted',
            'Under Review',
            'Interview',
            'Accepted',
            'Rejected'
        ];

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application ID.'
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application status.'
            });
        }

        const [result] = await db.execute(
            `UPDATE applications
             SET status = ?
             WHERE id = ? AND user_id = ?`,
            [status, id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Application not found.'
            });
        }

        res.json({
            success: true,
            message: 'Application status updated successfully!'
        });

    } catch (error) {
        console.error('Status update error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to update application status.'
        });
    }
});


// POST: Upload and extract resume text
app.post(
    '/api/resume/analyze',
    authMiddleware,
    upload.single('resume'),
    async (req, res) => {
        let filePath;
        let loadingTask;

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Please upload a resume.'
                });
            }

            filePath = req.file.path;

            const extension = path.extname(
                req.file.originalname
            ).toLowerCase();

            let extractedText = '';

            // PDF extraction using PDF.js
            if (extension === '.pdf') {
                const buffer = await fs.readFile(filePath);

                loadingTask = pdfjsLib.getDocument({
                    data: new Uint8Array(buffer)
                });

                const pdfDocument = await loadingTask.promise;

                const pages = [];

                for (
                    let pageNumber = 1;
                    pageNumber <= pdfDocument.numPages;
                    pageNumber++
                ) {
                    const page = await pdfDocument.getPage(pageNumber);

                    const content = await page.getTextContent();

                    const pageText = content.items
                        .map(item => item.str || '')
                        .join(' ');

                    pages.push(pageText);
                }

                extractedText = pages.join('\n');

                await loadingTask.destroy();
                loadingTask = null;
            }

            // Old Word DOC extraction
            else if (extension === '.doc') {
                const extractor = new WordExtractor();

                const document = await extractor.extract(filePath);

                extractedText = document.getBody() || '';
            }

            // DOCX extraction
            else if (extension === '.docx') {
                const result = await mammoth.extractRawText({
                    path: filePath
                });

                extractedText = result.value || '';
            }

            else {
                return res.status(400).json({
                    success: false,
                    message: 'Only PDF, DOC and DOCX files are supported.'
                });
            }

            if (!extractedText.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'No readable text found. Please check your resume file.'
                });
            }

            return res.json({
                success: true,
                message: 'Resume text extracted successfully!',
                filename: req.file.originalname,
                extractedText
            });

        } catch (error) {
            console.error('Resume extraction error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to read this resume. Please try another file.'
            });

        } finally {
            if (loadingTask) {
                try {
                    await loadingTask.destroy();
                } catch (error) {
                    console.error('PDF cleanup error:', error.message);
                }
            }

            if (filePath) {
                try {
                    await fs.unlink(filePath);
                } catch (error) {
                    console.error(
                        'Temporary file cleanup error:',
                        error.message
                    );
                }
            }
        }
    }
);


// GET: Dashboard Analytics
app.get('/api/dashboard/stats', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const [jobs] = await db.query(
            'SELECT COUNT(*) AS total FROM jobs'
        );

        const [scholarships] = await db.query(
            'SELECT COUNT(*) AS total FROM scholarships'
        );

        const [applications] = await db.query(
            'SELECT COUNT(*) AS total FROM applications WHERE user_id = ?',
            [userId]
        );

        const [statusStats] = await db.query(
            `SELECT status, COUNT(*) AS total
             FROM applications
             WHERE user_id = ?
             GROUP BY status`,
            [userId]
        );

        res.json({
            success: true,
            stats: {
                totalJobs: jobs[0].total,
                totalScholarships: scholarships[0].total,
                totalApplications: applications[0].total,
                statusStats
            }
        });

    } catch (error) {
        console.error('Dashboard analytics error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to load dashboard statistics.'
        });
    }
});


// Home route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'CareerBridge Backend is running!'
    });
});


// Test API route
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'CareerBridge API is working!'
    });
});


// Database test route
app.get('/api/db-test', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT DATABASE() AS databaseName'
        );

        res.json({
            success: true,
            message: 'MySQL connected successfully!',
            database: rows[0].databaseName
        });

    } catch (error) {
        console.error('Database error:', error.message);

        res.status(500).json({
            success: false,
            message: 'MySQL connection failed!'
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`CareerBridge backend running on port ${PORT}`);
});