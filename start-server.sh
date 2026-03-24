#!/bin/bash
set -e

echo "🍺 Starting DrunkMate Server..."

# Start Docker services
echo "Starting PostgreSQL + Redis..."
docker compose up -d
echo "Waiting for services to be healthy..."
sleep 5

# Find local IP
LOCAL_IP=$(ip addr show | grep "inet " | grep -v 127.0.0.1 | head -1 | awk '{print $2}' | cut -d/ -f1)
echo ""
echo "==================================================="
echo "  📱 Set this IP in mobile/constants/config.ts:"
echo "     SERVER_IP = \"$LOCAL_IP\""
echo "==================================================="
echo ""

# Open firewall port
sudo ufw allow 8000/tcp 2>/dev/null || true

# Start FastAPI
echo "Starting FastAPI on 0.0.0.0:8000..."
echo "API docs: http://$LOCAL_IP:8000/docs"
echo ""
cd backend
~/miniconda3/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
