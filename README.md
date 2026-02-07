# 🎓 Government Exam Preparation Platform

A comprehensive, full-stack web application designed specifically for government exam aspirants. This platform combines modern web technologies with educational best practices to create an efficient, beautiful, and effective study environment.

## ✨ Features

### 📝 Smart Note-Taking System
- Rich-text editor with formatting options (bold, highlight, underline, lists)
- Topic-wise and subject-wise organization
- Tagging and full-text search functionality
- Color-coded highlighting for important points
- Auto-save functionality
- Export notes as PDF

### 🧠 Quiz & Self-Assessment Module
- Multiple-choice question (MCQ) based quizzes
- Topic-wise and subject-wise quizzes
- Instant results with detailed explanations
- Score tracking and performance analytics
- Attempt history and progress visualization
- Difficulty levels (Easy, Medium, Hard)

### 🎴 Memory Booster - Flashcards
- Create custom flashcards
- Spaced repetition algorithm for optimal retention
- Difficulty-based review scheduling
- Track review progress
- Subject and topic categorization

### 📅 Study Planner & Calendar
- Interactive calendar for scheduling study sessions
- Important exam dates and reminders
- Daily, weekly, and monthly study goals
- Session tracking with duration
- Progress visualization
- Goal completion tracking

### 🎨 Modern UI/UX
- Beautiful, clean, and distraction-free interface
- **Dark Mode & Light Mode** with smooth transitions
- Fully responsive design (mobile, tablet, desktop)
- Smooth animations and micro-interactions
- Accessible design with keyboard navigation
- Custom color themes

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Quill** - Rich text editor
- **Recharts** - Data visualization
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MySQL** - Relational database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **Compression** - Response compression

### Database
- **MySQL** with comprehensive schema design
- Proper indexing for performance
- Foreign key constraints for data integrity
- JSON fields for flexible data storage

## 📂 Project Structure

```
exam-prep-platform/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Layout/      # Layout components
│   │   │   ├── Common/      # Shared components
│   │   │   ├── Dashboard/   # Dashboard components
│   │   │   ├── Notes/       # Note-taking components
│   │   │   ├── Quiz/        # Quiz components
│   │   │   ├── Flashcards/  # Flashcard components
│   │   │   └── Planner/     # Planner components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React Context (Auth, Theme)
│   │   ├── services/        # API service layer
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Utility functions
│   │   ├── styles/          # Global styles
│   │   ├── App.jsx          # Main App component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Static assets
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                  # Express backend application
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   │   ├── authController.js
│   │   │   ├── notesController.js
│   │   │   ├── quizController.js
│   │   │   ├── flashcardsController.js
│   │   │   ├── plannerController.js
│   │   │   └── subjectsController.js
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── config/          # Configuration files
│   │   │   └── database.js
│   │   └── server.js        # Express server setup
│   ├── package.json
│   └── .env.example         # Environment variables template
│
└── database/
    └── schema.sql           # Complete database schema with sample data
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### 1. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE exam_prep_db;

# Import schema
mysql -u root -p exam_prep_db < database/schema.sql
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env file with your database credentials
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=exam_prep_db
# JWT_SECRET=your-secret-key

# Start development server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

**Demo Credentials:**
- Email: demo@example.com
- Password: password123

## 📡 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register       - Register new user
POST   /api/auth/login          - User login
GET    /api/auth/profile        - Get user profile
PUT    /api/auth/profile        - Update profile
PUT    /api/auth/preferences    - Update preferences
```

### Notes Endpoints
```
GET    /api/notes               - Get all notes (with filters)
GET    /api/notes/:id           - Get single note
POST   /api/notes               - Create new note
PUT    /api/notes/:id           - Update note
DELETE /api/notes/:id           - Delete note
POST   /api/notes/:id/revise    - Mark as revised
```

### Quiz Endpoints
```
GET    /api/quizzes             - Get all quizzes
GET    /api/quizzes/:id         - Get quiz with questions
POST   /api/quizzes             - Create new quiz
POST   /api/quizzes/:id/submit  - Submit quiz attempt
GET    /api/quizzes/:id/attempts - Get attempt history
GET    /api/quizzes/stats       - Get overall stats
```

### Flashcard Endpoints
```
GET    /api/flashcards          - Get all flashcards
GET    /api/flashcards/due-today - Get due flashcards
POST   /api/flashcards          - Create flashcard
PUT    /api/flashcards/:id      - Update flashcard
POST   /api/flashcards/:id/review - Mark as reviewed
DELETE /api/flashcards/:id      - Delete flashcard
GET    /api/flashcards/stats    - Get statistics
```

### Planner Endpoints
```
GET    /api/planner/dashboard   - Get dashboard stats
GET    /api/planner/sessions    - Get study sessions
POST   /api/planner/sessions    - Create session
PUT    /api/planner/sessions/:id - Update session
DELETE /api/planner/sessions/:id - Delete session
GET    /api/planner/goals       - Get study goals
POST   /api/planner/goals       - Create goal
GET    /api/planner/dates       - Get important dates
POST   /api/planner/dates       - Create date
DELETE /api/planner/dates/:id   - Delete date
```

### Subject & Topic Endpoints
```
GET    /api/subjects            - Get all subjects
POST   /api/subjects            - Create subject
PUT    /api/subjects/:id        - Update subject
DELETE /api/subjects/:id        - Delete subject
GET    /api/subjects/:id/topics - Get topics
POST   /api/subjects/:id/topics - Create topic
PUT    /api/topics/:id          - Update topic
DELETE /api/topics/:id          - Delete topic
```

## 🎯 Key Features Explained

### Spaced Repetition Algorithm
The flashcard system implements a scientifically-proven spaced repetition algorithm:
- **Easy cards:** Review after 1, 3, 7, 14, 30, 60 days
- **Medium cards:** Review after 1, 2, 5, 10, 20, 40 days
- **Hard cards:** Review after 1, 1, 3, 7, 14, 28 days

### Smart Note Organization
- Full-text search across all notes
- Tag-based filtering
- Subject and topic hierarchies
- Important notes flagging
- Last revised tracking

### Quiz Analytics
- Track attempt history
- Calculate average scores
- Monitor progress over time
- Identify weak areas
- Question difficulty tracking

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- SQL injection prevention
- XSS protection with Helmet
- CORS configuration
- Input validation
- Secure HTTP headers

## 🎨 UI/UX Highlights

- **Design System:** Consistent color palette and typography
- **Animations:** Smooth transitions and micro-interactions
- **Accessibility:** ARIA labels, keyboard navigation
- **Responsive:** Mobile-first approach
- **Performance:** Optimized loading and rendering
- **User Feedback:** Loading states, error messages

## 🚧 Future Enhancements

- [ ] Progressive Web App (PWA) support
- [ ] Offline mode with service workers
- [ ] Export notes as PDF
- [ ] AI-powered quiz generation
- [ ] Collaborative study groups
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Voice notes
- [ ] Mind maps
- [ ] Discussion forums

## 📝 Development Scripts

### Backend
```bash
npm start        # Start production server
npm run dev      # Start development server with nodemon
npm test         # Run tests
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🤝 Contributing

This is a personal project designed for exam preparation. Feel free to fork and customize for your needs.

## 📄 License

This project is open source and available for personal and educational use.

## 👨‍💻 Author

Created with ❤️ for government exam aspirants

## 🙏 Acknowledgments

- React team for the amazing library
- Tailwind CSS for the utility-first framework
- The open-source community for various tools and libraries

---

**Happy Studying! 🎯📚**
