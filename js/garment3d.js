/* ==========================================================================
   AzureFit — js/garment3d.js
   Turns a clothing photo into a real 3D garment model, right in the browser,
   and shows it on an interactive turntable stage.

   How the model is made:
   1. The photo's studio backdrop is keyed out (or the transparent cutout in
      assets/images/cutouts/ is used as is).
   2. The garment's silhouette is sampled on a grid and a distance field is
      measured from its edge.
   3. The silhouette is "inflated" into a closed volume: a rounded front and
      back surface that meet along the outline, like a garment on a ghost
      mannequin. The photo is mapped onto the front; the back takes the
      garment's own colour.
   The result is a standard Three.js mesh, so it can also be exported as a
   .glb file (stage.exportGLB) and opened in any 3D tool.

   Three.js loads lazily from the CDN through the import map in the page head.
   ========================================================================== */

let threePromise;

/** Load Three.js once, only when a 3D view is actually needed. */
export function loadThree() {
  threePromise ??= import("three");
  return threePromise;
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ---- Photo -> transparent canvas -------------------------------------------- */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

/**
 * Draw the photo to a canvas and remove a flat studio backdrop by flood-filling
 * from the border. Images that are already transparent are returned untouched.
 */
function keyedCanvas(img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);

  const frame = ctx.getImageData(0, 0, w, h);
  const d = frame.data;
  const corners = [0, w - 1, (h - 1) * w, h * w - 1];
  if (Math.max(...corners.map((p) => d[p * 4 + 3])) < 16) return canvas; // already a cutout

  // Backdrop colour = average of the border pixels.
  let r = 0, g = 0, b = 0, n = 0;
  const sample = (p) => { r += d[p * 4]; g += d[p * 4 + 1]; b += d[p * 4 + 2]; n++; };
  for (let x = 0; x < w; x++) { sample(x); sample((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { sample(y * w); sample(y * w + w - 1); }
  r /= n; g /= n; b /= n;

  const limit = 38 * 38;
  const isBg = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const visit = (p) => {
    if (isBg[p]) return;
    const i = p * 4;
    const dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b;
    if (dr * dr + dg * dg + db * db < limit) {
      isBg[p] = 1;
      stack[top++] = p;
    }
  };
  for (let x = 0; x < w; x++) { visit(x); visit((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
  while (top) {
    const p = stack[--top];
    const x = p % w;
    if (x > 0) visit(p - 1);
    if (x < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < w * (h - 1)) visit(p + w);
  }
  for (let p = 0; p < w * h; p++) if (isBg[p]) d[p * 4 + 3] = 0;
  ctx.putImageData(frame, 0, 0);
  return canvas;
}

/* ---- Silhouette grid ----------------------------------------------------------- */
/** Keep main garment pieces (>= 8% of largest component) so sets survive and specks drop. */
function keepLargest(inside, cols, rows) {
  const label = new Int32Array(cols * rows);
  const queue = new Int32Array(cols * rows);
  const sizes = [0];
  let bestSize = 0, next = 0;
  for (let start = 0; start < inside.length; start++) {
    if (!inside[start] || label[start]) continue;
    next++;
    let head = 0, tail = 0, size = 0;
    queue[tail++] = start;
    label[start] = next;
    while (head < tail) {
      const p = queue[head++];
      size++;
      const x = p % cols;
      const around = [x > 0 ? p - 1 : -1, x < cols - 1 ? p + 1 : -1, p - cols, p + cols];
      for (const q of around) {
        if (q < 0 || q >= inside.length || !inside[q] || label[q]) continue;
        label[q] = next;
        queue[tail++] = q;
      }
    }
    sizes.push(size);
    if (size > bestSize) bestSize = size;
  }
  const minKeep = bestSize * 0.08;
  for (let i = 0; i < inside.length; i++) {
    inside[i] = label[i] && sizes[label[i]] >= minKeep ? 1 : 0;
  }
}

function sampleGrid(source, cols, rows) {
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, cols, rows);
  const d = ctx.getImageData(0, 0, cols, rows).data;

  const inside = new Uint8Array(cols * rows);
  for (let i = 0; i < inside.length; i++) inside[i] = d[i * 4 + 3] > 120 ? 1 : 0;
  keepLargest(inside, cols, rows);
  return { inside, data: d };
}

/** Average color along the outer rim of the garment (avoids chest prints skewing the back). */
function perimeterColor(inside, dist, data) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < inside.length; i++) {
    if (!inside[i] || dist[i] > 3) continue;
    r += data[i * 4]; g += data[i * 4 + 1]; b += data[i * 4 + 2]; n++;
  }
  if (!n) {
    for (let i = 0; i < inside.length; i++) {
      if (!inside[i]) continue;
      r += data[i * 4]; g += data[i * 4 + 1]; b += data[i * 4 + 2]; n++;
    }
  }
  return n ? [r / n, g / n, b / n] : [200, 200, 200];
}

/** Bleed edge RGB outward into transparent pixels so the 3D seam ring stays opaque. */
function bleedOpaqueCanvas(source, fallbackColor, passes = 6) {
  const w = source.width;
  const h = source.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);

  const frame = ctx.getImageData(0, 0, w, h);
  let cur = frame.data;
  let next = new Uint8ClampedArray(cur);

  for (let pass = 0; pass < passes; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (cur[idx + 3] >= 245) {
          next[idx] = cur[idx];
          next[idx + 1] = cur[idx + 1];
          next[idx + 2] = cur[idx + 2];
          next[idx + 3] = 255;
          continue;
        }
        let sr = 0, sg = 0, sb = 0, count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w || (dx === 0 && dy === 0)) continue;
            const nIdx = (yy * w + xx) * 4;
            if (cur[nIdx + 3] >= 245) {
              sr += cur[nIdx];
              sg += cur[nIdx + 1];
              sb += cur[nIdx + 2];
              count++;
            }
          }
        }
        if (count > 0) {
          next[idx] = Math.round(sr / count);
          next[idx + 1] = Math.round(sg / count);
          next[idx + 2] = Math.round(sb / count);
          next[idx + 3] = 255;
        } else {
          next[idx] = cur[idx];
          next[idx + 1] = cur[idx + 1];
          next[idx + 2] = cur[idx + 2];
          next[idx + 3] = 0;
        }
      }
    }
    const tmp = cur;
    cur = next;
    next = tmp;
  }

  const [fr, fg, fb] = fallbackColor.map((v) => Math.round(v));
  for (let i = 0; i < cur.length; i += 4) {
    if (cur[i + 3] < 255) {
      cur[i] = fr;
      cur[i + 1] = fg;
      cur[i + 2] = fb;
      cur[i + 3] = 255;
    }
  }
  frame.data.set(cur);
  ctx.putImageData(frame, 0, 0);
  return canvas;
}

/** Chamfer distance (in grid cells) from every inside cell to the outline. */
function distanceField(inside, cols, rows) {
  const dist = new Float32Array(cols * rows);
  for (let i = 0; i < dist.length; i++) dist[i] = inside[i] ? 1e9 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? 0 : dist[y * cols + x]);
  const D = Math.SQRT2;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (!dist[i]) continue;
      dist[i] = Math.min(dist[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + D, at(x + 1, y - 1) + D);
    }
  }
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = cols - 1; x >= 0; x--) {
      const i = y * cols + x;
      if (!dist[i]) continue;
      dist[i] = Math.min(dist[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + D, at(x - 1, y + 1) + D);
    }
  }
  return dist;
}

/* ---- Model -------------------------------------------------------------------- */
/**
 * Build a 3D garment from a photo. Returns a THREE.Group holding the front and
 * back surfaces, centred on the origin, `height` world units tall.
 */
export async function buildGarment(THREE, src, { cols = 170, height = 2.4, anisotropy = 1 } = {}) {
  const img = await loadImage(src);
  const keyed = keyedCanvas(img);
  const aspect = keyed.width / keyed.height;
  const rows = Math.max(24, Math.round(cols / aspect));
  const { inside, data } = sampleGrid(keyed, cols, rows);
  const dist = distanceField(inside, cols, rows);
  const color = perimeterColor(inside, dist, data);

  const cell = height / (rows - 1);
  const width = cell * (cols - 1);
  const roundness = Math.max(4, Math.min(cols, rows) * 0.22); // cells it takes to reach full depth
  const depth = roundness * cell * 0.72;

  // Vertices: every inside cell, plus a one-cell ring at z = 0 where front and back meet.
  const index = new Int32Array(cols * rows).fill(-1);
  const xs = [], ys = [], zs = [], us = [], vs = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      let ring = false;
      if (!inside[i]) {
        for (let dy = -1; dy <= 1 && !ring; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = c + dx, y = r + dy;
            if (x >= 0 && y >= 0 && x < cols && y < rows && inside[y * cols + x]) { ring = true; break; }
          }
        }
        if (!ring) continue;
      }
      const x = c * cell - width / 2;
      const y = height / 2 - r * cell;
      let z = 0;
      if (inside[i]) {
        const t = Math.min(1, dist[i] / roundness);
        z = depth * Math.pow(Math.sin(t * Math.PI * 0.5), 0.82); // smooth watertight dome
        z += Math.sin(x * 11 + y * 2.3) * Math.cos(y * 7.5 - x * 1.7) * 0.012 * t; // fabric ripple
      }
      index[i] = xs.length;
      xs.push(x); ys.push(y); zs.push(z);
      us.push(c / (cols - 1)); vs.push(1 - r / (rows - 1));
    }
  }

  // Triangles: walk each grid square; corners in counter-clockwise order a, c, d, b.
  const tris = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = index[r * cols + c];
      const b = index[r * cols + c + 1];
      const cc = index[(r + 1) * cols + c];
      const d = index[(r + 1) * cols + c + 1];
      const corners = [a, cc, d, b].filter((v) => v >= 0);
      if (corners.length === 4) tris.push(a, cc, b, b, cc, d);
      else if (corners.length === 3) tris.push(...corners);
    }
  }

  const count = xs.length;
  const makeSurface = (side) => {
    const pos = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const scale = side > 0 ? 1 : -0.92; // the back sits a touch flatter, like a real body
    for (let k = 0; k < count; k++) {
      pos[k * 3] = xs[k];
      pos[k * 3 + 1] = ys[k];
      pos[k * 3 + 2] = zs[k] * scale;
      uv[k * 2] = us[k];
      uv[k * 2 + 1] = vs[k];
    }
    const idx = new Uint32Array(tris.length);
    for (let t = 0; t < tris.length; t += 3) {
      idx[t] = tris[t];
      idx[t + 1] = side > 0 ? tris[t + 1] : tris[t + 2]; // flip winding so the back faces outward
      idx[t + 2] = side > 0 ? tris[t + 2] : tris[t + 1];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  };

  const frontCanvas = bleedOpaqueCanvas(keyed, color, 6);
  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = anisotropy;

  // Back: solid opaque fabric tone with a gentle vertical studio shade gradient.
  const backCanvas = document.createElement("canvas");
  backCanvas.width = keyed.width;
  backCanvas.height = keyed.height;
  const bctx = backCanvas.getContext("2d");
  const grad = bctx.createLinearGradient(0, 0, 0, backCanvas.height);
  const shade = (mul) => `rgb(${color.map((v) => Math.min(255, Math.max(0, Math.round(v * mul)))).join(", ")})`;
  grad.addColorStop(0, shade(1.03));
  grad.addColorStop(1, shade(0.9));
  bctx.fillStyle = grad;
  bctx.fillRect(0, 0, backCanvas.width, backCanvas.height);
  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = anisotropy;

  const front = new THREE.Mesh(
    makeSurface(1),
    new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.82, metalness: 0 })
  );
  front.name = "front";
  const back = new THREE.Mesh(
    makeSurface(-1),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.9, metalness: 0 })
  );
  back.name = "back";

  const group = new THREE.Group();
  group.add(front, back);
  group.userData = { width, height, depth };
  return group;
}

/* ---- Turntable stage ------------------------------------------------------------ */
function softShadowTexture(THREE) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Mount an interactive 3D stage inside `container`.
 * Options: autoSpin, float (gentle bob), zoomable (wheel zoom), fitPadding,
 * onInteract (called the first time the visitor drags).
 */
export async function createGarmentStage(container, options = {}) {
  const {
    autoSpin = true,
    float = false,
    zoomable = false,
    fitPadding = 1.16,
    spinSpeed = 0.42,
    startAngle = -0.35,
    onInteract = null,
  } = options;

  if (!supportsWebGL()) throw new Error("WebGL is not available");
  const THREE = await loadThree();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.className = "garment-canvas";
  canvas.setAttribute("aria-hidden", "true");
  container.append(canvas);

  const scene = new THREE.Scene();
  try {
    const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    pmrem.dispose();
  } catch {
    /* soft reflections are a bonus; the lights below are enough on their own */
  }

  // Studio lights: warm key, azure rims (the brand's "azure night" glow).
  scene.add(new THREE.HemisphereLight(0xe4effa, 0x071428, 0.9));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.1);
  key.position.set(2.5, 3, 4);
  const rim = new THREE.DirectionalLight(0x4a97e6, 3);
  rim.position.set(-3, 1.5, -3);
  const rim2 = new THREE.DirectionalLight(0x8dbcea, 1.3);
  rim2.position.set(3.5, 0.5, -2);
  scene.add(key, rim, rim2);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const pivot = new THREE.Group();
  scene.add(pivot);

  // Turntable: a soft contact shadow and two glowing rings.
  const floor = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.MeshBasicMaterial({ map: softShadowTexture(THREE), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  const ringMat = (color, opacity) =>
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
  const ringOuter = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.08, 96), ringMat(0x4a97e6, 0.55));
  const ringInner = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.715, 96), ringMat(0x8dbcea, 0.3));
  ringOuter.rotation.x = ringInner.rotation.x = -Math.PI / 2;
  floor.add(shadow, ringOuter, ringInner);
  scene.add(floor);

  // View state: targets ease toward actual values every frame.
  const view = { rotY: startAngle, rotX: 0.05, zoom: 1, tRotY: startAngle, tRotX: 0.05, tZoom: 1 };
  let spin = autoSpin;
  let current = null;
  let intro = 1;
  let baseDist = 6;

  function fit() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const { width = 2, height = 2.4, depth = 0.3 } = current?.userData ?? {};
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distH = ((height / 2) * fitPadding) / tanHalf;
    const distW = ((Math.max(width, depth * 2) / 2) * fitPadding) / (tanHalf * camera.aspect);
    baseDist = Math.max(distH, distW) + depth;
    floor.position.y = -height / 2 - 0.08;
  }

  const resizeObserver = new ResizeObserver(() => { fit(); kick(); });
  resizeObserver.observe(container);

  // Drag to orbit. Vertical page scrolling still works where CSS allows pan-y.
  let dragging = false, lastX = 0, lastY = 0, interacted = false;
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    if (!interacted) { interacted = true; onInteract?.(); }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    view.tRotY += (e.clientX - lastX) * 0.01;
    view.tRotX = clamp(view.tRotX + (e.clientY - lastY) * 0.006, -0.6, 0.6);
    lastX = e.clientX;
    lastY = e.clientY;
  });
  const stopDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  if (zoomable) {
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      view.tZoom = clamp(view.tZoom + e.deltaY * 0.0012, 0.55, 1.6);
    }, { passive: false });
  }

  // Render only while the stage is on screen and the tab is visible.
  let visible = true, active = true, raf = 0, last = 0;
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); });
  io.observe(container);
  document.addEventListener("visibilitychange", kick);

  function kick() {
    if (raf || !visible || !active || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = 0;
    if (!visible || !active || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const still = reducedMotion();

    if (spin && !dragging && !still) view.tRotY += dt * spinSpeed;
    const k = 1 - Math.exp(-dt * 9);
    view.rotY += (view.tRotY - view.rotY) * k;
    view.rotX += (view.tRotX - view.rotX) * k;
    view.zoom += (view.tZoom - view.zoom) * k;
    pivot.rotation.set(view.rotX, view.rotY, 0);
    pivot.position.y = float && !still ? Math.sin(now / 900) * 0.05 : 0;

    // A new garment swings in: a quick spin and settle.
    if (current && intro < 1) {
      intro = still ? 1 : Math.min(1, intro + dt * 2.2);
      const e = 1 - Math.pow(1 - intro, 3);
      current.scale.setScalar(0.82 + 0.18 * e);
      current.rotation.y = (1 - e) * -1.4;
    }

    camera.position.set(0, 0.08, baseDist * view.zoom);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  const cache = new Map(); // src -> Promise<Group>
  let token = 0;

  async function setGarment(src) {
    const mine = ++token;
    if (!cache.has(src)) {
      const build = buildGarment(THREE, src, { anisotropy: renderer.capabilities.getMaxAnisotropy() });
      build.catch(() => cache.delete(src));
      cache.set(src, build);
    }
    const model = await cache.get(src);
    if (mine !== token) return false; // a newer request won
    if (current) pivot.remove(current);
    current = model;
    current.scale.setScalar(1);
    current.rotation.set(0, 0, 0);
    pivot.add(current);
    intro = 0;
    fit();
    kick();
    return true;
  }

  async function exportGLB(filename = "azurefit-garment") {
    if (!current) return;
    const { GLTFExporter } = await import("three/addons/exporters/GLTFExporter.js");
    const out = new THREE.Group();
    out.name = filename;
    current.children.forEach((mesh) => out.add(mesh.clone()));
    const result = await new GLTFExporter().parseAsync(out, { binary: true });
    const url = URL.createObjectURL(new Blob([result], { type: "model/gltf-binary" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.glb`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  fit();
  kick();

  return {
    setGarment,
    exportGLB,
    get spinning() { return spin; },
    setSpin(on) { spin = on; kick(); },
    nudge(dx, dy = 0) { view.tRotY += dx; view.tRotX = clamp(view.tRotX + dy, -0.6, 0.6); kick(); },
    zoomBy(delta) { view.tZoom = clamp(view.tZoom + delta, 0.55, 1.6); kick(); },
    reset() {
      const turns = Math.round((view.rotY - startAngle) / (Math.PI * 2));
      view.tRotY = startAngle + turns * Math.PI * 2;
      view.tRotX = 0.05;
      view.tZoom = 1;
      kick();
    },
    setActive(on) { active = on; if (on) { fit(); kick(); } },
  };
}
