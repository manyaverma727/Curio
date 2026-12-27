import type { LeaderboardPlayer } from '../types'

interface LeaderboardProps {
  players: LeaderboardPlayer[]
  loading: boolean
  currentUsername: string
}

export function Leaderboard({ players, loading, currentUsername }: LeaderboardProps) {
  return (
    <section className="panel leaderboard-panel" aria-labelledby="leaderboard-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">THE PEOPLE TO BEAT</p>
          <h2 id="leaderboard-title">Global leaderboard</h2>
        </div>
        <span className="live-pill"><span /> Top 10</span>
      </div>

      {loading ? (
        <div className="leaderboard-loading" role="status">Loading rankings…</div>
      ) : (
        <ol className="leaderboard-list">
          {players.slice(0, 10).map((player, index) => (
            <li className={player.username === currentUsername ? 'leader-row is-you' : 'leader-row'} key={player.username}>
              <span className={'rank rank-' + (index + 1)}>{String(index + 1).padStart(2, '0')}</span>
              <span className="player-avatar">{player.username.slice(0, 1).toUpperCase()}</span>
              <span className="player-info">
                <span className="player-name">
                  {player.username}
                  {player.username === currentUsername && <span className="you-tag">YOU</span>}
                </span>
                <span className="player-track">{player.target_track || 'Open track'}</span>
              </span>
              {player.open_to_interviews && <span className="scoutable-badge"><span /> Scoutable</span>}
              <span className="player-elo">{player.elo.toLocaleString()} <small>ELO</small></span>
            </li>
          ))}
        </ol>
      )}

      <div className="leaderboard-foot">
        <span>Updated after each sprint</span>
        <span className="leaderboard-flame">♨ <b>Daily streaks matter</b></span>
      </div>
    </section>
  )
}
