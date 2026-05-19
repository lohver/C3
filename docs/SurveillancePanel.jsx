// SurveillancePanel.jsx — Simulated live video feeds — PRIZM 3.0 C3

const FEED_SOURCES = [
  { id: 'UAV-01', label: 'UAV Alpha',      type: 'drone',   status: 'LIVE', coords: '1°21.1N 103°49.2E', alt: '120m' },
  { id: 'UAV-02', label: 'UAV Bravo',      type: 'drone',   status: 'LIVE', coords: '1°21.7N 103°49.5E', alt: '85m'  },
  { id: 'UAV-03', label: 'UAV Charlie',    type: 'drone',   status: 'LIVE', coords: '1°20.8N 103°49.8E', alt: '200m' },
  { id: 'PAT-01', label: 'Patrol Unit 1',  type: 'ground',  status: 'LIVE', coords: '1°21.0N 103°49.1E', spd: '18km/h' },
  { id: 'PAT-02', label: 'Patrol Unit 2',  type: 'ground',  status: 'LIVE', coords: '1°20.9N 103°49.9E', spd: '24km/h' },
  { id: 'MED-01', label: 'Medical Unit 1', type: 'ground',  status: 'LIVE', coords: '1°21.5N 103°49.6E', spd: '32km/h' },
  { id: 'SUP-01', label: 'Supply Truck 1', type: 'ground',  status: 'LIVE', coords: '1°21.8N 103°49.0E', spd: '12km/h' },
  { id: 'BT-01',  label: 'Rescue Boat',    type: 'boat',    status: 'LIVE', coords: '1°21.0N 103°49.3E', spd: '8km/h'  },
];

// ── Drone feed (top-down night vision) ──────────────────────────────────────
function drawDroneFeed(ctx, w, h, t, seed) {
  const rng = (s) => ((Math.sin(s * 127.1 + t * 0.3) * 43758.5453) % 1 + 1) % 1;

  // Background — NV green-tinted
  const grad = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w*0.7);
  grad.addColorStop(0, '#0d2a0d');
  grad.addColorStop(1, '#050d05');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Terrain grid
  ctx.strokeStyle = 'rgba(0,220,80,0.06)';
  ctx.lineWidth = 0.5;
  const grid = 20;
  for (let x = 0; x < w; x += grid) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += grid) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  // Terrain patches (static blobs)
  for (let i = 0; i < 8; i++) {
    const bx = rng(seed * 10 + i * 31) * w;
    const by = rng(seed * 20 + i * 17) * h;
    const br = rng(seed * 30 + i * 7) * 18 + 8;
    const g2 = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    g2.addColorStop(0, `rgba(0,180,60,${0.08 + rng(seed * 40 + i) * 0.06})`);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2); ctx.fill();
  }

  // Road/path feature
  ctx.strokeStyle = 'rgba(0,220,80,0.12)';
  ctx.lineWidth = 3;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.8);
  ctx.bezierCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.6, w * 0.95, h * 0.3);
  ctx.stroke();

  // Moving vehicles (small dots)
  for (let i = 0; i < 4; i++) {
    const vt = ((t * 0.0002 * (1 + i * 0.3) + i * 0.25) % 1);
    const px = w * (0.1 + vt * 0.85);
    const py = h * (0.8 - vt * 0.5 + Math.sin(vt * Math.PI * 2) * 0.05);
    ctx.fillStyle = i === 0 ? 'rgba(255,60,60,0.9)' : 'rgba(0,255,100,0.7)';
    ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = i === 0 ? 'rgba(255,60,60,0.3)' : 'rgba(0,255,100,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI*2); ctx.stroke();
  }

  // Flood zone polygon overlay
  ctx.strokeStyle = 'rgba(0,180,255,0.35)';
  ctx.fillStyle = 'rgba(0,180,255,0.08)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(w*0.25, h*0.55); ctx.lineTo(w*0.45, h*0.35);
  ctx.lineTo(w*0.6, h*0.45);  ctx.lineTo(w*0.5, h*0.65);
  ctx.lineTo(w*0.3, h*0.7);   ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);

  // Crosshair reticle
  const cx = w/2, cy = h/2;
  ctx.strokeStyle = 'rgba(0,255,80,0.5)';
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx - 5, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 5,  cy); ctx.lineTo(cx + 12, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy - 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 5);  ctx.lineTo(cx, cy + 12); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,255,80,0.25)';
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI*2); ctx.stroke();

  // Scanline effect
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let y = 0; y < h; y += 2) { ctx.fillRect(0, y, w, 1); }

  // Occasional glitch
  if (Math.sin(t * 0.01 + seed) > 0.97) {
    const gy = Math.random() * h;
    ctx.fillStyle = 'rgba(0,255,80,0.04)';
    ctx.fillRect(0, gy, w, 2 + Math.random() * 3);
  }

  // NV vignette
  const vig = ctx.createRadialGradient(w/2, h/2, h*0.3, w/2, h/2, h*0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

// ── Ground feed (forward-facing dashcam) ─────────────────────────────────────
function drawGroundFeed(ctx, w, h, t, seed, type) {
  const isBoat = type === 'boat';

  // Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  skyGrad.addColorStop(0, '#0a0e1a');
  skyGrad.addColorStop(1, '#1a2235');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.42);

  // Horizon glow
  const horizGrad = ctx.createLinearGradient(0, h*0.35, 0, h*0.50);
  horizGrad.addColorStop(0, 'rgba(255,140,60,0.08)');
  horizGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizGrad;
  ctx.fillRect(0, h*0.35, w, h*0.15);

  // Ground / water
  const gndGrad = ctx.createLinearGradient(0, h*0.42, 0, h);
  if (isBoat) {
    gndGrad.addColorStop(0, '#0d1f2d');
    gndGrad.addColorStop(1, '#050e17');
  } else {
    gndGrad.addColorStop(0, '#141414');
    gndGrad.addColorStop(1, '#0a0a0a');
  }
  ctx.fillStyle = gndGrad;
  ctx.fillRect(0, h*0.42, w, h*0.58);

  if (isBoat) {
    // Water ripples
    ctx.strokeStyle = 'rgba(0,150,255,0.12)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 12; i++) {
      const ry = h * 0.45 + i * (h * 0.045) + (t * 0.04) % (h * 0.045);
      const scale = (ry - h*0.42) / (h*0.58);
      const rw = w * 0.3 * scale;
      ctx.beginPath();
      ctx.ellipse(w/2, ry, rw, 1.5, 0, 0, Math.PI*2);
      ctx.stroke();
    }
  } else {
    // Road surface
    const vp = { x: w/2, y: h*0.42 };
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(vp.x - w*0.18, vp.y);
    ctx.lineTo(vp.x + w*0.18, vp.y);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Road markings (animated dashes)
    ctx.strokeStyle = 'rgba(255,255,100,0.6)';
    ctx.lineWidth = 1.5;
    const dashCount = 6;
    for (let i = 0; i < dashCount; i++) {
      const prog = ((i / dashCount) + (t * 0.0006 % (1/dashCount)) * dashCount) % 1;
      const py1 = vp.y + (h - vp.y) * prog;
      const py2 = vp.y + (h - vp.y) * Math.min(1, prog + 0.06);
      const spread1 = (py1 - vp.y) / (h - vp.y);
      const spread2 = (py2 - vp.y) / (h - vp.y);
      ctx.beginPath();
      ctx.moveTo(vp.x - spread1 * 2, py1);
      ctx.lineTo(vp.x - spread2 * 2, py2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(vp.x + spread1 * 2, py1);
      ctx.lineTo(vp.x + spread2 * 2, py2);
      ctx.stroke();
    }

    // Kerb lines
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vp.x - w*0.18, vp.y); ctx.lineTo(0, h); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(vp.x + w*0.18, vp.y); ctx.lineTo(w, h); ctx.stroke();

    // Distant building silhouettes
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let i = 0; i < 5; i++) {
      const bx = w * (0.1 + i * 0.18 + Math.sin(seed + i) * 0.05);
      const bh = h * (0.05 + Math.sin(seed * 2 + i * 3) * 0.03);
      const bw = w * (0.04 + Math.sin(seed + i * 5) * 0.02);
      ctx.fillRect(bx, h*0.42 - bh, bw, bh);
    }
  }

  // Headlight glow
  const hlGrad = ctx.createRadialGradient(w/2, h*0.42, 0, w/2, h, h*0.6);
  hlGrad.addColorStop(0, 'rgba(255,255,180,0.06)');
  hlGrad.addColorStop(0.4, 'rgba(255,255,180,0.02)');
  hlGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hlGrad;
  ctx.fillRect(0, h*0.42, w, h*0.58);

  // Rain particles
  ctx.strokeStyle = 'rgba(150,200,255,0.25)';
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 30; i++) {
    const rx = (Math.sin(i * 271.4 + seed) * 0.5 + 0.5) * w;
    const ry = ((i * 137.5 + t * 0.08) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 1, ry + 6); ctx.stroke();
  }

  // HUD elements — speed/distance
  ctx.fillStyle = 'rgba(0,200,255,0.7)';
  ctx.font = `bold ${Math.floor(w*0.045)}px "Roboto Mono", monospace`;
  ctx.textAlign = 'left';

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.035)';
  for (let y = 0; y < h; y += 2) { ctx.fillRect(0, y, w, 1); }

  // Vignette
  const vig = ctx.createRadialGradient(w/2, h/2, h*0.25, w/2, h/2, h*0.7);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

// ── Feed Canvas component ────────────────────────────────────────────────────
function FeedCanvas({ feed, expanded }) {
  const canvasRef = React.useRef(null);
  const rafRef    = React.useRef(null);
  const tRef      = React.useRef(0);
  const seed      = React.useRef(FEED_SOURCES.indexOf(feed) * 137.5 + 42);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const isDrone = feed.type === 'drone';

    function frame() {
      const w = canvas.width;
      const h = canvas.height;
      tRef.current += 1;
      if (isDrone) {
        drawDroneFeed(ctx, w, h, tRef.current, seed.current);
      } else {
        drawGroundFeed(ctx, w, h, tRef.current, seed.current, feed.type);
      }
      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [feed.id, expanded]);

  return (
    <canvas
      ref={canvasRef}
      width={expanded ? 640 : 160}
      height={expanded ? 360 : 90}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

// ── Individual feed tile ─────────────────────────────────────────────────────
function FeedTile({ feed, onExpand, darkMode }) {
  const [hovered, setHovered] = React.useState(false);
  const isDrone = feed.type === 'drone';
  const accentColor = isDrone ? '#00DCFF' : feed.type === 'boat' ? '#30D847' : '#FF9B4E';

  return (
    <div
      onClick={() => onExpand(feed)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', cursor: 'pointer', borderRadius: 4, overflow: 'hidden',
        border: `1px solid ${hovered ? accentColor + '66' : 'rgba(255,255,255,0.08)'}`,
        transition: 'border-color 0.15s',
        aspectRatio: '16/9',
        background: '#000',
      }}
    >
      <FeedCanvas feed={feed} expanded={false} />

      {/* Overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}>
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 5px', background: 'rgba(0,0,0,0.5)' }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#F35962', animation: 'blink 1.2s infinite', flexShrink: 0 }} />
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 8, color: '#F35962', fontWeight: 500, letterSpacing: 0.5 }}>LIVE</span>
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 8, color: 'rgba(255,255,255,0.5)', marginLeft: 2 }}>{feed.id}</span>
        </div>

        {/* Bottom bar */}
        <div style={{ padding: '3px 5px', background: 'rgba(0,0,0,0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 7, color: accentColor, fontWeight: 500 }}>{feed.label}</span>
            <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 7, color: 'rgba(255,255,255,0.35)' }}>{feed.coords}</span>
          </div>
          {(feed.alt || feed.spd) && (
            <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 7, color: 'rgba(255,255,255,0.35)' }}>
              {feed.alt ? `ALT ${feed.alt}` : `SPD ${feed.spd}`}
            </span>
          )}
        </div>
      </div>

      {/* Expand icon on hover */}
      {hovered && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          background: 'rgba(0,0,0,0.6)', borderRadius: 4, padding: '4px 6px',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 8, color: '#fff' }}>Expand</span>
        </div>
      )}
    </div>
  );
}

// ── Expanded feed modal ───────────────────────────────────────────────────────
function ExpandedFeed({ feed, onClose, darkMode }) {
  const isDrone = feed.type === 'drone';
  const accentColor = isDrone ? '#00DCFF' : feed.type === 'boat' ? '#30D847' : '#FF9B4E';
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    function tick() {
      setTime(new Date().toUTCString().slice(17, 25) + ' UTC');
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.85)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '80vw', maxWidth: 900, background: '#0a0a0a',
          borderRadius: 4, overflow: 'hidden',
          border: `1px solid ${accentColor}44`,
          boxShadow: `0 0 40px ${accentColor}22`,
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
          background: '#111', borderBottom: `1px solid rgba(255,255,255,0.08)`,
        }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#F35962', animation: 'blink 1.2s infinite' }} />
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 11, color: '#F35962', fontWeight: 500, letterSpacing: 1 }}>LIVE</span>
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 11, color: accentColor, fontWeight: 500 }}>{feed.id}</span>
          <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.6)', flex: 1 }}>{feed.label}</span>
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{time}</span>
          <div
            onClick={onClose}
            style={{ cursor: 'pointer', color: 'rgba(255,255,255,0.5)', marginLeft: 8, display: 'flex', alignItems: 'center', width: 24, height: 24, justifyContent: 'center', borderRadius: 3, transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span className="material-icons" style={{ fontSize: 16 }}>close</span>
          </div>
        </div>

        {/* Feed */}
        <div style={{ aspectRatio: '16/9', background: '#000', position: 'relative' }}>
          <FeedCanvas feed={feed} expanded={true} />

          {/* HUD overlay */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            {/* Top-left metadata */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {[
                ['UNIT',   feed.id],
                ['COORDS', feed.coords],
                feed.alt ? ['ALT', feed.alt] : ['SPD', feed.spd],
                ['STATUS', feed.status],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: isDrone ? 'rgba(0,255,80,0.55)' : 'rgba(0,200,255,0.55)', minWidth: 50 }}>{k}</span>
                  <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: isDrone ? 'rgba(0,255,80,0.85)' : 'rgba(0,200,255,0.85)' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Bottom bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div style={{
                display: 'flex', gap: 8, alignItems: 'center',
                background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: 3,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: accentColor }} />
                <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: accentColor, letterSpacing: 1 }}>REC ●</span>
              </div>
              <div style={{
                fontFamily: "'Roboto Mono',monospace", fontSize: 10,
                color: 'rgba(255,255,255,0.3)',
                background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: 3,
              }}>{time}</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', gap: 12, padding: '8px 14px',
          background: '#111', borderTop: `1px solid rgba(255,255,255,0.06)`,
        }}>
          {[['Video', accentColor], ['Audio', 'rgba(255,255,255,0.3)'], ['Telemetry', '#30D847']].map(([label, color]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />
              <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
            </div>
          ))}
          <div style={{ flex: 1 }} />
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>ENCRYPTED · AES-256</span>
        </div>
      </div>
    </div>
  );
}

// ── Main Surveillance Panel ───────────────────────────────────────────────────
function SurveillancePanel({ darkMode }) {
  const [expanded, setExpanded] = React.useState(null);
  const [filter, setFilter] = React.useState('All');
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#1a1a1a' : '#F0F0F0';

  const filters = ['All', 'Drone', 'Ground', 'Boat'];
  const filtered = FEED_SOURCES.filter(f =>
    filter === 'All' ||
    (filter === 'Drone'  && f.type === 'drone')  ||
    (filter === 'Ground' && f.type === 'ground') ||
    (filter === 'Boat'   && f.type === 'boat')
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Controls */}
      <div style={{ padding: '8px 12px', display: 'flex', gap: 6, flexWrap: 'wrap', borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }}>
        {filters.map(f => (
          <div key={f} onClick={() => setFilter(f)} style={{
            padding: '3px 10px', borderRadius: 16, cursor: 'pointer',
            fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 500,
            background: filter === f ? '#1B65F8' : surface,
            color: filter === f ? '#fff' : textSec,
            transition: 'all 0.15s',
          }}>{f}</div>
        ))}
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: textSec, alignSelf: 'center' }}>{filtered.length} FEEDS</span>
      </div>

      {/* Feed grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {filtered.map(feed => (
            <FeedTile key={feed.id} feed={feed} onExpand={setExpanded} darkMode={darkMode} />
          ))}
        </div>
      </div>

      {/* Expanded feed modal */}
      {expanded && <ExpandedFeed feed={expanded} onClose={() => setExpanded(null)} darkMode={darkMode} />}
    </div>
  );
}

Object.assign(window, { SurveillancePanel });
