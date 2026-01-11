import uxcampLogo from '../../assets/uxcamp_logo.svg';

interface GraphicPreviewProps {
  photoUrl: string | null;
  showDate: boolean;
  customText?: string;
}

export function GraphicPreview({ photoUrl, showDate, customText }: GraphicPreviewProps) {
  return (
    <div
      id="graphic-canvas"
      style={{
        position: 'relative',
        width: '800px',
        height: '800px',
        backgroundColor: 'var(--chart-2)',
        background: 'linear-gradient(45deg, rgba(250, 43, 126, 1) 0%, rgba(52, 39, 128, 1) 50%, rgba(7, 6, 65, 1) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* UX Camp Logo - Upper Left Corner */}
      <div style={{ position: 'absolute', top: '32px', left: '32px', zIndex: 20 }}>
        <img
          src={uxcampLogo}
          alt="UX Camp Logo"
          style={{ width: '120px', height: 'auto', filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))' }}
        />
      </div>

      {/* Decorative background pattern */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.1 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '384px', height: '384px', background: '#ffffff', borderRadius: '9999px', filter: 'blur(80px)' }}></div>
        <div style={{ position: 'absolute', bottom: 0, right: 0, width: '384px', height: '384px', background: '#ffffff', borderRadius: '9999px', filter: 'blur(80px)' }}></div>
      </div>

      {/* Main content container */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', padding: '64px', borderRadius: '8px' }}>
        {/* Photo container with circular mask */}
        <div style={{ position: 'relative', marginBottom: '48px' }}>
          <div style={{ width: '256px', height: '256px', borderRadius: '9999px', overflow: 'hidden', border: '8px solid #ffffff', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', background: '#ffffff' }}>
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Attendee"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e5e7eb' }}>
                <svg
                  style={{ width: '96px', height: '96px', color: '#9ca3af' }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Text content */}
        <div style={{ textAlign: 'center', maxWidth: '672px' }}>
          <h1 style={{ fontSize: '60px', fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginBottom: '24px' }}>
            I'm going to
          </h1>
          <div>
            <h2 style={{ fontSize: '72px', fontWeight: 900, color: '#ffffff', lineHeight: 1.1, marginBottom: '8px' }}>
              UX Camp
            </h2>
            <h2 style={{ fontSize: '72px', fontWeight: 900, color: '#ffffff', lineHeight: 1.1 }}>
              Calgary
            </h2>
          </div>

          {/* Optional date/custom text */}
          {(showDate || customText) && (
            <div style={{ marginTop: '32px', paddingTop: '32px', borderTop: '2px solid rgba(255, 255, 255, 0.3)' }}>
              {showDate && (
                <p style={{ fontSize: '30px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.9)' }}>
                  2026
                </p>
              )}
              {customText && (
                <p style={{ fontSize: '24px', fontWeight: 500, color: 'rgba(255, 255, 255, 0.8)', marginTop: '8px' }}>
                  {customText}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}