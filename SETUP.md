# 📋 Setup & Installation Guide

Complete step-by-step guide to set up the Government Exam Preparation Platform on your local machine.

## 📌 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18.0.0 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **MySQL** (v8.0 or higher)
   - Download from: https://dev.mysql.com/downloads/
   - Verify installation: `mysql --version`

3. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/

4. **Code Editor** (recommended)
   - VS Code: https://code.visualstudio.com/

## 🗄️ Step 1: Database Setup

### 1.1 Create Database

```bash
# Login to MySQL
mysql -u root -p

# Enter your MySQL root password when prompted
```

```sql
-- Create the database
CREATE DATABASE exam_prep_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Verify database was created
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

### 1.2 Import Schema

Navigate to the project root directory and import the schema:

```bash
# From the project root directory
mysql -u root -p exam_prep_db < database/schema.sql
```

This will:
- Create all necessary tables
- Set up relationships and indexes
- Insert sample data including a demo user
- Create default subjects and topics

### 1.3 Verify Database Setup

```bash
mysql -u root -p exam_prep_db
```

```sql
-- Check tables
SHOW TABLES;

-- Verify sample data
SELECT * FROM users;
SELECT * FROM subjects;
SELECT * FROM notes;

EXIT;
```

## 🔧 Step 2: Backend Setup

### 2.1 Navigate to Backend Directory

```bash
cd backend
```

### 2.2 Install Dependencies

```bash
npm install
```

This will install:
- express
- mysql2
- bcryptjs
- jsonwebtoken
- dotenv
- cors
- And other dependencies

### 2.3 Configure Environment Variables

```bash
# Copy the example .env file
cp .env.example .env

# Edit the .env file with your settings
```

Open `.env` file and update the following:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (Update these with your MySQL credentials)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=exam_prep_db
DB_PORT=3306

# JWT Secret (Generate a random secure string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# CORS Configuration
CLIENT_URL=http://localhost:5173
```

**Important:** Replace `your_mysql_password` with your actual MySQL password!

### 2.4 Test Backend Connection

```bash
# Start the backend server
npm run dev
```

You should see:
```
============================================================
🎓 Government Exam Preparation Platform - Backend
============================================================
✅ Database connected successfully
✅ Server running on port 5000
📍 Environment: development
🌐 API URL: http://localhost:5000
🔗 Health Check: http://localhost:5000/health
============================================================
```

### 2.5 Test API Endpoint

Open a new terminal and test:

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-02-07T..."
}
```

## 🎨 Step 3: Frontend Setup

### 3.1 Navigate to Frontend Directory

Open a **new terminal** window (keep backend running) and:

```bash
cd frontend
```

### 3.2 Install Dependencies

```bash
npm install
```

This will install:
- react
- react-dom
- react-router-dom
- axios
- tailwindcss
- And other dependencies

### 3.3 Start Development Server

```bash
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### 3.4 Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

You should see the login page!

## 🎯 Step 4: Test the Application

### 4.1 Login with Demo Account

Use the demo credentials:
- **Email:** demo@example.com
- **Password:** password123

### 4.2 Explore Features

After logging in, you should be able to:
- View the Dashboard with statistics
- Navigate to different sections (Notes, Quizzes, Flashcards, etc.)
- Toggle dark/light mode
- See sample data loaded from the database

## 🔧 Troubleshooting

### Database Connection Issues

**Problem:** `❌ Database connection failed`

**Solutions:**
1. Verify MySQL is running: `sudo service mysql status` (Linux) or check Activity Monitor (Mac)
2. Check credentials in `.env` file
3. Ensure database exists: `mysql -u root -p -e "SHOW DATABASES;"`
4. Check MySQL user permissions

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solutions:**
```bash
# Find process using port 5000
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows

# Or change PORT in .env file to 5001
```

### Frontend Build Errors

**Problem:** Module not found errors

**Solutions:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear npm cache
npm cache clean --force
npm install
```

### CORS Errors

**Problem:** `Access to XMLHttpRequest... blocked by CORS policy`

**Solutions:**
1. Verify backend is running
2. Check `CLIENT_URL` in backend `.env` matches frontend URL
3. Restart backend server after changing `.env`

## 📦 Production Deployment

### Backend Production Build

```bash
cd backend

# Install production dependencies only
npm install --production

# Set environment to production
NODE_ENV=production

# Use PM2 for process management
npm install -g pm2
pm2 start src/server.js --name exam-prep-backend
```

### Frontend Production Build

```bash
cd frontend

# Build for production
npm run build

# The build output will be in the 'dist' folder
# Serve using any static file server
npm install -g serve
serve -s dist -p 3000
```

## 🔐 Security Checklist for Production

- [ ] Change `JWT_SECRET` to a strong, random value
- [ ] Set `NODE_ENV=production`
- [ ] Use environment variables for all sensitive data
- [ ] Enable HTTPS
- [ ] Set up proper MySQL user (not root)
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable MySQL SSL connections
- [ ] Use reverse proxy (nginx)
- [ ] Set appropriate CORS origins
- [ ] Enable rate limiting
- [ ] Regular security updates

## 📊 Database Backup

```bash
# Backup database
mysqldump -u root -p exam_prep_db > backup_$(date +%Y%m%d).sql

# Restore from backup
mysql -u root -p exam_prep_db < backup_20240207.sql
```

## 🎓 Next Steps

After successful setup:

1. **Create Your Account** or use demo account
2. **Set up Subjects** for your target exam
3. **Create Topics** under each subject
4. **Start Taking Notes** with rich text formatting
5. **Create Flashcards** for quick revision
6. **Set Study Goals** in the planner
7. **Take Quizzes** to test your knowledge

## 📚 Additional Resources

- **React Documentation:** https://react.dev/
- **Express Documentation:** https://expressjs.com/
- **MySQL Documentation:** https://dev.mysql.com/doc/
- **Tailwind CSS:** https://tailwindcss.com/docs
- **JWT Documentation:** https://jwt.io/

## 🆘 Getting Help

If you encounter issues:

1. Check this setup guide thoroughly
2. Review the troubleshooting section
3. Check the browser console for errors (F12)
4. Check backend terminal for errors
5. Verify all prerequisites are installed correctly
6. Ensure all steps were followed in order

## ✅ Verification Checklist

After completing setup, verify:

- [ ] MySQL is running
- [ ] Database `exam_prep_db` exists
- [ ] All tables are created (15 tables)
- [ ] Sample data is loaded
- [ ] Backend server starts without errors
- [ ] Health check endpoint responds
- [ ] Frontend dev server starts
- [ ] Can access login page at localhost:5173
- [ ] Can login with demo credentials
- [ ] Dashboard loads with statistics
- [ ] Can navigate between pages
- [ ] Dark/light mode toggle works

---

**Congratulations! 🎉** Your Government Exam Preparation Platform is now ready to use!

Start your preparation journey now! 📚✨
