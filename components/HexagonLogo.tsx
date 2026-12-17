export default function HexagonLogo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f8df5" />
          <stop offset="50%" stopColor="#9b72cb" />
          <stop offset="100%" stopColor="#d96570" />
        </linearGradient>
      </defs>
      {/* Hexagon made of dots - outer ring */}
      <circle cx="20" cy="6" r="2" fill="url(#hexGrad)" />
      <circle cx="30" cy="10" r="2" fill="url(#hexGrad)" />
      <circle cx="34" cy="20" r="2" fill="url(#hexGrad)" />
      <circle cx="30" cy="30" r="2" fill="url(#hexGrad)" />
      <circle cx="20" cy="34" r="2" fill="url(#hexGrad)" />
      <circle cx="10" cy="30" r="2" fill="url(#hexGrad)" />
      <circle cx="6" cy="20" r="2" fill="url(#hexGrad)" />
      <circle cx="10" cy="10" r="2" fill="url(#hexGrad)" />
      
      {/* Middle ring */}
      <circle cx="20" cy="12" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="27" cy="15" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="30" cy="20" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="27" cy="25" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="20" cy="28" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="13" cy="25" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="10" cy="20" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      <circle cx="13" cy="15" r="1.5" fill="url(#hexGrad)" opacity="0.8" />
      
      {/* Inner dots */}
      <circle cx="20" cy="18" r="1" fill="url(#hexGrad)" opacity="0.6" />
      <circle cx="24" cy="20" r="1" fill="url(#hexGrad)" opacity="0.6" />
      <circle cx="20" cy="22" r="1" fill="url(#hexGrad)" opacity="0.6" />
      <circle cx="16" cy="20" r="1" fill="url(#hexGrad)" opacity="0.6" />
      
      {/* Center dot */}
      <circle cx="20" cy="20" r="2.5" fill="url(#hexGrad)" />
    </svg>
  );
}
