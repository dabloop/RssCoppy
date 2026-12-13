require('dotenv').config();
require('./jobs/scraper');

const express = require('express');
const axios = require('axios');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require("http");
const morgan = require('morgan');

const connectDB = require('./config/db');
const verifyJWT = require('./middleware/verifyJWT');

const app = express();
const PORT = process.env.PORT || 3500;
const server = http.createServer(app);



connectDB();
// Middleware

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use('/', express.static(path.join(__dirname, '/public')));

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/refresh', require('./routes/refresh'));

app.use('/feeds', verifyJWT, require('./routes/feeds'));
app.use('/sites', verifyJWT, require('./routes/sites'));
app.use('/posts', verifyJWT, require('./routes/posts'));
app.use('/webhooks', verifyJWT, require('./routes/webhooks'));

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

process.on("unhandledRejection", (reason, promise) => {
    console.log("Unhandled Rejection:", promise, reason);
});
process.on("uncaughtException", (err, origin) => {
    console.log("Uncaught Exception:", err, origin);
});
process.on("uncaughtExceptionMonitor", (err, origin) => {
    console.log("Uncaught Exception Monitor:", err, origin);
});
