import { focusSkills, isMastered, pipsFor, stateOf, UNLOCK_AT, type Progress } from '../engine/progress';
import { ARCS, SKILL_BY_ID, skillsOf } from '../engine/skills';
import type { SkillId, Subject } from '../engine/types';
import { SubjectSwitch } from './SubjectSwitch';

export function PathScreen({
  progress,
  onPractise,
  onSubject,
}: {
  progress: Progress;
  onPractise: (id: SkillId) => void;
  onSubject: (subject: Subject) => void;
}) {
  const SKILLS = skillsOf(progress.subject);
  const focus = focusSkills(progress);
  const mastered = SKILLS.filter((s) => isMastered(stateOf(progress, s.id).points)).length;
  return (
    <div className="screen path">
      <h1 className="display">Techniques</h1>
      <SubjectSwitch value={progress.subject} onChange={onSubject} />
      <p className="muted">
        {progress.unlocked.length} of {SKILLS.length} open · {mastered} mastered. Fill a technique's pips to open the next one.
      </p>
      {ARCS.filter((arc) => arc.subject === progress.subject).map((arc) => (
        <section key={arc.id} className="arc">
          <header>
            <h2 className="section-title">{arc.name}</h2>
            <p className="muted small">{arc.tagline}</p>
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
