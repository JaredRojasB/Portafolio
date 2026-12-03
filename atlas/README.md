# Atlas · private cloud case study

Live: https://jaredrojasb.github.io/Portafolio/atlas/

Atlas tells a real infrastructure project as a case study: a private cloud for a family, built from reused computers to replace paid cloud storage. All personal details, names, addresses and network data are anonymized.

## What it contains

**Case study**
- The goal and requirements: private, free to run, simple for non-technical users, safely backed up and reachable from anywhere.
- Architecture diagram: devices reach the main server through a private mesh VPN; services run in isolated containers; encrypted backups travel nightly to a second machine; alerts go to a family chat.
- Building blocks: Proxmox VE, LXC + Docker, Jellyfin, Immich, File Browser + SMB, AdGuard Home, Tailscale, restic, Uptime Kuma, a chat bot, a custom web dashboard, Home Assistant and a local AI assistant (Ollama + Open WebUI).
- Key decisions, results, lessons learned and how the same approach applies to small offices and homes.

**Simulated console**
- Node cards with live-updating CPU, RAM, disk and temperature (simulated in the browser).
- Service health with response times, quick actions (run backup, pause ad blocking, wake the standby node, restart a service), backup history and alerts timeline.

Also: **guided tour** on first visit and **English / Spanish** switch.

## Design

Identity: a field survey map. There is no header bar: the whole screen is a topographic sheet with contour lines drawn in the browser and a graduated border, and the architecture diagram is the map itself, with animated dashed lines for the VPN, backups and alerts. Everything else floats on top: a title cartouche (back, language, view, tour), a legend with a scale bar and the demo note, and a field-notes panel with the case study. The simulated console swaps into that same panel in navy while the map stays visible. The guided tour uses map-pin callouts over a light veil. On narrow screens the sheet unfolds into one column. Overpass and Overpass Mono, self-hosted.

## How it is built

- Plain HTML, CSS and JavaScript; the diagram is generated SVG. No external libraries.
- Nothing connects to the real infrastructure; the console is a simulation.
- Strict Content-Security-Policy on the page.
