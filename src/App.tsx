import { useCallback, useEffect, useRef, useState } from 'react';
import { COMPANION_BY_ID } from './data/companions';
import type { SkillId } from './engine/types';
import { freshSave, loadSave, startSave, storeSave, type Save } from './store';
import { BuddyScreen } from './ui/BuddyScreen';
import { Feed } from './ui/Feed';
import { Onboarding } from './ui/Onboarding';
import { PathScreen } from './ui/PathScreen';
import { SettingsScreen } from './ui/SettingsScreen';

type Tab = 'train' | 'path' | 'buddy' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'train', label: 'Train', icon: 'M13 2 4 14h6l-1 8 9-12h-6z' },
  { id: 'path', label: 'Path', icon: 'M5 20V9l7-6 7 6v11h-5v-6h-4v6z' },
  { id: 'buddy', label: 'Buddy', icon: 'M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9zm-8 9a8 8 0 0116 0z' },
  { id: 'settings', label: 'Settings', icon: 'M4 7h10M18 7h2M4 12h3M11 12h9M4 17h8M16 17h4M14 5v4M7 10v4M12 15v4' },
];

export function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const [tab, setTab] = useState<Tab>('train');
  const [only, setOnly] = useState<SkillId | undefined>();
  const [stored, setStored] = useState(true);
  // Bumped on reset so the feed starts again from scratch.
  const [epoch, setEpoch] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStored(storeSave(save));
  }, [save]);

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

  const update = useCallback((fn: (s: Save) => Save) => setSave(fn), []);
  const def = save.companion ? COMPANION_BY_ID[save.companion] : null;

  return (
    <div
      className="app"
      style={def ? { ['--accent-raw' as string]: def.accent } : undefined}
    >
      {!def ? (
        <div className="scroller" ref={scroller}>
          <Onboarding onStart={(companion, start) => setSave((s) => startSave(s, companion, start))} />
        </div>
      ) : (
        <>
          <div className="scroller" ref={scroller}>
            {/* The feed stays mounted so an episode is not lost when a tab is opened. */}
            <div hidden={tab !== 'train'} className="tab-page">
              <Feed key={epoch} save={save} update={update} def={def} only={only} onClearOnly={() => setOnly(undefined)} />
            </div>
            {tab === 'path' && (
              <PathScreen
                progress={save.progress}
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
                stored={stored}
                onReset={() => {
                  setSave({ ...freshSave(), settings: save.settings });
                  setOnly(undefined);
                  setEpoch((e) => e + 1);
                  setTab('train');
                }}
              />
            )}
          </div>
          <nav className="tabbar" aria-label="Sections">
            {TABS.map((t) => (
              <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d={t.icon}
                    fill={t.id === 'settings' ? 'none' : 'currentColor'}
                    stroke="currentColor"
                    strokeWidth={t.id === 'settings' ? 2.4 : 1}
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
