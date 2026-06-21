#  Virtual 3D Car Showroom & Configurator

A fully interactive 3D car showroom built with **Three.js** where users can 
configure their dream electric vehicle in real time.

---

## Features

-  **Multiple Car Models** — Switch between Tesla, Porsche and BMW
-  **Paint Configurator** — 6 paint colors with live preview
-  **Wheel Styles** — Standard, Sport, Chrome and Gold editions
-  **Interior Lighting** — 5 ambient light color options
-  **HDR Environment** — Realistic reflections on car paint
-  **Live Pricing Calculator** — Price updates as you configure
-  **Order Confirmation** — Complete your build and place order

---

## Built With

| Tool | Purpose |
|---|---|
| [Three.js](https://threejs.org) | 3D rendering engine |
| [Vite](https://vitejs.dev) | Build tool & dev server |
| GLTFLoader | Load 3D car models (.glb) |
| RGBELoader | Load HDR environment maps |
| OrbitControls | Mouse interaction |

---

##  Installation

```bash
# Clone the repo
git clone https://github.com/Sakshipatilcode/Car-showroom.git

# Go into the folder
cd Car-showroom

# Install dependencies
npm install

# Run development server
npm run dev
```

---

## How to Use

1. **Switch Cars** — Click car buttons at the top
2. **Change Paint** — Click color circles at the bottom
3. **Change Wheels** — Click wheel style buttons
4. **Change Interior Light** — Click light color circles
5. **See Live Price** — Watch the price panel update top right
6. **Order** — Click ORDER NOW to confirm your build

---

## 📁 Project Structure
ev-showroom/

├── public/

│   └── models/

│       ├── car.glb          # Tesla Roadster

│       ├── porsche.glb      # Porsche GT3 RS

│       ├── bmw.glb          # BMW Z8

│       └── showroom.hdr     # HDR environment map

├── src/

│   ├── main.js              # Three.js scene + all logic

│   └── style.css            # Styles

├── index.html               # UI panels & buttons

└── package.json
