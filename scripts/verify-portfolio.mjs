import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures++;
}

function pass(msg) {
  console.log(`PASS: ${msg}`);
}

// 1. Verify blender/monolith.blend (uncompressed BLENDER, zstd-compressed 0x28B52FFD, or gzip 0x1F8B)
const blendPath = path.join(root, "blender", "monolith.blend");
if (!fs.existsSync(blendPath)) {
  fail("blender/monolith.blend does not exist.");
} else {
  const buf = fs.readFileSync(blendPath);
  const header = buf.subarray(0, 7).toString("ascii");
  const isZstd = buf[0] === 0x28 && buf[1] === 0xb5 && buf[2] === 0x2f && buf[3] === 0xfd;
  const isGzip = buf[0] === 0x1f && buf[1] === 0x8b;
  if (header !== "BLENDER" && !isZstd && !isGzip) {
    fail(`blender/monolith.blend header mismatch: got "${header}"`);
  } else {
    const kind = header === "BLENDER" ? "uncompressed" : isZstd ? "zstd-compressed" : "gzip-compressed";
    pass(`blender/monolith.blend valid (${buf.length} bytes, ${kind})`);
  }
}

// 2. Verify public/models/monolith.glb
const glbPath = path.join(root, "public", "models", "monolith.glb");
if (!fs.existsSync(glbPath)) {
  fail("public/models/monolith.glb does not exist.");
} else {
  const buf = fs.readFileSync(glbPath);
  const magic = buf.subarray(0, 4).toString("ascii");
  if (magic !== "glTF") {
    fail(`public/models/monolith.glb magic mismatch: got "${magic}"`);
  } else if (buf.length < 10 * 1024 || buf.length > 3 * 1024 * 1024) {
    fail(`public/models/monolith.glb size out of range (10KB..3MB): ${buf.length} bytes`);
  } else {
    const jsonLen = buf.readUInt32LE(12);
    const jsonChunk = buf.subarray(20, 20 + jsonLen).toString("utf8");
    const gltf = JSON.parse(jsonChunk);
    const nodeNames = new Set((gltf.nodes || []).map((n) => n.name));
    const expected = [
      "Axis_Spine",
      "Active_Halo",
      "Nav_00_Origin",
      "Nav_01_Dossier",
      "Nav_02_Chronicle",
      "Nav_03_Arsenal",
      "Nav_04_Works",
      "Nav_05_Terminal",
      "Nav_06_Archive",
    ];
    const missing = expected.filter((name) => !nodeNames.has(name));
    if (missing.length > 0) {
      fail(`public/models/monolith.glb missing expected nodes: ${missing.join(", ")}`);
    } else {
      pass(`public/models/monolith.glb valid (${buf.length} bytes, all ${expected.length} nodes present)`);
    }
  }
}

// 2b. Verify blender/spaceship.blend & public/models/spaceship.glb
const spaceBlendPath = path.join(root, "blender", "spaceship.blend");
if (!fs.existsSync(spaceBlendPath)) {
  fail("blender/spaceship.blend does not exist.");
} else {
  const buf = fs.readFileSync(spaceBlendPath);
  const header = buf.subarray(0, 7).toString("ascii");
  const isZstd = buf[0] === 0x28 && buf[1] === 0xb5 && buf[2] === 0x2f && buf[3] === 0xfd;
  const isGzip = buf[0] === 0x1f && buf[1] === 0x8b;
  if (header !== "BLENDER" && !isZstd && !isGzip) {
    fail(`blender/spaceship.blend header mismatch: got "${header}"`);
  } else {
    const kind = header === "BLENDER" ? "uncompressed" : isZstd ? "zstd-compressed" : "gzip-compressed";
    pass(`blender/spaceship.blend valid (${buf.length} bytes, ${kind})`);
  }
}

const spaceGlbPath = path.join(root, "public", "models", "spaceship.glb");
if (!fs.existsSync(spaceGlbPath)) {
  fail("public/models/spaceship.glb does not exist.");
} else {
  const buf = fs.readFileSync(spaceGlbPath);
  const magic = buf.subarray(0, 4).toString("ascii");
  if (magic !== "glTF") {
    fail(`public/models/spaceship.glb magic mismatch: got "${magic}"`);
  } else if (buf.length < 5 * 1024 || buf.length > 2 * 1024 * 1024) {
    fail(`public/models/spaceship.glb size out of range (5KB..2MB): ${buf.length} bytes`);
  } else {
    const jsonLen = buf.readUInt32LE(12);
    const jsonChunk = buf.subarray(20, 20 + jsonLen).toString("utf8");
    const gltf = JSON.parse(jsonChunk);
    const nodeNames = new Set((gltf.nodes || []).map((n) => n.name));
    const expectedShips = ["Ship_Interceptor", "Ship_Drone"];
    const missingShips = expectedShips.filter((name) => !nodeNames.has(name));
    if (missingShips.length > 0) {
      fail(`public/models/spaceship.glb missing expected nodes: ${missingShips.join(", ")}`);
    } else {
      pass(`public/models/spaceship.glb valid (${buf.length} bytes, all ${expectedShips.length} nodes present)`);
    }
  }
}

// 3. Scan TSX files for chromatic Tailwind utility classes
const tsxFiles = [path.join(root, "src", "App.tsx")];
const componentsDir = path.join(root, "src", "components");
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".tsx")) tsxFiles.push(full);
  }
}
walk(componentsDir);

const chromaRegex =
  /(?:^|[\s"':`])(?:bg|text|border|ring|fill|stroke|from|via|to)-(?:blue|emerald|violet|indigo|rose|amber|pink|teal|cyan|green|red|purple|yellow|orange|sky|lime|fuchsia)-/g;

let tsxChromaErrors = 0;
for (const file of tsxFiles) {
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const matches = line.match(chromaRegex);
    if (matches) {
      fail(`${path.relative(root, file)}:${idx + 1} has chromatic class(es): ${matches.join(", ")}`);
      tsxChromaErrors++;
    }
  });
}
if (tsxChromaErrors === 0) {
  pass(`Zero chromatic Tailwind utility classes across ${tsxFiles.length} TSX files`);
}

// 4. Scan src/index.css for non-zero chroma in oklch(...)
const cssPath = path.join(root, "src", "index.css");
const cssContent = fs.readFileSync(cssPath, "utf8");
const oklchRegex = /oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/g;
let cssChromaErrors = 0;
let match;
while ((match = oklchRegex.exec(cssContent)) !== null) {
  const chroma = Number(match[2]);
  if (chroma !== 0) {
    fail(`src/index.css has non-zero chroma in oklch(${match[1]} ${match[2]} ${match[3]})`);
    cssChromaErrors++;
  }
}
if (cssChromaErrors === 0) {
  pass("All oklch() tokens in src/index.css have 0 chroma");
}

// 5. Ensure user photos stay in full natural color (no grayscale utility in Header.tsx or Content.tsx)
const photoFiles = [
  path.join(root, "src", "components", "Header.tsx"),
  path.join(root, "src", "components", "Content.tsx"),
];
let grayscaleErrors = 0;
for (const file of photoFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (/\bgrayscale\b/.test(content)) {
    fail(`${path.relative(root, file)} still contains 'grayscale' on user photos`);
    grayscaleErrors++;
  }
}
if (grayscaleErrors === 0) {
  pass("All user profile & gallery photos keep natural color (no grayscale)");
}

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nAll portfolio monochrome & Blender 3D verification checks passed.");
