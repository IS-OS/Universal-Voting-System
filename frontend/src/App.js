import React, { useState, useEffect } from 'react';
import Web3 from 'web3';
import io from 'socket.io-client';
import axios from 'axios';
import PetitionForm from './components/PetitionForm';
import './App.css';

const socket = io('http://localhost:3001');
const contractABI = JSON.parse(process.env.REACT_APP_CONTRACT_ABI || '[]');
const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || '0x...';

function App() {
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState('');
  const [petitions, setPetitions] = useState([]);
  const [results, setResults] = useState({});

  useEffect(() => {
    async function init() {
      if (window.ethereum) {
        const w3 = new Web3(window.ethereum);
        await window.ethereum.enable();
        const accs = await w3.eth.getAccounts();
        setWeb3(w3);
        setAccount(accs[0]);
        const ctr = new w3.eth.Contract(contractABI, contractAddress);
        setContract(ctr);
        const count = await ctr.methods.petitionCount().call();
        let pets = [];
        for (let i = 1; i <= count; i++) {
          const [yes, no, adopted] = await ctr.methods.getResults(i).call();
          pets.push({ id: i, yes, no, adopted });
        }
        setPetitions(pets);
      }
      socket.on('voteUpdate', (data) => {
        setResults((prev) => ({ ...prev, [data.id]: data }));
      });
      socket.on('petitionSubmitted', (data) => {
        alert(`Petition ${data.id} submitted: ${data.summary}`);
      });
    }
    init();
  }, []);

  const createPetition = async (title, description, duration) => {
    const token = localStorage.getItem('jwt');
    await axios.post('http://localhost:3001/petitions', { title, description, duration }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const count = await contract.methods.petitionCount().call();
    setPetitions([...petitions, { id: count }]);
  };

  const vote = async (id, yes) => {
    await contract.methods.vote(id, yes).send({ from: account });
  };

  return (
    <div className="container">
      <h1>Universal Voting System</h1>
      <PetitionForm onCreate={createPetition} />
      {petitions.map((p) => (
        <div key={p.id} className="petition">
          <h2>Petition {p.id}</h2>
          <button onClick={() => vote(p.id, true)}>Yes</button>
          <button onClick={() => vote(p.id, false)}>No</button>
          <p>Results: Yes {results[p.id]?.yesVotes || p.yes || 0}, No {results[p.id]?.noVotes || p.no || 0}</p>
        </div>
      ))}
    </div>
  );
}

export default App;