import { temperatureTargets, typeLabels } from '../../store'
import type { StorageType } from '../../store'
import type { temperatures } from '../../store'
import { time } from './ui'

type Readings = ReturnType<typeof temperatures>

export default function TemperatureTrend({
  readings,
  type,
  anomaly,
  anomalyStartedAt,
}: {
  readings: Readings
  type: StorageType
  anomaly: boolean
  anomalyStartedAt?: number
}) {
  const first = readings[0]
  const last = readings[readings.length - 1]
  const target = temperatureTargets[type]
  const values = readings.map((reading) => reading[type])
  const minimum = Math.min(target, ...values) - 0.5
  const maximum = Math.max(target, ...values) + 0.5
  const x = (timestamp: number) =>
    8 + 224 * (timestamp - first.timestamp) / (last.timestamp - first.timestamp)
  const y = (value: number) => 8 + 52 * (maximum - value) / (maximum - minimum)
  const targetY = y(target)
  const anomalyX = anomaly && anomalyStartedAt !== undefined &&
    anomalyStartedAt >= first.timestamp && anomalyStartedAt <= last.timestamp
    ? x(anomalyStartedAt)
    : null

  return (
    <figure className={`ad-temp-chart ad-temp-chart-${type}`}>
      <svg
        viewBox="0 0 240 68"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${typeLabels[type]}模拟温度趋势`}
      >
        <desc>{`从 ${first.label} 的 ${first[type]}℃ 到 ${last.label} 的 ${last[type]}℃，设备设计目标 ${target}℃。`}</desc>
        <line className="ad-temp-target" x1="8" x2="232" y1={targetY} y2={targetY} />
        <polyline className="ad-temp-line" points={readings.map((reading) => `${x(reading.timestamp)},${y(reading[type])}`).join(' ')} />
        {anomalyX !== null && (
          <line className="ad-temp-marker" x1={anomalyX} x2={anomalyX} y1="6" y2="62" />
        )}
      </svg>
      <figcaption>
        <div>
          <span>{first.label}</span>
          <span className="ad-temp-target-label">目标 {target}℃</span>
          <span>{last.label}</span>
        </div>
        {anomaly && (
          <p className="ad-temp-marker-label">
            {anomalyStartedAt === undefined
              ? '旧记录未保存异常开始时间'
              : `异常开始 ${time(anomalyStartedAt)}${anomalyX === null ? '（图表范围外）' : ''}`}
          </p>
        )}
      </figcaption>
    </figure>
  )
}
