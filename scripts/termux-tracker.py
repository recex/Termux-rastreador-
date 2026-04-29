#!/usr/bin/env python3
"""
Termux GPS Tracker Script
Captures GPS location and sends it to the tracking server.
Usage: python3 termux-tracker.py <device_token> <server_url> [interval_seconds]
"""

import subprocess
import json
import time
import sys
import os
from datetime import datetime
import requests
from pathlib import Path

# Configuration
DEFAULT_INTERVAL = 30  # seconds
DEFAULT_LOG_FILE = os.path.expanduser("~/.termux-tracker.log")

def log_message(message: str, level: str = "INFO"):
    """Log messages to file and stdout."""
    timestamp = datetime.now().isoformat()
    log_entry = f"[{timestamp}] [{level}] {message}"
    print(log_entry)
    
    try:
        with open(DEFAULT_LOG_FILE, "a") as f:
            f.write(log_entry + "\n")
    except Exception as e:
        print(f"Failed to write to log file: {e}")

def get_gps_location() -> dict | None:
    """Get current GPS location using termux-location."""
    try:
        # Use termux-location to get GPS coordinates
        result = subprocess.run(
            ["termux-location"],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        if result.returncode == 0:
            data = json.loads(result.stdout)
            return {
                "latitude": str(data.get("latitude", 0)),
                "longitude": str(data.get("longitude", 0)),
                "accuracy": str(data.get("accuracy", 0)),
                "altitude": str(data.get("altitude", 0)),
                "speed": str(data.get("speed", 0)),
                "bearing": str(data.get("bearing", 0)),
            }
        else:
            log_message(f"termux-location error: {result.stderr}", "ERROR")
            return None
    except subprocess.TimeoutExpired:
        log_message("termux-location timeout", "ERROR")
        return None
    except Exception as e:
        log_message(f"Failed to get GPS location: {e}", "ERROR")
        return None

def send_location(device_token: str, server_url: str, location: dict) -> bool:
    """Send location data to the server."""
    try:
        # Ensure server URL ends with /api/trpc/location.report
        if not server_url.endswith("/"):
            server_url += "/"
        
        endpoint = f"{server_url}api/trpc/location.report"
        
        # Prepare request data
        payload = {
            "json": {
                "deviceToken": device_token,
                **location
            }
        }
        
        # Send POST request
        response = requests.post(
            endpoint,
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            log_message(f"Location sent successfully: {location['latitude']}, {location['longitude']}")
            return True
        else:
            log_message(f"Server error: {response.status_code} - {response.text}", "ERROR")
            return False
    except requests.exceptions.RequestException as e:
        log_message(f"Failed to send location: {e}", "ERROR")
        return False
    except Exception as e:
        log_message(f"Unexpected error sending location: {e}", "ERROR")
        return False

def main():
    """Main tracker loop."""
    if len(sys.argv) < 3:
        print("Usage: python3 termux-tracker.py <device_token> <server_url> [interval_seconds]")
        print("Example: python3 termux-tracker.py abc123def456 https://tracker.example.com 30")
        sys.exit(1)
    
    device_token = sys.argv[1]
    server_url = sys.argv[2]
    interval = int(sys.argv[3]) if len(sys.argv) > 3 else DEFAULT_INTERVAL
    
    # Validate inputs
    if not device_token or len(device_token) < 10:
        print("Error: Invalid device token")
        sys.exit(1)
    
    if not server_url.startswith("http"):
        print("Error: Server URL must start with http:// or https://")
        sys.exit(1)
    
    if interval < 10:
        print("Warning: Interval is less than 10 seconds. Setting to 10 seconds.")
        interval = 10
    
    log_message(f"Starting Termux GPS Tracker")
    log_message(f"Device Token: {device_token[:10]}...")
    log_message(f"Server URL: {server_url}")
    log_message(f"Update Interval: {interval} seconds")
    
    # Main tracking loop
    consecutive_failures = 0
    max_consecutive_failures = 10
    
    try:
        while True:
            # Get current location
            location = get_gps_location()
            
            if location:
                # Send location to server
                if send_location(device_token, server_url, location):
                    consecutive_failures = 0
                else:
                    consecutive_failures += 1
            else:
                log_message("Could not get GPS location", "WARNING")
                consecutive_failures += 1
            
            # Check if too many consecutive failures
            if consecutive_failures >= max_consecutive_failures:
                log_message(
                    f"Too many consecutive failures ({consecutive_failures}). Stopping tracker.",
                    "ERROR"
                )
                sys.exit(1)
            
            # Wait before next update
            time.sleep(interval)
    
    except KeyboardInterrupt:
        log_message("Tracker stopped by user")
        sys.exit(0)
    except Exception as e:
        log_message(f"Fatal error: {e}", "ERROR")
        sys.exit(1)

if __name__ == "__main__":
    main()
