/* ─── First 10 Ethereum blocks (hex data) ─── */
const ETH_BLOCKS = [
  // Block 0 - Genesis
  "d4e56740f876aef8c010b86a40d5f56745a118d0906a34e69aec8c0db1cb8fa3",
  // Block 1
  "88e96d4537bea4d9c05d12549907b32561d3bf31f45aae734cdc119f13406cb6",
  // Block 2
  "b495a1d7e6663152ae92708da4843337b958146015a2802f4193a410044698c9",
  // Block 3
  "3d6122660cc824376f11ee842f522550a9f8096ace4eea2eed9b94e5dace55b0",
  // Block 4
  "23adf5a3be0f5235b36941bcb29b62504278ec5b9cdabe09f98af814c9ab2ece",
  // Block 5
  "f37c632d361e0a93f08ba29b1a2c708d9caa3ee19d1ee8d2a02d895f0fdcfbf",
  // Block 6
  "1f1aed8e3694a067496c248e61879cda99b0709a1dfbacd0b693750df06b326e",
  // Block 7
  "e0c7c0b46e116b874354dce6f64b8581bd239186b03f11a5596be2a7a78b7e10",
  // Block 8
  "487a2c44b2c4f7be21e05059e0b5fdb2dda72b9cbb41eae0743d7ef5ebb90a08",
  // Block 9
  "d7fb5f0dc6a489e7b9f82dcdf67b3740e4ab96e01c98df47beecc98f04a25b0a"
];

// Flatten all block hex chars into one pool
const CHAR_POOL = ETH_BLOCKS.join("").split("");

/* ─── Canvas setup ─── */
const canvas = document.getElementById("matrix");
const ctx    = canvas.getContext("2d");

const FONT_SIZE = 16;
let columns = 0;
let drops   = [];

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  columns = Math.floor(canvas.width / FONT_SIZE);

  const prev = drops.slice();
  drops = Array.from({ length: columns }, (_, i) =>
    prev[i] !== undefined ? prev[i] : Math.random() * -canvas.height / FONT_SIZE
  );
}

window.addEventListener("resize", resize);
resize();

/* ─── Draw frame ─── */
function draw() {
  // Fade trail
  ctx.fillStyle = "rgba(0, 0, 0, 0.07)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `${FONT_SIZE}px VT323, monospace`;

  for (let i = 0; i < columns; i++) {
    const y = drops[i] * FONT_SIZE;

    // Head: bright ETH blue-white
    ctx.fillStyle = "#a8baff";
    const headChar = CHAR_POOL[Math.floor(Math.random() * CHAR_POOL.length)];
    ctx.fillText(headChar, i * FONT_SIZE, y);

    // Trail: ETH blue
    ctx.fillStyle = "#627EEA";
    const trailChar = CHAR_POOL[Math.floor(Math.random() * CHAR_POOL.length)];
    ctx.fillText(trailChar, i * FONT_SIZE, y - FONT_SIZE);

    // Reset column
    if (y > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i] += 0.5;
  }
}

setInterval(draw, 40);

/* ─── Price fetch ─── */
const priceEl   = document.getElementById("price");
const changeEl  = document.getElementById("change");
const updatedEl = document.getElementById("updated");

const REFRESH_MS = 15 * 60 * 1000; // 15 minutes

const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=false";

async function fetchPrice() {
  try {
    const res  = await fetch(COINGECKO_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const price = data.ethereum.usd;
    const pct   = data.ethereum.usd_24h_change;
    const change = price * (pct / (100 + pct)); // derive USD change from pct

    priceEl.textContent = "$" + price.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    const sign = change >= 0 ? "+" : "";
    changeEl.textContent = `${sign}${change.toFixed(2)} (${sign}${pct.toFixed(2)}%)`;
    changeEl.className   = change >= 0 ? "up" : "down";

    const now = new Date();
    updatedEl.textContent = `LAST UPDATED: ${now.toLocaleTimeString("en-US", {
      hour:   "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })}`;

  } catch (err) {
    updatedEl.textContent = "ERROR FETCHING PRICE — RETRY IN 15 MIN";
    console.error(err);
  }
}

fetchPrice();
setInterval(fetchPrice, REFRESH_MS);
