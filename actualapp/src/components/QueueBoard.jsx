import { STATUS_LABEL } from '../lib/format.js'
import { formatWait } from '../lib/format.js'
import { StatusChip } from './Chips.jsx'

// SIGNATURE COMPONENT — the "arrival board".
// Big mono position number + estimated wait + a progress rail toward the front.
export default function QueueBoard({ service, position, total, waitMins, status, ticket }) {
  const ahead = Math.max(0, position - 1)
  const progress = total > 0 ? Math.min(100, Math.round(((total - ahead) / total) * 100)) : 100
  const beingServed = status === 'serving'

  return (
    <div className="board">
      <div className="board__head">
        <span className="board__service">{service?.name}</span>
        <span className="board__ticket mono">TICKET {ticket}</span>
      </div>

      <div className="board__stage">
        <div className="board__pos">
          <span className="board__pos-label">{beingServed ? 'Now serving' : 'Your position'}</span>
          {/* key={position} remounts the number so the tick animation replays on change */}
          <span className="board__num tick" key={position}>
            {beingServed ? '★' : position}
          </span>
          {!beingServed && <span className="board__of mono">of {total} in line</span>}
        </div>

        <div className="board__wait">
          <span className="board__wait-num mono">{beingServed ? 'Go' : formatWait(waitMins)}</span>
          <span className="board__wait-label">{beingServed ? 'Head to the counter' : 'Estimated wait'}</span>
          <div style={{ marginTop: 8 }}><StatusChip status={status} /></div>
        </div>
      </div>

      <div className="board__bar">
        <div className="board__bar-track">
          <div className="board__bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="board__bar-legend">
          <span>{ahead === 0 ? "You're at the front" : `${ahead} ahead of you`}</span>
          <span>{STATUS_LABEL[status]}</span>
        </div>
      </div>
    </div>
  )
}
