import { focusSkills, isMastered, pipsFor, stateOf, UNLOCK_AT, type Progress } from '../engine/progress';
import { ARCS, SKILLS, SKILL_BY_ID } from '../engine/skills';
import type { SkillId } from '../engine/types';

export function PathScreen({ progress, onPractise }: { progress: Progress; onPractise: (id: SkillId) => void }) {
  const focus = focusSkills(progress);
  const mastered = SKILLS.filter((s) => isMastered(stateOf(progress, s.id).points)).length;
  return (
    <div className="screen path">
      <p className="eyebrow">Your path</p>
      <h1 className="display">Techniques</h1>
      <p className="muted">
        {progress.unlocked.length} of {SKILLS.length} open · {mastered} mastered. Fill a technique's pips to open the next one.
      </p>
      {ARCS.map((arc) => (
        <section key={arc.id} className="arc">
          <header>
            <h2 className="tag big">{arc.name}</h2>
            <span className="muted small">{arc.tagline}</span>
          </header>
          <ul>
            {SKILLS.filter((s) => s.arc === arc.id).map((s) => {
              const st = stateOf(progress, s.id);
              const open = progress.unlocked.includes(s.id);
              const done = isMastered(st.points);
              const needs = s.needs.filter((n) => stateOf(progress, n).points < UNLOCK_AT).map((n) => SKILL_BY_ID[n].name);
              return (
                <li key={s.id} className={`skill ${open ? 'open' : 'locked'} ${done ? 'done' : ''}`}>
                  <div className="skill-main">
                    <b>
                      {s.name}
                      {focus.includes(s.id) && <span className="chip">In focus</span>}
                      {done && <span className="chip good">Mastered</span>}
                    </b>
                    <span>{open ? s.blurb : `Opens after ${needs.join(' and ') || 'more practice'}`}</span>
                    <div className="skill-pips" aria-label={`${pipsFor(st.points)} of 4 pips`}>
                      {[0, 1, 2, 3].map((i) => (
                        <i key={i} className={i < pipsFor(st.points) ? 'on' : ''} />
                      ))}
                    </div>
                  </div>
                  {open ? (
                    <button className="btn small" onClick={() => onPractise(s.id)}>
                      Practise
                    </button>
                  ) : (
                    <svg className="lock" viewBox="0 0 24 24" width="22" height="22" aria-label="Locked">
                      <rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor" />
                      <path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="currentColor" strokeWidth="2.4" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
