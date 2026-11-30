/**
 * SMOOTHIE THERAPY — Custom Interactive 3D Malibu Mango Studio Engine
 * Renders a fluted crystal glass filled with golden mango-coconut swirled smoothie,
 * a tropical yellow floral cocktail umbrella, and dynamically animated boosters & toppings.
 */
(function () {
  'use strict';

  const SURFACE_Y = 0.76;
  const GLASS_BOTTOM_Y = -1.16;
  const GLASS_TOP_Y = 1.04;
  const INNER_RADIUS_TOP = 0.885;
  const INNER_RADIUS_BOTTOM = 0.805;

  // Deterministic pseudo-random helper for crisp organic placement
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Matches the slight organic swirl dome on the smoothie top surface
  function smoothieSurfaceHeight(x, z) {
    const r = Math.sqrt(x * x + z * z);
    const normR = Math.min(1, r / INNER_RADIUS_TOP);
    const angle = Math.atan2(z, x);
    const dome = (1 - normR * normR) * 0.042;
    const ripple = Math.sin(angle * 3 - normR * 7.5) * 0.011 * (1 - normR * 0.45);
    const meniscus = normR > 0.82 ? Math.pow((normR - 0.82) / 0.18, 2) * 0.022 : 0;
    return SURFACE_Y + dome + ripple + meniscus;
  }

  // ==========================================================
  // PROCEDURAL TEXTURE GENERATORS
  // ==========================================================

  function createMangoSwirlSideTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Rich ripe Alphonso mango golden gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    baseGrad.addColorStop(0.0, '#f8be14');
    baseGrad.addColorStop(0.25, '#eea009');
    baseGrad.addColorStop(0.7, '#df8806');
    baseGrad.addColorStop(1.0, '#c66d04');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle organic pulp mottling
    const rand = seededRandom(42);
    for (let i = 0; i < 650; i++) {
      const x = rand() * canvas.width;
      const y = rand() * canvas.height;
      const rx = 6 + rand() * 34;
      const ry = 4 + rand() * 16;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 224, 92, 0.09)' : 'rgba(180, 83, 9, 0.08)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Creamy white coconut milk swirls pressed against glass (matching reference photo!)
    function drawSwirlBand(yBase, amplitude, thickness, alpha, phase) {
      ctx.save();
      for (let pass = 0; pass < 3; pass++) {
        ctx.beginPath();
        const step = 16;
        for (let x = -step; x <= canvas.width + step; x += step) {
          const t = (x / canvas.width) * Math.PI * 2;
          const wave =
            Math.sin(t * 2 + phase) * amplitude +
            Math.cos(t * 3 - phase * 1.4) * (amplitude * 0.45);
          const y = yBase + wave + (pass - 1) * (thickness * 0.25);
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(255, 250, 236, ${alpha * (pass === 1 ? 1 : 0.45)})`;
        ctx.lineWidth = thickness * (pass === 1 ? 1 : 1.7);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.filter = pass === 1 ? 'blur(5px)' : 'blur(12px)';
        ctx.stroke();
      }
      ctx.restore();
    }

    // Upper rim coconut foam ribbon
    drawSwirlBand(62, 24, 24, 0.52, 0.6);
    // Mid-glass creamy coconut cloud streaks (signature look from photo)
    drawSwirlBand(175, 42, 42, 0.48, 2.1);
    drawSwirlBand(305, 36, 48, 0.42, 4.4);
    drawSwirlBand(405, 26, 28, 0.3, 1.2);

    // Organic creamy coconut cloud blotches (seamless wrap across x = 0 / 1024)
    ctx.save();
    ctx.filter = 'blur(8px)';
    for (let i = 0; i < 28; i++) {
      const cx = rand() * canvas.width;
      const cy = 50 + rand() * 380;
      const rw = 26 + rand() * 68;
      const rh = 12 + rand() * 34;
      const rot = (rand() - 0.5) * 0.65;
      const alpha = 0.16 + rand() * 0.26;
      ctx.fillStyle = `rgba(255, 249, 235, ${alpha})`;
      for (let wrap = -1; wrap <= 1; wrap++) {
        ctx.beginPath();
        ctx.ellipse(cx + wrap * canvas.width, cy, rw, rh, rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Fine natural mango-pineapple fiber flecks
    for (let i = 0; i < 420; i++) {
      const x = rand() * canvas.width;
      const y = rand() * canvas.height;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(146, 64, 14, 0.22)' : 'rgba(255, 247, 200, 0.26)';
      ctx.fillRect(x, y, 1.5 + rand() * 2, 1.5 + rand() * 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMangoTopTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const cx = 256;
    const cy = 256;

    const grad = ctx.createRadialGradient(cx - 24, cy - 20, 14, cx, cy, 256);
    grad.addColorStop(0.0, '#ffd43b');
    grad.addColorStop(0.55, '#f5a60a');
    grad.addColorStop(0.88, '#e38d04');
    grad.addColorStop(1.0, '#c97403');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Velvety spiral blender swirl lines
    ctx.save();
    ctx.translate(cx, cy);
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      for (let t = 0; t < 1; t += 0.012) {
        const a = arm * ((Math.PI * 2) / 3) + t * Math.PI * 3.1;
        const r = 14 + t * 225;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(255, 246, 205, 0.32)' : 'rgba(255, 251, 235, 0.22)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.filter = 'blur(6px)';
      ctx.stroke();
    }
    ctx.restore();

    // Subtle organic pulp specks
    const rand = seededRandom(108);
    for (let i = 0; i < 320; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 245;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 236, 153, 0.35)' : 'rgba(180, 83, 9, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, 1 + rand() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createUmbrellaCanopyTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const cx = 256;
    const cy = 256;

    // Bright tropical yellow cocktail-umbrella paper
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 256);
    bg.addColorStop(0.0, '#f8e64d');
    bg.addColorStop(0.65, '#f0d834');
    bg.addColorStop(1.0, '#dfc323');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle paper grain
    const rand = seededRandom(77);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(161, 130, 12, 0.06)';
      ctx.fillRect(rand() * 512, rand() * 512, 3, 1.5);
    }

    // Green tropical palm fronds & red hibiscus blooms (faithful to user's photo!)
    const motifCount = 6;
    for (let i = 0; i < motifCount; i++) {
      const angle = (i / motifCount) * Math.PI * 2 + 0.25;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Emerald green palm / hibiscus leaves
      ctx.fillStyle = '#2f8538';
      for (let l = -1; l <= 1; l += 2) {
        ctx.save();
        ctx.translate(l * 24, -142);
        ctx.rotate(l * 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#65a30d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, 34);
        ctx.stroke();
        ctx.restore();
      }

      // Secondary small green fronds near outer scalloped border
      ctx.fillStyle = '#3b9b42';
      ctx.beginPath();
      ctx.ellipse(-52, -186, 12, 30, -0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(50, -184, 11, 28, 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Crimson-red tropical floral bloom
      const fx = 0;
      const fy = -126;
      ctx.fillStyle = '#c81e2b';
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          fx + Math.cos(pa) * 18,
          fy + Math.sin(pa) * 18,
          17,
          11,
          pa,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      // Yellow stamen center
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(fx, fy, 6, 0, Math.PI * 2);
      ctx.fill();

      // Small red accent bud near rim
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(36, -198, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-32, -206, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 12 crisp radial umbrella rib creases
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 256, Math.sin(a) * 256);
      ctx.strokeStyle = 'rgba(133, 98, 8, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createStrawberrySliceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const cx = 128;
    const cy = 124;

    // Deep ruby outer rim -> vibrant red flesh -> creamy pink heart starburst
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 122);
    grad.addColorStop(0.0, '#fff1f2');
    grad.addColorStop(0.28, '#fda4af');
    grad.addColorStop(0.55, '#fb7185');
    grad.addColorStop(0.78, '#e11d48');
    grad.addColorStop(1.0, '#9f1239');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Delicate radial flesh vascular lines
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
      ctx.strokeStyle = 'rgba(255, 228, 230, 0.45)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    // Tiny golden-yellow seeds near outer edge
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const sx = Math.cos(a) * 104;
      const sy = Math.sin(a) * 104;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.2, 1.8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBananaSliceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const cx = 128;
    const cy = 128;

    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 126);
    grad.addColorStop(0.0, '#fef9c3');
    grad.addColorStop(0.62, '#fef08a');
    grad.addColorStop(0.88, '#facc15');
    grad.addColorStop(1.0, '#eab308');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Classic 3-lobed banana inner core pattern
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -34, 16, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 251, 235, 0.55)';
      ctx.fill();

      // Tiny authentic brown-amber seed flecks
      ctx.fillStyle = 'rgba(120, 53, 15, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-5, -34, 2.6, 1.6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(5, -24, 2.2, 1.4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createContactShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const cx = 128;
    const cy = 128;

    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 122);
    grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(0.75, 'rgba(245, 158, 11, 0.14)'); // subtle golden glass caustic glow
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  // ==========================================================
  // CUSTOM 3D GEOMETRY BUILDERS
  // ==========================================================

  // Fluted / ribbed crystal rocks tumbler geometry matching the photo
  function createFlutedGlassGeometry() {
    const flutes = 22;
    const radialSegs = flutes * 8;
    const heightSegs = 28;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iy = 0; iy <= heightSegs; iy++) {
      const v = iy / heightSegs; // 0 = bottom, 1 = top
      const y = GLASS_BOTTOM_Y + v * (GLASS_TOP_Y - GLASS_BOTTOM_Y);

      // Base taper: stout rocks tumbler silhouette
      let baseR = 0.935 + v * 0.085;
      // Subtle bevel chamfer at very bottom foot
      if (v < 0.08) {
        const t = v / 0.08;
        baseR -= (1 - t) * (1 - t) * 0.055;
      }

      // Fluting strength: strong crisp ribs along body, smoothly blending into round rim & foot
      let fluteMask = 1.0;
      if (v < 0.1) fluteMask = v / 0.1;
      else if (v > 0.89) fluteMask = (1 - v) / 0.11;
      fluteMask = Math.max(0, Math.min(1, fluteMask));
      fluteMask = fluteMask * fluteMask * (3 - 2 * fluteMask); // smoothstep

      const fluteAmp = 0.032 * fluteMask;

      for (let ix = 0; ix <= radialSegs; ix++) {
        const u = ix / radialSegs;
        const theta = u * Math.PI * 2;
        // Faceted flute profile: crisp flat-ish concave grooves + bright rounded ridges
        const rawWave = Math.cos(theta * flutes);
        const shapedFlute = Math.sign(rawWave) * Math.pow(Math.abs(rawWave), 0.72);
        const r = baseR + shapedFlute * fluteAmp;

        positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
        uvs.push(u, v);
      }
    }

    const row = radialSegs + 1;
    for (let iy = 0; iy < heightSegs; iy++) {
      for (let ix = 0; ix < radialSegs; ix++) {
        const a = iy * row + ix;
        const b = a + 1;
        const c = (iy + 1) * row + ix;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Smooth velvety smoothie top cap matching smoothieSurfaceHeight()
  function createSmoothieTopGeometry() {
    const radialSegs = 64;
    const rings = 18;
    const positions = [];
    const uvs = [];
    const indices = [];

    // Center vertex
    positions.push(0, smoothieSurfaceHeight(0, 0), 0);
    uvs.push(0.5, 0.5);

    for (let ir = 1; ir <= rings; ir++) {
      const frac = ir / rings;
      const r = frac * INNER_RADIUS_TOP;
      for (let ia = 0; ia <= radialSegs; ia++) {
        const theta = (ia / radialSegs) * Math.PI * 2;
        const x = Math.cos(theta) * r;
        const z = Math.sin(theta) * r;
        const y = smoothieSurfaceHeight(x, z);
        positions.push(x, y, z);
        uvs.push(0.5 + (x / (INNER_RADIUS_TOP * 2)), 0.5 + (z / (INNER_RADIUS_TOP * 2)));
      }
    }

    const stride = radialSegs + 1;
    // Inner fan
    for (let ia = 0; ia < radialSegs; ia++) {
      indices.push(0, 1 + ia + 1, 1 + ia);
    }
    // Outer rings
    for (let ir = 1; ir < rings; ir++) {
      const startA = 1 + (ir - 1) * stride;
      const startB = 1 + ir * stride;
      for (let ia = 0; ia < radialSegs; ia++) {
        const a = startA + ia;
        const b = startA + ia + 1;
        const c = startB + ia;
        const d = startB + ia + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // 12-panel scalloped yellow paper tropical cocktail umbrella canopy
  function createUmbrellaCanopyGeometry() {
    const ribs = 12;
    const segsPerRib = 5;
    const radialSegs = ribs * segsPerRib;
    const rings = 10;
    const maxR = 0.86;
    const coneDrop = 0.25;

    const positions = [];
    const uvs = [];
    const indices = [];

    positions.push(0, 0.03, 0);
    uvs.push(0.5, 0.5);

    for (let ir = 1; ir <= rings; ir++) {
      const t = ir / rings;
      for (let ia = 0; ia <= radialSegs; ia++) {
        const u = ia / radialSegs;
        const theta = u * Math.PI * 2;
        const ribPhase = Math.abs(Math.sin(theta * (ribs / 2))); // 0 at ribs, 1 mid-panel
        const scallop = 1 - 0.045 * t * (1 - ribPhase);
        const r = t * maxR * scallop;
        // Slight pagoda arch + delicate pleated sag between ribs
        const y = 0.03 - Math.pow(t, 1.25) * coneDrop - ribPhase * 0.016 * t;

        positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
        uvs.push(0.5 + (Math.cos(theta) * t) * 0.49, 0.5 + (Math.sin(theta) * t) * 0.49);
      }
    }

    const stride = radialSegs + 1;
    for (let ia = 0; ia < radialSegs; ia++) {
      indices.push(0, 1 + ia + 1, 1 + ia);
    }
    for (let ir = 1; ir < rings; ir++) {
      const startA = 1 + (ir - 1) * stride;
      const startB = 1 + ir * stride;
      for (let ia = 0; ia < radialSegs; ia++) {
        const a = startA + ia;
        const b = startA + ia + 1;
        const c = startB + ia;
        const d = startB + ia + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Sculpted heart-shaped strawberry slice geometry
  function createStrawberrySliceGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.22);
    shape.bezierCurveTo(0.16, -0.14, 0.24, 0.04, 0.17, 0.16);
    shape.bezierCurveTo(0.11, 0.24, 0.02, 0.21, 0, 0.14);
    shape.bezierCurveTo(-0.02, 0.21, -0.11, 0.24, -0.17, 0.16);
    shape.bezierCurveTo(-0.24, 0.04, -0.16, -0.14, 0, -0.22);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014
    });

    geo.center();
    // Normalize planar UVs to [0,1] for the strawberry slice texture
    const pos = geo.attributes.position;
    const uvs = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uvs.push((x + 0.24) / 0.48, (y + 0.24) / 0.48);
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.rotateX(-Math.PI / 2); // Lay flat horizontally
    geo.computeVertexNormals();
    return geo;
  }

  // Organic multi-faceted granola cluster nugget
  function createGranolaClusterGeometry(seed, radius) {
    const geo = new THREE.DodecahedronGeometry(radius, 1);
    const pos = geo.attributes.position;
    const rand = seededRandom(seed);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const noise = 0.76 + rand() * 0.44;
      v.x *= noise * 1.15;
      v.y *= noise * 0.72; // Slightly flatter like crunchy baked oat clusters
      v.z *= noise * 1.05;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Smooth tapered ribbon along a 3D curve (for glossy honey drizzle & creamy milk swirls)
  function createTaperedDrizzleGeometry(points, maxRadius, tubularSegs, radialSegs) {
    const curve = new THREE.CatmullRomCurve3(points);
    const frames = curve.computeFrenetFrames(tubularSegs, false);
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const v = new THREE.Vector3();

    for (let i = 0; i <= tubularSegs; i++) {
      const u = i / tubularSegs;
      curve.getPointAt(u, p);
      const N = frames.normals[i];
      const B = frames.binormals[i];
      // Taper cleanly to pointed tips at start & end
      const taper = Math.sin(Math.min(1, u * 6.5) * (Math.PI / 2)) *
                    Math.sin(Math.min(1, (1 - u) * 6.5) * (Math.PI / 2));
      const r = Math.max(0.004, maxRadius * (0.28 + 0.72 * taper));

      for (let j = 0; j <= radialSegs; j++) {
        const theta = (j / radialSegs) * Math.PI * 2;
        const sin = Math.sin(theta);
        const cos = -Math.cos(theta);
        n.x = cos * N.x + sin * B.x;
        n.y = cos * N.y + sin * B.y;
        n.z = cos * N.z + sin * B.z;
        n.normalize();

        // Flatten bottom slightly so drizzle hugs the smoothie surface organically
        v.x = p.x + r * n.x;
        v.y = p.y + r * n.y * 0.68;
        v.z = p.z + r * n.z;

        positions.push(v.x, v.y, v.z);
        normals.push(n.x, n.y, n.z);
        uvs.push(u, j / radialSegs);
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < tubularSegs; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  // Procedural studio lightbox environment map for crisp crystal glass highlights
  function buildStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x16120e);

    // Overhead warm studio softbox
    const topPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff8e7, side: THREE.DoubleSide })
    );
    topPanel.position.set(0, 8, 0);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    // Front-right bright vertical strip light (catches the vertical glass flutes!)
    const rightStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    rightStrip.position.set(7.5, 2, 5.5);
    rightStrip.lookAt(0, 0, 0);
    envScene.add(rightStrip);

    // Back-left golden warm rim reflector
    const leftStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 11),
      new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide })
    );
    leftStrip.position.set(-7.5, 2.5, -3.5);
    leftStrip.lookAt(0, 0, 0);
    envScene.add(leftStrip);

    // Soft cool fill card on front-left
    const coolStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 9),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, side: THREE.DoubleSide })
    );
    coolStrip.position.set(-6, 1.5, 6);
    coolStrip.lookAt(0, 0, 0);
    envScene.add(coolStrip);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT;
  }

  // ==========================================================
  // MAIN 3D STUDIO CONTROLLER
  // ==========================================================

  const Malibu3DStudio = {
    mounted: false,
    container: null,
    renderer: null,
    scene: null,
    camera: null,
    envRT: null,
    rafId: null,
    resizeObserver: null,
    clock: null,

    // Interactive orbit state
    yaw: 0.42,
    targetYaw: 0.42,
    pitch: 0.56,       // ~32 deg elevated editorial angle
    targetPitch: 0.56,
    radius: 5.25,
    targetRadius: 5.25,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    idleResumeAt: 0,
    viewMode: 'hero', // 'hero' | 'top'

    // Scene groups
    drinkGroup: null,
    umbrellaGroup: null,
    boosterGroups: {},
    toppingGroups: {},
    animatedItems: [],
    milkWallVeil: null,

    // Active ingredients state
    activeBooster: null,
    activeToppings: new Set(),

    isAvailable() {
      return typeof window.THREE !== 'undefined';
    },

    mount(container, initialState) {
      if (!container || !this.isAvailable()) return false;

      // If already mounted in the same container, just sync ingredients seamlessly!
      if (this.mounted && this.container === container && container.querySelector('.malibu-3d-canvas-wrap')) {
        this.updateIngredients(initialState);
        return true;
      }

      this.unmount();
      this.container = container;
      this.animatedItems = [];
      this.boosterGroups = {};
      this.toppingGroups = {};
      this.activeBooster = null;
      this.activeToppings = new Set();

      // Build clean wrapper + minimal angle toggle inside stage box
      container.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'malibu-3d-canvas-wrap';

      const controlsBar = document.createElement('div');
      controlsBar.className = 'malibu-3d-view-bar';
      controlsBar.setAttribute('data-active-index', '0');
      controlsBar.innerHTML = `
        <span class="malibu-view-thumb" aria-hidden="true"></span>
        <button type="button" class="malibu-view-pill active" data-view="hero" data-index="0" title="Sudut 3/4 Gelas">Gelas</button>
        <button type="button" class="malibu-view-pill" data-view="top" data-index="1" title="Lihat Topping dari Atas">Atas</button>
      `;

      wrap.appendChild(controlsBar);
      container.appendChild(wrap);

      // View toggle buttons with smooth gliding pill thumb
      controlsBar.querySelectorAll('.malibu-view-pill').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const mode = btn.getAttribute('data-view');
          const idx = btn.getAttribute('data-index') || '0';
          controlsBar.setAttribute('data-active-index', idx);
          this.setViewMode(mode);
          controlsBar.querySelectorAll('.malibu-view-pill').forEach((b) =>
            b.classList.toggle('active', b === btn)
          );
        });
      });

      const width = Math.max(240, container.clientWidth || 340);
      const height = Math.max(220, container.clientHeight || 290);

      // WebGL Renderer
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (err) {
        console.warn('WebGL unavailable for Malibu 3D Studio:', err);
        return false;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.domElement.className = 'malibu-3d-canvas';
      renderer.domElement.setAttribute('aria-label', 'Model 3D Interaktif Malibu Mango Smoothie');
      wrap.insertBefore(renderer.domElement, controlsBar);

      this.renderer = renderer;
      this.scene = new THREE.Scene();
      this.clock = new THREE.Clock();

      // Environment map for crystal glass highlights
      this.envRT = buildStudioEnvironment(renderer);
      this.scene.environment = this.envRT.texture;

      // Camera (editorial macro lens)
      this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);

      // Studio 3-point + warm mango bounce lighting
      const hemi = new THREE.HemisphereLight(0xfffaf0, 0x261d14, 0.9);
      this.scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
      keyLight.position.set(4.5, 7.2, 5.2);
      this.scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
      rimLight.position.set(-5.0, 4.5, -4.5);
      this.scene.add(rimLight);

      const mangoBounce = new THREE.PointLight(0xf59e0b, 0.72, 10);
      mangoBounce.position.set(1.5, -1.1, 2.6);
      this.scene.add(mangoBounce);

      // Build the Malibu Mango 3D assembly
      this.drinkGroup = new THREE.Group();
      this.drinkGroup.position.y = -0.06;
      this.scene.add(this.drinkGroup);

      this._buildPedestalShadow();
      this._buildSmoothieLiquid();
      this._buildFlutedGlass();
      this._buildTropicalUmbrella();
      this._buildBoosters();
      this._buildToppings();

      // Bind interactive orbit drag
      this._bindInteractions(wrap);

      // Observe container resize
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this._handleResize());
        this.resizeObserver.observe(container);
      }

      this.mounted = true;
      this.viewMode = 'hero';
      this.yaw = 0.42;
      this.targetYaw = 0.42;
      this.pitch = 0.56;
      this.targetPitch = 0.56;
      this.radius = 5.25;
      this.targetRadius = 5.25;

      // Apply initial toppings & booster cleanly (instant settle on initial open)
      this.updateIngredients(initialState, true);

      // Start render loop
      this._animate();
      return true;
    },

    setViewMode(mode) {
      this.viewMode = mode;
      if (mode === 'top') {
        this.targetPitch = 1.16; // Looking cleanly into the smoothie top & toppings
        this.targetRadius = 4.65;
      } else {
        this.targetPitch = 0.56; // Classic 3/4 fluted glass + umbrella + top glimpse
        this.targetRadius = 5.25;
      }
      this.idleResumeAt = performance.now() + 2500;
    },

    _buildPedestalShadow() {
      const shadowMat = new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(),
        transparent: true,
        depthWrite: false
      });
      const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), shadowMat);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = GLASS_BOTTOM_Y - 0.015;
      this.drinkGroup.add(shadowDisc);
    },

    _buildSmoothieLiquid() {
      const liquidHeight = SURFACE_Y - (GLASS_BOTTOM_Y + 0.30);
      const liquidMidY = GLASS_BOTTOM_Y + 0.30 + liquidHeight / 2;

      // Thick mango-coconut smoothie core body
      const sideGeo = new THREE.CylinderGeometry(
        INNER_RADIUS_TOP,
        INNER_RADIUS_BOTTOM,
        liquidHeight,
        56,
        1,
        true
      );
      const sideMat = new THREE.MeshStandardMaterial({
        map: createMangoSwirlSideTexture(),
        roughness: 0.38,
        metalness: 0.02
      });
      const sideMesh = new THREE.Mesh(sideGeo, sideMat);
      sideMesh.position.y = liquidMidY;
      this.drinkGroup.add(sideMesh);

      // Bottom cap of liquid inside thick crystal base
      const botCap = new THREE.Mesh(
        new THREE.CircleGeometry(INNER_RADIUS_BOTTOM, 48),
        new THREE.MeshStandardMaterial({ color: 0xc26904, roughness: 0.45 })
      );
      botCap.rotation.x = Math.PI / 2;
      botCap.position.y = GLASS_BOTTOM_Y + 0.30;
      this.drinkGroup.add(botCap);

      // Extra creamy fresh-milk wall cascade veil (fades in when 'fresh-milk' booster is chosen!)
      const veilGeo = new THREE.CylinderGeometry(
        INNER_RADIUS_TOP + 0.005,
        INNER_RADIUS_BOTTOM + 0.005,
        liquidHeight * 0.92,
        48,
        1,
        true
      );
      const veilCanvas = document.createElement('canvas');
      veilCanvas.width = 512;
      veilCanvas.height = 256;
      const vctx = veilCanvas.getContext('2d');
      vctx.clearRect(0, 0, 512, 256);
      vctx.filter = 'blur(8px)';
      vctx.strokeStyle = 'rgba(255, 253, 245, 0.85)';
      vctx.lineWidth = 28;
      vctx.beginPath();
      for (let x = -16; x <= 528; x += 16) {
        const t = (x / 512) * Math.PI * 2;
        const y = 70 + Math.sin(t * 2 + 1.0) * 34 + Math.cos(t * 3) * 18;
        if (x === -16) vctx.moveTo(x, y);
        else vctx.lineTo(x, y);
      }
      vctx.stroke();
      vctx.lineWidth = 22;
      vctx.beginPath();
      for (let x = -16; x <= 528; x += 16) {
        const t = (x / 512) * Math.PI * 2;
        const y = 165 + Math.cos(t * 2 - 0.5) * 32;
        if (x === -16) vctx.moveTo(x, y);
        else vctx.lineTo(x, y);
      }
      vctx.stroke();
      const veilTex = new THREE.CanvasTexture(veilCanvas);
      veilTex.wrapS = THREE.RepeatWrapping;

      this.milkWallVeil = new THREE.Mesh(
        veilGeo,
        new THREE.MeshStandardMaterial({
          map: veilTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          roughness: 0.35
        })
      );
      this.milkWallVeil.position.y = liquidMidY + 0.04;
      this.drinkGroup.add(this.milkWallVeil);

      // Velvety sculpted top smoothie surface
      const topGeo = createSmoothieTopGeometry();
      const topMat = new THREE.MeshPhysicalMaterial({
        map: createMangoTopTexture(),
        roughness: 0.32,
        metalness: 0.0,
        clearcoat: 0.38,
        clearcoatRoughness: 0.28
      });
      const topMesh = new THREE.Mesh(topGeo, topMat);
      this.drinkGroup.add(topMesh);
    },

    _buildFlutedGlass() {
      // Thick crystal base puck (replicates the heavy optical glass bottom in the photo)
      const basePuckGeo = new THREE.CylinderGeometry(0.92, 0.875, 0.30, 22);
      const basePuckMat = new THREE.MeshPhysicalMaterial({
        color: 0xf7ebd2,
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.8,
        depthWrite: false
      });
      const basePuck = new THREE.Mesh(basePuckGeo, basePuckMat);
      basePuck.position.y = GLASS_BOTTOM_Y + 0.15;
      basePuck.renderOrder = 2;
      this.drinkGroup.add(basePuck);

      // Outer fluted / ribbed glass wall
      const flutedGeo = createFlutedGlassGeometry();
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.06,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 1.0,
        envMapIntensity: 1.9,
        depthWrite: false
      });
      const flutedWall = new THREE.Mesh(flutedGeo, glassMat);
      flutedWall.renderOrder = 4;
      this.drinkGroup.add(flutedWall);

      // Subtle inner glass wall sheen above the smoothie line
      const innerRimWallGeo = new THREE.CylinderGeometry(0.925, 0.905, GLASS_TOP_Y - SURFACE_Y + 0.04, 48, 1, true);
      const innerRimWallMat = new THREE.MeshPhysicalMaterial({
        color: 0xfff8ea,
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        clearcoat: 0.9,
        side: THREE.BackSide,
        depthWrite: false
      });
      const innerRimWall = new THREE.Mesh(innerRimWallGeo, innerRimWallMat);
      innerRimWall.position.y = (GLASS_TOP_Y + SURFACE_Y) / 2 - 0.01;
      innerRimWall.renderOrder = 3;
      this.drinkGroup.add(innerRimWall);

      // Smooth rounded top glass lip catching crisp specular rim gleam
      const rimGeo = new THREE.TorusGeometry(0.972, 0.048, 18, 72);
      const rimMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.44,
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 2.1,
        depthWrite: false
      });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = GLASS_TOP_Y - 0.005;
      rim.renderOrder = 5;
      this.drinkGroup.add(rim);

      // Subtle chilled condensation droplets clinging to the outer flutes
      const dropGeo = new THREE.SphereGeometry(0.018, 8, 8);
      dropGeo.scale(1.0, 1.35, 0.55);
      const dropMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.58,
        roughness: 0.04,
        clearcoat: 1.0,
        envMapIntensity: 1.8,
        depthWrite: false
      });
      const dropCount = 34;
      const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
      const dummy = new THREE.Object3D();
      const rand = seededRandom(303);
      for (let i = 0; i < dropCount; i++) {
        const theta = rand() * Math.PI * 2;
        const v = 0.16 + rand() * 0.68;
        const y = GLASS_BOTTOM_Y + v * (GLASS_TOP_Y - GLASS_BOTTOM_Y);
        const r = 0.96 + v * 0.085;
        const s = 0.55 + rand() * 0.95;
        dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
        dummy.lookAt(Math.cos(theta) * (r + 1), y, Math.sin(theta) * (r + 1));
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        drops.setMatrixAt(i, dummy.matrix);
      }
      drops.renderOrder = 6;
      this.drinkGroup.add(drops);
    },

    _buildTropicalUmbrella() {
      // Positioned cleanly on the right-back rim, tilted jauntily like the photo
      const group = new THREE.Group();
      group.position.set(0.56, SURFACE_Y - 0.02, -0.22);
      group.rotation.z = -0.44;
      group.rotation.x = -0.14;
      group.rotation.y = 0.25;

      // Wooden bamboo cocktail stick dipping into smoothie
      const woodMat = new THREE.MeshStandardMaterial({
        color: 0xd6b07c,
        roughness: 0.72,
        metalness: 0.0
      });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.019, 1.55, 10), woodMat);
      stem.position.y = 0.22;
      group.add(stem);

      // Small wooden slider collar underneath canopy
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 10), woodMat);
      collar.position.y = 0.66;
      group.add(collar);

      // 12 delicate wooden inner struts supporting the canopy
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 6), woodMat);
        rib.position.set(Math.cos(a) * 0.23, 0.74, Math.sin(a) * 0.23);
        rib.rotation.z = -Math.cos(a) * 1.15;
        rib.rotation.x = Math.sin(a) * 1.15;
        group.add(rib);
      }

      // 12-panel scalloped yellow floral paper canopy
      const canopyGeo = createUmbrellaCanopyGeometry();
      const canopyMat = new THREE.MeshStandardMaterial({
        map: createUmbrellaCanopyTexture(),
        roughness: 0.68,
        metalness: 0.0,
        emissive: new THREE.Color(0x524002),
        emissiveIntensity: 0.16,
        side: THREE.DoubleSide
      });
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.y = 0.94;
      group.add(canopy);

      // Iconic white finial tip at apex (from user's photo!)
      const tipMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.55
      });
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), tipMat);
      tip.scale.set(0.85, 1.45, 0.85);
      tip.position.y = 1.03;
      group.add(tip);

      this.umbrellaGroup = group;
      this.drinkGroup.add(group);
    },

    // ==========================================================
    // DYNAMIC BOOSTERS (Fresh Milk Swirl & Pure Honey Drizzle)
    // ==========================================================
    _buildBoosters() {
      // 1. FRESH MILK CREAMY SWIRL
      const milkGroup = new THREE.Group();
      const milkMat = new THREE.MeshPhysicalMaterial({
        color: 0xfffdf8,
        roughness: 0.18,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12
      });

      // Primary creamy spiral ribbon across smoothie top
      const spiralPts1 = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const angle = 0.7 + t * Math.PI * 2.55;
        const r = 0.06 + t * 0.66;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        // Gently curve away from umbrella stem at (0.56, -0.22)
        const distUmb = Math.hypot(x - 0.56, z + 0.22);
        const push = distUmb < 0.26 ? (0.26 - distUmb) * 0.75 : 0;
        const fx = x - push * 0.8;
        const fz = z + push * 0.6;
        spiralPts1.push(new THREE.Vector3(fx, smoothieSurfaceHeight(fx, fz) + 0.014, fz));
      }
      const milkSpiral = new THREE.Mesh(
        createTaperedDrizzleGeometry(spiralPts1, 0.044, 64, 10),
        milkMat
      );
      milkGroup.add(milkSpiral);

      // Secondary counter-swirl accent
      const spiralPts2 = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const angle = 3.6 + t * Math.PI * 1.45;
        const r = 0.18 + t * 0.45;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        spiralPts2.push(new THREE.Vector3(x, smoothieSurfaceHeight(x, z) + 0.013, z));
      }
      const milkSpiral2 = new THREE.Mesh(
        createTaperedDrizzleGeometry(spiralPts2, 0.032, 42, 10),
        milkMat
      );
      milkGroup.add(milkSpiral2);

      // Soft milk foam dots
      const milkDots = [
        [-0.32, 0.34, 0.036],
        [0.14, 0.48, 0.032],
        [-0.48, -0.18, 0.028],
        [0.06, -0.36, 0.034]
      ];
      milkDots.forEach(([x, z, r]) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), milkMat);
        dot.scale.set(1.2, 0.45, 1.2);
        dot.position.set(x, smoothieSurfaceHeight(x, z) + 0.012, z);
        milkGroup.add(dot);
      });

      this._registerAnimatedGroup(milkGroup, 'booster', 'fresh-milk', 0.24);
      this.boosterGroups['fresh-milk'] = milkGroup;
      this.drinkGroup.add(milkGroup);

      // 2. PURE HONEY AMBER DRIZZLE
      const honeyGroup = new THREE.Group();
      const honeyMat = new THREE.MeshPhysicalMaterial({
        color: 0xd97706,
        emissive: new THREE.Color(0x78350f),
        emissiveIntensity: 0.22,
        roughness: 0.06,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.92
      });

      // Artisanal golden zig-zag honey drizzle ribbon across top
      const honeyPts = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const x = -0.62 + t * 1.12;
        const z = Math.sin(t * Math.PI * 4.5) * (0.48 * Math.sin(t * Math.PI) + 0.12) + 0.06;
        // Keep clear of umbrella stem
        const clampedX = z < -0.05 && x > 0.32 ? 0.32 : x;
        const r = Math.hypot(clampedX, z);
        const scale = r > 0.72 ? 0.72 / r : 1;
        const fx = clampedX * scale;
        const fz = z * scale;
        // Slight extra lift (+0.028) so honey glistens right over smoothie & lightly over toppings
        honeyPts.push(new THREE.Vector3(fx, smoothieSurfaceHeight(fx, fz) + 0.026, fz));
      }
      const honeyRibbon = new THREE.Mesh(
        createTaperedDrizzleGeometry(honeyPts, 0.028, 72, 10),
        honeyMat
      );
      honeyGroup.add(honeyRibbon);

      // Glistening amber honey droplets
      const honeyDrops = [
        [-0.22, 0.44, 0.03],
        [0.24, 0.38, 0.026],
        [-0.44, 0.08, 0.025],
        [0.02, -0.44, 0.028],
        [0.36, 0.14, 0.024]
      ];
      honeyDrops.forEach(([x, z, r]) => {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), honeyMat);
        drop.scale.set(1.15, 0.52, 1.15);
        drop.position.set(x, smoothieSurfaceHeight(x, z) + 0.024, z);
        honeyGroup.add(drop);
      });

      this._registerAnimatedGroup(honeyGroup, 'booster', 'pure-honey', 0.28);
      this.boosterGroups['pure-honey'] = honeyGroup;
      this.drinkGroup.add(honeyGroup);
    },

    // ==========================================================
    // DYNAMIC TOPPINGS (Granola, Fresh Strawberry, Fresh Banana)
    // Carefully zoned so all 3 coexist harmoniously with zero clipping!
    // ==========================================================
    _buildToppings() {
      this._buildGranolaTopping();
      this._buildStrawberryTopping();
      this._buildBananaTopping();
    },

    _buildGranolaTopping() {
      // Zone: Back-left & north crescent arc (angles 95° to 215°) + crisp center-back accents
      const group = new THREE.Group();
      const rand = seededRandom(512);
      const colors = [0xd97706, 0xb45309, 0xe8a838, 0x9a4f16, 0xc97b1e, 0xf2bf4d];
      const mats = colors.map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.72,
            metalness: 0.04
          })
      );

      // Curated crescent cluster coordinates (polar: angle in deg, radius)
      const clusterSpecs = [
        { deg: 105, r: 0.56, sz: 0.095 },
        { deg: 122, r: 0.44, sz: 0.105 },
        { deg: 132, r: 0.62, sz: 0.088 },
        { deg: 146, r: 0.50, sz: 0.112 },
        { deg: 158, r: 0.34, sz: 0.092 },
        { deg: 164, r: 0.64, sz: 0.096 },
        { deg: 176, r: 0.52, sz: 0.108 },
        { deg: 188, r: 0.38, sz: 0.094 },
        { deg: 194, r: 0.62, sz: 0.088 },
        { deg: 206, r: 0.48, sz: 0.098 },
        { deg: 114, r: 0.32, sz: 0.082 },
        { deg: 140, r: 0.24, sz: 0.078 },
        { deg: 94,  r: 0.46, sz: 0.084 },
        // Finer crispy toasted oat crumbs tucked between clusters
        { deg: 100, r: 0.65, sz: 0.052 },
        { deg: 126, r: 0.56, sz: 0.056 },
        { deg: 152, r: 0.60, sz: 0.050 },
        { deg: 170, r: 0.42, sz: 0.058 },
        { deg: 182, r: 0.66, sz: 0.048 },
        { deg: 200, r: 0.34, sz: 0.054 },
        { deg: 118, r: 0.18, sz: 0.048 },
        { deg: 162, r: 0.20, sz: 0.052 },
        { deg: 214, r: 0.58, sz: 0.056 }
      ];

      clusterSpecs.forEach((spec, idx) => {
        const rad = (spec.deg * Math.PI) / 180;
        const x = Math.cos(rad) * spec.r;
        const z = -Math.sin(rad) * spec.r; // -sin so 90° = back (-z), 270° = front (+z)
        const baseY = smoothieSurfaceHeight(x, z) + spec.sz * 0.38;

        const geo = createGranolaClusterGeometry(600 + idx * 17, spec.sz);
        const mesh = new THREE.Mesh(geo, mats[idx % mats.length]);
        mesh.position.set(x, baseY, z);
        mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
        group.add(mesh);

        this._registerAnimatedPiece(mesh, 'topping', 'granola', {
          restY: baseY,
          dropHeight: 0.58 + (idx % 4) * 0.08,
          delay: (idx / clusterSpecs.length) * 0.16,
          restScale: 1
        });
      });

      this.toppingGroups['granola'] = group;
      this.drinkGroup.add(group);
    },

    _buildStrawberryTopping() {
      // Zone: Front-right to right-front arc (cleanly below umbrella stem at x=+0.56, z=-0.22)
      const group = new THREE.Group();
      const sliceGeo = createStrawberrySliceGeometry();
      const sliceTex = createStrawberrySliceTexture();
      const sliceMat = new THREE.MeshPhysicalMaterial({
        map: sliceTex,
        roughness: 0.24,
        metalness: 0.0,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18
      });

      // 4 beautifully fanned fresh strawberry heart slices
      const sliceSpecs = [
        { x: 0.44, z: 0.22, rotY: -0.55, tiltX: 0.22, tiltZ: -0.18, sc: 1.08 },
        { x: 0.28, z: 0.44, rotY: -0.12, tiltX: 0.24, tiltZ: -0.06, sc: 1.14 },
        { x: 0.06, z: 0.54, rotY: 0.32,  tiltX: 0.18, tiltZ: 0.12,  sc: 1.04 },
        { x: 0.20, z: 0.12, rotY: -0.38, tiltX: 0.12, tiltZ: -0.10, sc: 0.94 }
      ];

      sliceSpecs.forEach((spec, idx) => {
        const mesh = new THREE.Mesh(sliceGeo, sliceMat);
        const restY = smoothieSurfaceHeight(spec.x, spec.z) + 0.036 + idx * 0.008;
        mesh.position.set(spec.x, restY, spec.z);
        mesh.rotation.set(spec.tiltX, spec.rotY, spec.tiltZ);
        mesh.scale.setScalar(spec.sc);
        group.add(mesh);

        this._registerAnimatedPiece(mesh, 'topping', 'fresh-strawberry', {
          restY,
          dropHeight: 0.65,
          delay: idx * 0.055,
          restScale: spec.sc
        });
      });

      // Garnish: Fresh vibrant berry half with emerald green calyx leaves perched near front-right
      const berryGroup = new THREE.Group();
      const berryBodyGeo = new THREE.ConeGeometry(0.145, 0.28, 18);
      berryBodyGeo.rotateX(Math.PI); // Point downward
      const berryBodyMat = new THREE.MeshPhysicalMaterial({
        color: 0xe11d48,
        roughness: 0.26,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2
      });
      const berryBody = new THREE.Mesh(berryBodyGeo, berryBodyMat);
      berryGroup.add(berryBody);

      // Tiny golden seeds on berry skin
      const seedMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const seedGeo = new THREE.SphereGeometry(0.011, 6, 6);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
        const h = -0.06 + (i % 3) * 0.06;
        const r = 0.08 + (h + 0.12) * 0.36;
        const seed = new THREE.Mesh(seedGeo, seedMat);
        seed.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
        berryGroup.add(seed);
      }

      // Lush 5-leaf green calyx crown
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.55,
        side: THREE.DoubleSide
      });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.13, 5), leafMat);
        leaf.position.set(Math.cos(a) * 0.06, 0.145, Math.sin(a) * 0.06);
        leaf.rotation.z = -Math.cos(a) * 1.15;
        leaf.rotation.x = Math.sin(a) * 1.15;
        berryGroup.add(leaf);
      }

      const bx = 0.50;
      const bz = 0.44;
      const bRestY = smoothieSurfaceHeight(bx, bz) + 0.11;
      berryGroup.position.set(bx, bRestY, bz);
      berryGroup.rotation.set(0.35, -0.5, -0.32);
      group.add(berryGroup);

      this._registerAnimatedPiece(berryGroup, 'topping', 'fresh-strawberry', {
        restY: bRestY,
        dropHeight: 0.72,
        delay: 0.22,
        restScale: 1
      });

      this.toppingGroups['fresh-strawberry'] = group;
      this.drinkGroup.add(group);
    },

    _buildBananaTopping() {
      // Zone: Front-left shingled fan (cleanly nestled between granola and strawberries!)
      const group = new THREE.Group();
      const bananaTex = createBananaSliceTexture();

      const coinGeo = new THREE.CylinderGeometry(0.185, 0.19, 0.056, 26);
      const topMat = new THREE.MeshPhysicalMaterial({
        map: bananaTex,
        roughness: 0.34,
        clearcoat: 0.32,
        clearcoatRoughness: 0.3
      });
      const sideMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        roughness: 0.48
      });
      const materials = [sideMat, topMat, topMat];

      // 5 overlapping Ambon banana coins in an artisanal shingled fan
      const coinSpecs = [
        { x: -0.54, z: 0.22, tiltX: 0.18, tiltZ: 0.16,  rotY: 0.2,  sc: 0.96 },
        { x: -0.43, z: 0.39, tiltX: 0.22, tiltZ: 0.10,  rotY: 1.1,  sc: 1.02 },
        { x: -0.26, z: 0.48, tiltX: 0.20, tiltZ: 0.04,  rotY: 2.3,  sc: 1.00 },
        { x: -0.28, z: 0.16, tiltX: 0.10, tiltZ: 0.14,  rotY: 0.7,  sc: 0.92 },
        { x: -0.12, z: 0.24, tiltX: 0.14, tiltZ: -0.04, rotY: 1.9,  sc: 0.90 }
      ];

      coinSpecs.forEach((spec, idx) => {
        const mesh = new THREE.Mesh(coinGeo, materials);
        const restY = smoothieSurfaceHeight(spec.x, spec.z) + 0.032 + idx * 0.011;
        mesh.position.set(spec.x, restY, spec.z);
        mesh.rotation.set(spec.tiltX, spec.rotY, spec.tiltZ);
        mesh.scale.setScalar(spec.sc);
        group.add(mesh);

        this._registerAnimatedPiece(mesh, 'topping', 'fresh-banana', {
          restY,
          dropHeight: 0.62,
          delay: idx * 0.05,
          restScale: spec.sc
        });
      });

      this.toppingGroups['fresh-banana'] = group;
      this.drinkGroup.add(group);
    },

    // ==========================================================
    // SEAMLESS ANIMATION STATE REGISTRY
    // ==========================================================
    _registerAnimatedGroup(obj, kind, key, dropHeight) {
      obj.visible = false;
      this.animatedItems.push({
        obj,
        kind,
        key,
        isGroup: true,
        restY: obj.position.y,
        dropHeight,
        delay: 0,
        restScale: 1,
        progress: 0,
        target: 0,
        timer: 0
      });
    },

    _registerAnimatedPiece(obj, kind, key, cfg) {
      obj.visible = false;
      this.animatedItems.push({
        obj,
        kind,
        key,
        isGroup: false,
        restY: cfg.restY,
        dropHeight: cfg.dropHeight,
        delay: cfg.delay,
        restScale: cfg.restScale,
        progress: 0,
        target: 0,
        timer: 0
      });
    },

    /**
     * Seamlessly animates added/removed boosters & toppings onto the live 3D model
     * without resetting the camera or flickering the WebGL canvas!
     */
    updateIngredients(state, instant = false) {
      if (!this.mounted || !state) return;

      const nextBooster = state.booster || null;
      const nextToppings = new Set(Array.isArray(state.toppings) ? state.toppings : []);

      // If user just added a topping while in default view, gently nudge pitch slightly
      // if they're looking too flat from the side, so they clearly see the topping land!
      let addedSomething = false;
      if (nextBooster && nextBooster !== this.activeBooster) addedSomething = true;
      nextToppings.forEach((t) => {
        if (!this.activeToppings.has(t)) addedSomething = true;
      });
      if (!instant && addedSomething && this.targetPitch < 0.52) {
        this.targetPitch = 0.62;
      }

      this.activeBooster = nextBooster;
      this.activeToppings = nextToppings;

      this.animatedItems.forEach((item) => {
        const shouldShow =
          item.kind === 'booster'
            ? nextBooster === item.key
            : nextToppings.has(item.key);

        const nextTarget = shouldShow ? 1 : 0;
        if (nextTarget !== item.target) {
          item.target = nextTarget;
          item.timer = 0;
        }
        if (instant) {
          item.progress = nextTarget;
          this._applyItemTransform(item);
        }
      });

      if (instant && this.milkWallVeil) {
        this.milkWallVeil.material.opacity = nextBooster === 'fresh-milk' ? 0.55 : 0;
      }
    },

    _applyItemTransform(item) {
      const p = item.progress;
      if (p <= 0.002) {
        item.obj.visible = false;
        return;
      }
      item.obj.visible = true;

      // Subtle springy overshoot easing on entry, smooth ease on exit
      const easeOutBack = (t) => {
        const c1 = 1.35;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      };

      const eased = item.target === 1 ? easeOutBack(Math.min(1, p)) : p * p * (3 - 2 * p);
      const dropT = Math.pow(1 - Math.min(1, p), 2.2);

      item.obj.position.y = item.restY + dropT * item.dropHeight;
      const sc = Math.max(0.001, eased * item.restScale);
      if (item.isGroup) {
        item.obj.scale.set(sc, Math.min(1.05, sc), sc);
      } else {
        item.obj.scale.setScalar(sc);
      }
    },

    // ==========================================================
    // POINTER DRAG INTERACTION & RENDER LOOP
    // ==========================================================
    _bindInteractions(el) {
      const onPointerDown = (e) => {
        this.isDragging = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        el.classList.add('is-dragging');
        if (el.setPointerCapture) {
          try {
            el.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      };

      const onPointerMove = (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;

        this.targetYaw -= dx * 0.011;
        this.targetPitch = Math.max(0.14, Math.min(1.36, this.targetPitch + dy * 0.009));
      };

      const onPointerUp = (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        el.classList.remove('is-dragging');
        this.idleResumeAt = performance.now() + 2600;
        if (el.releasePointerCapture) {
          try {
            el.releasePointerCapture(e.pointerId);
          } catch (_) {}
        }
      };

      el.addEventListener('pointerdown', onPointerDown);
      el.addEventListener('pointermove', onPointerMove);
      el.addEventListener('pointerup', onPointerUp);
      el.addEventListener('pointercancel', onPointerUp);
    },

    _handleResize() {
      if (!this.mounted || !this.container || !this.renderer || !this.camera) return;
      const w = Math.max(200, this.container.clientWidth);
      const h = Math.max(200, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    },

    _animate() {
      if (!this.mounted) return;
      this.rafId = requestAnimationFrame(() => this._animate());

      const dt = Math.min(0.05, this.clock.getDelta());
      const now = performance.now();

      // Gentle editorial turntable rotation when idle
      if (!this.isDragging && now > this.idleResumeAt) {
        this.targetYaw += dt * 0.28;
      }

      // Smooth damped camera orbit
      const damp = 1 - Math.exp(-8.5 * dt);
      this.yaw += (this.targetYaw - this.yaw) * damp;
      this.pitch += (this.targetPitch - this.pitch) * damp;
      this.radius += (this.targetRadius - this.radius) * damp;

      const lookY = 0.08;
      const horizR = Math.cos(this.pitch) * this.radius;
      this.camera.position.set(
        Math.sin(this.yaw) * horizR,
        lookY + Math.sin(this.pitch) * this.radius,
        Math.cos(this.yaw) * horizR
      );
      this.camera.lookAt(0, lookY, 0);

      // Subtle buoyant micro-bob on the drink & gentle breeze sway on umbrella
      const elapsed = this.clock.elapsedTime;
      if (this.drinkGroup) {
        this.drinkGroup.position.y = -0.06 + Math.sin(elapsed * 1.6) * 0.024;
      }
      if (this.umbrellaGroup) {
        this.umbrellaGroup.rotation.z = -0.44 + Math.sin(elapsed * 1.9) * 0.015;
      }

      // Smoothly transition fresh milk wall cascade veil
      if (this.milkWallVeil) {
        const targetOp = this.activeBooster === 'fresh-milk' ? 0.56 : 0;
        this.milkWallVeil.material.opacity +=
          (targetOp - this.milkWallVeil.material.opacity) * Math.min(1, dt * 6);
      }

      // Animate dynamic toppings & boosters drop-in / fade-out
      for (let i = 0; i < this.animatedItems.length; i++) {
        const item = this.animatedItems[i];
        if (Math.abs(item.progress - item.target) > 0.001) {
          if (item.target === 1 && item.timer < item.delay) {
            item.timer += dt;
            continue;
          }
          const speed = item.target === 1 ? 3.4 : 4.8;
          if (item.progress < item.target) {
            item.progress = Math.min(1, item.progress + dt * speed);
          } else {
            item.progress = Math.max(0, item.progress - dt * speed);
          }
          this._applyItemTransform(item);
        }
      }

      this.renderer.render(this.scene, this.camera);
    },

    unmount() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }
      if (this.envRT) {
        this.envRT.dispose();
        this.envRT = null;
      }
      if (this.scene) {
        this.scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          }
        });
        this.scene = null;
      }
      if (this.renderer) {
        this.renderer.dispose();
        this.renderer = null;
      }
      this.mounted = false;
      this.container = null;
      this.drinkGroup = null;
      this.umbrellaGroup = null;
      this.milkWallVeil = null;
      this.animatedItems = [];
    }
  };

  window.Malibu3DStudio = Malibu3DStudio;
})();
