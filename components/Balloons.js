'use client';
// Each balloon is one marker's score for one answer: same height means same mark.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export const COLORS = ['#e0245e', '#ff8a00', '#7b3ff2', '#0a9f6c', '#ffd000', '#1479ff', '#ff5fc4', '#00b7c7'];
const H = 9, BASE = 3.2;
const height = (v, max) => BASE + (v / max) * H;
const rand = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const ground = (x, z) => {
  const hills = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 2.2 + Math.sin(x * 0.31 + z * 0.23) * 0.6;
  const flat = Math.min(1, Math.max(0, (Math.hypot(x * 0.7, z) - 9) / 14));
  return hills * flat + Math.max(0, -z - 30) * 0.12;
};

function label(text, bg, fg = '#fff', w = 128) {
  const c = document.createElement('canvas'); c.width = w; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.beginPath(); g.roundRect(6, 22, w - 12, 84, 42); g.fill();
  g.fillStyle = fg; g.font = '700 54px Figtree Variable, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
}

function balloon(color, name) {
  const g = new THREE.Group();
  const pts = [[0.16, -1.05], [0.3, -0.92], [0.72, -0.45], [0.98, 0.15], [0.94, 0.6], [0.66, 0.98], [0.3, 1.15], [0.001, 1.19]].map((p) => new THREE.Vector2(p[0], p[1]));
  const geo = new THREE.LatheGeometry(pts, 32);
  const pos = geo.attributes.position, cols = [], a = new THREE.Color(color), b = new THREE.Color('#fff6dc');
  for (let i = 0; i < pos.count; i++) {
    const ang = Math.atan2(pos.getZ(i), pos.getX(i));
    const c = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16) % 4 === 0 ? b : a;
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })));
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.26, 12), new THREE.MeshStandardMaterial({ color: '#8a5a2b', roughness: 0.9 }));
  basket.position.y = -1.55; g.add(basket);
  const ropes = [];
  for (const s of [-1, 1]) ropes.push(new THREE.Vector3(s * 0.15, -1.05, 0), new THREE.Vector3(s * 0.18, -1.43, 0));
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ropes), new THREE.LineBasicMaterial({ color: '#5b3a1a' })));
  const tag = label(name, color, color === '#ffd000' ? '#2b1d00' : '#fff', 160);
  tag.scale.set(1.15, 0.92, 1); tag.position.y = 1.75; tag.renderOrder = 3; g.add(tag);
  return g;
}

function landscape(scene) {
  const geo = new THREE.PlaneGeometry(220, 160, 180, 130); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, cols = [];
  const greens = ['#5cbf3a', '#7fd14a', '#3fa83f', '#a5d94f'].map((c) => new THREE.Color(c));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, ground(x, z));
    const c = greens[Math.floor((Math.sin(x * 0.21) + Math.cos(z * 0.17) + 2) * 0.99) % 4].clone().offsetHSL(0, 0, (rand(i) - 0.5) * 0.05);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
  const water = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ color: '#16b8d8', roughness: 0.15, metalness: 0.2 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(1.8, 0.8, 1); water.position.set(19, 0.12, -12); scene.add(water);

  const N = 260, m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 0.8, 6), new THREE.MeshStandardMaterial({ color: '#7a4a24' }), N);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), N);
  for (let i = 0; i < N; i++) {
    let x, z, k = 0;
    do { x = (rand(i * 7 + k) - 0.5) * 110; z = (rand(i * 13 + k) - 0.65) * 80; k++; }
    while (k < 20 && ((Math.abs(x) < 16 && z > -9) || Math.hypot((x - 19) / 1.8, (z + 12) / 0.8) < 8.5));
    const size = 0.6 + rand(i) * 0.9, y = ground(x, z);
    trunks.setMatrixAt(i, m.compose(v.set(x, y + 0.35 * size, z), q, s.setScalar(size)));
    crowns.setMatrixAt(i, m.compose(v.set(x, y + 1.15 * size, z), q, s.set(size, size * 1.25, size)));
    crowns.setColorAt(i, c.set(['#1f8f4e', '#2fa84f', '#0f7a5a', '#e8a317', '#4bbf3f'][i % 5]));
  }
  scene.add(trunks, crowns);
  for (let i = 0; i < 9; i++) {
    const r = 12 + rand(i + 3) * 12, peak = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.9, 7), new THREE.MeshStandardMaterial({ color: i % 2 ? '#5a7fd6' : '#7a6fd0', flatShading: true, roughness: 1 }));
    peak.position.set(-80 + i * 20, r * 0.3, -68 - rand(i) * 8); scene.add(peak);
  }
  const clouds = new THREE.Group(), puff = new THREE.SphereGeometry(1, 20, 14), white = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffd9c2', emissiveIntensity: 0.25, roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(puff, white); b.position.set(j * 1.3 - 3, rand(i * 9 + j) * 0.7, rand(j) * 1.2); b.scale.set(1.3 + rand(i + j), 0.8 + rand(j * i) * 0.6, 1); g.add(b); }
    g.position.set(-60 + i * 20, 13 + rand(i) * 9, -40 - rand(i * 2) * 14); clouds.add(g);
  }
  scene.add(clouds);
  return clouds;
}

export default function Balloons({ answers, marks, lineId, max }) {
  const host = useRef(null), api = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false }); } catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#ffc9a3', 55, 130);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
    scene.add(new THREE.HemisphereLight('#bfeaff', '#4c7a2a', 1.5));
    const sun = new THREE.DirectionalLight('#ffe2b0', 2.2); sun.position.set(14, 20, 12); scene.add(sun);
    const clouds = landscape(scene);
    let content = new THREE.Group(); scene.add(content);
    const balloons = new Map();
    let drag = 0, from = null, halfW = 14;
    const down = (e) => { from = e.clientX - drag * 300; };
    const move = (e) => { if (from != null) drag = Math.max(-0.7, Math.min(0.7, (e.clientX - from) / 300)); };
    const up = () => { from = null; };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);

    api.current = ({ answers, marks, lineId, max }) => {
      scene.remove(content);
      content.traverse((o) => { if (!o.userData.keep) { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); } });
      content = new THREE.Group(); scene.add(content);
      const gap = Math.max(7.2, marks.length * 1.9 + 2.4);
      halfW = (gap * (answers.length - 1)) / 2 + Math.max(3.4, marks.length * 0.9 + 1.6);
      const seen = new Set();
      answers.forEach((a, i) => {
        const cx = (i - (answers.length - 1) / 2) * gap;
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.1, 0.5, 40), new THREE.MeshStandardMaterial({ color: '#fff1cf', roughness: 0.8 }));
        pad.position.set(cx, 0.15, 0); content.add(pad);
        const name = label(`Answer ${a.label}`, '#14213d', '#fff', 340); name.scale.set(3.2, 1.2, 1); name.position.set(cx, 0.9, 3.2); content.add(name);
        const poleX = cx - Math.max(2.6, marks.length * 0.86 + 0.8);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, BASE + H + 0.4, 8), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
        pole.position.set(poleX, (BASE + H + 0.4) / 2, 0); content.add(pole);
        for (let v = 0; v <= max; v++) {
          const n = label(String(v), '#ffffff', '#14213d', 128); n.scale.set(0.85, 0.85, 1); n.position.set(poleX, height(v, max), 0); content.add(n);
        }
        const vals = marks.map((m) => m.scores?.[a.id]?.[lineId]);
        const got = vals.filter(Number.isInteger);
        if (got.length > 1) {
          const lo = height(Math.min(...got), max), hi = height(Math.max(...got), max), same = lo === hi;
          const w = Math.max(3, marks.length * 1.68 + 0.4);
          const band = new THREE.Mesh(new THREE.BoxGeometry(w, hi - lo + 0.3, 0.3), new THREE.MeshBasicMaterial({ color: same ? '#00c98d' : '#ff2d6f', transparent: true, opacity: same ? 0.55 : 0.2, depthWrite: false }));
          band.position.set(cx, (hi + lo) / 2 - 0.2, -1.1); content.add(band);
          for (const y of same ? [lo] : [lo, hi]) {
            const edge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.34), new THREE.MeshBasicMaterial({ color: same ? '#008a62' : '#d80f55' }));
            edge.position.set(cx, y - 0.2, -1.1); content.add(edge);
          }
        }
        marks.forEach((m, j) => {
          if (!Number.isInteger(vals[j])) return;
          const key = `${a.id}:${j}:${m.name}`; seen.add(key);
          let b = balloons.get(key);
          if (!b) { b = balloon(COLORS[j % COLORS.length], m.name); b.position.y = 1.2; b.scale.setScalar(1.05); b.userData = { phase: rand(balloons.size) * 6 }; b.traverse((o) => { o.userData.keep = true; }); balloons.set(key, b); scene.add(b); }
          b.userData.x = cx + (j - (marks.length - 1) / 2) * 1.68;
          b.userData.y = height(vals[j], max);
          b.userData.z = (j % 2) * 0.5;
          b.position.x = b.userData.x;
        });
      });
      for (const [k, b] of balloons) if (!seen.has(k)) { scene.remove(b); balloons.delete(k); }
    };

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    let raf, last = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const t = now / 1000, dt = Math.min(0.05, t - last); last = t;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(halfW / (tan * camera.aspect), 8.4 / tan) + 0.5;
      const a = drag + (calm ? 0 : Math.sin(t * 0.14) * 0.07);
      camera.position.set(Math.sin(a) * dist, 9, Math.cos(a) * dist); camera.lookAt(0, 6.8, 0);
      scene.fog.near = dist + 25; scene.fog.far = dist + 110;
      for (const b of balloons.values()) {
        const u = b.userData;
        b.position.y += (u.y - b.position.y) * (calm ? 1 : Math.min(1, dt * 2.2));
        b.position.z = u.z + (calm ? 0 : Math.sin(t * 0.9 + u.phase) * 0.12);
        b.position.x = u.x + (calm ? 0 : Math.sin(t * 0.6 + u.phase) * 0.06);
      }
      if (!calm) clouds.children.forEach((c) => { c.position.x += dt * 0.5; if (c.position.x > 75) c.position.x = -75; });
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); el.removeEventListener('pointerdown', down); renderer.dispose(); renderer.domElement.remove(); api.current = null; };
  }, []);

  useEffect(() => { api.current?.({ answers, marks, lineId, max }); }, [answers, marks, lineId, max]);

  return <div ref={host} className="sky">{failed && <p className="nogl">3D is not available on this device. The same marks are in the table below.</p>}</div>;
}
