// USS.jsx — Unified Suppression System for Building Fire Operations

const { useEffect, useRef, useState } = React;

function HotspotVideoFeed({ hotspot, darkMode, isSelected, isSuppressed, isAiTargeted }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const feedRef = useRef(null);

  const bg = darkMode ? '#1E1E1E' : '#FFFFFF';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const borderColor = isAiTargeted ? '#00DCFF' : isSelected ? '#FF0000' : border;

  // Auto-scroll into view when selected
  React.useEffect(() => {
    if (isSelected && feedRef.current) {
      feedRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [isSelected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationTime = 0;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    function drawMockThermalVideo() {
      // Thermal/infrared style video for fire hotspot
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Gradient for thermal effect
      const gradient = ctx.createRadialGradient(canvasWidth / 2, canvasHeight / 2, 20, canvasWidth / 2, canvasHeight / 2, 80);
      gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
      gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.4)');
      gradient.addColorStop(1, 'rgba(100, 0, 0, 0.1)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(canvasWidth / 2, canvasHeight / 2, 80, 0, Math.PI * 2);
      ctx.fill();

      // Animated heat pulses
      const pulseRadius = 40 + Math.sin(animationTime / 10) * 15;
      ctx.strokeStyle = `rgba(255, ${Math.floor(100 + Math.sin(animationTime / 20) * 155)}, 0, 0.6)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(canvasWidth / 2, canvasHeight / 2, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Thermal scanlines
      ctx.strokeStyle = 'rgba(255, 100, 0, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvasHeight; i += 4) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvasWidth, i + Math.sin(animationTime / 50 + i / 20) * 2);
        ctx.stroke();
      }

      // Hotspot info overlay
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(`F${hotspot.floor + 1}`, 4, 12);

      ctx.font = '7px monospace';
      ctx.fillText(`(${hotspot.position.x.toFixed(0)}, ${hotspot.position.z.toFixed(0)})`, 4, 22);

      const now = new Date();
      const timeStr = now.toLocaleTimeString().split(' ')[0];
      ctx.fillText(timeStr, canvasWidth - 50, 12);

      animationTime++;
      animationRef.current = requestAnimationFrame(drawMockThermalVideo);
    }

    animationRef.current = requestAnimationFrame(drawMockThermalVideo);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [hotspot, darkMode]);

  return (
    <div
      ref={feedRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        minWidth: 140,
        borderRadius: 4,
        overflow: 'hidden',
        border: `2px solid ${borderColor}`,
        background: isAiTargeted ? (darkMode ? 'rgba(0,220,255,0.15)' : 'rgba(0,220,255,0.1)') : isSelected ? (darkMode ? 'rgba(255,0,0,0.15)' : 'rgba(255,0,0,0.1)') : bg,
        boxShadow: isAiTargeted ? '0 0 12px rgba(0,220,255,0.3)' : isSelected ? '0 0 12px rgba(255,0,0,0.3)' : 'none',
        transition: 'all 0.2s',
        flexShrink: 0,
      }}>
      <canvas
        ref={canvasRef}
        width={140}
        height={110}
        style={{
          display: 'block',
          background: '#000',
        }}
      />
      <div style={{
        padding: 6,
        fontSize: 9,
        color: darkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)',
        borderTop: `1px solid ${border}`,
      }}>
        <div style={{ fontWeight: 600, marginBottom: 1, fontSize: 8 }}>Hotspot {hotspot.id.slice(-4)}</div>
        <div style={{ fontSize: 8 }}>Floor {hotspot.floor + 1}</div>
      </div>
    </div>
  );
}

function USS({ darkMode }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraStateRef = useRef(null);
  const hotspotsRef = useRef([]);
  const suppressedHotspotsRef = useRef(new Map()); // Track suppressed hotspots and when they were suppressed
  const animateIdRef = useRef(null);
  const spawnIntervalRef = useRef(null);
  const onWindowResizeRef = useRef(null);
  const onMouseClickRef = useRef(null);
  const [hotspots, setHotspots] = useState([]);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [dragModeEnabled, setDragModeEnabled] = useState(false);
  const [rotateModeEnabled, setRotateModeEnabled] = useState(false);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);
  const [hideVehicles, setHideVehicles] = useState(false);
  const [vehicleAssignments, setVehicleAssignments] = useState({});
  const [assignmentState, setAssignmentState] = useState('idle'); // 'idle', 'awaiting_approval', 'deploying', 'assigned', 'failed'
  const [pendingAssignmentVehicles, setPendingAssignmentVehicles] = useState([]);
  const [suppressedHotspots, setSuppressedHotspots] = useState(new Set());
  const [autonomyMode, setAutonomyMode] = useState('manual'); // 'manual', 'man-in-the-loop', 'fully-autonomous'
  const [autonomyDropdownOpen, setAutonomyDropdownOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState(null); // Recommendation from AI
  const [autonomousPhase, setAutonomousPhase] = useState('idle'); // 'idle', 'analyzing', 'deploying'
  const [vehiclePayloads, setVehiclePayloads] = useState({}); // Track payload for each vehicle
  const [vehicleRefillingUntil, setVehicleRefillingUntil] = useState({}); // Track refill end time for each vehicle
  const [overrideAssignmentState, setOverrideAssignmentState] = useState('idle'); // 'idle', 'awaiting_approval', 'deploying', 'assigned', 'failed' — for man-in-the-loop override
  const [aiThoughtLog, setAiThoughtLog] = useState([]); // Log of AI thoughts for fully-autonomous mode

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const bgPanel = darkMode ? '#1E1E1E' : '#FFFFFF';
  const divider = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';

  const dragModeRef = React.useRef(false);
  const rotateModeRef = React.useRef(false);
  const autoRotateRef = React.useRef(true);
  const hideVehiclesRef = React.useRef(false);

  // Helper function to add thoughts to the AI thought log (deduplicates repeated thoughts)
  const addAiThought = (message, phase = 'analyzing') => {
    setAiThoughtLog(prev => {
      // Skip if the last thought is identical
      if (prev.length > 0) {
        const lastThought = prev[prev.length - 1];
        if (lastThought.message === message && lastThought.phase === phase) {
          return prev; // Skip duplicate
        }
      }

      const newThought = {
        id: Date.now() + Math.random(),
        timestamp: new Date().toLocaleTimeString(),
        message,
        phase, // 'analyzing', 'evaluating', 'recommending', 'deploying'
      };
      // Keep only last 20 thoughts
      const updated = [...prev, newThought];
      return updated.slice(-20);
    });
  };

  // Keep hotspotsRef in sync with hotspots state
  React.useEffect(() => {
    hotspotsRef.current = hotspots;
  }, [hotspots]);

  // Update suppressed hotspot meshes to green and remove after 3 seconds
  React.useEffect(() => {
    if (suppressedHotspots.size === 0) return;

    // Update mesh colors to green for newly suppressed hotspots
    suppressedHotspots.forEach(hotspotId => {
      if (!suppressedHotspotsRef.current.has(hotspotId)) {
        // Mark when this hotspot was suppressed
        suppressedHotspotsRef.current.set(hotspotId, Date.now());

        // Find the hotspot mesh and change its color to green
        const hotspot = hotspotsRef.current.find(h => h.id === hotspotId);
        if (hotspot && hotspot.mesh && hotspot.mesh.material) {
          hotspot.mesh.material.color.setHex(0x00FF00); // Green
          hotspot.mesh.material.emissive.setHex(0x00FF00);
        }
      }
    });

    const timer = setTimeout(() => {
      // Remove mesh from scene and from hotspotsRef
      suppressedHotspots.forEach(hotspotId => {
        const hotspot = hotspotsRef.current.find(h => h.id === hotspotId);
        if (hotspot && hotspot.mesh && sceneRef.current) {
          sceneRef.current.remove(hotspot.mesh);
        }
      });

      // Remove from hotspotsRef
      hotspotsRef.current = hotspotsRef.current.filter(h => !suppressedHotspots.has(h.id));

      // Update state
      setHotspots(prev => prev.filter(h => !suppressedHotspots.has(h.id)));
      setSuppressedHotspots(new Set());
      setSelectedHotspot(null);

      // Clean up the suppressed hotspots ref
      suppressedHotspots.forEach(id => suppressedHotspotsRef.current.delete(id));
    }, 3000);

    return () => clearTimeout(timer);
  }, [suppressedHotspots]);

  // Clear pending selections when switching hotspots
  React.useEffect(() => {
    setPendingAssignmentVehicles([]);
    setAssignmentState('idle');
    setOverrideAssignmentState('idle');
  }, [selectedHotspot]);

  // Clear AI thought log when autonomy mode changes
  React.useEffect(() => {
    setAiThoughtLog([]);
  }, [autonomyMode]);

  React.useEffect(() => {
    dragModeRef.current = dragModeEnabled;
  }, [dragModeEnabled]);

  React.useEffect(() => {
    rotateModeRef.current = rotateModeEnabled;
  }, [rotateModeEnabled]);

  React.useEffect(() => {
    autoRotateRef.current = autoRotateEnabled;
  }, [autoRotateEnabled]);

  React.useEffect(() => {
    hideVehiclesRef.current = hideVehicles;
  }, [hideVehicles]);

  // Initialize vehicle payloads on mount
  React.useEffect(() => {
    const ussVehicles = [
      ...Array.from({ length: 5 }, (_, i) => `UAV-${i + 1}`),
      ...Array.from({ length: 5 }, (_, i) => `UGV-${i + 1}`),
    ];

    const initialPayloads = {};
    ussVehicles.forEach(vehicleId => {
      initialPayloads[vehicleId] = 100; // Start with 100% payload
    });

    setVehiclePayloads(initialPayloads);
    setVehicleRefillingUntil({});
  }, []);

  // Check for vehicles that need to finish refilling
  React.useEffect(() => {
    const now = Date.now();
    const needsUpdate = Object.entries(vehicleRefillingUntil).some(([_, endTime]) => now >= endTime && endTime > 0);

    if (needsUpdate) {
      setVehicleRefillingUntil(prev => {
        const next = { ...prev };
        Object.entries(next).forEach(([vehicleId, endTime]) => {
          if (now >= endTime && endTime > 0) {
            // Refill complete - restore to 100%
            setVehiclePayloads(prevPayloads => ({ ...prevPayloads, [vehicleId]: 100 }));
            delete next[vehicleId];
          }
        });
        return next;
      });
    }
  }, [vehicleRefillingUntil]);

  // Update refill countdown display every 500ms
  React.useEffect(() => {
    if (Object.keys(vehicleRefillingUntil).length === 0) return; // No vehicles refilling, skip timer

    const timer = setInterval(() => {
      // Force a re-render to update countdown display
      setVehicleRefillingUntil(prev => ({ ...prev })); // Shallow copy to trigger re-render
    }, 500);

    return () => clearInterval(timer);
  }, [vehicleRefillingUntil]);

  // Auto-refuel vehicles when payload drops below 20%
  React.useEffect(() => {
    const ussVehicles = [
      ...Array.from({ length: 5 }, (_, i) => `UAV-${i + 1}`),
      ...Array.from({ length: 5 }, (_, i) => `UGV-${i + 1}`),
    ];

    const now = Date.now();
    const needsRefueling = {};

    ussVehicles.forEach(vehicleId => {
      const currentPayload = vehiclePayloads[vehicleId] || 100;
      const isCurrentlyRefueling = vehicleRefillingUntil[vehicleId] && now < vehicleRefillingUntil[vehicleId];

      // If payload is low and not already refueling, start refueling
      if (currentPayload < 20 && !isCurrentlyRefueling) {
        needsRefueling[vehicleId] = Date.now() + 20000; // 20 second refill time
      }
    });

    if (Object.keys(needsRefueling).length > 0) {
      setVehicleRefillingUntil(prev => ({ ...prev, ...needsRefueling }));
    }
  }, [vehiclePayloads, vehicleRefillingUntil]);

  // Generate AI recommendations based on autonomy mode
  React.useEffect(() => {
    const ussVehicles = [
      ...Array.from({ length: 5 }, (_, i) => `UAV-${i + 1}`),
      ...Array.from({ length: 5 }, (_, i) => `UGV-${i + 1}`),
    ];

    if (autonomyMode === 'man-in-the-loop' && selectedHotspot) {
      // Man-in-the-loop: Recommend vehicles only for the user-selected hotspot
      const recommendation = generateAiRecommendation([selectedHotspot], ussVehicles, vehiclePayloads, vehicleRefillingUntil);
      setAiRecommendation(recommendation);
      setAutonomousPhase('idle');
    } else if (autonomyMode === 'fully-autonomous' && hotspots.length > 0) {
      // Fully autonomous: Recommend for all hotspots and auto-deploy with realistic timing
      // Only start analyzing if not already in progress
      if (autonomousPhase === 'idle') {
        const recommendation = generateAiRecommendation(hotspots, ussVehicles, vehiclePayloads, vehicleRefillingUntil);
        setAiRecommendation(recommendation);

        // Show analyzing phase first
        setAutonomousPhase('analyzing');

        // After 2 seconds, show deploying phase
        setTimeout(() => {
          setAutonomousPhase('deploying');
        }, 2000);

        // After 5 seconds total, deploy all recommendations
        if (recommendation && recommendation.recommendations.length > 0) {
          setTimeout(() => {
            const recommendedHotspots = recommendation.recommendations.map(r => r.hotshotId);
            const deployedVehicles = recommendation.recommendations.map(r => r.vehicleId);

            // Log deployment
            addAiThought(`Deploying ${deployedVehicles.length} vehicle${deployedVehicles.length > 1 ? 's' : ''}: ${deployedVehicles.join(', ')}`, 'deploying');

            // Consume payload and handle refilling
            setVehiclePayloads(prev => {
              const next = { ...prev };
              const nowRefilling = {};

              deployedVehicles.forEach(vehicleId => {
                const newPayload = (next[vehicleId] || 100) - 35; // Consume 35%
                next[vehicleId] = Math.max(0, newPayload);

                // If payload falls below 20%, start refilling
                if (next[vehicleId] < 20) {
                  nowRefilling[vehicleId] = Date.now() + 20000; // 20 second refill time
                }
              });

              if (Object.keys(nowRefilling).length > 0) {
                setVehicleRefillingUntil(prev => ({ ...prev, ...nowRefilling }));
              }

              return next;
            });

            setSuppressedHotspots(prev => new Set([...prev, ...recommendedHotspots]));
            setAutonomousPhase('idle');
          }, 5000);
        }
      }
    } else {
      setAiRecommendation(null);
      setAutonomousPhase('idle');
    }
  }, [autonomyMode, hotspots, selectedHotspot]);

  // Auto-scroll to selected hotspot in the control panel
  React.useEffect(() => {
    if (selectedHotspot) {
      const element = document.querySelector(`[data-hotspot-id="${selectedHotspot.id}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedHotspot]);

  // Focus camera on selected hotspot
  React.useEffect(() => {
    if (selectedHotspot && cameraStateRef.current) {
      const cameraState = cameraStateRef.current;
      const targetPanX = selectedHotspot.position.x;
      const targetPanZ = selectedHotspot.position.z;

      // Smoothly animate camera to hotspot (over ~500ms)
      const startPanX = cameraState.panX;
      const startPanZ = cameraState.panY;
      const startTime = Date.now();
      const duration = 500; // milliseconds

      const animatePan = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out cubic
        const easeProgress = 1 - Math.pow(1 - progress, 3);

        cameraState.panX = startPanX + (targetPanX - startPanX) * easeProgress;
        cameraState.panY = startPanZ + (targetPanZ - startPanZ) * easeProgress;

        if (progress < 1) {
          requestAnimationFrame(animatePan);
        }
      };

      animatePan();
    }
  }, [selectedHotspot]);

  const resetCamera = () => {
    if (cameraStateRef.current) {
      cameraStateRef.current.manualAzimuth = -Math.PI / 2;  // Face front of building
      cameraStateRef.current.manualElevation = Math.PI / 6;  // 30 degrees up
      cameraStateRef.current.distance = 150;
      cameraStateRef.current.panX = 0;
      cameraStateRef.current.panY = 0;
    }
  };

  // Get the color for the Assign button - blue for manual mode
  const getAssignButtonColor = () => {
    return '#1B65F8'; // Blue for manual mode
  };

  // AI Recommendation Engine for Man-in-the-Loop mode
  const generateAiRecommendation = (activeHotspots, availableVehicles, payloads = {}, refillingUntil = {}) => {
    if (activeHotspots.length === 0 || availableVehicles.length === 0) {
      return null;
    }

    // Filter out vehicles that are refilling or have low payload
    const now = Date.now();
    const eligibleVehicles = availableVehicles.filter(vehicleId => {
      // Check if currently refilling
      if (refillingUntil[vehicleId] && now < refillingUntil[vehicleId]) {
        return false;
      }
      // Check if payload is above threshold (20%)
      if ((payloads[vehicleId] || 0) < 20) {
        return false;
      }
      return true;
    });

    if (eligibleVehicles.length === 0) {
      addAiThought(`No eligible vehicles available (all refilling or low payload)`, 'analyzing');
      return null; // No eligible vehicles
    }

    // Log analysis start
    addAiThought(`Analyzing ${activeHotspots.length} hotspot${activeHotspots.length > 1 ? 's' : ''} with ${eligibleVehicles.length} vehicle${eligibleVehicles.length > 1 ? 's' : ''}`, 'analyzing');

    // Helper: calculate Euclidean distance
    const calcDistance = (x1, z1, x2, z2) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      return Math.sqrt(dx * dx + dz * dz);
    };

    // Helper: estimate ETA in seconds based on vehicle type and distance
    const calcETA = (distance, vehicleType) => {
      const speed = vehicleType.startsWith('UAV') ? 20 : 15; // UAVs are faster
      return Math.ceil(distance / speed);
    };

    // Build USS-only vehicle data (mock data for suppression vehicles)
    const vehicleMap = {};
    eligibleVehicles.forEach((vehicleId, index) => {
      const isUAV = vehicleId.startsWith('UAV');
      const vehicleNum = parseInt(vehicleId.split('-')[1]);

      vehicleMap[vehicleId] = {
        id: vehicleId,
        label: vehicleId,
        type: isUAV ? 'uav' : 'ugv',
        // Mock position based on vehicle ID (spread around building)
        position: {
          x: (index % 3) * 30 - 30,
          z: Math.floor(index / 3) * 30 - 30,
        },
        // Mock fuel based on vehicle number (less fuel = higher index)
        fuel: isUAV ? (85 - (vehicleNum - 1) * 5) : (90 - (vehicleNum - 1) * 6),
        // Payload from state
        payload: payloads[vehicleId] || 100,
      };
    });

    // Score each vehicle-hotspot pair
    const scorePairs = () => {
      const pairs = [];

      activeHotspots.forEach(hotspot => {
        eligibleVehicles.forEach(vehicleId => {
          const vehicleData = vehicleMap[vehicleId];
          if (!vehicleData) return;

          // Calculate distance from vehicle position to hotspot
          const vehiclePos = vehicleData.position;
          const distance = calcDistance(vehiclePos.x, vehiclePos.z, hotspot.position.x, hotspot.position.z);
          const eta = calcETA(distance, vehicleData.type);
          const fuel = vehicleData.fuel;

          // Scoring: distance (lower better), fuel (higher better), type match
          const distanceScore = Math.max(0, 100 - distance * 2);
          const fuelScore = fuel > 70 ? 95 : fuel > 50 ? 85 : fuel > 30 ? 70 : 50;
          const typeScore = vehicleData.type === 'uav' ? 90 : 85; // UAVs preferred for fire suppression

          const overallScore = Math.round((distanceScore * 0.4 + fuelScore * 0.35 + typeScore * 0.25));

          pairs.push({
            vehicleId,
            hotshotId: hotspot.id,
            hotspotFloor: hotspot.floor,
            distance: Math.round(distance * 10) / 10,
            eta,
            fuel,
            payload: vehicleData.payload,
            distanceScore: Math.round(distanceScore),
            fuelScore: Math.round(fuelScore),
            typeScore: Math.round(typeScore),
            overallScore,
            vehicleType: vehicleData.type,
            vehicleLabel: vehicleData.label,
          });
        });
      });

      return pairs;
    };

    const pairs = scorePairs();
    if (pairs.length === 0) return null;

    // Greedy optimization: assign best vehicle to each hotspot (no duplicates)
    const assignments = [];
    const assignedVehicles = new Set();
    const assignedHotspots = new Set();

    // Sort by overall score descending
    pairs.sort((a, b) => b.overallScore - a.overallScore);

    pairs.forEach(pair => {
      if (!assignedVehicles.has(pair.vehicleId) && !assignedHotspots.has(pair.hotshotId)) {
        assignments.push(pair);
        assignedVehicles.add(pair.vehicleId);
        assignedHotspots.add(pair.hotshotId);
      }
    });

    // Generate explanations for each assignment
    const recommendations = assignments.map(assignment => {
      const explanations = [];

      if (assignment.distanceScore >= 85) {
        explanations.push(`Closest available vehicle (${assignment.distance}m)`);
      }
      if (assignment.fuelScore >= 85) {
        explanations.push(`Adequate fuel capacity (${assignment.fuel}%)`);
      }
      if (assignment.typeScore >= 90) {
        explanations.push(`Optimal vehicle type for suppression`);
      }

      // Check why other vehicles weren't selected
      const alternativeVehicles = pairs.filter(p =>
        p.hotshotId === assignment.hotshotId &&
        p.vehicleId !== assignment.vehicleId
      ).slice(0, 2);

      const alternatives = alternativeVehicles.map(alt => ({
        vehicleId: alt.vehicleId,
        reason: alt.distance > assignment.distance ?
          `${alt.vehicleId}: too far (${alt.distance}m)` :
          `${alt.vehicleId}: lower fuel (${alt.fuel}%)`
      }));

      return {
        vehicleId: assignment.vehicleId,
        vehicleLabel: assignment.vehicleLabel,
        hotshotId: assignment.hotshotId,
        hotspotFloor: assignment.hotspotFloor,
        distance: assignment.distance,
        eta: assignment.eta,
        fuel: assignment.fuel,
        payload: assignment.payload,
        overallScore: assignment.overallScore,
        distanceScore: assignment.distanceScore,
        fuelScore: assignment.fuelScore,
        typeScore: assignment.typeScore,
        explanations,
        alternatives,
      };
    });

    // Log recommendations
    if (recommendations.length > 0) {
      recommendations.forEach(rec => {
        addAiThought(`Recommending ${rec.vehicleLabel} → Floor ${rec.hotspotFloor + 1} (Score: ${rec.overallScore}, ETA: ${rec.eta}s, Payload: ${Math.round(rec.payload)}%)`, 'recommending');
      });
    } else {
      addAiThought('No valid recommendations generated', 'analyzing');
    }

    return {
      recommendations,
      totalScore: Math.round(recommendations.reduce((sum, r) => sum + r.overallScore, 0) / recommendations.length),
      totalEta: Math.max(...recommendations.map(r => r.eta)),
    };
  };

  useEffect(() => {
    if (!containerRef.current) {
      console.log('Container not ready');
      return;
    }

    const THREE = window.THREE;
    if (!THREE) {
      console.error('Three.js not loaded');
      return;
    }

    let initTimer = null;
    let resizeObserver = null;
    let animFrameId = null;

    const initializeScene = () => {
      const width = containerRef.current?.clientWidth;
      const height = containerRef.current?.clientHeight;

      console.log('USS initializing with dimensions:', width, 'x', height);

      // Create scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.Fog(0x000000, 500, 1000);
      sceneRef.current = scene;

      // Create camera
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
      camera.position.set(100, 410, 150);
      camera.lookAt(0, 270, 0);  // Look at adjusted focal point

      // Create renderer
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowShadowMap;

      try {
        // Style renderer to fill flex space
        renderer.domElement.style.flex = '1';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.display = 'block';
        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;
        console.log('Renderer created and appended');
      } catch (e) {
        console.error('Failed to append renderer:', e);
        return;
      }

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(100, 200, 100);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 2048;
      directionalLight.shadow.mapSize.height = 2048;
      directionalLight.shadow.camera.far = 500;
      scene.add(directionalLight);

      console.log('Lighting created');

      // Create building (50 storeys, 20 windows per floor, cyan wireframe)
      const buildingGroup = new THREE.Group();
      buildingGroup.position.y = 300;  // Center building vertically on canvas (adjusted for fixed video feed section)
      const STOREYS = 50;
      const STOREY_HEIGHT = 3;
      const FLOOR_WIDTH = 30;
      const FLOOR_DEPTH = 30;

      // Main structure - cyan building with glow
      const buildingGeom = new THREE.BoxGeometry(FLOOR_WIDTH, STOREYS * STOREY_HEIGHT, FLOOR_DEPTH);
      const buildingMat = new THREE.MeshStandardMaterial({
        color: 0x00DCFF,
        transparent: true,
        opacity: 0.25,
        emissive: 0x00DCFF,
        emissiveIntensity: 0.5,
      });
      const buildingMesh = new THREE.Mesh(buildingGeom, buildingMat);
      buildingMesh.castShadow = true;
      buildingGroup.add(buildingMesh);

      // Add windows on all four sides
      const windowsPerRow = 5;
      const windowsPerCol = 4;
      const windowSize = 0.6;
      const spacingX = FLOOR_WIDTH / (windowsPerRow + 1);
      const spacingZ = FLOOR_DEPTH / (windowsPerRow + 1);

      const windowMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        emissive: 0x00DCFF,
        emissiveIntensity: 0.6,
      });

      for (let floor = 0; floor < STOREYS; floor++) {
        const y = -STOREYS * STOREY_HEIGHT / 2 + floor * STOREY_HEIGHT + STOREY_HEIGHT / 2;

        for (let row = 0; row < windowsPerRow; row++) {
          for (let col = 0; col < windowsPerCol; col++) {
            const wy = y - STOREY_HEIGHT / 2 + (STOREY_HEIGHT / (windowsPerCol + 1)) * (col + 1);

            // Front face (positive z)
            const x1 = -FLOOR_WIDTH / 2 + spacingX * (row + 1);
            const windowGeom1 = new THREE.PlaneGeometry(windowSize, windowSize);
            const windowMesh1 = new THREE.Mesh(windowGeom1, windowMat);
            windowMesh1.position.set(x1, wy, FLOOR_DEPTH / 2 + 0.1);
            windowMesh1.rotation.y = 0;
            buildingGroup.add(windowMesh1);

            // Back face (negative z)
            const x2 = FLOOR_WIDTH / 2 - spacingX * (row + 1);
            const windowGeom2 = new THREE.PlaneGeometry(windowSize, windowSize);
            const windowMesh2 = new THREE.Mesh(windowGeom2, windowMat);
            windowMesh2.position.set(x2, wy, -FLOOR_DEPTH / 2 - 0.1);
            windowMesh2.rotation.y = Math.PI;
            buildingGroup.add(windowMesh2);

            // Left face (negative x)
            const z3 = -FLOOR_DEPTH / 2 + spacingZ * (row + 1);
            const windowGeom3 = new THREE.PlaneGeometry(windowSize, windowSize);
            const windowMesh3 = new THREE.Mesh(windowGeom3, windowMat);
            windowMesh3.position.set(-FLOOR_WIDTH / 2 - 0.1, wy, z3);
            windowMesh3.rotation.y = -Math.PI / 2;
            buildingGroup.add(windowMesh3);

            // Right face (positive x)
            const z4 = FLOOR_DEPTH / 2 - spacingZ * (row + 1);
            const windowGeom4 = new THREE.PlaneGeometry(windowSize, windowSize);
            const windowMesh4 = new THREE.Mesh(windowGeom4, windowMat);
            windowMesh4.position.set(FLOOR_WIDTH / 2 + 0.1, wy, z4);
            windowMesh4.rotation.y = Math.PI / 2;
            buildingGroup.add(windowMesh4);
          }
        }
      }

      scene.add(buildingGroup);
      console.log('Building created with', STOREYS, 'storeys');

      // Create drone swarm (100 cyan drones orbiting)
      const drones = [];
      for (let i = 0; i < 100; i++) {
        const droneGeom = new THREE.SphereGeometry(0.4, 8, 8);
        const droneMat = new THREE.MeshStandardMaterial({
          color: 0x00DCFF,
          emissive: 0x00DCFF,
          emissiveIntensity: 0.8,
        });
        const droneMesh = new THREE.Mesh(droneGeom, droneMat);
        drones.push(droneMesh);
        scene.add(droneMesh);
      }
      console.log('Drones created:', drones.length);

      // Create suppression vehicles (5 red UAVs, 5 orange UGVs)
      const vehicles = [];
      for (let i = 0; i < 10; i++) {
        const isUAV = i < 5;
        const vehicleGeom = new THREE.BoxGeometry(1.5, 1.5, 2.5);
        const vehicleColor = isUAV ? 0xFF6B6B : 0xFFA500;
        const vehicleMat = new THREE.MeshStandardMaterial({
          color: vehicleColor,
          emissive: vehicleColor,
          emissiveIntensity: 0.7,
        });
        const vehicleMesh = new THREE.Mesh(vehicleGeom, vehicleMat);
        vehicleMesh.castShadow = true;
        vehicles.push({ id: (isUAV ? 'UAV-' : 'UGV-') + (i + 1), mesh: vehicleMesh });
        scene.add(vehicleMesh);
      }
      console.log('Vehicles created:', vehicles.length);

      // Raycaster for hotspot selection
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      const onMouseClick = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const hotspotMeshes = hotspotsRef.current.map(h => h.mesh);
        const intersects = raycaster.intersectObjects(hotspotMeshes);

        if (intersects.length > 0) {
          const clickedHotspot = hotspotsRef.current.find(h => h.mesh === intersects[0].object);
          if (clickedHotspot) {
            setSelectedHotspot(clickedHotspot);
          }
        }
      };

      onMouseClickRef.current = onMouseClick;
      renderer.domElement.addEventListener('click', onMouseClick);

      // Camera control state
      const cameraState = {
        manualAzimuth: 0,
        manualElevation: Math.PI / 3,  // 60 degrees up (steeper angle pushes building higher on screen)
        distance: 220,
        minDistance: 40,
        maxDistance: 300,
        isRotating: false,
        isPanning: false,
        lastX: 0,
        lastY: 0,
        panX: 0,
        panY: 0,
      };

      // Store in ref so it can be accessed from outside
      cameraStateRef.current = cameraState;

      // Mouse rotation and panning handling
      const onMouseDown = (event) => {
        event.preventDefault();

        if (event.button === 0) {  // Left mouse button
          // If drag mode is enabled, pan; otherwise rotate (default or explicit rotate mode)
          if (dragModeRef.current) {
            cameraState.isPanning = true;
            cameraState.lastX = event.clientX;
            cameraState.lastY = event.clientY;
          } else {
            // Rotate (default or explicit rotate mode)
            cameraState.isRotating = true;
            cameraState.lastX = event.clientX;
            cameraState.lastY = event.clientY;
          }
        } else if (event.button === 2) {  // Right mouse button — always pan (backward compatibility)
          cameraState.isPanning = true;
          cameraState.lastX = event.clientX;
          cameraState.lastY = event.clientY;
        }
      };

      const onMouseMove = (event) => {
        if (cameraState.isRotating) {
          const deltaX = event.clientX - cameraState.lastX;
          const deltaY = event.clientY - cameraState.lastY;

          cameraState.manualAzimuth -= deltaX * 0.005;
          cameraState.manualElevation += deltaY * 0.005;
          cameraState.manualElevation = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, cameraState.manualElevation));

          cameraState.lastX = event.clientX;
          cameraState.lastY = event.clientY;
        } else if (cameraState.isPanning) {
          const deltaX = event.clientX - cameraState.lastX;
          const deltaY = event.clientY - cameraState.lastY;

          // Simple pan: drag moves the focal point directly
          cameraState.panX += deltaX * 0.4;
          cameraState.panY -= deltaY * 0.4;

          cameraState.lastX = event.clientX;
          cameraState.lastY = event.clientY;
        }
      };

      const onMouseUp = () => {
        cameraState.isRotating = false;
        cameraState.isPanning = false;
        // Resume auto-rotation after 3 seconds of inactivity
        cameraState.autoResumeTimeout = setTimeout(() => {
          cameraState.autoRotate = true;
        }, 3000);
      };

      // Zoom handling (disabled in drag mode)
      const onWheel = (event) => {
        // Don't zoom if drag mode is enabled — drag mode is for panning only
        if (dragModeRef.current) {
          return;
        }
        event.preventDefault();
        const zoomSpeed = 10;
        const direction = event.deltaY > 0 ? 1 : -1;
        cameraState.distance += direction * zoomSpeed;
        cameraState.distance = Math.max(cameraState.minDistance, Math.min(cameraState.maxDistance, cameraState.distance));
      };

      renderer.domElement.addEventListener('mousedown', onMouseDown);
      renderer.domElement.addEventListener('mousemove', onMouseMove);
      renderer.domElement.addEventListener('mouseup', onMouseUp);
      renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

      // Main animation loop
      const animateId = setInterval(() => {
        requestAnimationFrame(() => {
          const time = Date.now() * 0.0001;

          // Update camera position based on control state
          let azimuth, elevation;

          if (autoRotateRef.current) {
            // Auto-rotation
            azimuth = time;
            elevation = Math.PI / 6;
          } else {
            // Manual rotation
            azimuth = cameraState.manualAzimuth;
            elevation = cameraState.manualElevation;
          }

          const camDistance = cameraState.distance;
          const focalX = cameraState.panX;
          const focalY = 270;  // Adjusted focal point for better positioning
          const focalZ = cameraState.panY;

          camera.position.x = Math.cos(azimuth) * Math.cos(elevation) * camDistance + focalX;
          camera.position.y = focalY + Math.sin(elevation) * camDistance;
          camera.position.z = Math.sin(azimuth) * Math.cos(elevation) * camDistance + focalZ;
          camera.lookAt(focalX, focalY, focalZ);

          // Update drone positions (orbiting at building height)
          drones.forEach((drone, i) => {
            const orbitTime = time + (i / drones.length) * Math.PI * 2;
            const orbitRadius = 70 + Math.sin(time * 2 + i) * 15;
            // Distribute drones throughout the building height, centered around the building (at y=300)
            const droneHeight = 270 + (i % 25) * 5;  // Range: 270 to 390 (around building center at y=300)

            drone.position.x = Math.cos(orbitTime) * orbitRadius;
            drone.position.y = droneHeight;
            drone.position.z = Math.sin(orbitTime) * orbitRadius;

            // Hide drones if hideVehicles is enabled
            drone.visible = !hideVehiclesRef.current;
          });

          // Update vehicle positions (UAVs hover, UGVs patrol on ground)
          vehicles.forEach((vehicle, i) => {
            const isUAV = i < 5;
            const vehicleAngle = time * 0.5 + (i / vehicles.length) * Math.PI * 2;

            if (isUAV) {
              // UAVs hover in the air around building
              const orbitRadius = 50 + Math.sin(time * 1.5 + i) * 10;
              vehicle.mesh.position.x = Math.cos(vehicleAngle) * orbitRadius;
              vehicle.mesh.position.y = 270 + (i % 5) * 10;  // Hover at various heights around building (y=300)
              vehicle.mesh.position.z = Math.sin(vehicleAngle) * orbitRadius;
            } else {
              // UGVs patrol on the ground around building (at building base level)
              const orbitRadius = 75;  // Larger orbit radius for ground vehicles
              vehicle.mesh.position.x = Math.cos(vehicleAngle) * orbitRadius;
              vehicle.mesh.position.y = 225;  // Ground level (building base at y=300-75=225)
              vehicle.mesh.position.z = Math.sin(vehicleAngle) * orbitRadius;
            }

            // Hide vehicles if hideVehicles is enabled
            vehicle.mesh.visible = !hideVehiclesRef.current;
          });

          // Render scene
          renderer.render(scene, camera);
        });
      }, 16); // ~60fps
      animateIdRef.current = animateId;

      // Spawn hotspots with randomization on window positions
      const spawnInterval = setInterval(() => {
        try {
          if (!scene || !hotspotsRef.current) {
            console.warn('Spawn interval: scene or hotspotsRef is null');
            return;
          }

          const activeHotspots = hotspotsRef.current.filter(h => !h.suppressed);

          // Random spawn probability based on current count
          // More likely to spawn if count is low, less likely if high
          let spawnProbability = 0.7;  // Base 70% chance
          if (activeHotspots.length > 10) spawnProbability = 0.2;
          else if (activeHotspots.length > 8) spawnProbability = 0.4;
          else if (activeHotspots.length > 6) spawnProbability = 0.6;

          // Decide whether to spawn this cycle
          if (Math.random() < spawnProbability && activeHotspots.length < 15) {
            // Random floor (0-49)
            const floor = Math.floor(Math.random() * STOREYS);
            const y = -STOREYS * STOREY_HEIGHT / 2 + floor * STOREY_HEIGHT + STOREY_HEIGHT / 2;
            const wy = y - STOREY_HEIGHT / 2 + (STOREY_HEIGHT / (windowsPerCol + 1)) * (Math.floor(Math.random() * windowsPerCol) + 1);
            const floorY = wy + 300;  // Add building Y offset (adjusted for building position at y=300)

            // Randomly choose one of four building faces and a window on that face
            const face = Math.floor(Math.random() * 4);
            const row = Math.floor(Math.random() * windowsPerRow);
            let x, z;

            if (face === 0) {
              // Front face (positive z)
              x = -FLOOR_WIDTH / 2 + spacingX * (row + 1);
              z = FLOOR_DEPTH / 2 + 0.5;
            } else if (face === 1) {
              // Back face (negative z)
              x = FLOOR_WIDTH / 2 - spacingX * (row + 1);
              z = -FLOOR_DEPTH / 2 - 0.5;
            } else if (face === 2) {
              // Left face (negative x)
              x = -FLOOR_WIDTH / 2 - 0.5;
              z = -FLOOR_DEPTH / 2 + spacingZ * (row + 1);
            } else {
              // Right face (positive x)
              x = FLOOR_WIDTH / 2 + 0.5;
              z = FLOOR_DEPTH / 2 - spacingZ * (row + 1);
            }

            // Create hotspot mesh
            const hotspotGeom = new THREE.SphereGeometry(2, 16, 16);
            const hotspotMat = new THREE.MeshStandardMaterial({
              color: 0xFF0000,
              emissive: 0xFF0000,
              emissiveIntensity: 1.0,
            });
            const hotspotMesh = new THREE.Mesh(hotspotGeom, hotspotMat);
            hotspotMesh.position.set(x, floorY, z);

            // Random lifetime for each hotspot (20-40 seconds)
            const lifetime = 20000 + Math.random() * 20000;

            const hotspot = {
              id: `hotspot-${Date.now()}`,
              mesh: hotspotMesh,
              floor,
              position: { x, y: floorY, z },
              createdAt: Date.now(),
              lifetime,
              suppressed: false,
            };

            hotspotsRef.current.push(hotspot);
            scene.add(hotspotMesh);

            setHotspots([...hotspotsRef.current.filter(h => !h.suppressed)]);
            console.log('Hotspot spawned on face', face, '. Total:', hotspotsRef.current.length);
          }

          // Remove hotspots based on their individual lifetime
          hotspotsRef.current = hotspotsRef.current.filter(h => {
            const age = Date.now() - h.createdAt;
            if (age > h.lifetime && !h.suppressed) {
              scene.remove(h.mesh);
              return false;
            }
            return true;
          });
        } catch (e) {
          console.error('Error in hotspot spawn interval:', e);
        }
      }, 1000);
      spawnIntervalRef.current = spawnInterval;

      // Handle window resize and layout changes
      const onWindowResize = () => {
        const newWidth = containerRef.current?.clientWidth || width;
        const newHeight = containerRef.current?.clientHeight || height;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      };

      onWindowResizeRef.current = onWindowResize;
      window.addEventListener('resize', onWindowResize);

      // Watch for canvas container size changes (when video feeds appear/disappear)
      let resizeObserver = null;
      if (containerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          onWindowResize();
        });
        resizeObserver.observe(containerRef.current);
      }
    };

    // Wait for panel animation to start, then poll for dimensions
    let checkCount = 0;
    let timedOut = false;
    const checkAndInit = () => {
      const width = containerRef.current?.clientWidth;
      const height = containerRef.current?.clientHeight;
      checkCount++;

      if (width > 50 && height > 50 && !rendererRef.current) {
        console.log('USS initialized with dimensions:', width, 'x', height);
        timedOut = false;
        initializeScene();
        return;
      }

      // Keep polling until dimensions appear or timeout
      if (checkCount < 600) {  // ~10 seconds at 60fps
        animFrameId = requestAnimationFrame(checkAndInit);
      } else {
        console.warn('USS: container dimensions never became valid, will reinitialize if panel expands');
        timedOut = true;
        // Continue checking periodically even after initial timeout
        animFrameId = requestAnimationFrame(checkAndInit);
      }
    };

    // Start polling after a small delay to let the panel begin animating in
    initTimer = setTimeout(() => {
      animFrameId = requestAnimationFrame(checkAndInit);
    }, 50);

    // Cleanup
    return () => {
      try {
        if (animFrameId) cancelAnimationFrame(animFrameId);
        if (animateIdRef.current) clearInterval(animateIdRef.current);
        if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
        if (onWindowResizeRef.current) window.removeEventListener('resize', onWindowResizeRef.current);

        if (rendererRef.current?.domElement) {
          if (onMouseClickRef.current) {
            rendererRef.current.domElement.removeEventListener('click', onMouseClickRef.current);
          }
          // Remove camera control listeners only if they exist
          rendererRef.current.domElement.removeEventListener('mousedown', onMouseDown);
          rendererRef.current.domElement.removeEventListener('mousemove', onMouseMove);
          rendererRef.current.domElement.removeEventListener('mouseup', onMouseUp);
          rendererRef.current.domElement.removeEventListener('wheel', onWheel);
        }

        if (cameraStateRef.current?.autoResumeTimeout) {
          clearTimeout(cameraStateRef.current.autoResumeTimeout);
        }

        if (rendererRef.current) {
          rendererRef.current.dispose();
          rendererRef.current = null;
        }

        if (containerRef.current?.children.length > 0) {
          while (containerRef.current.firstChild) {
            containerRef.current.removeChild(containerRef.current.firstChild);
          }
        }
      } catch (e) {
        console.error('Error in USS cleanup:', e);
      }
    };
  }, []);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0a0e27' }}>
      {/* 3D Viewport */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#0a0e27',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Hotspot Video Feeds — Top of viewport (permanent section) */}
        <div style={{
          display: 'flex',
          gap: 6,
          padding: '8px 12px',
          background: darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.2)',
          borderBottom: `1px solid ${divider}`,
          overflow: 'auto',
          flexShrink: 0,
          height: '160px',
          alignItems: hotspots.length === 0 ? 'center' : 'flex-start',
          justifyContent: hotspots.length === 0 ? 'center' : 'flex-start',
        }}>
          {hotspots.length === 0 ? (
            <div style={{
              fontSize: 12,
              color: textSec,
              fontStyle: 'italic',
            }}>
              No active hotspots
            </div>
          ) : (
            hotspots.map(h => {
              const isSuppressed = suppressedHotspots.has(h.id);
              const isAiTargeted = autonomyMode === 'fully-autonomous' && aiRecommendation?.recommendations.some(rec => rec.hotshotId === h.id);

              if (isSuppressed) {
                return (
                  <div
                    key={h.id}
                    style={{
                      minWidth: 140,
                      borderRadius: 4,
                      overflow: 'hidden',
                      border: '2px solid #30D847',
                      background: darkMode ? 'rgba(48,216,71,0.15)' : 'rgba(48,216,71,0.1)',
                      boxShadow: '0 0 12px rgba(48,216,71,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 110,
                      flexShrink: 0,
                      cursor: 'pointer',
                    }}
                    onClick={() => setSelectedHotspot(h)}
                  >
                    <div style={{
                      textAlign: 'center',
                      padding: 12,
                    }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#30D847',
                        letterSpacing: 0.5,
                        marginBottom: 4,
                        textTransform: 'uppercase',
                      }}>
                        Suppressed
                      </div>
                      <div style={{
                        fontSize: 9,
                        color: darkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)',
                      }}>
                        Hotspot {h.id.slice(-4)}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <HotspotVideoFeed
                  key={h.id}
                  hotspot={h}
                  darkMode={darkMode}
                  isSelected={selectedHotspot?.id === h.id}
                  isSuppressed={false}
                  isAiTargeted={isAiTargeted}
                />
              );
            })
          )}
        </div>

        {/* 3D Canvas Container */}
        {/* Control Stack Overlay — Top Right (below video feed section) */}
        <div style={{
          position: 'absolute',
          top: 176,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          zIndex: 100,
        }}>
          {/* Zoom In Button */}
          <button
            onClick={() => {
              if (cameraStateRef.current) {
                cameraStateRef.current.distance = Math.max(cameraStateRef.current.minDistance, cameraStateRef.current.distance - 10);
              }
            }}
            title="Zoom In"
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'rgba(0, 220, 255, 0.15)',
              border: '1px solid rgba(0, 220, 255, 0.4)',
              borderRadius: 4,
              color: '#00DCFF',
              fontSize: 20,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(0, 220, 255, 0.25)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.6)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 220, 255, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(0, 220, 255, 0.15)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.4)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            +
          </button>

          {/* Zoom Out Button */}
          <button
            onClick={() => {
              if (cameraStateRef.current) {
                cameraStateRef.current.distance = Math.min(cameraStateRef.current.maxDistance, cameraStateRef.current.distance + 10);
              }
            }}
            title="Zoom Out"
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'rgba(0, 220, 255, 0.15)',
              border: '1px solid rgba(0, 220, 255, 0.4)',
              borderRadius: 4,
              color: '#00DCFF',
              fontSize: 20,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(0, 220, 255, 0.25)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.6)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 220, 255, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(0, 220, 255, 0.15)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.4)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            −
          </button>

          {/* Auto-Rotate Button */}
          <button
            onClick={() => setAutoRotateEnabled(!autoRotateEnabled)}
            title={autoRotateEnabled ? "Pause Auto-Rotate" : "Play Auto-Rotate"}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: autoRotateEnabled ? 'rgba(0, 220, 255, 0.35)' : 'rgba(0, 220, 255, 0.15)',
              border: `1px solid ${autoRotateEnabled ? 'rgba(0, 220, 255, 0.8)' : 'rgba(0, 220, 255, 0.4)'}`,
              borderRadius: 4,
              color: '#00DCFF',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = autoRotateEnabled ? 'rgba(0, 220, 255, 0.45)' : 'rgba(0, 220, 255, 0.25)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.6)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 220, 255, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = autoRotateEnabled ? 'rgba(0, 220, 255, 0.35)' : 'rgba(0, 220, 255, 0.15)';
              e.currentTarget.style.borderColor = autoRotateEnabled ? 'rgba(0, 220, 255, 0.8)' : 'rgba(0, 220, 255, 0.4)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {autoRotateEnabled ? '⏸' : '▶'}
          </button>

          {/* Hide Vehicles Button */}
          <button
            onClick={() => setHideVehicles(!hideVehicles)}
            title={hideVehicles ? "Show Vehicles" : "Hide Vehicles"}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: hideVehicles ? 'rgba(0, 220, 255, 0.35)' : 'rgba(0, 220, 255, 0.15)',
              border: `1px solid ${hideVehicles ? 'rgba(0, 220, 255, 0.8)' : 'rgba(0, 220, 255, 0.4)'}`,
              borderRadius: 4,
              color: '#00DCFF',
              fontSize: 18,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = hideVehicles ? 'rgba(0, 220, 255, 0.45)' : 'rgba(0, 220, 255, 0.25)';
              e.currentTarget.style.borderColor = 'rgba(0, 220, 255, 0.6)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(0, 220, 255, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = hideVehicles ? 'rgba(0, 220, 255, 0.35)' : 'rgba(0, 220, 255, 0.15)';
              e.currentTarget.style.borderColor = hideVehicles ? 'rgba(0, 220, 255, 0.8)' : 'rgba(0, 220, 255, 0.4)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {hideVehicles ? '◯' : '◉'}
          </button>
        </div>
      </div>

      {/* Right Panels Container */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        width: 720,
        height: '100%',
        gap: 0,
      }}>

      {/* Control Panel */}
      <div
        style={{
          width: 360,
          height: '100%',
          background: bgPanel,
          display: 'flex',
          flexDirection: 'column',
          borderLeft: `1px solid ${divider}`,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: 16, borderBottom: `1px solid ${divider}`, flexShrink: 0, minHeight: 80 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#00DCFF', marginBottom: 8 }}>
            USS — BUILDING FIRE OPS
          </div>
          <div style={{ fontSize: 11, color: textSec, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
            <span>Autonomy:</span>
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setAutonomyDropdownOpen(!autonomyDropdownOpen)}
                style={{
                  background: 'transparent',
                  border: '1px solid #FFC700',
                  color: '#FFC700',
                  fontWeight: 600,
                  fontSize: 10,
                  padding: '4px 8px',
                  borderRadius: 3,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase',
                  letterSpacing: 0.3,
                }}
                onMouseEnter={e => {
                  if (!autonomyDropdownOpen) e.currentTarget.style.background = 'rgba(255,199,0,0.2)';
                }}
                onMouseLeave={e => {
                  if (!autonomyDropdownOpen) e.currentTarget.style.background = 'transparent';
                }}
              >
                {autonomyMode === 'manual' && 'Manual'}
                {autonomyMode === 'man-in-the-loop' && 'Man-in-the-Loop'}
                {autonomyMode === 'fully-autonomous' && 'Fully Autonomous'}
              </button>
              {autonomyDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 4,
                  background: darkMode ? '#2C2C2C' : '#FFFFFF',
                  border: `1px solid ${divider}`,
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  zIndex: 1000,
                  minWidth: 140,
                }}>
                  {[
                    { id: 'manual', label: 'Manual' },
                    { id: 'man-in-the-loop', label: 'Man-in-the-Loop' },
                    { id: 'fully-autonomous', label: 'Fully Autonomous' },
                  ].map(mode => (
                    <div
                      key={mode.id}
                      onClick={() => {
                        if (mode.id === 'fully-autonomous' && autonomyMode !== 'fully-autonomous') {
                          // Show password dialog for fully autonomous mode
                          setPasswordInput('');
                          setPasswordError('');
                          setPasswordDialogOpen(true);
                          setAutonomyDropdownOpen(false);
                        } else {
                          setAutonomyMode(mode.id);
                          setAutonomyDropdownOpen(false);
                        }
                      }}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        background: autonomyMode === mode.id ? 'rgba(255,199,0,0.2)' : 'transparent',
                        color: autonomyMode === mode.id ? '#FFC700' : textPri,
                        fontSize: 10,
                        fontWeight: autonomyMode === mode.id ? 600 : 500,
                        transition: 'all 0.15s',
                        borderBottom: mode.id !== 'fully-autonomous' ? `1px solid ${divider}` : 'none',
                      }}
                      onMouseEnter={e => {
                        if (autonomyMode !== mode.id) {
                          e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (autonomyMode !== mode.id) {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      {mode.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hotspots Section */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: textSec, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            Active Hotspots ({hotspots.length})
          </div>

          {hotspots.length === 0 ? (
            <div style={{ fontSize: 11, color: textSec, padding: '20px 10px', textAlign: 'center' }}>
              Monitoring building...
            </div>
          ) : (
            hotspots.map(h => {
              const isSuppressed = suppressedHotspots.has(h.id);
              const isSelected = selectedHotspot?.id === h.id;
              const isAiRecommended = autonomyMode === 'fully-autonomous' && aiRecommendation && aiRecommendation.recommendations.some(rec => rec.hotshotId === h.id);

              return (
                <div
                  key={h.id}
                  data-hotspot-id={h.id}
                  onClick={() => {
                    setSelectedHotspot(h);
                  }}
                  style={{
                    padding: 10,
                    margin: '4px 0',
                    background: isSuppressed
                      ? 'rgba(48,216,71,0.15)'
                      : isAiRecommended
                        ? 'rgba(0,220,255,0.15)'
                        : isSelected
                          ? 'rgba(255,0,0,0.2)'
                          : 'rgba(255,0,0,0.08)',
                    border: `1px solid ${isSuppressed ? '#30D847' : isAiRecommended ? 'rgba(0,220,255,0.5)' : isSelected ? '#FF0000' : 'rgba(255,0,0,0.4)'}`,
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 11,
                    color: textPri,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = isSuppressed ? 'rgba(48,216,71,0.2)' : isAiRecommended ? 'rgba(0,220,255,0.2)' : 'rgba(255,0,0,0.15)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = isSuppressed ? 'rgba(48,216,71,0.15)' : isAiRecommended ? 'rgba(0,220,255,0.15)' : 'rgba(255,0,0,0.08)';
                    }
                  }}
                >
                  {isSuppressed ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, color: '#30D847', fontSize: 10, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                        Suppressed
                      </div>
                    </div>
                  ) : isAiRecommended ? (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 700, color: '#00DCFF', fontSize: 10, letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 2 }}>
                        <svg width="14" height="14" viewBox="0 0 32 32" style={{ animation: 'orbit 4s linear infinite', transformOrigin: 'center', flexShrink: 0 }}>
                          <defs>
                            <linearGradient id="aiGradSmall" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
                              <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
                            </linearGradient>
                          </defs>
                          <circle cx="16" cy="16" r="4" fill="url(#aiGradSmall)" opacity="0.9" />
                          <circle cx="16" cy="5" r="2.5" fill="#00DCFF" opacity="0.8" />
                          <circle cx="27" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                          <circle cx="16" cy="27" r="2.5" fill="#00DCFF" opacity="0.8" />
                          <circle cx="5" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                          <line x1="16" y1="16" x2="16" y2="5" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                          <line x1="16" y1="16" x2="27" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                          <line x1="16" y1="16" x2="16" y2="27" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                          <line x1="16" y1="16" x2="5" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                          <circle cx="16" cy="16" r="14" fill="none" stroke="#00DCFF" strokeWidth="1" opacity="0.3" />
                        </svg>
                        GC3 AI Targeted
                      </div>
                      <div style={{ fontSize: 9, color: textSec }}>
                        Floor {h.floor + 1}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ fontWeight: 600, marginBottom: 3 }}>Floor {h.floor + 1}</div>
                      <div style={{ fontSize: 9, color: textSec }}>
                        Pos: ({h.position.x.toFixed(1)}, {h.position.z.toFixed(1)})
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Suppression Vehicles Panel */}
      <div
        style={{
          width: 360,
          height: '100%',
          background: bgPanel,
          display: 'flex',
          flexDirection: 'column',
          borderLeft: `1px solid ${divider}`,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: 16, borderBottom: `1px solid ${divider}`, flexShrink: 0, minHeight: 80 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#00DCFF', marginBottom: 8 }}>
            SUPPRESSION VEHICLES
          </div>
          <div style={{ fontSize: 11, color: textSec }}>
            {selectedHotspot ? `${vehicleAssignments[selectedHotspot.id]?.length || 0} assigned` : autonomyMode !== 'fully-autonomous' ? 'Select hotspot' : ''}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: autonomyMode === 'fully-autonomous' ? 'hidden' : 'auto', padding: 12 }}>
          {/* Add CSS for AI orb animation */}
          <style>{`
            @keyframes orbit {
              from {
                transform: rotate(0deg);
              }
              to {
                transform: rotate(360deg);
              }
            }
            .gc3-ai-orb {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              width: 20px;
              height: 20px;
              flex-shrink: 0;
            }
            .gc3-ai-orb-small {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              width: 14px;
              height: 14px;
              flex-shrink: 0;
            }
            .gc3-ai-orb svg {
              animation: orbit 4s linear infinite;
              transform-origin: center;
            }
          `}</style>

          {/* Accept Button (Man-in-the-Loop Mode) — sticky, matches Assign button position */}
          {autonomyMode === 'man-in-the-loop' && aiRecommendation && (
            <div style={{
              position: 'sticky',
              top: -12,
              marginBottom: 12,
              backgroundColor: bgPanel,
              padding: '12px 0 12px 0',
              zIndex: 100,
              borderBottom: `1px solid ${divider}`,
              marginLeft: -12,
              marginRight: -12,
              paddingLeft: 12,
              paddingRight: 12,
            }}>
              {assignmentState === 'idle' && (
                <button
                  onClick={() => {
                    // Accept AI recommendation and initiate deployment
                    const recommendedVehicles = aiRecommendation.recommendations.map(r => r.vehicleId);
                    const recommendedHotspots = aiRecommendation.recommendations.map(r => r.hotshotId);

                    setPendingAssignmentVehicles(recommendedVehicles);
                    setAssignmentState('awaiting_approval');

                    // Simulate commander approval and deployment
                    setTimeout(() => {
                      setAssignmentState('deploying');
                      // Simulate operator deployment
                      setTimeout(() => {
                        // Check if all recommended hotspots still exist
                        const allHotspotsExist = recommendedHotspots.every(hotspotId =>
                          hotspotsRef.current.some(h => h.id === hotspotId)
                        );

                        if (!allHotspotsExist) {
                          setAssignmentState('failed');
                          setPendingAssignmentVehicles([]);
                          setTimeout(() => setAssignmentState('idle'), 3000);
                        } else {
                          // Mark recommended hotspots as suppressed
                          setSuppressedHotspots(prev => new Set([...prev, ...recommendedHotspots]));
                          setPendingAssignmentVehicles([]);
                          setAssignmentState('assigned');
                          setTimeout(() => setAssignmentState('idle'), 2000);
                        }
                      }, 5000);
                    }, 5000);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(0,220,255,0.2)',
                    border: '1px solid rgba(0,220,255,0.5)',
                    color: '#00DCFF',
                    borderRadius: 4,
                    fontSize: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textTransform: 'uppercase',
                    letterSpacing: 0.3,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(0,220,255,0.3)';
                    e.currentTarget.style.borderColor = 'rgba(0,220,255,0.7)';
                    e.currentTarget.style.boxShadow = '0 0 12px rgba(0,220,255,0.3)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(0,220,255,0.2)';
                    e.currentTarget.style.borderColor = 'rgba(0,220,255,0.5)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Accept
                </button>
              )}
              {assignmentState === 'awaiting_approval' && (
                <div style={{
                  padding: '10px 14px',
                  background: 'rgba(0,220,255,0.15)',
                  border: '1px solid rgba(0,220,255,0.5)',
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#00DCFF',
                  textAlign: 'center',
                  letterSpacing: 0.3,
                  textTransform: 'uppercase',
                }}>
                  Awaiting Commander Approval...
                </div>
              )}
              {assignmentState === 'deploying' && (
                <div style={{
                  padding: '10px 14px',
                  background: 'rgba(0,220,255,0.15)',
                  border: '1px solid rgba(0,220,255,0.5)',
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#00DCFF',
                  textAlign: 'center',
                  letterSpacing: 0.3,
                  textTransform: 'uppercase',
                }}>
                  Deploying...
                </div>
              )}
              {assignmentState === 'failed' && (
                <div style={{
                  padding: '10px 14px',
                  background: 'rgba(255,53,98,0.15)',
                  border: '1px solid #FF3562',
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#FF3562',
                  textAlign: 'center',
                  letterSpacing: 0.3,
                  textTransform: 'uppercase',
                }}>
                  Deployment Failed - Hotspot Lost
                </div>
              )}
            </div>
          )}

          {/* Fully Autonomous Mode Container — 30/70 split */}
          {autonomyMode === 'fully-autonomous' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%', overflow: 'hidden' }}>
              {/* Fully Autonomous Mode Status — 30% */}
              <div style={{
                flex: '0 0 30%',
                padding: 12,
                background: darkMode ? 'rgba(0,220,255,0.1)' : 'rgba(0,220,255,0.08)',
                border: '1px solid rgba(0,220,255,0.4)',
                borderRadius: 6,
                overflowY: 'auto',
                overflowX: 'hidden',
              }}>
              {autonomousPhase === 'analyzing' && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, fontWeight: 700, color: '#00DCFF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    <svg width="20" height="20" viewBox="0 0 32 32" style={{ animation: 'orbit 4s linear infinite', transformOrigin: 'center' }}>
                      <defs>
                        <linearGradient id="aiGradAnalyzing" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
                          <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
                        </linearGradient>
                      </defs>
                      <circle cx="16" cy="16" r="4" fill="url(#aiGradAnalyzing)" opacity="0.9" />
                      <circle cx="16" cy="5" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="27" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="16" cy="27" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="5" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <line x1="16" y1="16" x2="16" y2="5" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="27" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="16" y2="27" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="5" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <circle cx="16" cy="16" r="14" fill="none" stroke="#00DCFF" strokeWidth="1" opacity="0.3" />
                    </svg>
                    GC3 AI Analyzing
                  </div>
                  <div style={{ fontSize: 10, color: textSec, fontStyle: 'italic' }}>Optimizing vehicle assignments...</div>
                </>
              )}
              {autonomousPhase === 'deploying' && aiRecommendation && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, fontWeight: 700, color: '#00DCFF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    <svg width="20" height="20" viewBox="0 0 32 32" style={{ animation: 'orbit 4s linear infinite', transformOrigin: 'center' }}>
                      <defs>
                        <linearGradient id="aiGradDeploy" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
                          <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
                        </linearGradient>
                      </defs>
                      <circle cx="16" cy="16" r="4" fill="url(#aiGradDeploy)" opacity="0.9" />
                      <circle cx="16" cy="5" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="27" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="16" cy="27" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <circle cx="5" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                      <line x1="16" y1="16" x2="16" y2="5" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="27" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="16" y2="27" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <line x1="16" y1="16" x2="5" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                      <circle cx="16" cy="16" r="14" fill="none" stroke="#00DCFF" strokeWidth="1" opacity="0.3" />
                    </svg>
                    GC3 AI Deploying
                  </div>
                  <div style={{ fontSize: 9, color: textPri, marginBottom: 8 }}>
                    {aiRecommendation.recommendations.map((rec, idx) => (
                      <div key={idx} style={{ marginBottom: 4, paddingLeft: 12, position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 0, top: 4, width: 3, height: 3, background: '#00DCFF', borderRadius: '50%' }}></span>
                        <span style={{ fontWeight: 600 }}>{rec.vehicleLabel}</span> → Floor {rec.hotspotFloor + 1}
                      </div>
                    ))}
                  </div>
                </>
              )}
              {autonomousPhase === 'idle' && (
                <div style={{ fontSize: 10, color: textSec, fontStyle: 'italic', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  Awaiting analysis...
                </div>
              )}
              </div>

              {/* AI Thought Log (Fully-Autonomous Mode) — 70% */}
              <div style={{
                flex: '1 1 70%',
                padding: 12,
                background: darkMode ? 'rgba(0,220,255,0.08)' : 'rgba(0,220,255,0.05)',
                border: '1px solid rgba(0,220,255,0.3)',
                borderRadius: 6,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#00DCFF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0 }}>
                AI Analysis Log
              </div>
              <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 6, overflowY: 'auto', overflowX: 'hidden', flex: 1 }}>
                {aiThoughtLog.length > 0 ? (
                  aiThoughtLog.map((thought) => {
                    const phaseColors = {
                      'analyzing': '#00DCFF',
                      'evaluating': '#1B65F8',
                      'recommending': '#30D847',
                      'deploying': '#FFC700',
                    };
                    const phaseColor = phaseColors[thought.phase] || '#00DCFF';

                    return (
                      <div
                        key={thought.id}
                        style={{
                          padding: 8,
                          background: `${phaseColor}10`,
                          border: `1px solid ${phaseColor}40`,
                          borderRadius: 4,
                          fontSize: 9,
                          color: textPri,
                        }}
                      >
                        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                          <span style={{ color: phaseColor, fontWeight: 700, minWidth: 14 }}>●</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ marginBottom: 2 }}>{thought.message}</div>
                            <div style={{ fontSize: 8, color: textSec }}>{thought.timestamp}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ fontSize: 10, color: textSec, fontStyle: 'italic', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    No analysis yet
                  </div>
                )}
              </div>
              </div>
            </div>
          )}

          {/* AI Recommendation Details (Man-in-the-Loop Mode) */}
          {autonomyMode === 'man-in-the-loop' && aiRecommendation && (
            <div style={{
              marginBottom: 12,
              padding: 12,
              background: darkMode ? 'rgba(0,220,255,0.1)' : 'rgba(0,220,255,0.08)',
              border: '1px solid rgba(0,220,255,0.4)',
              borderRadius: 6,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, fontWeight: 700, color: '#00DCFF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                <svg width="20" height="20" viewBox="0 0 32 32" className="gc3-ai-orb" style={{ animation: 'orbit 4s linear infinite', transformOrigin: 'center' }}>
                  <defs>
                    <linearGradient id="aiGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
                      <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
                    </linearGradient>
                  </defs>
                  <circle cx="16" cy="16" r="4" fill="url(#aiGradMain)" opacity="0.9" />
                  <circle cx="16" cy="5" r="2.5" fill="#00DCFF" opacity="0.8" />
                  <circle cx="27" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                  <circle cx="16" cy="27" r="2.5" fill="#00DCFF" opacity="0.8" />
                  <circle cx="5" cy="16" r="2.5" fill="#00DCFF" opacity="0.8" />
                  <line x1="16" y1="16" x2="16" y2="5" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                  <line x1="16" y1="16" x2="27" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                  <line x1="16" y1="16" x2="16" y2="27" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                  <line x1="16" y1="16" x2="5" y2="16" stroke="#00DCFF" strokeWidth="1" opacity="0.5" />
                  <circle cx="16" cy="16" r="14" fill="none" stroke="#00DCFF" strokeWidth="1" opacity="0.3" />
                </svg>
                GC3 AI Recommendation
              </div>

              {aiRecommendation.recommendations.map((rec, idx) => (
                <div key={idx} style={{
                  marginBottom: 12,
                  padding: 12,
                  background: darkMode ? 'rgba(0,220,255,0.05)' : 'rgba(0,220,255,0.03)',
                  border: `1px solid rgba(0,220,255,0.2)`,
                  borderRadius: 6,
                }}>
                  {/* Recommended Vehicle Header */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: textPri, marginBottom: 4 }}>
                      {rec.vehicleLabel}
                    </div>
                    <div style={{ fontSize: 10, color: textSec }}>
                      Floor {rec.hotspotFloor + 1} Hotspot
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, marginBottom: 12, padding: 10, background: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderRadius: 4 }}>
                    <div>
                      <div style={{ color: textSec, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.3 }}>Distance</div>
                      <div style={{ color: textPri, fontWeight: 700, fontSize: 12 }}>{rec.distance}m</div>
                    </div>
                    <div>
                      <div style={{ color: textSec, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.3 }}>ETA</div>
                      <div style={{ color: textPri, fontWeight: 700, fontSize: 12 }}>{rec.eta}s</div>
                    </div>
                    <div>
                      <div style={{ color: textSec, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.3 }}>Fuel</div>
                      <div style={{ color: rec.fuel > 50 ? '#30D847' : rec.fuel > 30 ? '#FFC700' : '#FF6B6B', fontWeight: 700, fontSize: 12 }}>{rec.fuel}%</div>
                    </div>
                    <div>
                      <div style={{ color: textSec, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', fontSize: 8, letterSpacing: 0.3 }}>Payload</div>
                      <div style={{ color: rec.payload > 50 ? '#30D847' : rec.payload > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 700, fontSize: 12 }}>{Math.round(rec.payload)}%</div>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div style={{ marginBottom: rec.alternatives.length > 0 ? 10 : 0 }}>
                    <div style={{ fontSize: 9, fontWeight: 600, color: '#00DCFF', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.3 }}>Why this vehicle:</div>
                    {rec.explanations.map((exp, eIdx) => (
                      <div key={eIdx} style={{ fontSize: 9, color: textPri, marginBottom: 4, paddingLeft: 14, position: 'relative', lineHeight: 1.4 }}>
                        <span style={{ position: 'absolute', left: 0, top: 5, width: 3, height: 3, background: '#30D847', borderRadius: '50%' }}></span>
                        {exp}
                      </div>
                    ))}
                  </div>

                  {/* Alternatives */}
                  {rec.alternatives.length > 0 && (
                    <div style={{ paddingTop: 10, borderTop: `1px solid ${divider}` }}>
                      <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255,107,107,0.8)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.3 }}>Why not others:</div>
                      {rec.alternatives.map((alt, aIdx) => (
                        <div key={aIdx} style={{ fontSize: 9, color: textSec, marginBottom: 3, paddingLeft: 14, position: 'relative' }}>
                          <span style={{ position: 'absolute', left: 0, top: 5, width: 3, height: 3, background: 'rgba(255,107,107,0.6)', borderRadius: '50%' }}></span>
                          <span style={{ fontWeight: 500 }}>{alt.vehicleId}</span>: {alt.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Available Vehicles for Override (Man-in-the-Loop Mode) */}
          {autonomyMode === 'man-in-the-loop' && selectedHotspot && aiRecommendation && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: textPri, marginBottom: 10, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                Override with Alternative Vehicles
              </div>

              {/* Deploy Override Button - Top Position */}
              {pendingAssignmentVehicles.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <button
                    onClick={() => {
                      setOverrideAssignmentState('awaiting_approval');
                      setTimeout(() => {
                        setOverrideAssignmentState('deploying');
                        setTimeout(() => {
                          const hotspotId = selectedHotspot.id;
                          const hotspotStillExists = hotspotsRef.current.some(h => h.id === hotspotId);

                          if (!hotspotStillExists) {
                            setOverrideAssignmentState('failed');
                            setPendingAssignmentVehicles([]);
                            setTimeout(() => setOverrideAssignmentState('idle'), 3000);
                          } else {
                            setVehicleAssignments(prev => {
                              const assignments = { ...prev };
                              if (!assignments[hotspotId]) assignments[hotspotId] = [];
                              assignments[hotspotId] = [...assignments[hotspotId], ...pendingAssignmentVehicles];
                              return assignments;
                            });

                            // Consume payload and handle refilling
                            setVehiclePayloads(prev => {
                              const next = { ...prev };
                              const nowRefilling = {};

                              pendingAssignmentVehicles.forEach(vehicleId => {
                                const newPayload = (next[vehicleId] || 100) - 35;
                                next[vehicleId] = Math.max(0, newPayload);

                                if (next[vehicleId] < 20) {
                                  nowRefilling[vehicleId] = Date.now() + 20000;
                                }
                              });

                              if (Object.keys(nowRefilling).length > 0) {
                                setVehicleRefillingUntil(prev => ({ ...prev, ...nowRefilling }));
                              }

                              return next;
                            });

                            setSuppressedHotspots(prev => new Set([...prev, hotspotId]));
                            setPendingAssignmentVehicles([]);
                            setOverrideAssignmentState('assigned');
                            setTimeout(() => setOverrideAssignmentState('idle'), 2000);
                          }
                        }, 5000);
                      }, 5000);
                    }}
                    disabled={overrideAssignmentState !== 'idle'}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: overrideAssignmentState === 'idle' ? '#1B65F833' : '#1B65F81a',
                      border: `1px solid ${overrideAssignmentState === 'idle' ? '#1B65F880' : '#1B65F84d'}`,
                      color: '#1B65F8',
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 600,
                      cursor: overrideAssignmentState === 'idle' ? 'pointer' : 'default',
                      transition: 'all 0.2s',
                      letterSpacing: 0.3,
                      textTransform: 'uppercase',
                    }}
                    onMouseEnter={e => {
                      if (overrideAssignmentState === 'idle') {
                        e.currentTarget.style.background = '#1B65F84d';
                        e.currentTarget.style.borderColor = '#1B65F8B3';
                        e.currentTarget.style.boxShadow = '0 0 12px #1B65F84d';
                      }
                    }}
                    onMouseLeave={e => {
                      if (overrideAssignmentState === 'idle') {
                        e.currentTarget.style.background = '#1B65F833';
                        e.currentTarget.style.borderColor = '#1B65F880';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    {overrideAssignmentState === 'awaiting_approval' && 'Awaiting Commander Approval...'}
                    {overrideAssignmentState === 'deploying' && 'Deploying...'}
                    {overrideAssignmentState === 'assigned' && 'Assigned'}
                    {overrideAssignmentState === 'idle' && 'Deploy Override'}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                {/* UAV Section */}
                <div style={{ fontSize: 9, fontWeight: 600, color: '#FF6B6B', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 }}>
                  UAV Units
                </div>
                {[...Array(5)].map((_, i) => {
                  const vehicleId = `UAV-${i + 1}`;
                  const isSelected = pendingAssignmentVehicles.includes(vehicleId);
                  const fuel = 85 - (i * 5);
                  const distance = 40 + (i * 8);
                  const eta = Math.ceil(distance / 20);
                  const payload = vehiclePayloads[vehicleId] ?? 100;
                  const isRefilling = vehicleRefillingUntil[vehicleId] ? Date.now() < vehicleRefillingUntil[vehicleId] : false;
                  const refillingTimeRemaining = isRefilling ? Math.ceil((vehicleRefillingUntil[vehicleId] - Date.now()) / 1000) : 0;

                  return (
                    <div
                      key={`mil-uav-${i}`}
                      onClick={() => {
                        if (isRefilling) return;
                        if (isSelected) {
                          setPendingAssignmentVehicles(prev => prev.filter(v => v !== vehicleId));
                        } else {
                          setPendingAssignmentVehicles(prev => [...prev, vehicleId]);
                        }
                      }}
                      style={{
                        padding: 10,
                        background: isSelected ? 'rgba(27,101,248,0.25)' : isRefilling ? 'rgba(100,100,100,0.1)' : 'rgba(255,107,107,0.08)',
                        borderRadius: 4,
                        cursor: isRefilling ? 'not-allowed' : 'pointer',
                        border: `1.5px solid ${isSelected ? '#1B65F8' : isRefilling ? 'rgba(150,150,150,0.5)' : 'rgba(255,107,107,0.25)'}`,
                        transition: 'all 0.15s',
                        opacity: isRefilling ? 0.6 : 1,
                      }}
                      onMouseEnter={e => {
                        if (!isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.3)' : 'rgba(255,107,107,0.15)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : '#FF6B6B';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.25)' : 'rgba(255,107,107,0.08)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : 'rgba(255,107,107,0.25)';
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 11, color: '#FF6B6B', marginBottom: 6 }}>{vehicleId}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 10, marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Distance</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{distance}m</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>ETA</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{eta}s</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Fuel Level</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(255,107,107,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${fuel}%`,
                              height: '100%',
                              background: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{fuel}%</span>
                        </div>
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Payload</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(100,150,255,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${payload}%`,
                              height: '100%',
                              background: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{Math.round(payload)}%</span>
                        </div>
                      </div>
                      {isRefilling && (
                        <div style={{ fontSize: 8, color: '#FFC700', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                          🔄 Refilling ({refillingTimeRemaining}s)
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* UGV Section */}
                <div style={{ fontSize: 9, fontWeight: 600, color: '#FFA500', marginBottom: 4, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.3 }}>
                  UGV Units
                </div>
                {[...Array(5)].map((_, i) => {
                  const vehicleId = `UGV-${i + 1}`;
                  const isSelected = pendingAssignmentVehicles.includes(vehicleId);
                  const fuel = 90 - (i * 6);
                  const distance = 55 + (i * 10);
                  const eta = Math.ceil(distance / 15);
                  const payload = vehiclePayloads[vehicleId] ?? 100;
                  const isRefilling = vehicleRefillingUntil[vehicleId] ? Date.now() < vehicleRefillingUntil[vehicleId] : false;
                  const refillingTimeRemaining = isRefilling ? Math.ceil((vehicleRefillingUntil[vehicleId] - Date.now()) / 1000) : 0;

                  return (
                    <div
                      key={`mil-ugv-${i}`}
                      onClick={() => {
                        if (isRefilling) return;
                        if (isSelected) {
                          setPendingAssignmentVehicles(prev => prev.filter(v => v !== vehicleId));
                        } else {
                          setPendingAssignmentVehicles(prev => [...prev, vehicleId]);
                        }
                      }}
                      style={{
                        padding: 10,
                        background: isSelected ? 'rgba(27,101,248,0.25)' : isRefilling ? 'rgba(100,100,100,0.1)' : 'rgba(255,165,0,0.08)',
                        borderRadius: 4,
                        cursor: isRefilling ? 'not-allowed' : 'pointer',
                        border: `1.5px solid ${isSelected ? '#1B65F8' : isRefilling ? 'rgba(150,150,150,0.5)' : 'rgba(255,165,0,0.25)'}`,
                        transition: 'all 0.15s',
                        opacity: isRefilling ? 0.6 : 1,
                      }}
                      onMouseEnter={e => {
                        if (!isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.3)' : 'rgba(255,165,0,0.15)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : '#FFA500';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.25)' : 'rgba(255,165,0,0.08)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : 'rgba(255,165,0,0.25)';
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 11, color: '#FFA500', marginBottom: 6 }}>{vehicleId}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 10, marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Distance</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{distance}m</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>ETA</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{eta}s</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Fuel Level</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(255,165,0,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${fuel}%`,
                              height: '100%',
                              background: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{fuel}%</span>
                        </div>
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Payload</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(100,150,255,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${payload}%`,
                              height: '100%',
                              background: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{Math.round(payload)}%</span>
                        </div>
                      </div>
                      {isRefilling && (
                        <div style={{ fontSize: 8, color: '#FFC700', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                          🔄 Refilling ({refillingTimeRemaining}s)
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!selectedHotspot && autonomyMode === 'manual' && (
            <div style={{ fontSize: 11, color: textSec, padding: '20px 10px', textAlign: 'center' }}>
              Select a hotspot to manage vehicles
            </div>
          )}

          {selectedHotspot && (
            <div>
              {/* Assign Button — appears when vehicles are selected (manual mode only) */}
              {autonomyMode === 'manual' && (pendingAssignmentVehicles.length > 0 || assignmentState === 'failed') && (
                <div style={{
                  position: 'sticky',
                  top: -12,
                  marginBottom: 12,
                  backgroundColor: bgPanel,
                  padding: '12px 0 12px 0',
                  zIndex: 100,
                  borderBottom: `1px solid ${divider}`,
                  marginLeft: -12,
                  marginRight: -12,
                  paddingLeft: 12,
                  paddingRight: 12,
                }}>
                  {assignmentState !== 'failed' && (
                    <button
                      onClick={() => {
                        setAssignmentState('awaiting_approval');
                        // Simulate commander approval delay
                        setTimeout(() => {
                          setAssignmentState('deploying');
                          // Simulate operator deployment
                          setTimeout(() => {
                            const hotspotId = selectedHotspot.id;
                            // Check if the hotspot still exists
                            const hotspotStillExists = hotspotsRef.current.some(h => h.id === hotspotId);

                            if (!hotspotStillExists) {
                              setAssignmentState('failed');
                              setPendingAssignmentVehicles([]);
                              setTimeout(() => setAssignmentState('idle'), 3000);
                            } else {
                              setVehicleAssignments(prev => {
                                const assignments = { ...prev };
                                if (!assignments[hotspotId]) assignments[hotspotId] = [];
                                assignments[hotspotId] = [...assignments[hotspotId], ...pendingAssignmentVehicles];
                                return assignments;
                              });

                              // Consume payload and handle refilling
                              setVehiclePayloads(prev => {
                                const next = { ...prev };
                                const nowRefilling = {};

                                pendingAssignmentVehicles.forEach(vehicleId => {
                                  const newPayload = (next[vehicleId] || 100) - 35; // Consume 35%
                                  next[vehicleId] = Math.max(0, newPayload);

                                  // If payload falls below 20%, start refilling
                                  if (next[vehicleId] < 20) {
                                    nowRefilling[vehicleId] = Date.now() + 20000; // 20 second refill time
                                  }
                                });

                                if (Object.keys(nowRefilling).length > 0) {
                                  setVehicleRefillingUntil(prev => ({ ...prev, ...nowRefilling }));
                                }

                                return next;
                              });

                              setSuppressedHotspots(prev => new Set([...prev, hotspotId]));
                              setPendingAssignmentVehicles([]);
                              setAssignmentState('assigned');
                              setTimeout(() => setAssignmentState('idle'), 2000);
                            }
                          }, 5000);
                        }, 5000);
                      }}
                      disabled={assignmentState !== 'idle'}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        background: assignmentState === 'idle' ? `${getAssignButtonColor()}33` : `${getAssignButtonColor()}1a`,
                        border: `1px solid ${assignmentState === 'idle' ? `${getAssignButtonColor()}80` : `${getAssignButtonColor()}4d`}`,
                        color: getAssignButtonColor(),
                        borderRadius: 4,
                        fontSize: 10,
                        fontWeight: 600,
                        cursor: assignmentState === 'idle' ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                        letterSpacing: 0.3,
                        textTransform: 'uppercase',
                      }}
                      onMouseEnter={e => {
                        if (assignmentState === 'idle') {
                          const color = getAssignButtonColor();
                          e.currentTarget.style.background = `${color}4d`;
                          e.currentTarget.style.borderColor = `${color}b3`;
                          e.currentTarget.style.boxShadow = `0 0 12px ${color}4d`;
                        }
                      }}
                      onMouseLeave={e => {
                        if (assignmentState === 'idle') {
                          const color = getAssignButtonColor();
                          e.currentTarget.style.background = `${color}33`;
                          e.currentTarget.style.borderColor = `${color}80`;
                          e.currentTarget.style.boxShadow = 'none';
                        }
                      }}
                    >
                      {assignmentState === 'idle' && `Assign ${pendingAssignmentVehicles.length} Vehicle${pendingAssignmentVehicles.length > 1 ? 's' : ''}`}
                      {assignmentState === 'awaiting_approval' && 'Awaiting Commander Approval...'}
                      {assignmentState === 'deploying' && 'Deploying...'}
                      {assignmentState === 'assigned' && 'Assigned'}
                    </button>
                  )}
                  {assignmentState === 'failed' && (
                    <div style={{
                      padding: '10px 14px',
                      background: 'rgba(255,53,98,0.15)',
                      border: '1px solid #FF3562',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 600,
                      color: '#FF3562',
                      textAlign: 'center',
                      letterSpacing: 0.3,
                      textTransform: 'uppercase',
                    }}>
                      Assignment Failed - Hotspot Lost
                    </div>
                  )}
                </div>
              )}

              {autonomyMode === 'manual' && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: textPri, marginBottom: 10, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  Available Vehicles
                </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                {/* UAV Section */}
                <div style={{ fontSize: 9, fontWeight: 600, color: '#FF6B6B', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 }}>
                  UAV Units
                </div>
                {[...Array(5)].map((_, i) => {
                  const vehicleId = `UAV-${i + 1}`;
                  const isSelected = pendingAssignmentVehicles.includes(vehicleId);
                  const isAssigned = vehicleAssignments[selectedHotspot.id]?.includes(vehicleId);
                  const fuel = 85 - (i * 5);
                  const distance = 40 + (i * 8);
                  const eta = Math.ceil(distance / 20);
                  const payload = vehiclePayloads[vehicleId] ?? 100;
                  const isRefilling = vehicleRefillingUntil[vehicleId] ? Date.now() < vehicleRefillingUntil[vehicleId] : false;
                  const refillingTimeRemaining = isRefilling ? Math.ceil((vehicleRefillingUntil[vehicleId] - Date.now()) / 1000) : 0;

                  return (
                    <div
                      key={`uav-${i}`}
                      onClick={() => {
                        if (isAssigned || isRefilling) return; // Can't select already assigned or refilling vehicles
                        if (isSelected) {
                          setPendingAssignmentVehicles(prev => prev.filter(v => v !== vehicleId));
                        } else {
                          setPendingAssignmentVehicles(prev => [...prev, vehicleId]);
                        }
                      }}
                      style={{
                        padding: 10,
                        background: isSelected ? 'rgba(27,101,248,0.25)' : isRefilling ? 'rgba(100,100,100,0.1)' : isAssigned ? 'rgba(255,107,107,0.08)' : 'rgba(255,107,107,0.08)',
                        borderRadius: 4,
                        cursor: isAssigned || isRefilling ? 'not-allowed' : 'pointer',
                        border: `1.5px solid ${isSelected ? '#1B65F8' : isRefilling ? 'rgba(150,150,150,0.5)' : isAssigned ? 'rgba(150,150,150,0.3)' : 'rgba(255,107,107,0.25)'}`,
                        transition: 'all 0.15s',
                        opacity: isAssigned || isRefilling ? 0.6 : 1,
                      }}
                      onMouseEnter={e => {
                        if (!isAssigned && !isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.3)' : 'rgba(255,107,107,0.15)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : '#FF6B6B';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isAssigned && !isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.25)' : 'rgba(255,107,107,0.08)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : 'rgba(255,107,107,0.25)';
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 11, color: '#FF6B6B', marginBottom: 6 }}>{vehicleId}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 10, marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Distance</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{distance}m</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>ETA</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{eta}s</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Fuel Level</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(255,107,107,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${fuel}%`,
                              height: '100%',
                              background: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{fuel}%</span>
                        </div>
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Payload</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(100,150,255,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${payload}%`,
                              height: '100%',
                              background: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{Math.round(payload)}%</span>
                        </div>
                        {isRefilling && (
                          <div style={{ fontSize: 8, color: '#FFC700', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                            🔄 Refilling ({refillingTimeRemaining}s)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* UGV Section */}
                <div style={{ fontSize: 9, fontWeight: 600, color: '#FFA500', marginBottom: 4, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.3 }}>
                  UGV Units
                </div>
                {[...Array(5)].map((_, i) => {
                  const vehicleId = `UGV-${i + 1}`;
                  const isSelected = pendingAssignmentVehicles.includes(vehicleId);
                  const isAssigned = vehicleAssignments[selectedHotspot.id]?.includes(vehicleId);
                  const fuel = 90 - (i * 6);
                  const distance = 55 + (i * 10);
                  const eta = Math.ceil(distance / 15);
                  const payload = vehiclePayloads[vehicleId] ?? 100;
                  const isRefilling = vehicleRefillingUntil[vehicleId] ? Date.now() < vehicleRefillingUntil[vehicleId] : false;
                  const refillingTimeRemaining = isRefilling ? Math.ceil((vehicleRefillingUntil[vehicleId] - Date.now()) / 1000) : 0;

                  return (
                    <div
                      key={`ugv-${i}`}
                      onClick={() => {
                        if (isAssigned || isRefilling) return; // Can't select already assigned or refilling vehicles
                        if (isSelected) {
                          setPendingAssignmentVehicles(prev => prev.filter(v => v !== vehicleId));
                        } else {
                          setPendingAssignmentVehicles(prev => [...prev, vehicleId]);
                        }
                      }}
                      style={{
                        padding: 10,
                        background: isSelected ? 'rgba(27,101,248,0.25)' : isRefilling ? 'rgba(100,100,100,0.1)' : isAssigned ? 'rgba(255,165,0,0.08)' : 'rgba(255,165,0,0.08)',
                        borderRadius: 4,
                        cursor: isAssigned || isRefilling ? 'not-allowed' : 'pointer',
                        border: `1.5px solid ${isSelected ? '#1B65F8' : isRefilling ? 'rgba(150,150,150,0.5)' : isAssigned ? 'rgba(150,150,150,0.3)' : 'rgba(255,165,0,0.25)'}`,
                        transition: 'all 0.15s',
                        opacity: isAssigned || isRefilling ? 0.6 : 1,
                      }}
                      onMouseEnter={e => {
                        if (!isAssigned && !isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.3)' : 'rgba(255,165,0,0.15)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : '#FFA500';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isAssigned && !isRefilling) {
                          e.currentTarget.style.background = isSelected ? 'rgba(27,101,248,0.25)' : 'rgba(255,165,0,0.08)';
                          e.currentTarget.style.borderColor = isSelected ? '#1B65F8' : 'rgba(255,165,0,0.25)';
                        }
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 11, color: isAssigned ? 'rgba(255,165,0,0.5)' : '#FFA500', marginBottom: 6 }}>{vehicleId}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 10, marginBottom: 6 }}>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Distance</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{distance}m</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 7, color: textSec, marginBottom: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>ETA</div>
                          <div style={{ color: textPri, fontWeight: 500 }}>{eta}s</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Fuel Level</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(255,165,0,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${fuel}%`,
                              height: '100%',
                              background: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: fuel > 50 ? '#30D847' : fuel > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{fuel}%</span>
                        </div>
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 7, color: textSec, marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>Payload</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'rgba(100,150,255,0.2)',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${payload}%`,
                              height: '100%',
                              background: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B',
                              transition: 'background 0.3s',
                            }} />
                          </div>
                          <span style={{ minWidth: 28, fontSize: 9, color: payload > 50 ? '#30D847' : payload > 20 ? '#FFC700' : '#FF6B6B', fontWeight: 600 }}>{Math.round(payload)}%</span>
                        </div>
                        {isRefilling && (
                          <div style={{ fontSize: 8, color: '#FFC700', marginTop: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.2 }}>
                            🔄 Refilling ({refillingTimeRemaining}s)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
              )}
            </div>
          )}
        </div>
      </div>

      </div>

      {/* Password Authorization Dialog for Fully Autonomous Mode */}
      {passwordDialogOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
        }}>
          <div style={{
            background: bgPanel,
            border: `1px solid ${divider}`,
            borderRadius: 8,
            padding: 24,
            minWidth: 320,
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: textPri, marginBottom: 8 }}>
              Authorization Required
            </div>
            <div style={{ fontSize: 11, color: textSec, marginBottom: 16 }}>
              Fully Autonomous mode requires authorization. Please enter the password.
            </div>

            <input
              type="password"
              value={passwordInput}
              onChange={e => {
                setPasswordInput(e.target.value);
                setPasswordError('');
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  // Validate password
                  if (passwordInput === '0000') {
                    setAutonomyMode('fully-autonomous');
                    setPasswordDialogOpen(false);
                    setPasswordInput('');
                    setPasswordError('');
                  } else {
                    setPasswordError('Invalid password');
                    setPasswordInput('');
                  }
                }
              }}
              placeholder="Enter password"
              autoFocus
              style={{
                width: '100%',
                padding: '10px 12px',
                marginBottom: passwordError ? 6 : 16,
                background: darkMode ? '#2C2C2C' : '#F5F5F5',
                border: `1px solid ${passwordError ? '#FF6B6B' : divider}`,
                borderRadius: 4,
                color: textPri,
                fontSize: 12,
                fontFamily: 'monospace',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
            />

            {passwordError && (
              <div style={{
                fontSize: 10,
                color: '#FF6B6B',
                marginBottom: 12,
                fontWeight: 500,
              }}>
                {passwordError}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => {
                  setPasswordDialogOpen(false);
                  setPasswordInput('');
                  setPasswordError('');
                }}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  background: 'transparent',
                  border: `1px solid ${divider}`,
                  color: textPri,
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
                  e.currentTarget.style.borderColor = darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = divider;
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (passwordInput === '0000') {
                    setAutonomyMode('fully-autonomous');
                    setPasswordDialogOpen(false);
                    setPasswordInput('');
                    setPasswordError('');
                  } else {
                    setPasswordError('Invalid password');
                    setPasswordInput('');
                  }
                }}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  background: 'rgba(255,199,0,0.2)',
                  border: '1px solid #FFC700',
                  color: '#FFC700',
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,199,0,0.3)';
                  e.currentTarget.style.borderColor = '#FFD700';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,199,0,0.2)';
                  e.currentTarget.style.borderColor = '#FFC700';
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
          )}
    </div>
  );
}

Object.assign(window, { USS });
