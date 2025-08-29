const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config({
  path: process.env.ENV === 'test' 
    ? 'test.env'
    : '.env'
});
const app = express();
const { Server } = require('socket.io');
const http = require('http');
const { STATUS } = require('./lib/constants');
const { PeerServer } = require('peer');
const messageController = require('./controllers/messageController');
const pixelController = require('./controllers/pixelController');
const authController = require("./controllers/authController");
const MagicLoginStrategy = require("passport-magic-login").default;
const nodemailer = require("nodemailer");
const passport = require("passport");
const session = require('express-session');

app.use(cors({
  origin: ["https://www.pxqg.net", "https://pxqg.net", "https://api.pxqg.net"],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 2 * 60 * 60 * 1000, // 2 hours
    secure: false, // HTTPS only
    httpOnly: true, // No JavaScript access
    sameSite: 'strict' // CSRF protection
  }
}));
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

const authRoutes = require('./routes/authRoutes');
app.use('/', authRoutes);
const dashboardRoutes = require('./routes/dashboardRoutes');
app.use('/', dashboardRoutes);
const sessionInfoRoutes = require('./routes/sessionInfoRoutes');
app.use('/', sessionInfoRoutes);
const actionRoutes = require('./routes/actionRoutes');
app.use('/', actionRoutes);
const messageRoutes = require('./routes/messageRoutes');
app.use('/', messageRoutes);
const pixelRoutes = require('./routes/pixelRoutes');
app.use('/', pixelRoutes);
const promptRoutes = require('./routes/promptRoutes');
app.use('/', promptRoutes);

// for AWS health check
app.get('/healthcheck', (req, res) => res.send("Backend is alive!"))

// Create a peerJS server for live video chat
process.env.ENV !== 'test' && PeerServer({ /*host: '3.86.188.121',*/ port: 9001, path: '/stream' });

const socketApp = express();
socketApp.get("/healthcheck", (req, res) => res.send("Socket server is alive!"));
const server = http.createServer(socketApp);

// the socket.io server
//in case server and client run on different urls
const io = new Server(server, {
  cors: {
    origin: ["https://www.pxqg.net", "https://pxqg.net", "https://api.pxqg.net"],
    methods: ["GET", "POST"],
    credentials: true
  },
  path: '/socket.io/'
});

io.on('connection', (socket) => {
  socket.on('connect', () => {
    // console.log('connect', socket.id)
  });

  socket.on('initMessage', async ({ sessionId }) => {
    await socket.join(sessionId);
    try {
      const messages = await messageController.getMessages({ sessionId });
      io.to(sessionId).emit('message', messages);
    } catch(err) {
      io.to(sessionId).emit('message', STATUS.ERROR);
    }
  })
 
  // 'message' event happens when a user sends a new message in a live session
  socket.on('message', async ({ message, name, sessionId }) => {
    try {
      await messageController.addMessage({ message, name, sessionId });
      const messages = await messageController.getMessages({ sessionId });
      io.to(sessionId).emit('message', messages);
    } catch(err) {
      io.to(sessionId).emit('message', STATUS.ERROR);
    }
  });

  socket.on('syncVideoStatus', async ({ sessionId }) => {
    io.to(sessionId).emit('syncVideoStatus');
  })

  socket.on('videoStatus', ({ paused, currentTime, sessionId }) => {
    io.to(sessionId).emit('videoStatus', { paused, currentTime });
  });

  // 'toggleParticipantClicks' event occurs when the researcher toggles participant clicks
  socket.on('toggleParticipantClicks', ({ sessionId, allowClicks }) => {
    io.to(sessionId).emit('participantClicksToggled', allowClicks);
  }) 

  // When a prompt is triggered
  socket.on('allowButtonClicks', ({ sessionId }) => {
    io.to(sessionId).emit('allowButtonClicks');
  });

  // When a prompt duration ends
  socket.on('disableButtonClicks', ({ sessionId }) => {
    io.to(sessionId).emit('disableButtonClicks');
  });

  // 'clickVideo' event occurs when a participant clicks on the video in a live session
  socket.on('clickVideo', async (pixelInfo) => {
    try {
      await pixelController.addPixel(pixelInfo);
    } catch(err) {
      console.log(err);
    }
  });

  socket.on('joinVideoChat', ({ userId, sessionId }) => {
    io.to(sessionId).emit('joinVideoChat', userId);
  });

  // 'sync' event occurs when a researcher enters a live session or refreshes the page
  socket.on('syncVideoChat', sessionId => {
    io.to(sessionId).emit('syncVideoChat');
  });

  // 'startSession' even occurs when the researcher begins playback on all connected clients 
  socket.on('requestStartSession', ({ sessionId }) => {
    io.emit('startSession', { sessionId }); 
  });

});

module.exports = {
  app,
  server,
};