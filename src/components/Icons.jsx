const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
}

export function UserIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

export function ArrowLeftIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  )
}

export function BarChartIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  )
}

export function LogInIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" x2="3" y1="12" y2="12" />
    </svg>
  )
}

export function LogOutIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  )
}

export function GlobeIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 14, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function GripHorizontalIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <circle cx="12" cy="9" r="1" fill="currentColor" />
      <circle cx="19" cy="9" r="1" fill="currentColor" />
      <circle cx="5" cy="9" r="1" fill="currentColor" />
      <circle cx="12" cy="15" r="1" fill="currentColor" />
      <circle cx="19" cy="15" r="1" fill="currentColor" />
      <circle cx="5" cy="15" r="1" fill="currentColor" />
    </svg>
  )
}

export function RotateCcwIcon({ size = 16, className = "" }) {
  return (
    <svg {...iconProps} width={size} height={size} className={className}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}
