// AIInsight.jsx — Lightweight AI situation assessment with high-tech animation

function AIInsight({ vehicle, darkMode }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const accentColor = '#1B65F8';

  if (!vehicle || !vehicle.waypoints) return null;

  // Deterministic hash function using vehicle ID for consistent demo responses
  function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash) % 100;
  }

  // Analyze current situation with intelligent, context-aware insights
  function assessSituation(vehicle) {
    const vehicleHash = hashCode(vehicle.id);
    const isAircraft = vehicle.type === 'drone';

    if (isAircraft) {
      // Intelligent UAV assessment
      if (vehicle.status.includes('Recon')) {
        return {
          status: 'Recon Active',
          assessment: 'Comprehensive aerial survey complete. Coverage includes Sector 3B flood zone and incident perimeter. Detecting water level rise at +0.3m from baseline. Recommend immediate evacuation alert for INC-001 zone.',
          tone: 'caution',
          icon: 'visibility',
          sources: ['Incident Management', 'Vehicle Status', 'Environmental Data']
        };
      } else if (vehicle.status.includes('SAR')) {
        return {
          status: 'SAR Support',
          assessment: 'Hovering at 120m altitude over Camp 7 medical incident. Optimal positioning for victim location assessment. Thermal imaging shows 3 heat signatures in target zone. ETA for ground medical unit (MED-01): 4 minutes. Recommend immediate triage preparation.',
          tone: 'good',
          icon: 'emergency_services',
          sources: ['Vehicle Status', 'Mission Context', 'Resource Tracking']
        };
      } else {
        return {
          status: 'Surveillance',
          assessment: 'Wide-area surveillance active. Route blockage at INC-003 confirmed—supply chain impact to Depot. Alternative routing via North Corridor available. Supply trucks should divert immediately.',
          tone: 'neutral',
          icon: 'videocam',
          sources: ['Incident Management', 'Vehicle Status']
        };
      }
    } else if (vehicle.type === 'medical') {
      return {
        status: 'Medical Response',
        assessment: `${vehicle.status}. Estimated arrival: 3 min. Medical facility at Camp 7 has 2 beds available. Traffic flowing through main corridor. Prepare for trauma assessment upon arrival. Blood type compatibility check initiated.`,
        tone: 'good',
        icon: 'local_hospital',
        sources: ['Vehicle Status', 'Resource Tracking', 'Traffic Analysis']
      };
    } else if (vehicle.type === 'supply') {
      // Deterministic traffic assessment based on vehicle ID
      const trafficLevel = vehicleHash % 100;
      let status, assessment, tone, sources;

      if (vehicle.id === 'SUP-01') {
        status = 'Route Blocked';
        assessment = 'INC-003: Supply Route Blocked ahead. Recommend divert via North Corridor (adds 12 min). Alternative: wait 8 minutes for clearance. Shelter D1 receiving supplies—priority high.';
        tone = 'caution';
        sources = ['Incident Management', 'Traffic Analysis', 'Resource Tracking'];
      } else if (vehicle.id === 'SUP-02') {
        status = 'Free Flow';
        assessment = 'Return route to Depot clear. ETA: 7 minutes. No incidents affecting primary route. Recommend restock priority items: medical supplies (up 40%), emergency rations (stable), water (up 35%).';
        tone = 'good';
        sources = ['Traffic Analysis', 'Resource Tracking'];
      } else {
        status = trafficLevel < 40 ? 'Free Flow' : trafficLevel < 70 ? 'Moderate Traffic' : 'Heavy Traffic';
        assessment = trafficLevel < 40
          ? 'Route clear. On schedule for delivery.'
          : trafficLevel < 70
          ? 'Light congestion ahead. ETA delay: ~5 minutes.'
          : 'Traffic congestion detected. Consider alternate route.';
        tone = trafficLevel < 40 ? 'good' : trafficLevel < 70 ? 'neutral' : 'caution';
        sources = ['Traffic Analysis', 'Vehicle Status'];
      }

      return { status, assessment, tone, icon: trafficLevel < 40 ? 'check_circle' : trafficLevel < 70 ? 'warning_amber' : 'route', sources };
    } else if (vehicle.type === 'patrol') {
      const patrolAssessments = [
        'Sector 3B patrol active. Coordinating with flood response team at INC-001. Situation stable—no additional casualties reported. Maintaining perimeter security.',
        'Sector 4A coverage. Monitoring supply route blockage (INC-003). Traffic control measures initiated. Expect 15-min clearance window.'
      ];
      const assessment = patrolAssessments[vehicleHash % patrolAssessments.length];
      return {
        status: 'Active Patrol',
        assessment: assessment,
        tone: 'good',
        icon: 'directions_car',
        sources: ['Incident Management', 'Vehicle Status', 'Mission Context']
      };
    } else if (vehicle.type === 'boat') {
      return {
        status: 'Flood Response',
        assessment: `${vehicle.status}. Water levels elevated in Sector 3B—zone currently under assessment. Two rescue zones identified. Current capacity: 8 personnel. Coordinating with PAT-01 for evacuation support. Recommend pre-positioning at Shelter H2 (overcapacity—may need secondary evacuation).`,
        tone: 'caution',
        icon: 'directions_boat',
        sources: ['Environmental Data', 'Vehicle Status', 'Resource Tracking', 'Mission Context']
      };
    }

    return {
      status: 'Operational',
      assessment: 'Vehicle operational and ready.',
      tone: 'good',
      icon: 'check',
      sources: ['Vehicle Status']
    };
  }

  const situation = assessSituation(vehicle);

  const toneColors = {
    good: '#30D847',
    neutral: '#FFC700',
    caution: '#FF9B4E',
    warning: '#F35962'
  };

  const toneColor = toneColors[situation.tone] || '#1B65F8';

  return (
    <div
      style={{
        padding: '12px 0',
        animation: 'fadeIn 0.6s ease-out',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes orbit {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse-icon {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }

        .ai-icon {
          animation: pulse-icon 2.5s ease-in-out infinite;
        }
      `}</style>

      {/* Header: GC3 Assistant Branding + Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <svg width="20" height="20" viewBox="0 0 32 32" style={{ animation: 'orbit 4s linear infinite', transformOrigin: 'center', flexShrink: 0 }}>
          <defs>
            <linearGradient id="aiGradPanel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="4" fill="url(#aiGradPanel)" opacity="0.9" />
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
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            GC3 Assistant Insights
          </div>
        </div>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: `${toneColor}20`,
          border: `1px solid ${toneColor}44`,
          borderRadius: 3,
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 7, fontWeight: 700, color: toneColor, textTransform: 'uppercase', letterSpacing: 0.3 }}>
            {situation.status}
          </span>
        </div>
      </div>

      {/* Assessment Text */}
      <div style={{
        fontSize: 11,
        color: textPri,
        lineHeight: 1.6,
        fontFamily: "'Roboto', sans-serif",
        letterSpacing: 0.3,
        marginBottom: 10,
      }}>
        {situation.assessment}
      </div>

      {/* Source Pills */}
      {situation.sources && situation.sources.length > 0 && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
        }}>
          {situation.sources.map((source, idx) => (
            <div
              key={idx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                background: `${toneColor}15`,
                border: `1px solid ${toneColor}44`,
                borderRadius: 12,
                fontSize: 9,
                fontWeight: 600,
                color: toneColor,
                textTransform: 'uppercase',
                letterSpacing: 0.2,
                whiteSpace: 'nowrap',
              }}
            >
              {source}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { AIInsight });
