export default function CleaningBot() {
  return (
    <div className="cleaning-bot" aria-hidden="true">
      <svg
        className="cleaning-bot__art"
        viewBox="0 0 180 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="90" cy="157" rx="43" ry="7" fill="#BFDBFE" opacity="0.55" />
        <g className="cleaning-bot__float">
          <path d="M90 28V17" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          <circle className="cleaning-bot__antenna" cx="90" cy="13" r="7" fill="#34D399" stroke="#0F172A" strokeWidth="3" />

          <rect x="37" y="59" width="15" height="27" rx="7.5" fill="#60A5FA" stroke="#0F172A" strokeWidth="3" />
          <rect x="128" y="59" width="15" height="27" rx="7.5" fill="#60A5FA" stroke="#0F172A" strokeWidth="3" />

          <rect x="47" y="28" width="86" height="68" rx="22" fill="url(#bot-head)" stroke="#0F172A" strokeWidth="4" />
          <rect x="57" y="40" width="66" height="43" rx="15" fill="#DBEAFE" />

          <g className="cleaning-bot__eyes">
            <circle cx="76" cy="59" r="6" fill="#1E3A8A" />
            <circle cx="104" cy="59" r="6" fill="#1E3A8A" />
            <circle cx="78" cy="57" r="1.6" fill="white" />
            <circle cx="106" cy="57" r="1.6" fill="white" />
          </g>
          <path d="M82 72C86 77 94 77 98 72" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />

          <rect x="57" y="99" width="66" height="49" rx="17" fill="url(#bot-body)" stroke="#0F172A" strokeWidth="4" />
          <rect x="76" y="111" width="28" height="22" rx="7" fill="#EFF6FF" />
          <path d="M90 115L98 122L90 129L82 122L90 115Z" fill="#34D399" />

          <path d="M58 111C49 109 44 113 39 120" stroke="#0F172A" strokeWidth="9" strokeLinecap="round" />
          <path d="M58 111C49 109 44 113 39 120" stroke="#60A5FA" strokeWidth="6" strokeLinecap="round" />
          <circle cx="37" cy="122" r="7" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />

          <g className="cleaning-bot__wave">
            <path d="M121 111C131 107 136 99 139 89" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <path d="M121 111C131 107 136 99 139 89" stroke="#60A5FA" strokeWidth="6" strokeLinecap="round" />
            <rect x="132" y="72" width="23" height="16" rx="5" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" transform="rotate(15 132 72)" />
            <path d="M138 74L140 85M145 76L147 86" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          </g>

          <rect x="64" y="144" width="18" height="11" rx="5.5" fill="#1E3A8A" />
          <rect x="98" y="144" width="18" height="11" rx="5.5" fill="#1E3A8A" />
        </g>

        <path className="cleaning-bot__sparkle cleaning-bot__sparkle--one" d="M28 48L31 56L39 59L31 62L28 70L25 62L17 59L25 56L28 48Z" fill="#FBBF24" />
        <path className="cleaning-bot__sparkle cleaning-bot__sparkle--two" d="M151 111L153 116L158 118L153 120L151 125L149 120L144 118L149 116L151 111Z" fill="#34D399" />
        <circle cx="150" cy="47" r="3" fill="#93C5FD" />

        <defs>
          <linearGradient id="bot-head" x1="48" y1="28" x2="133" y2="96" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#BFDBFE" />
          </linearGradient>
          <linearGradient id="bot-body" x1="57" y1="99" x2="123" y2="148" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
