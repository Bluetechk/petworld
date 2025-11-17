export default function FloatingElements() {
  return (
    <>
      {/* Floating Paws */}
      <div className="floating-bg-element paw-1" style={{ opacity: 0.7 }}>
        🐾
      </div>
      <div className="floating-bg-element paw-2" style={{ opacity: 0.6 }}>
        🐾
      </div>

      {/* Floating Hearts */}
      <div className="floating-bg-element heart-1" style={{ opacity: 0.6 }}>
        ❤️
      </div>
      <div className="floating-bg-element heart-2" style={{ opacity: 0.5 }}>
        ❤️
      </div>
    </>
  );
}
