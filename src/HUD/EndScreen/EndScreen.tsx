import { useState, useEffect } from "react";
import * as I from "csgogsi";
import { Match } from "../../API/types";
import "./endscreen.scss";

interface Props {
  game: I.CSGO;
  match: Match | null;
}

interface TeamColumnProps {
  team: I.Team;
  players: I.Player[];
  match: Match | null;
  amountOfMaps: number;
}

const TeamColumn = ({ team, players, match, amountOfMaps }: TeamColumnProps) => {
  const sortedPlayers = [...players].sort(
    (a, b) => b.stats.kills - a.stats.kills
  );

  return (
    <div className="eg-team-column">
      <div className="eg-team-header">
        <span className={`eg-team-name ${team.side}`}>{team.name}</span>
        <span className="eg-team-score">{team.score}</span>
      </div>
      <div className="eg-series-pips">
        {new Array(amountOfMaps).fill(0).map((_, i) => (
          <div
            key={i}
            className={`wins_box ${team.matches_won_this_series > i ? "win" : ""} ${team.side}`}
          />
        ))}
      </div>
      <div className="eg-stats-table">
        <div className="eg-stats-header">
          <span className="eg-col-player">PLAYER</span>
          <span className="eg-col-stat">K</span>
          <span className="eg-col-stat">D</span>
          <span className="eg-col-stat">ADR</span>
        </div>
        {sortedPlayers.map((player) => (
          <div key={player.steamid} className="eg-stats-row">
            <span className="eg-col-player">{player.name}</span>
            <span className="eg-col-stat">{player.stats.kills}</span>
            <span className="eg-col-stat">{player.stats.deaths}</span>
            <span className="eg-col-stat">
              {player.state.adr !== undefined ? Math.round(player.state.adr) : "-"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const EndScreen = ({ game, match }: Props) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (game.map.phase === "gameover") {
      const timer = setTimeout(() => setVisible(true), 3000);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [game.map.phase]);

  if (!visible) return null;

  const left =
    game.map.team_ct.orientation === "left"
      ? game.map.team_ct
      : game.map.team_t;
  const right =
    game.map.team_ct.orientation === "left"
      ? game.map.team_t
      : game.map.team_ct;

  const leftPlayers = game.players.filter(
    (player) => player.team.side === left.side
  );
  const rightPlayers = game.players.filter(
    (player) => player.team.side === right.side
  );

  const amountOfMaps =
    (match && Math.floor(Number(match.matchType.substr(-1)) / 2) + 1) || 1;

  const mapBaseName = game.map.name.substring(
    game.map.name.lastIndexOf("/") + 1
  );

  let winnerName: string | null = null;
  let winnerSide: string | null = null;
  let isDraw = false;

  if (left.score > right.score) {
    winnerName = left.name;
    winnerSide = left.side;
  } else if (right.score > left.score) {
    winnerName = right.name;
    winnerSide = right.side;
  } else {
    isDraw = true;
  }

  const nextVeto = match
    ? match.vetos.find(
        (v) => v.type !== "ban" && !v.mapEnd && !game.map.name.includes(v.mapName)
      )
    : undefined;

  let pickerName: string | null = null;
  if (nextVeto && match) {
    if (nextVeto.type === "decider") {
      pickerName = "DECIDER";
    } else {
      const pickerTeam = [left, right].find((t) => t.id === nextVeto.teamId);
      pickerName = pickerTeam ? pickerTeam.name : null;
    }
  }

  return (
    <div className="eg-overlay">
      <div className="eg-header">
        {isDraw ? (
          <span>
            Draw on <span className="eg-map-name">{mapBaseName.replace("de_", "").toUpperCase()}</span>
          </span>
        ) : (
          <span>
            <span className={`eg-winner-name ${winnerSide}`}>{winnerName}</span>
            {" wins "}
            <span className="eg-map-name">{mapBaseName.replace("de_", "").toUpperCase()}</span>
          </span>
        )}
      </div>
      <div className="eg-teams">
        <TeamColumn
          team={left}
          players={leftPlayers}
          match={match}
          amountOfMaps={amountOfMaps}
        />
        <div className="eg-divider" />
        <TeamColumn
          team={right}
          players={rightPlayers}
          match={match}
          amountOfMaps={amountOfMaps}
        />
      </div>
      {nextVeto && (
        <div className="eg-next-map">
          <span className="eg-next-label">NEXT MAP</span>
          <span className="eg-next-name">
            {nextVeto.mapName.replace("de_", "").toUpperCase()}
          </span>
          <span className="eg-next-pick">{pickerName || "DECIDER"}</span>
        </div>
      )}
    </div>
  );
};

export default EndScreen;
