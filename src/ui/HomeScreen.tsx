import type { CompanionDef } from '../data/companions';
import { nextItem, rankFor } from '../data/rewards';
import { focusSkills, gradeOf, pipsFor, stateOf } from '../engine/progress';
import { SKILL_BY_ID, SUBJECTS } from '../engine/skills';
import { streak, type Save } from '../store';
import type { Grade, Subject } from '../engine/types';
import { Buddy } from './Buddy';
import { SubjectSwitch } from './SubjectSwitch';

export function HomeScreen({
  save,
  def,
  onSubject,
  onTrain,
  onPath,
  onGrade,
}: {
  save: Save;
  def: CompanionDef;
  onSubject: (subject: Subject) => void;
  onTrain: () => void;
  onPath: () => void;
  onGrade: (grade: Grade) => void;
}) {
  const { session } = save;
  const rank = rankFor(save.xp);
  const episode = save.episodes + 1;
  const run = streak(save.days);
  const focus = focusSkills(save.progress);
  const upcoming = nextItem(save.episodes);
  const grade = gradeOf(save.progress);
  const subjectName = SUBJECTS.find((s) => s.id === save.subject)!.name;
  return (
    <div className="screen home">
      <div className="home-top">
        <Buddy def={def} look={save.look} mood={session ? 'happy' : 'idle'} size={132} framed />
        <div>
          <h1 className="display">Train with {def.name}</h1>
          <p className="muted">
            {save.episodes === 0
              ? session
                ? 'Your first episode is under way.'
                : 'Your first episode is ready.'
              : `${save.episodes} episode${save.episodes === 1 ? '' : 's'} done${run > 1 ? ` · ${run}-day streak` : ''}`}
          </p>
        </div>
      </div>

      <SubjectSwitch value={save.subject} onChange={onSubject} />

      <section className="card resume">
        <h2 className="card-heading">{subjectName} · {session ? `Episode ${episode} in progress` : `Episode ${episode}`}</h2>
        {session ? (
          <>
            <p>
              Card {Math.min(session.run.done + 1, save.settings.episodeLen)} of {save.settings.episodeLen}
              {session.only ? ` · ${SKILL_BY_ID[session.only].name} only` : ''}. Saved where you left it.
            </p>
            <div className="pips" aria-hidden="true">
              {Array.from({ length: save.settings.episodeLen }, (_, i) => (
                <i key={i} className={i < session.run.done ? 'done' : i === session.run.done ? 'now' : ''} />
              ))}
            </div>
          </>
        ) : (
          <p>
            {save.settings.episodeLen} cards.{' '}
            {upcoming && upcoming.at === episode ? `Finish it to earn the ${upcoming.name}.` : 'You can stop any time and pick it up later.'}
          </p>
        )}
        <div className="level-row">
          <span>
            <b>Grade {grade} questions</b>
            <small>Change this any time.</small>
          </span>
          <button className="btn small" disabled={grade <= 5} onClick={() => onGrade((grade - 1) as Grade)}>
            Easier
          </button>
          <button className="btn small" disabled={grade >= 10} onClick={() => onGrade((grade + 1) as Grade)}>
            Harder
          </button>
        </div>
        <button className="btn primary big" onClick={onTrain}>
          {session ? 'Resume episode' : 'Start episode'}
        </button>
      </section>

      <section className="card">
        <h2 className="card-heading">Rank {rank.letter}</h2>
        <div className="bar" role="progressbar" aria-valuenow={Math.round(rank.fill * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next rank">
          <i style={{ width: `${Math.max(3, rank.fill * 100)}%` }} />
        </div>
        <p className="muted">
          {save.xp} sparks{rank.next ? ` · ${rank.toGo} more to reach Rank ${rank.next}` : ' · top rank reached'}
        </p>
      </section>

      {focus.length > 0 && (
        <section className="card">
          <h2 className="card-heading">Working on in {subjectName}</h2>
          <ul className="focus-list">
            {focus.map((id) => (
              <li key={id}>
                <span>{SKILL_BY_ID[id].name}</span>
                <div className="skill-pips" aria-label={`${pipsFor(stateOf(save.progress, id).points)} of 4 pips`}>
                  {[0, 1, 2, 3].map((i) => (
                    <i key={i} className={i < pipsFor(stateOf(save.progress, id).points) ? 'on' : ''} />
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <button className="link left" onClick={onPath}>
            See all techniques
          </button>
        </section>
      )}
    </div>
  );
}
