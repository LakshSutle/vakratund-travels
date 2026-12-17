export async function initParticleGlobe() {
  const wrap = document.getElementById("vt-globe-wrap");
  const canvas = document.getElementById("vt-globe-canvas");
  if (!wrap || !canvas) return () => {};

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return () => {};

  let THREE;
  try {
    THREE = await import("three");
  } catch {
    return () => {};
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return () => {};
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  wrap.classList.add("is-globe-ready");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 4.5);

  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const R = 1.0;

  const latLonToVec3 = (lat, lon, r = R) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  };

  // Load land-mask PNG
  const maskImg = new Image();
  maskImg.src = "/data/land-mask-1024x512.png";
  await new Promise((res) => {
    maskImg.onload = res;
    maskImg.onerror = res;
  });

  let maskData = null;
  if (maskImg.naturalWidth) {
    const off = document.createElement("canvas");
    off.width = maskImg.naturalWidth;
    off.height = maskImg.naturalHeight;
    const octx = off.getContext("2d");
    octx.drawImage(maskImg, 0, 0);
    maskData = octx.getImageData(0, 0, off.width, off.height);
  }

  const isLand = (lat, lon) => {
    if (!maskData) return true;
    const x = Math.min(
      maskData.width - 1,
      Math.max(0, Math.floor(((lon + 180) / 360) * maskData.width))
    );
    const y = Math.min(
      maskData.height - 1,
      Math.max(0, Math.floor(((90 - lat) / 180) * maskData.height))
    );
    return maskData.data[(y * maskData.width + x) * 4] > 128;
  };

  // Sun direction from UTC
  const sunDir = new THREE.Vector3(1, 0.2, 0.5).normalize();
  function updateSun() {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
    const dayOfYear = Math.floor((now - start) / 86400000);
    const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10)) * (Math.PI / 180);
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
    const hourAngle = ((12 - utcHours) * 15) * (Math.PI / 180);
    sunDir.set(
      Math.cos(decl) * Math.cos(hourAngle),
      Math.sin(decl),
      Math.cos(decl) * Math.sin(hourAngle)
    ).normalize();
  }
  updateSun();
  const sunTimer = setInterval(updateSun, 60000);

  // Fibonacci lattice land dots
  const isMobile = window.innerWidth < 768;
  const totalSamples = isMobile ? 8000 : 16000;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const landPos = [];
  const landSeed = [];

  for (let i = 0; i < totalSamples; i++) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const x = Math.cos(theta) * rad;
    const z = Math.sin(theta) * rad;
    const lat = Math.asin(y) * (180 / Math.PI);
    const lon = Math.atan2(z, -x) * (180 / Math.PI) - 180;
    const normLon = ((lon + 540) % 360) - 180;
    if (isLand(lat, normLon)) {
      landPos.push(x * R, y * R, z * R);
      landSeed.push(Math.random());
    }
  }

  const ptsGeo = new THREE.BufferGeometry();
  ptsGeo.setAttribute("position", new THREE.Float32BufferAttribute(landPos, 3));
  ptsGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(landSeed, 1));

  const ptsMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDpr: { value: dpr },
      uSun: { value: sunDir },
    },
    vertexShader: `
      attribute float aSeed;
      uniform float uDpr;
      uniform vec3 uSun;
      varying float vAlpha;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vec3 vNorm = normalize(normalMatrix * position);
        float facing = dot(vNorm, normalize(-mvPos.xyz));
        float glass = facing > 0.0 ? 0.85 : 0.15;
        vec3 worldPos = normalize((modelMatrix * vec4(position, 1.0)).xyz);
        float day = smoothstep(-0.15, 0.25, dot(worldPos, uSun));
        vAlpha = glass * mix(0.35, 1.0, day);
        gl_PointSize = (1.8 + aSeed * 0.8) * uDpr;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float aa = 1.0 - smoothstep(0.38, 0.5, d);
        gl_FragColor = vec4(1.0, 1.0, 1.0, vAlpha * aa);
      }
    `,
  });
  globeGroup.add(new THREE.Points(ptsGeo, ptsMat));

  // Faint ocean graticule (30 deg, bronze 12%)
  const gratVerts = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 6) {
      const a = latLonToVec3(lat, lon, R * 0.998);
      const b = latLonToVec3(lat, lon + 6, R * 0.998);
      gratVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -84; lat < 84; lat += 6) {
      const a = latLonToVec3(lat, lon, R * 0.998);
      const b = latLonToVec3(lat + 6, lon, R * 0.998);
      gratVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const gratGeo = new THREE.BufferGeometry();
  gratGeo.setAttribute("position", new THREE.Float32BufferAttribute(gratVerts, 3));
  const gratMat = new THREE.LineBasicMaterial({ color: 0xc28a2c, transparent: true, opacity: 0.12 });
  globeGroup.add(new THREE.LineSegments(gratGeo, gratMat));

  // Orange Fresnel rim sphere
  const rimGeo = new THREE.SphereGeometry(R * 1.03, 48, 32);
  const rimMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float f = pow(1.0 - max(0.0, dot(-vNormal, vView)), 3.2);
        gl_FragColor = vec4(0.894, 0.416, 0.071, f * 0.55);
      }
    `,
  });
  globeGroup.add(new THREE.Mesh(rimGeo, rimMat));

  // Armillary rings (1.16R & 1.30R)
  function makeRing(radius) {
    const verts = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const b = ((deg + 5) * Math.PI) / 180;
      verts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius, Math.cos(b) * radius, 0, Math.sin(b) * radius);
      const tick = deg % 30 === 0 ? 0.045 : 0.02;
      verts.push(
        Math.cos(a) * radius, 0, Math.sin(a) * radius,
        Math.cos(a) * (radius + tick), 0, Math.sin(a) * (radius + tick)
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc28a2c, transparent: true, opacity: 0.48 }));
  }

  const ring1 = makeRing(1.16);
  ring1.rotation.z = THREE.MathUtils.degToRad(23.4);
  const ring2 = makeRing(1.3);
  ring2.rotation.x = THREE.MathUtils.degToRad(18);
  scene.add(ring1, ring2);

  // Destinations & great-circle arcs from Hyderabad
  const hyd = latLonToVec3(17.385, 78.4867, R);
  const destinations = [
    [25.2048, 55.2708],  // Dubai
    [1.3521, 103.8198],  // Singapore
    [13.7563, 100.5018], // Bangkok
    [47.3769, 8.5417],   // Zurich
    [4.1755, 73.5093],   // Male
    [-8.6705, 115.2126], // Bali
    [34.1526, 77.5771],  // Leh
    [15.4909, 73.8278],  // Goa
    [34.0837, 74.7973],  // Srinagar
  ];

  const arcMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aProg;
      varying float vProg;
      void main() {
        vProg = aProg;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying float vProg;
      void main() {
        float pulse = fract(uTime * 0.28);
        float d = abs(vProg - pulse);
        float glow = smoothstep(0.14, 0.0, d);
        gl_FragColor = vec4(0.894, 0.416, 0.071, 0.25 + glow * 0.75);
      }
    `,
  });

  const arcGeos = [];
  destinations.forEach(([lat, lon]) => {
    const end = latLonToVec3(lat, lon, R);
    const dist = hyd.angleTo(end);
    const pts = [];
    const progs = [];
    const segs = 40;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const v = new THREE.Vector3().copy(hyd).lerp(end, t).normalize();
      const lift = 1 + 0.18 * Math.sin(Math.PI * t) * Math.min(1, dist / 1.5);
      v.multiplyScalar(R * lift);
      pts.push(v.x, v.y, v.z);
      progs.push(t);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute("aProg", new THREE.Float32BufferAttribute(progs, 1));
    arcGeos.push(g);
    globeGroup.add(new THREE.Line(g, arcMat));
  });

  // Start facing India
  globeGroup.rotation.y = -1.4;
  globeGroup.rotation.x = 0.28;

  let dragging = false;
  let prevX = 0;
  let prevY = 0;
  let velX = 0;
  let velY = 0;

  const onDown = (e) => {
    dragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!dragging) return;
    velX = (e.clientX - prevX) * 0.005;
    velY = (e.clientY - prevY) * 0.005;
    globeGroup.rotation.y += velX;
    globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + velY));
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onUp = () => {
    dragging = false;
  };

  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);

  let inView = true;
  let rafId = null;
  const visObs = new IntersectionObserver((entries) => {
    inView = entries[0]?.isIntersecting ?? false;
  });
  visObs.observe(wrap);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  function tick() {
    rafId = requestAnimationFrame(tick);
    if (!inView || document.hidden) return;
    arcMat.uniforms.uTime.value = clock.getElapsedTime();
    if (!dragging) {
      globeGroup.rotation.y += velX + 0.0045;
      globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + velY));
      velX *= 0.94;
      velY *= 0.94;
    }
    ring1.rotation.y += 0.002;
    ring2.rotation.y -= 0.0015;
    renderer.render(scene, camera);
  }
  tick();

  return () => {
    clearInterval(sunTimer);
    cancelAnimationFrame(rafId);
    visObs.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("resize", resize);
    ptsGeo.dispose();
    ptsMat.dispose();
    gratGeo.dispose();
    gratMat.dispose();
    rimGeo.dispose();
    rimMat.dispose();
    arcGeos.forEach((g) => g.dispose());
    arcMat.dispose();
    renderer.dispose();
  };
}
