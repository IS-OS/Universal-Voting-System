const express = require('express');
const router = express.Router();
const Web3 = require('web3');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const web3 = new Web3(process.env.INFURA_URL || 'http://localhost:7545');
const contractABI = JSON.parse(process.env.CONTRACT_ABI);
const contractAddress = process.env.CONTRACT_ADDRESS;
const contract = new web3.eth.Contract(contractABI, contractAddress);

router.post('/', async (req, res) => {
  const { title, description, duration } = req.body;
  const token = req.headers.authorization?.split(' ')[1];
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    const accounts = await web3.eth.getAccounts();
    await contract.methods.createPetition(title, description, duration).send({ from: accounts[0] });
    res.json({ success: true });
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized or failed' });
  }
});

module.exports = router;