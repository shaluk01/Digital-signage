require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
const cron = require('node-cron');

const productRoutes = require('./routes/products');
const offerRoutes = require('./routes/offers');
const settingsRoutes = require('./routes/settings');
const authRoutes = require('./routes/auth');
const { generateOffersDaily } = require('./services/offersService');

const app = express();
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

// Basic rate limiting for production
app.use(rateLimit({ windowMs: 1000, max: 50 }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/settings', settingsRoutes);

const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });
app.set('io', io);

// Make io globally available for services
global.io = io;

// socket connections
io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);
  socket.on('disconnect', () => console.log('Socket disconnected', socket.id));
});

// Connect DB and start
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

    // generate offers at startup
    generateOffersDaily().catch(console.error);

    // schedule daily at 03:00 server time (adjust as needed)
    cron.schedule('0 3 * * *', async () => {
      console.log('Running daily offer generator...');
      try { await generateOffersDaily(); } catch (err) { console.error(err); }
    });

  }).catch(err => console.error('MongoDB connection error', err));
