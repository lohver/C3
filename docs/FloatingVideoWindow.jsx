// FloatingVideoWindow.jsx — Draggable/resizable video feed window

function FloatingVideoWindow({ vehicleId, vehicle, window, darkMode, onClose, onDrag, onResize }) {
  const canvasRef = React.useRef(null);
  const animationRef = React.useRef(null);
  const titleBarRef = React.useRef(null);
  const resizeHandleRef = React.useRef(null);

  const bg = darkMode ? '#1E1E1E' : '#FFFFFF';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const textOverlay = 'rgba(255,255,255,0.9)';

  // Get vehicle type info for styling
  const VEHICLE_TYPES = {
    drone: { label: 'UAV', color: '#00DCFF' },
    patrol: { label: 'Patrol', color: '#1B65F8' },
    medical: { label: 'Medical', color: '#F35962' },
    supply: { label: 'Supply', color: '#FF9B4E' },
    boat: { label: 'Boat', color: '#30D847' },
  };
  const typeInfo = VEHICLE_TYPES[vehicle.type] || { label: vehicle.type, color: '#888' };

  // Canvas animation loop for mock video feed
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationTime = 0;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    function drawMockVideo() {
      const [r, g, b] = typeInfo.color.match(/\w\w/g).map(x => parseInt(x, 16));
      const bgColor = darkMode ? '#0D0D0D' : '#1a1a2e';

      // ─ Vehicle-specific realistic camera feeds ─
      if (vehicle.type === 'drone') {
        // UAV aerial view — bird's eye terrain view with buildings/features
        ctx.fillStyle = '#2a4a3a';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Terrain texture — rolling hills effect
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = `rgba(${42 + i * 10}, ${74 + i * 10}, ${58 + i * 10}, 0.6)`;
          ctx.beginPath();
          ctx.arc(canvasWidth * (0.3 + i * 0.25 + Math.sin(animationTime / 50 + i) * 0.1),
                 canvasHeight * (0.4 + Math.cos(animationTime / 40 + i) * 0.2),
                 20 + i * 10, 0, Math.PI * 2);
          ctx.fill();
        }

        // Buildings/structures as squares
        ctx.fillStyle = 'rgba(100, 100, 120, 0.8)';
        ctx.fillRect(canvasWidth * 0.2, canvasHeight * 0.2, 30, 25);
        ctx.fillRect(canvasWidth * 0.7, canvasHeight * 0.6, 40, 35);
        ctx.fillRect(canvasWidth * 0.5, canvasHeight * 0.3, 25, 20);

        // UAV targeting reticle in center
        ctx.strokeStyle = typeInfo.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(canvasWidth / 2, canvasHeight / 2, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(canvasWidth / 2 - 25, canvasHeight / 2);
        ctx.lineTo(canvasWidth / 2 + 25, canvasHeight / 2);
        ctx.moveTo(canvasWidth / 2, canvasHeight / 2 - 25);
        ctx.lineTo(canvasWidth / 2, canvasHeight / 2 + 25);
        ctx.stroke();

      } else if (vehicle.type === 'patrol') {
        // Forward-facing camera from patrol vehicle — road view
        ctx.fillStyle = '#3a3a2e';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Road — darker center, lighter edges
        ctx.fillStyle = '#2a2a1e';
        ctx.fillRect(canvasWidth * 0.2, 0, canvasWidth * 0.6, canvasHeight);
        ctx.fillStyle = '#4a4a3e';
        ctx.fillRect(0, 0, canvasWidth * 0.2, canvasHeight);
        ctx.fillRect(canvasWidth * 0.8, 0, canvasWidth * 0.2, canvasHeight);

        // Road markings — dashed center line moving toward camera
        ctx.strokeStyle = '#ffff66';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 10]);
        const roadOffset = (animationTime * 2) % canvasHeight;
        ctx.beginPath();
        ctx.moveTo(canvasWidth / 2, roadOffset - canvasHeight);
        ctx.lineTo(canvasWidth / 2, roadOffset);
        ctx.stroke();
        ctx.setLineDash([]);

        // Distant horizon — tree/building silhouettes
        ctx.fillStyle = 'rgba(40, 40, 30, 0.8)';
        ctx.beginPath();
        ctx.moveTo(0, canvasHeight * 0.4);
        for (let x = 0; x <= canvasWidth; x += 30) {
          ctx.lineTo(x, canvasHeight * (0.35 + Math.sin(x / 50 + animationTime / 100) * 0.08));
          ctx.lineTo(x + 15, canvasHeight * 0.45);
        }
        ctx.lineTo(canvasWidth, canvasHeight * 0.4);
        ctx.closePath();
        ctx.fill();

      } else if (vehicle.type === 'medical') {
        // Medical interior/thermal view
        ctx.fillStyle = '#1a2a2e';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Thermal signatures (simulated body heat) — warmer colors indicate heat
        const heatSources = [
          { x: 0.3, y: 0.4, temp: 1.0 },
          { x: 0.7, y: 0.5, temp: 0.8 },
          { x: 0.5, y: 0.7, temp: 0.9 },
        ];

        for (const heat of heatSources) {
          const heatX = canvasWidth * heat.x;
          const heatY = canvasHeight * heat.y;

          // Gradient representing thermal heat
          const gradient = ctx.createRadialGradient(heatX, heatY, 5, heatX, heatY, 40);
          gradient.addColorStop(0, `rgba(255, 100, 0, ${heat.temp * 0.8})`);
          gradient.addColorStop(0.5, `rgba(255, 200, 0, ${heat.temp * 0.4})`);
          gradient.addColorStop(1, 'rgba(100, 50, 0, 0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(heatX - 45, heatY - 45, 90, 90);
        }

        // Equipment outlines (simulated monitors/equipment)
        ctx.strokeStyle = 'rgba(0, 255, 0, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(10, 10, canvasWidth - 20, 30);
        ctx.strokeRect(10, canvasHeight - 40, canvasWidth - 20, 30);

      } else if (vehicle.type === 'supply') {
        // Supply truck cargo area view — stacked containers
        ctx.fillStyle = '#3a2a1e';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Floor reflection
        ctx.fillStyle = 'rgba(100, 80, 40, 0.3)';
        ctx.fillRect(0, canvasHeight * 0.6, canvasWidth, canvasHeight * 0.4);

        // Stacked containers/cargo
        const containerColors = ['#ff6b35', '#f7931e', '#fdb83d'];
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 3; col++) {
            ctx.fillStyle = containerColors[(row + col) % 3];
            const x = 20 + col * (canvasWidth / 3.5);
            const y = 20 + row * (canvasHeight / 2.5);
            ctx.fillRect(x, y, canvasWidth / 4, canvasHeight / 3);
            // Box highlight
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, canvasWidth / 4, canvasHeight / 3);
          }
        }

      } else if (vehicle.type === 'boat') {
        // River/water view from boat
        ctx.fillStyle = '#1a3a5a';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Water waves — animated ripples
        ctx.strokeStyle = 'rgba(100, 150, 200, 0.4)';
        ctx.lineWidth = 1;
        for (let row = 0; row < 5; row++) {
          ctx.beginPath();
          const yPos = canvasHeight * (row * 0.2);
          for (let x = 0; x <= canvasWidth; x += 20) {
            const waveY = yPos + Math.sin(x / 30 + animationTime / 30 + row) * 5;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
          }
          ctx.stroke();
        }

        // Distant shoreline
        ctx.fillStyle = 'rgba(60, 80, 40, 0.8)';
        ctx.beginPath();
        ctx.moveTo(0, canvasHeight * 0.3);
        for (let x = 0; x <= canvasWidth; x += 40) {
          ctx.lineTo(x, canvasHeight * (0.25 + Math.sin(x / 80 + animationTime / 60) * 0.1));
        }
        ctx.lineTo(canvasWidth, canvasHeight * 0.3);
        ctx.closePath();
        ctx.fill();

        // Floating debris/obstacles
        ctx.fillStyle = 'rgba(100, 80, 60, 0.7)';
        ctx.beginPath();
        ctx.arc(canvasWidth * 0.3 + Math.sin(animationTime / 40) * 20,
               canvasHeight * 0.5, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(canvasWidth * 0.7 + Math.cos(animationTime / 50) * 15,
               canvasHeight * 0.45, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scanlines — CRT effect overlay
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1;
      for (let y = 0; y < canvasHeight; y += 2) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }

      // Status indicator — pulsing corner dot
      const pulse = Math.sin(animationTime / 10) * 0.3 + 0.7;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${pulse})`;
      ctx.beginPath();
      ctx.arc(canvasWidth - 12, 12, 4, 0, Math.PI * 2);
      ctx.fill();

      // Overlay text — vehicle ID + timestamp
      const now = new Date();
      const timestamp = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

      ctx.fillStyle = textOverlay;
      ctx.font = 'bold 11px "Roboto Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(vehicle.id, 8, 18);

      ctx.font = '9px "Roboto Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(timestamp, canvasWidth - 8, 18);

      // Status text
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
      ctx.font = '9px "Roboto", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`[${typeInfo.label}] ${vehicle.status}`, 8, canvasHeight - 8);

      animationTime += 1;
      animationRef.current = requestAnimationFrame(drawMockVideo);
    }

    drawMockVideo();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [vehicle, darkMode, typeInfo]);

  // Drag handler for title bar — use React event handlers directly
  const [isDragging, setIsDragging] = React.useState(false);
  const dragStartRef = React.useRef({ x: 0, y: 0 });

  const handleTitleMouseDown = React.useCallback((e) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  React.useEffect(() => {
    if (!isDragging) return;

    function handleMouseMove(e) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      onDrag(dx, dy);
    }

    function handleMouseUp() {
      setIsDragging(false);
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onDrag]);

  // Resize handler for corner handle
  React.useEffect(() => {
    const resizeHandle = resizeHandleRef.current;
    if (!resizeHandle) return;

    let isResizing = false;
    let resizeStartX = 0;
    let resizeStartY = 0;

    function handleMouseDown(e) {
      isResizing = true;
      resizeStartX = e.clientX;
      resizeStartY = e.clientY;
      resizeHandle.style.cursor = 'nwse-resize';
      e.preventDefault();
    }

    function handleMouseMove(e) {
      if (!isResizing) return;
      const dw = e.clientX - resizeStartX;
      const dh = e.clientY - resizeStartY;
      resizeStartX = e.clientX;
      resizeStartY = e.clientY;
      onResize(dw, dh);
    }

    function handleMouseUp() {
      isResizing = false;
      resizeHandle.style.cursor = 'nwse-resize';
    }

    resizeHandle.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      resizeHandle.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [onResize]);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${window.x}px`,
        top: `${window.y}px`,
        width: `${window.width}px`,
        height: `${window.height}px`,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 4,
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto',
        zIndex: 951,
      }}
    >
      {/* Title bar */}
      <div
        ref={titleBarRef}
        onMouseDown={handleTitleMouseDown}
        style={{
          height: 32,
          padding: '0 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: `linear-gradient(90deg, ${typeInfo.color}22 0%, ${typeInfo.color}11 100%)`,
          borderBottom: `1px solid ${border}`,
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 11, fontWeight: 600, color: typeInfo.color }}>
            {vehicle.id}
          </span>
          <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 10, color: textSec }}>
            {typeInfo.label}
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 24,
            height: 24,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: textSec,
            fontSize: 16,
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => e.target.style.color = textPri}
          onMouseLeave={e => e.target.style.color = textSec}
        >
          <span className="material-icons" style={{ fontSize: 18 }}>close</span>
        </button>
      </div>

      {/* Canvas — mock video feed */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={window.width}
          height={window.height - 32}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
          }}
        />
      </div>

      {/* Resize handle — bottom right */}
      <div
        ref={resizeHandleRef}
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: 16,
          height: 16,
          cursor: 'nwse-resize',
          background: `linear-gradient(135deg, transparent 50%, ${typeInfo.color} 50%)`,
          opacity: 0.5,
          transition: 'opacity 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = '1'}
        onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}
      />
    </div>
  );
}

Object.assign(window, { FloatingVideoWindow });
