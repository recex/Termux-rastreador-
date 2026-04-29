#!/bin/bash
# Termux GPS Tracker Setup Script
# This script sets up the GPS tracker in Termux

set -e

echo "======================================"
echo "Termux GPS Tracker - Setup Script"
echo "======================================"
echo ""

# Check if running in Termux
if [ ! -d "$PREFIX" ]; then
    echo "Error: This script must be run in Termux"
    exit 1
fi

# Check if device token is provided
if [ -z "$1" ]; then
    echo "Usage: bash setup-termux.sh <device_token> <server_url>"
    echo "Example: bash setup-termux.sh abc123def456 https://tracker.example.com"
    exit 1
fi

if [ -z "$2" ]; then
    echo "Usage: bash setup-termux.sh <device_token> <server_url>"
    echo "Example: bash setup-termux.sh abc123def456 https://tracker.example.com"
    exit 1
fi

DEVICE_TOKEN="$1"
SERVER_URL="$2"
INTERVAL="${3:-30}"

echo "Installing dependencies..."
apt-get update -qq
apt-get install -y -qq python3 python3-pip curl

echo "Installing Python packages..."
pip install -q requests

# Create tracker directory
TRACKER_DIR="$HOME/.termux-tracker"
mkdir -p "$TRACKER_DIR"

echo "Downloading tracker script..."
# Copy the tracker script to the tracker directory
# In production, this would download from a repository
cp "$(dirname "$0")/termux-tracker.py" "$TRACKER_DIR/tracker.py"
chmod +x "$TRACKER_DIR/tracker.py"

echo "Creating startup script..."
cat > "$TRACKER_DIR/start-tracker.sh" << 'EOF'
#!/bin/bash
# Start the GPS tracker in background

DEVICE_TOKEN="$1"
SERVER_URL="$2"
INTERVAL="${3:-30}"

if [ -z "$DEVICE_TOKEN" ] || [ -z "$SERVER_URL" ]; then
    echo "Usage: bash start-tracker.sh <device_token> <server_url> [interval]"
    exit 1
fi

TRACKER_DIR="$HOME/.termux-tracker"
LOG_FILE="$HOME/.termux-tracker.log"

echo "Starting GPS tracker..."
echo "Device Token: ${DEVICE_TOKEN:0:10}..."
echo "Server URL: $SERVER_URL"
echo "Interval: $INTERVAL seconds"
echo "Log file: $LOG_FILE"
echo ""

nohup python3 "$TRACKER_DIR/tracker.py" "$DEVICE_TOKEN" "$SERVER_URL" "$INTERVAL" > "$LOG_FILE" 2>&1 &
PID=$!

echo "Tracker started with PID: $PID"
echo "To stop the tracker, run: kill $PID"
echo "To view logs, run: tail -f $LOG_FILE"
EOF

chmod +x "$TRACKER_DIR/start-tracker.sh"

echo "Creating stop script..."
cat > "$TRACKER_DIR/stop-tracker.sh" << 'EOF'
#!/bin/bash
# Stop the GPS tracker

echo "Stopping GPS tracker..."
pkill -f "python3.*tracker.py" || echo "No tracker process found"
echo "Tracker stopped"
EOF

chmod +x "$TRACKER_DIR/stop-tracker.sh"

echo ""
echo "======================================"
echo "Setup Complete!"
echo "======================================"
echo ""
echo "To start the tracker, run:"
echo "  bash $TRACKER_DIR/start-tracker.sh '$DEVICE_TOKEN' '$SERVER_URL' $INTERVAL"
echo ""
echo "To stop the tracker, run:"
echo "  bash $TRACKER_DIR/stop-tracker.sh"
echo ""
echo "To view logs, run:"
echo "  tail -f $HOME/.termux-tracker.log"
echo ""
echo "To start tracker automatically on boot, add this to your .bashrc:"
echo "  bash $TRACKER_DIR/start-tracker.sh '$DEVICE_TOKEN' '$SERVER_URL' $INTERVAL"
echo ""
