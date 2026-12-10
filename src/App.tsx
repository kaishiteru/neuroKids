import { useCallback, useEffect, useRef, useState } from 'react';
import { COMPANION_BY_ID } from './data/companions';
import { newProgress, setGrade } from './engine/progress';
import type { SkillId, Subject } from './engine/types';
import { applyView, freshSave, loadSave, startSave, storeSave, viewOf, type Save, type Stored } from './store';
import { BuddyScreen } from './ui/BuddyScreen';
import { Feed } from './ui/Feed';
import { HomeScreen } from './ui/HomeScreen';
import { Onboarding } from './ui/Onboarding';
import { PathScreen } from './ui/PathScreen';
import { SettingsScreen } from './ui/SettingsScreen';

type Screen = 'home' | 'train' | 'path' | 'buddy' | 'settings';

const TABS: { id: Screen; label: string; icon: string; outline?: boolean }[] = [
  { id: 'home', label: 'Home', icon: 'M5 20V9l7-6 7 6v11h-5v-6h-4v6z' },
  { id: 'path', label: 'Path', icon: 'M6 21V4h11l-2.5 4 2.5 4H6', outline: true },
  { id: 'buddy', label: 'Buddy', icon: 'M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm-8 9a8 8 0 0116 0z' },
  { id: 'settings', label: 'Settings', icon: 'M4 7h10M18 7h2M4 12h3M11 12h9M4 17h8M16 17h4M14 5v4M7 10v4M12 15v4', outline: true },
];

export function App() {
  const [stored, setStoredState] = useState<Stored>(loadSave);
  const save = viewOf(stored);
  const [tab, setTab] = useState<Screen>('home');
  // A saved single-skill episode resumes in the same mode.
  const [only, setOnly] = useState<SkillId | undefined>(() => save.session?.only);
  const [saved, setSaved] = useState(true);
  // Bumped on reset so the feed starts again from scratch.
  const [epoch, setEpoch] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSaved(storeSave(stored));
  }, [stored]);

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [tab]);

  // Comfort settings live on the root element so the page background follows them too.
  useEffect(() => {
    const root = document.documentElement;
    const flag = (name: string, on: boolean) => (on ? root.setAttribute(name, '1') : root.removeAttribute(name));
    flag('data-night', save.settings.night);
    flag('data-calm', save.settings.calm);
    flag('data-still', save.settings.still);
  }, [save.settings.night, save.settings.calm, save.settings.still]);

  const update = useCallback((fn: (s: Save) => Save) => setStoredState((st) => applyView(st, fn)), []);
  const chooseSubject = (subject: Subject) => {
    setStoredState((st) => ({ ...st, subject }));
    setOnly(stored.subjects[subject].session?.only);
  };
  const def = save.companion ? COMPANION_BY_ID[save.companion] : null;

  return (
    <div
      className="app"
      style={def ? { ['--accent-raw' as string]: def.accent } : undefined}
    >
      {!def ? (
        <div className="scroller" ref={scroller}>
          <Onboarding onStart={(companion, grade) => setStoredState((s) => startSave(s, companion, grade))} />
        </div>
      ) : (
        <>
          <div className="scroller" ref={scroller}>
            {tab === 'home' && (
              <HomeScreen save={save} def={def} onSubject={chooseSubject} onTrain={() => setTab('train')} onPath={() => setTab('path')}
                onGrade={(grade) =>
                  setStoredState((st) => {
                    const { progress, session } = st.subjects[st.subject];
                    // Nothing answered yet: rebuild the path for the new grade. Otherwise adjust what is there.
                    const untouched = progress.cards === 0 && !session;
                    const next = untouched ? newProgress(st.subject, grade) : setGrade(progress, grade);
                    return { ...st, subjects: { ...st.subjects, [st.subject]: { progress: next, session } } };
                  })
                }
              />
            )}
            {tab === 'train' && (
              <div className="tab-page">
                <Feed
                  key={`${epoch}-${save.subject}-${only ?? 'mix'}`}
                  save={save}
                  update={update}
                  def={def}
                  only={only}
                  onClearOnly={() => setOnly(undefined)}
                  onExit={() => setTab('home')}
                />
              </div>
            )}
            {tab === 'path' && (
              <PathScreen
                progress={save.progress}
                onSubject={chooseSubject}
                onPractise={(id) => {
                  setOnly(id);
                  setTab('train');
                }}
              />
            )}
            {tab === 'buddy' && <BuddyScreen save={save} def={def} update={update} />}
            {tab === 'settings' && (
              <SettingsScreen
                save={save}
                update={update}
                all={stored.subjects}
                stored={saved}
                backup={stored}
                onRestore={(restored) => {
                  setStoredState(restored);
                  setOnly(restored.subjects[restored.subject].session?.only);
                  setEpoch((e) => e + 1);
                  setTab('home');
                }}
                onReset={() => {
                  setStoredState({ ...freshSave(), settings: save.settings });
                  setOnly(undefined);
                  setEpoch((e) => e + 1);
                  setTab('home');
                }}
              />
            )}
          </div>
          <nav className="tabbar" aria-label="Sections" hidden={tab === 'train'}>
            {TABS.map((t) => (
              <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d={t.icon}
                    fill={t.outline ? 'none' : 'currentColor'}
                    stroke="currentColor"
                    strokeWidth={t.outline ? 2.4 : 1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
