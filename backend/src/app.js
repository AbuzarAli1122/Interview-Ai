const express = require('express');
const cookieParser = require('cookie-parser')
const cors = require('cors');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as server-to-server requests.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json());
app.use(cookieParser())

// require all the routes here 
const authRouter = require('./routes/userRoutes')
const interviewRouter  = require('./routes/interviewRoutes')

// using all the routes here
app.use('/api/auth',authRouter)
app.use('/api/interview',interviewRouter)

app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Backend is running' });
});

module.exports = app;