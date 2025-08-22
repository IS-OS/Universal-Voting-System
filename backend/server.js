const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const cors = require('cors');
const Web3 = require('web3');
const axios = require('axios');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });
const web3 = new Web3(process.env.INFURA_URL || 'http://localhost:7545');
const contractABI = JSON.parse(process.env.CONTRACT_ABI);
const contractAddress = process.env.CONTRACT_ADDRESS;
const contract = new web3.eth.Contract(contractABI, contractAddress);

app.use(cors());
app.use(express.json());
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const secret = process.env.JWT_SECRET;

// User model (loaded from models/User.js)
const User = require('./models/User');

// Routes
const petitionRoutes = require('./routes/petitions');
app.use('/petitions', petitionRoutes);

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    const token = jwt.sign({ username }, secret, { expiresIn: '1h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/petitions', async (req, res) => {
  const count = await contract.methods.petitionCount().call();
  let petitions = [];
  for (let i = 1; i <= count; i++) {
    const [yes, no, adopted] = await contract.methods.getResults(i).call();
    petitions.push({ id: i, yes, no, adopted });
  }
  res.json(petitions);
});

io.on('connection', (socket) => {
  console.log('User connected');
  contract.events.VoteCast({}, (error, event) => {
    if (!error) {
      io.emit('voteUpdate', event.returnValues);
    }
  });
  contract.events.ResultsReadyForPetition({}, async (error, event) => {
    if (!error) {
      const petitionData = {
        id: event.returnValues.id,
        summary: `Yes: ${event.returnValues.yes}, No: ${event.returnValues.no}, Adopted: ${event.returnValues.adopted}`
      };
      // Mock legal API submission
      // await axios.post('https://example.gov/submit', petitionData);
      io.emit('petitionSubmitted', petitionData);
    }
  });
});

server.listen(3001, () => console.log('Server running on port 3001'));