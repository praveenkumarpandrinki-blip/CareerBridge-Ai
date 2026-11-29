CareerBridge AI – Your Career & Scholarship Companion

A full-stack career guidance platform designed to help students and freshers explore job opportunities, discover scholarships, manage applications, and analyze their resumes in one place.

🚀 About the Project

CareerBridge AI is a web-based application built to simplify the career journey of students and fresh graduates.

Finding suitable jobs, discovering scholarships, tracking applications, and preparing resumes can be challenging. CareerBridge brings these activities together in a single platform with a clean and user-friendly interface.

✨ Features

🔐 User Authentication

- User registration and login
- Secure password hashing
- Authentication-based access

📊 Dashboard

- Personalized dashboard
- Career activity overview
- Application statistics

💼 Job Opportunities

- Explore job opportunities
- Search and filter jobs
- View job descriptions and required skills
- Track interesting opportunities

🎓 Scholarship Explorer

- Discover scholarship opportunities
- Explore scholarship details
- Search for relevant programs
- Find opportunities for further education

📋 Application Tracker

- Keep track of job and scholarship applications
- Manage application statuses
- Organize application progress

📄 Resume Analyzer

- Upload and analyze resumes
- Extract resume text
- Identify technical skills and important sections
- Get a rule-based resume analysis score
- Receive suggestions for improvement

Note: Resume analysis uses rule-based checks and is not a professional ATS evaluation.

👤 User Profile

- Manage personal information
- Update educational details
- Maintain career-related profile information

🛠️ Tech Stack

Technology| Purpose
React.js| Frontend development
Vite| Frontend development server and build tool
JavaScript| Application logic
CSS| Styling and responsive UI
Node.js| Backend runtime
Express.js| Backend API
MySQL| Database
JWT| Authentication
bcryptjs| Password hashing
Multer| Resume file uploads

📁 Project Structure

CareerBridge-Ai/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   ├── pages/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md

⚙️ Installation and Setup

Follow these steps to run CareerBridge AI locally.

1. Clone the Repository

git clone https://github.com/praveenkumarpandrinki-blip/CareerBridge-Ai.git

2. Open the Project

cd CareerBridge-Ai

3. Install Frontend Dependencies

npm install

4. Install Backend Dependencies

cd backend
npm install

5. Configure Environment Variables

Create a ".env" file inside the "backend" folder.

Add the database and authentication configuration required by your backend code.

Important: Never upload ".env" files, passwords, JWT secrets, or database credentials to GitHub.

6. Configure MySQL

- Install and start MySQL.
- Create the database required by the application.
- Configure the database connection in your backend environment variables.
- Ensure the database tables required by the application are created.

7. Start the Backend

From the "backend" folder:

npm run dev

The backend runs on:

http://localhost:5000

8. Start the Frontend

Open another terminal in the main project folder:

npm run dev

Open the local URL displayed by Vite, usually:

http://localhost:5173

🔒 Security

- Password hashing using bcryptjs
- Authentication middleware
- Environment variables for sensitive configuration
- Git ignore rules for local dependencies and secret files

🎯 Project Goals

- Make career opportunities easier to explore.
- Help students discover scholarship programs.
- Simplify application management.
- Support resume improvement.
- Provide a centralized platform for students and freshers.

🔮 Future Enhancements

- AI-powered career recommendations
- Advanced resume and ATS analysis
- Personalized scholarship recommendations
- Real-time job notifications
- Email notifications
- Career roadmap generator
- Deployment and cloud database integration

👨‍💻 Developer

CareerBridge AI

A full-stack web development project built to support students and fresh graduates in their career journey.

📌 GitHub Repository

"CareerBridge-Ai" (https://github.com/praveenkumarpandrinki-blip/CareerBridge-Ai)

---

⭐ If you find this project interesting, consider giving the repository a star!
