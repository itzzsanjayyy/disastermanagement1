# Atlas Emergency Response

A lightweight, installable emergency response and supply-chain logistics dashboard. It includes simulated hazard alerts, agent activity, regional inventory, relief-camp status, and flash-flood/highway-block simulations.

## Run locally

On Windows, run `run-atlas.bat` (Python 3 required), then open `http://localhost:8765` if it does not open automatically.

Alternatively, from this folder run `python -m http.server 8765` and visit `http://localhost:8765`.

The app is a static Progressive Web App. Serve it on localhost or HTTPS to enable installation and offline caching. All displayed operational data is simulated.
