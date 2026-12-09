# Atlas Emergency Response

A lightweight Progressive Web App for simulated emergency relief operations. The command dashboard includes an interactive operations map, four-agent activity feed, warehouse inventory, camp demand, active delivery orders, and live clock.

## Controls

- **Flash Flood** adds a flood incident, updates camp demand and warehouse stock, and reroutes a delivery around the hazard.
- **Block Highway** closes a road segment in the simulation, allocates reserve supplies, and updates the affected delivery ETA.
- **Dispatch Relief** creates order AT-2051, reserves supplies, increases fleet activity, and updates the delivery list.
- **Reset** restores the baseline scenario.
- Map layer buttons filter hazards and vehicles. The agent feed can be paused and resumed.

All operational data is simulated locally; no external services or API keys are needed.

## Run on Windows

Run `run-atlas.bat` (Python 3 required). It starts a local web server and opens the dashboard at `http://localhost:8765`.

Or run `python -m http.server 8765` from this folder and visit that address.

Serve the app from localhost or HTTPS to enable PWA installation and offline caching.