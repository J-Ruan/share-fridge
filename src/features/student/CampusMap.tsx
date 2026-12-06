import { Map } from 'lucide-react'
import { CAMPUS_DEMO_LABEL } from '../../store/data'

const buildings = [
  [42, 96, 50, 25, 21],
  [95, 118, 50, 25, 21],
  [97, 62, 52, 25, 25],
  [206, 58, 47, 24, 26],
  [243, 88, 44, 24, 19],
  [276, 44, 50, 22, 26],
  [346, 154, 54, 28, 25],
  [376, 180, 55, 21, 18],
  [308, 188, 41, 25, 22],
  [209, 174, 37, 21, 12],
  [147, 185, 30, 16, 16],
]
const markers = [
  { id: 'A01', x: 100, y: 98 },
  { id: 'A02', x: 251, y: 60 },
  { id: 'A03', x: 358, y: 156 },
]
function Building({ shape }: { shape: number[] }) {
  const [x, y, w, d, h] = shape
  const rise = w * 0.38,
    drop = d * 0.57
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#9ab4a5"
      strokeWidth=".9"
      strokeLinejoin="round"
    >
      <polygon
        points={`0,0 ${w},${-rise} ${w + d},${drop - rise} ${d},${drop}`}
        fill="#f3f8e9"
      />
      <polygon
        points={`${d},${drop} ${w + d},${drop - rise} ${w + d},${drop - rise + h} ${d},${drop + h}`}
        fill="#b5cec0"
      />
      <polygon
        points={`0,0 ${d},${drop} ${d},${drop + h} 0,${h}`}
        fill="#c6daca"
      />
      {[0.2, 0.42, 0.64, 0.86].map((r) => (
        <path
          key={r}
          d={`M${d + w * r},${drop - rise * r + 5} v${h * 0.45}`}
          stroke="#91ac99"
          strokeWidth="2"
        />
      ))}
    </g>
  )
}
export default function CampusMap({
  onSelect,
}: {
  onSelect: (id: string) => void
}) {
  return (
    <figure className="xc-campus-map">
      <figcaption>
        <span>
          <Map size={15} aria-hidden="true" /> {CAMPUS_DEMO_LABEL}
        </span>
        <span>示意图</span>
      </figcaption>
      <svg
        viewBox="0 0 480 240"
        role="group"
        aria-label={`${CAMPUS_DEMO_LABEL}示意图`}
      >
        <defs>
          <pattern
            id="xc-campus-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
            patternTransform="matrix(1 -.38 1 .57 0 0)"
          >
            <path
              d="M20 0H0V20"
              fill="none"
              stroke="#c9d9c6"
              strokeWidth=".7"
            />
          </pattern>
        </defs>
        <rect width="480" height="240" fill="#eaf3ed" />
        <rect width="480" height="240" fill="url(#xc-campus-grid)" />
        <path
          d="M-8 223Q85 141 158 148T286 120Q341 81 480 87"
          fill="none"
          stroke="#c6ded7"
          strokeWidth="21"
        />
        <path
          d="M-8 223Q85 141 158 148T286 120Q341 81 480 87"
          fill="none"
          stroke="#daebe6"
          strokeWidth="13"
        />
        {[
          'M-10 160L353 24 493 101',
          'M82 3L463 221',
          'M-20 56L329 253',
          'M85 238L469 90',
        ].map((d) => (
          <g key={d}>
            <path d={d} fill="none" stroke="#ccd9c5" strokeWidth="11" />
            <path d={d} fill="none" stroke="#f6f7e9" strokeWidth="8" />
          </g>
        ))}
        {buildings.map((shape, index) => (
          <Building key={index} shape={shape} />
        ))}
        {[
          [36, 118],
          [43, 125],
          [53, 128],
          [194, 68],
          [185, 64],
          [133, 151],
          [121, 148],
          [301, 95],
          [307, 101],
          [290, 183],
          [280, 187],
          [406, 135],
          [416, 130],
          [426, 126],
          [436, 122],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x},${y})`}>
            <ellipse cx="2" cy="2" rx="6" ry="2.4" fill="#b6cdb6" />
            <path d="M0 1v-8" stroke="#8ea58c" />
            <ellipse cy="-7" rx="4" ry="6.5" fill="#9fbc98" />
          </g>
        ))}
        {markers.map(({ id, x, y }) => (
          <g
            key={id}
            role="button"
            tabIndex={0}
            aria-label={'前往 ' + id + ' 点位'}
            onClick={() => onSelect(id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(id)
              }
            }}
            className="xc-map-pin"
            transform={`translate(${x},${y})`}
          >
            <rect x="-43" y="-65" width="86" height="84" fill="transparent" />
            <circle r="10" fill="#42795a" opacity=".22" />
            <circle r="5" fill="#2e654b" stroke="#fff" strokeWidth="2" />
            <path d="M0 -5v-13" stroke="#37684e" strokeWidth="1.5" />
            <rect
              className="xc-map-chip"
              x="-28"
              y="-46"
              width="56"
              height="29"
              rx="8"
              fill="#24583f"
            />
            <text
              y="-27"
              textAnchor="middle"
              fill="white"
              fontSize="14"
              fontWeight="700"
              letterSpacing="1.5"
            >
              {id}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
