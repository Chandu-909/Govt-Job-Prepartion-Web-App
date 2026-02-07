# 🔌 API Endpoints Reference

Complete reference for all API endpoints in the Government Exam Preparation Platform.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "targetExam": "UPSC Civil Services",  // Optional
  "examDate": "2026-06-15"              // Optional
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login

Authenticate and receive JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "userId": 1,
    "email": "demo@example.com",
    "fullName": "Demo User",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get Profile

Get current user's profile information.

**Endpoint:** `GET /auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "demo@example.com",
      "full_name": "Demo User",
      "target_exam": "UPSC Civil Services",
      "exam_date": "2026-06-15",
      "created_at": "2024-02-07T10:00:00.000Z"
    },
    "preferences": {
      "theme": "light",
      "default_study_hours": 3,
      "reminder_notifications": true,
      "email_notifications": true
    }
  }
}
```

---

## 📚 Subjects Endpoints

### Get All Subjects

**Endpoint:** `GET /subjects`

**Success Response (200):**
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "name": "General Studies",
      "description": "History, Geography, Polity, Economy",
      "color": "#3B82F6",
      "created_at": "2024-02-07T10:00:00.000Z",
      "note_count": 5,
      "topic_count": 3
    }
  ]
}
```

### Create Subject

**Endpoint:** `POST /subjects`

**Request Body:**
```json
{
  "name": "Mathematics",
  "description": "Quantitative Aptitude",
  "color": "#10B981"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Subject created successfully",
  "data": {
    "id": 5
  }
}
```

### Get Topics by Subject

**Endpoint:** `GET /subjects/:subjectId/topics`

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "subject_id": 1,
      "user_id": 1,
      "name": "Indian Constitution",
      "description": "Fundamental Rights, DPSP, Amendment Procedure",
      "created_at": "2024-02-07T10:00:00.000Z",
      "note_count": 3
    }
  ]
}
```

---

## 📝 Notes Endpoints

### Get All Notes

**Endpoint:** `GET /notes`

**Query Parameters:**
- `subjectId` - Filter by subject (optional)
- `topicId` - Filter by topic (optional)
- `search` - Search in title and content (optional)
- `important` - Filter important notes only (optional, true/false)

**Example:** `GET /notes?subjectId=1&search=constitution`

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "subject_id": 1,
      "topic_id": 1,
      "title": "Fundamental Rights - Overview",
      "content": "<h2>Fundamental Rights</h2><p>Six categories...</p>",
      "tags": ["constitution", "fundamental-rights"],
      "is_important": true,
      "last_revised": "2024-02-07T10:00:00.000Z",
      "created_at": "2024-02-07T10:00:00.000Z",
      "updated_at": "2024-02-07T10:00:00.000Z",
      "subject_name": "General Studies",
      "subject_color": "#3B82F6",
      "topic_name": "Indian Constitution"
    }
  ]
}
```

### Create Note

**Endpoint:** `POST /notes`

**Request Body:**
```json
{
  "title": "Article 14 - Equality Before Law",
  "content": "<p>Article 14 ensures equality before law...</p>",
  "subjectId": 1,
  "topicId": 1,
  "tags": ["article-14", "equality", "fundamental-rights"],
  "isImportant": true
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "id": 10
  }
}
```

---

## 🧠 Quiz Endpoints

### Get All Quizzes

**Endpoint:** `GET /quizzes`

**Query Parameters:**
- `subjectId` - Filter by subject (optional)
- `topicId` - Filter by topic (optional)

**Success Response (200):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "subject_id": 1,
      "topic_id": 1,
      "title": "Indian Constitution - Basics",
      "description": "Test your knowledge of fundamental rights",
      "time_limit_minutes": 15,
      "passing_score": 60,
      "created_at": "2024-02-07T10:00:00.000Z",
      "subject_name": "General Studies",
      "topic_name": "Indian Constitution",
      "question_count": 3,
      "attempt_count": 2,
      "average_score": 85.5
    }
  ]
}
```

### Get Quiz by ID

**Endpoint:** `GET /quizzes/:id`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Indian Constitution - Basics",
    "description": "Test your knowledge",
    "time_limit_minutes": 15,
    "passing_score": 60,
    "questions": [
      {
        "id": 1,
        "question_text": "Which Article is known as Heart and Soul?",
        "option_a": "Article 21",
        "option_b": "Article 32",
        "option_c": "Article 14",
        "option_d": "Article 19",
        "difficulty": "medium"
      }
    ]
  }
}
```

### Submit Quiz Attempt

**Endpoint:** `POST /quizzes/:id/submit`

**Request Body:**
```json
{
  "answers": [
    {
      "questionId": 1,
      "selectedOption": "B"
    },
    {
      "questionId": 2,
      "selectedOption": "A"
    }
  ],
  "timeTakenMinutes": 12
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Quiz submitted successfully",
  "data": {
    "attemptId": 5,
    "score": 66.67,
    "correctAnswers": 2,
    "totalQuestions": 3,
    "passed": true,
    "results": [
      {
        "id": 1,
        "question_text": "Which Article...",
        "option_a": "Article 21",
        "option_b": "Article 32",
        "option_c": "Article 14",
        "option_d": "Article 19",
        "correct_option": "B",
        "explanation": "Article 32 is called Heart and Soul...",
        "selected_option": "B",
        "is_correct": true
      }
    ]
  }
}
```

---

## 🎴 Flashcard Endpoints

### Get Due Flashcards

**Endpoint:** `GET /flashcards/due-today`

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "subject_id": 1,
      "topic_id": 1,
      "front_text": "What is Article 14?",
      "back_text": "Equality before law and equal protection of laws",
      "difficulty": "medium",
      "next_review": "2024-02-07",
      "review_count": 2,
      "subject_name": "General Studies",
      "subject_color": "#3B82F6",
      "topic_name": "Indian Constitution"
    }
  ]
}
```

### Create Flashcard

**Endpoint:** `POST /flashcards`

**Request Body:**
```json
{
  "frontText": "What is Article 21?",
  "backText": "Right to Life and Personal Liberty",
  "subjectId": 1,
  "topicId": 1,
  "difficulty": "easy"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Flashcard created successfully",
  "data": {
    "id": 10,
    "nextReview": "2024-02-08"
  }
}
```

### Review Flashcard

**Endpoint:** `POST /flashcards/:id/review`

**Request Body:**
```json
{
  "newDifficulty": "medium"  // Optional: easy, medium, hard
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Flashcard reviewed successfully",
  "data": {
    "nextReview": "2024-02-12",
    "reviewCount": 3
  }
}
```

---

## 📅 Planner Endpoints

### Get Dashboard Statistics

**Endpoint:** `GET /planner/dashboard`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "studyStats": {
      "sessions_this_week": 5,
      "hours_this_week": 12.5,
      "subjects_covered": 3
    },
    "upcomingSessions": 3,
    "notes": {
      "total_notes": 25,
      "important_notes": 8
    },
    "quizzes": {
      "total_attempts": 10,
      "average_score": 78.5
    },
    "flashcardsDue": 5,
    "examDate": "2026-06-15"
  }
}
```

### Get Study Sessions

**Endpoint:** `GET /planner/sessions`

**Query Parameters:**
- `startDate` - Filter from date (YYYY-MM-DD)
- `endDate` - Filter to date (YYYY-MM-DD)
- `subjectId` - Filter by subject

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "subject_id": 1,
      "topic_id": 1,
      "session_date": "2024-02-07",
      "start_time": "09:00:00",
      "end_time": "11:00:00",
      "duration_minutes": 120,
      "notes": "Covered fundamental rights thoroughly",
      "completed": true,
      "subject_name": "General Studies",
      "subject_color": "#3B82F6",
      "topic_name": "Indian Constitution"
    }
  ]
}
```

---

## ❌ Error Responses

All endpoints return errors in this format:

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Title and content are required"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Invalid or expired token."
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Note not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

## 🔧 Testing with cURL

### Login Example
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"password123"}'
```

### Get Notes with Token
```bash
curl -X GET http://localhost:5000/api/notes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Note
```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Note",
    "content": "<p>This is a test note</p>",
    "subjectId": 1,
    "tags": ["test"]
  }'
```

---

## 📱 Rate Limiting

Currently, no rate limiting is implemented. For production use, consider:
- Implementing rate limiting middleware
- Setting appropriate limits per endpoint
- Using Redis for distributed rate limiting

## 🔐 Security Best Practices

1. Always use HTTPS in production
2. Store JWT tokens securely (httpOnly cookies preferred)
3. Implement refresh tokens for better security
4. Use environment variables for all secrets
5. Implement CSRF protection
6. Validate and sanitize all inputs
7. Use parameterized queries (already implemented)
8. Implement proper error handling (don't expose stack traces)
9. Regular security audits
10. Keep dependencies updated

---

For more details on frontend integration, check the `/frontend/src/services/api.js` file.
