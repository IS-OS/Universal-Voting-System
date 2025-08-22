#!/bin/bash
echo "Deploying contracts..."
truffle migrate --network development
echo "Starting backend..."
cd backend && npm start &
echo "Starting frontend..."
cd frontend && npm start &