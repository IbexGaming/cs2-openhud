import * as I from "csgogsi";
import TeamLogo from "../MatchBar/TeamLogo";
import "./mapseries.scss";
import { Match, Veto } from "../../API/types";

interface IProps {
  match: Match | null;
  teams: I.Team[];
  isFreezetime: boolean;
  map: I.Map;
}

interface IVetoProps {
  veto: Veto;
  teams: I.Team[];
  active: boolean;
}

const VetoEntry = ({ veto, teams, active }: IVetoProps) => {
  const picker = teams.find((team) => team.id === veto.teamId);
  const winner = teams.find((team) => team.id === veto.winner);
  const scores = Object.values(veto.score || {}).sort((a, b) => b - a);
  const scoreStr = scores.length === 2 ? `${scores[0]}:${scores[1]}` : "-:-";

  return (
    <div className={`veto_container ${active ? "active" : ""}`}>
      <div className="map_image_container">
        <img
          src={`/maps/${veto.mapName}.png`}
          alt={veto.mapName}
          className="map_background"
        />
        <div className="map_overlay" />
      </div>
      <div className="veto_content">
        <div className="veto_map_name">
          {veto.mapName.replace("de_", "").toUpperCase()}
        </div>
        <div className="veto_details">
          <div className="veto_picker">
            <div className="label">PICKED BY</div>
            <div className="team_info">
              {picker ? (
                <TeamLogo team={picker} height={24} width={24} />
              ) : (
                <span>DECIDER</span>
              )}
            </div>
          </div>
          {active ? (
            <div className="active_indicator">
              <span>CURRENTLY PLAYING</span>
            </div>
          ) : (
            <>
              <div className="veto_winner">
                <div className="label">WINNER</div>
                <div className="team_info">
                  {winner ? (
                    <TeamLogo team={winner} height={24} width={24} />
                  ) : (
                    <span>TBD</span>
                  )}
                </div>
              </div>
              <div className="veto_score">
                <div className="label">SCORE</div>
                <div className="score_value">{scoreStr}</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const MapSeries = ({ match, teams, isFreezetime, map }: IProps) => {
  if (!match || !match.vetos.length) return null;
  const picks = match.vetos.filter((veto) => veto.type !== "ban" && veto.mapName);
  if (!picks.length) return null;
  return (
    <div className={`map_series_container ${isFreezetime ? "show" : "hide"}`}>
      <div className="series_header">
        <div className="series_title">MAP SERIES</div>
        <div className="series_type">{match.matchType.toUpperCase()}</div>
      </div>
      <div className="veto_list">
        {picks.map((veto) => (
          <VetoEntry
            key={`${match.id}${veto.mapName}${veto.teamId}${veto.side}`}
            veto={veto}
            teams={teams}
            active={map.name.includes(veto.mapName)}
          />
        ))}
      </div>
    </div>
  );
};
export default MapSeries;
