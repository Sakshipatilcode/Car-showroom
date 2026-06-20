import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// ============================================
// CAR DATABASE
// ============================================
const carDatabase = {
  'car': {
    file: '/models/car.glb',
    brand: 'TESLA',
    model: 'Roadster 2020',
    basePrice: 74990,
    scale: 4,
  },
  'porsche': {
    file: '/models/porsche.glb',
    brand: 'PORSCHE',
    model: '911 GT3 RS 2024',
    basePrice: 223800,
    scale: 4,
  },
  'bmw': {
    file: '/models/bmw.glb',
    brand: 'BMW',
    model: 'Z8 Classic',
    basePrice: 128000,
    scale: 4,
  },
};

let activeCar = 'car';

// ============================================
//  PRICING STATE
// ============================================
const currentConfig = {
  paint:    { name: 'Pearl White',     price: 0 },
  wheels:   { name: 'Standard Silver', price: 0 },
  interior: { name: 'White',           price: 0 },
};

// Track active selections so we can re-apply after car switch
let currentPaintColor = '#ffffff';
let currentWheelKey   = 'standard';

function getCurrentPaintColor() { return currentPaintColor; }
function getCurrentWheelKey()   { return currentWheelKey;   }

function updatePricePanel() {
  const carData = carDatabase[activeCar];

  document.getElementById('paint-price-label').textContent =
    `Paint (${currentConfig.paint.name})`;
  document.getElementById('paint-price-value').textContent =
    currentConfig.paint.price === 0
      ? 'Included'
      : `+$${currentConfig.paint.price.toLocaleString()}`;

  document.getElementById('wheel-price-label').textContent =
    `Wheels (${currentConfig.wheels.name})`;
  document.getElementById('wheel-price-value').textContent =
    currentConfig.wheels.price === 0
      ? 'Included'
      : `+$${currentConfig.wheels.price.toLocaleString()}`;

  document.getElementById('light-price-label').textContent =
    `Interior (${currentConfig.interior.name})`;
  document.getElementById('light-price-value').textContent =
    currentConfig.interior.price === 0
      ? 'Included'
      : `+$${currentConfig.interior.price.toLocaleString()}`;

  const total =
    carData.basePrice +
    currentConfig.paint.price +
    currentConfig.wheels.price +
    currentConfig.interior.price;

  document.getElementById('total-price').textContent =
    `$${total.toLocaleString()}`;
}

// ============================================
// SCENE SETUP
// ============================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0f);
scene.fog = new THREE.FogExp2(0x0a0a0f, 0.035);

const camera = new THREE.PerspectiveCamera(
  75, window.innerWidth / window.innerHeight, 0.1, 1000
);
camera.position.set(0, 2, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping  = true;
controls.dampingFactor  = 0.05;
controls.minDistance    = 3;
controls.maxDistance    = 15;
controls.maxPolarAngle  = Math.PI / 2;

// ============================================
// SHOWROOM LIGHTING
// ============================================
const spot1 = new THREE.SpotLight(0xffffff, 3);
spot1.position.set(4, 8, 4);
spot1.angle = Math.PI / 6;
spot1.penumbra = 0.3;
spot1.castShadow = true;
scene.add(spot1);
scene.add(spot1.target);

const spot2 = new THREE.SpotLight(0xffffff, 3);
spot2.position.set(-4, 8, -4);
spot2.angle = Math.PI / 6;
spot2.penumbra = 0.3;
spot2.castShadow = true;
scene.add(spot2);
scene.add(spot2.target);

const fillLight = new THREE.DirectionalLight(0x8888ff, 0.8);
fillLight.position.set(0, 3, 8);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
rimLight.position.set(0, 5, -8);
scene.add(rimLight);

scene.add(new THREE.AmbientLight(0xffffff, 0.3));

const interiorLight = new THREE.PointLight(0xffffff, 2, 3);
interiorLight.position.set(0, 0.5, 0);
scene.add(interiorLight);

// ============================================
//  HDR ENVIRONMENT
// ============================================
const rgbeLoader = new RGBELoader();
rgbeLoader.load('/models/showroom.hdr', (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
  console.log(' HDR loaded!');
});

// ============================================
//  SHOWROOM FLOOR
// ============================================
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.8 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(30, 30, 0x222222, 0x222222);
gridHelper.position.y = 0.01;
scene.add(gridHelper);

// ============================================
//  PAINT OPTIONS
// ============================================
const paintOptions = {
  '#ffffff': { name: 'Pearl White',     price: 0    },
  '#1a1a1a': { name: 'Midnight Black',  price: 1500 },
  '#c0392b': { name: 'Red Multi-Coat',  price: 2500 },
  '#1a3a5c': { name: 'Deep Blue',       price: 2000 },
  '#5b5ea6': { name: 'Midnight Silver', price: 1500 },
  '#2ecc71': { name: 'Neon Green',      price: 3000 },
};

function changePaintColor(hexColor) {
  if (!carModel) return;
  const color = new THREE.Color(hexColor);
  carModel.traverse((child) => {
    if (child.isMesh) {
      const name = child.name.toLowerCase();
      const isGlass    = name.includes('glass')    || name.includes('window')    || name.includes('windshield');
      const isWheel    = name.includes('wheel')    || name.includes('tire')      || name.includes('rim');
      const isInterior = name.includes('interior') || name.includes('seat')      || name.includes('dashboard');
      if (!isGlass && !isWheel && !isInterior && child.material) {
        child.material = child.material.clone();
        child.material.color.set(color);
        child.material.needsUpdate = true;
      }
    }
  });
  console.log(` Paint: ${paintOptions[hexColor]?.name}`);
}

// ============================================
//  INTERIOR LIGHT OPTIONS
// ============================================
const lightOptions = {
  'white':  { color: 0xffffff, name: 'White',  price: 0   },
  'blue':   { color: 0x4488ff, name: 'Blue',   price: 500 },
  'red':    { color: 0xff2222, name: 'Red',    price: 500 },
  'purple': { color: 0xaa44ff, name: 'Purple', price: 800 },
  'green':  { color: 0x22ff88, name: 'Green',  price: 800 },
};

function changeInteriorLight(lightKey) {
  const option = lightOptions[lightKey];
  interiorLight.color.set(option.color);
  console.log(` Interior: ${option.name}`);
}

// ============================================
//  WHEEL OPTIONS
// ============================================
const wheelOptions = {
  'standard': { color: 0x888888, name: 'Standard Silver', price: 0    },
  'sport':    { color: 0x222222, name: 'Sport Black',     price: 2000 },
  'chrome':   { color: 0xdddddd, name: 'Chrome',          price: 3500 },
  'gold':     { color: 0xd4af37, name: 'Gold Edition',    price: 5000 },
};

function changeWheels(wheelKey) {
  if (!carModel) return;
  const option = wheelOptions[wheelKey];
  const color  = new THREE.Color(option.color);
  carModel.traverse((child) => {
    if (child.isMesh) {
      const name = child.name.toLowerCase();
      const isWheel = name.includes('wheel') || name.includes('rim') ||
                      name.includes('tire')  || name.includes('tyre');
      if (isWheel) {
        child.material = child.material.clone();
        child.material.color.set(color);
        child.material.metalness  = 0.9;
        child.material.roughness  = 0.1;
        child.material.needsUpdate = true;
      }
    }
  });
  console.log(` Wheels: ${option.name}`);
}

// ============================================
//  LOAD CAR FUNCTION
// ============================================
let carModel = null;

function loadCar(carKey) {
  const carData   = carDatabase[carKey];
  const loadingEl = document.getElementById('loading');

  loadingEl.textContent   = ` Loading ${carData.model}...`;
  loadingEl.style.display = 'block';

  if (carModel) {
    scene.remove(carModel);
    carModel = null;
  }

  document.getElementById('car-brand').textContent      = carData.brand;
  document.getElementById('car-model-name').textContent = carData.model;

  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    carData.file,
    (gltf) => {
      carModel = gltf.scene;

      const box    = new THREE.Box3().setFromObject(carModel);
      const center = box.getCenter(new THREE.Vector3());
      const size   = box.getSize(new THREE.Vector3());
      const scale  = carData.scale / Math.max(size.x, size.y, size.z);

      carModel.scale.setScalar(scale);
      carModel.position.x -= center.x * scale;
      carModel.position.z -= center.z * scale;
      carModel.position.y  = 0;

      scene.add(carModel);
      loadingEl.style.display = 'none';

      // Re-apply current paint & wheels to new car
      changePaintColor(getCurrentPaintColor());
      changeWheels(getCurrentWheelKey());
      updatePricePanel();

      console.log(`Loaded: ${carData.brand} ${carData.model}`);
    },
    (progress) => {
      if (progress.total > 0) {
        const pct = (progress.loaded / progress.total * 100).toFixed(0);
        loadingEl.textContent = `Loading ${carData.model}... ${pct}%`;
      }
    },
    (error) => {
      console.error(' Error:', error);
      loadingEl.textContent = ' Error loading car! Check filename in public/models/';
    }
  );
}

// Load Tesla on startup
loadCar('car');

// ============================================
//  SWITCH CAR
// ============================================
function switchCar(carKey) {
  if (activeCar === carKey) return;
  activeCar = carKey;
  loadCar(carKey);
}

// ============================================
//  ANIMATE LOOP
// ============================================
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================
// PAINT BUTTON LISTENERS
// ============================================
document.querySelectorAll('.color-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const color       = btn.getAttribute('data-color');
    currentPaintColor = color;
    changePaintColor(color);
    const option       = paintOptions[color];
    currentConfig.paint = { name: option.name, price: option.price };
    updatePricePanel();
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ============================================
// 🔧 WHEEL BUTTON LISTENERS
// ============================================
document.querySelectorAll('.wheel-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const wheel      = btn.getAttribute('data-wheel');
    currentWheelKey  = wheel;
    changeWheels(wheel);
    const option         = wheelOptions[wheel];
    currentConfig.wheels = { name: option.name, price: option.price };
    updatePricePanel();
    document.querySelectorAll('.wheel-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ============================================
//  INTERIOR LIGHT BUTTON LISTENERS
// ============================================
document.querySelectorAll('.light-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const light = btn.getAttribute('data-light');
    changeInteriorLight(light);
    const option            = lightOptions[light];
    currentConfig.interior  = { name: option.name, price: option.price };
    updatePricePanel();
    document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ============================================
//  CAR SELECTOR BUTTON LISTENERS
// ============================================
document.querySelectorAll('.car-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const carKey = btn.getAttribute('data-car');
    switchCar(carKey);
    document.querySelectorAll('.car-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ============================================
//  ORDER BUTTON
// ============================================
document.getElementById('order-btn').addEventListener('click', () => {
  const carData = carDatabase[activeCar];
  const total   =
    carData.basePrice +
    currentConfig.paint.price +
    currentConfig.wheels.price +
    currentConfig.interior.price;

  alert(` Order Confirmed!\n
Car:      ${carData.brand} ${carData.model}
Paint:    ${currentConfig.paint.name}
Wheels:   ${currentConfig.wheels.name}
Interior: ${currentConfig.interior.name}
─────────────────────────
Total:    $${total.toLocaleString()}

Thank you for your order!`);
});