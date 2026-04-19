# AI-Powered Smart Lost & Found System
**Metropolitan University - Software Engineering Project Report**

## 1. Objectives
- **Automate Matching:** To provide an AI-driven similarity matching system that automatically links uploaded lost and found items.
- **Centralized Platform:** To build a centralized, verifiable platform restricted to Metropolitan University members for securely reporting and claiming items.
- **Efficient Communication:** To streamline communication through an automated notification system that alerts owners when potential matches are found.
- **Secure Claims:** To implement a robust, admin-verified claim system protecting users from fraudulent claims.

## 2. Non-Functional Requirements
- **Performance:** The AI matching algorithm (OpenCV ORB/SIFT/SSIM based) must process image comparisons within 2 seconds to ensure a smooth user experience. The React frontend should load under 1.5 seconds.
- **Security:** Passwords must be hashed using `bcrypt`. API communication must be secured using JSON Web Tokens (JWT). Registration is restricted to `@metropolitan.edu.bd` emails for students.
- **Scalability:** The Express.js backend and MySQL database should be structured to handle at least 1,000 active concurrent users during peak campus hours. The AI matching service must be stateless to allow horizontal scaling.
- **Usability:** The UI must adhere to modern design principles, utilizing Bootstrap 5 for responsiveness on mobile devices, tablets, and desktops.
- **Reliability:** System up-time should be 99.9%, with automated database backups configured on the server.

## 3. Development Tools / IDE
- **Visual Studio Code (VS Code):** Primary IDE for writing Node.js, React, and Python code.
- **Postman:** For comprehensive testing of the backend RESTful API and the AI microservice endpoints.
- **MySQL Workbench / phpMyAdmin:** Used for database modeling, query execution, and managing the `smart_lost_found` schema.

## 4. Platform
- **Local Environment:** XAMPP (for MySQL database hosting), Node.js (v18+) environment for the backend and frontend servers, and Python 3.10+ for the AI microservice.
- **Deployment Targets:** 
  - Frontend: Vercel or Netlify.
  - Backend: Heroku, Render, or an AWS EC2 instance.
  - Database: AWS RDS or clever-cloud MySQL.

## 5. Version Control
- **Git:** Utilized for local source code version control.
- **GitHub:** Used as the remote repository hosting service. The team will follow a feature-branch workflow (e.g., `feature/ai-integration`, `bugfix/auth-token`).
- **Commit Standards:** Commit messages will follow conventional commits (e.g., `feat: added user login`, `fix: claim request error`).

## 6. High-Level Prototype
### System Flow & UI Screens
1. **Login/Register Screen:** Clean interface with validation. Students must input their `.edu.bd` email.
2. **Dashboard:** 
   - **Student/Staff View:** Displays a grid (cards) of active lost and found items. A tabbed interface shows notifications.
   - **Admin View:** Includes a table for managing claim requests, verifying users, and managing category definitions.
3. **Upload Item Screen:** A dynamic form requesting item title, category, type (Lost/Found), description, location, and a Photo upload component.
4. **Search/Matches Screen:** Provides a search bar. Once an item is uploaded, a modal/page alerts the user: *"AI has found X potential matches."*

## 7. System Sequence Diagrams Overview
### A. Login & Authentication
`User -> Frontend -> Backend (Verify Credentials via db.query) -> Returns JWT -> Frontend stores token`
### B. Upload & AI Matching Process
`User -> Frontend (Uploads Photo & Data) -> Backend -> Backend saves to DB -> Backend triggers AI Service HTTP POST -> AI Service compares images -> Returns Matches -> Backend creates Notifications -> User receives Alert`
### C. Notification & Claim Process
`Match Notification -> User clicks Claim -> Frontend sends Claim Request -> Backend saves Claim in DB -> Admin receives Alert -> Admin Approves -> Backend updates Item Status -> Backend Notifies Original Poster AND Claimer`

## 8. Time Constraints
- **Phase 1 (Week 1-2):** Requirement Gathering, Architectural Setup, Database Schema mapping.
- **Phase 2 (Week 3-4):** Backend APIs setup and Authentication flow.
- **Phase 3 (Week 5-6):** Frontend development (UI/UX) with React & Bootstrap.
- **Phase 4 (Week 7-8):** Python AI Microservice development and OpenCV feature matching integration.
- **Phase 5 (Week 9):** End-to-end integration and API connection.
- **Phase 6 (Week 10):** Testing, bug fixing, demonstration preparation, and submitting this report.

## 9. Hardware Requirements
**Development & Server Requirements:**
- **Processor:** Intel Core i5 / AMD Ryzen 5 or higher.
- **RAM:** Minimum 8GB (16GB recommended for running frontend, backend, AI models, and DB concurrently).
- **Storage:** 256GB SSD.

**Client Requirements:**
- Any modern device (Smartphone, Tablet, PC) with a standard web browser (Chrome, Safari, Firefox).

## 10. Team Management
- **Project Manager / Lead Backend Developer:** Manages the Node.js Express server, defines REST endpoints, and manages database queries.
- **Frontend Developer:** Responsible for React.js logic, context routing, modern UI implementation, and API integration.
- **AI/ML Engineer:** Responsible for developing the Python Flask microservice and tuning the OpenCV image-matching algorithms (ORB/SIFT/SSIM).
- **QA / Documentation Lead:** Handles Postman REST API testing, system diagram generation (Use case, ERD), wireframing, and writing this final report. 

---
*End of Report.*
