const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const fileupload = require("express-fileupload");
const app = express();
const { Server } = require('socket.io');
const http = require('http');
const { STATUS } = require('./lib/constants');
const { PeerServer } = require('peer');
const messageController = require('./controllers/messageController');
const pixelController = require('./controllers/pixelController');

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(fileupload());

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
app.get('/healthcheck', (req, res) => res.send('Hello World!'))

// Create a peerJS server for live video chat
process.env.ENV !== 'test' && PeerServer({ /*host: '3.86.188.121',*/ port: 9001, path: '/stream' });

const server = http.createServer(app);

// the socket.io server
const io = new Server(server); //in case server and client run on different urls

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

});

process.env.ENV === 'production' && console.log(process.env.PORT);

module.exports = {
  app,
  server,
};