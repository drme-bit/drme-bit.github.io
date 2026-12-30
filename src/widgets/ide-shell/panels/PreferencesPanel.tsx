'use client';

import { Check } from 'lucide-react';
import { useTheme, THEMES, type FontSize } from '@/app/providers/ThemeProvider';
import { ASSISTANT_MODELS, type AssistantModelId } from '@/entities/assistant';
import { Switch, Segmented } from '@/shared/ui';
import styles from './PreferencesPanel.module.scss';

interface PreferencesPanelProps {
  model?: AssistantModelId;
  onModelChange?: (model: AssistantModelId) => void;
  modelDisabled?: boolean;
}

export default function PreferencesPanel({
  model,
  onModelChange,
  modelDisabled,
}: PreferencesPanelProps) {
  const settings = useTheme();
  return (
    <div className={styles.root}>
      <fieldset>
        <legend className={styles.legend}>Color theme</legend>
        <div className={styles.themeGrid}>
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={settings.theme === theme.id}
              onClick={() => settings.setTheme(theme.id)}
              className={styles.themeButton}
            >
              <span
                className="size-4 rounded-full border border-[var(--border)]"
                style={{ background: theme.color }}
              />
              <span className="flex-1 text-left">{theme.label}</span>
              {settings.theme === theme.id && <Check size={13} />}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={styles.legend}>Text size</legend>
        <Segmented<FontSize>
          value={settings.fontSize}
          onChange={settings.setFontSize}
          options={['sm', 'md', 'lg'] as const}
        />
      </fieldset>
      {model && onModelChange && (
        <fieldset>
          <legend className={styles.legend}>Assistant model</legend>
          <div className="flex flex-col gap-1.5">
            {ASSISTANT_MODELS.map((entry) => {
              const active = model === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={active}
                  disabled={modelDisabled}
                  onClick={() => onModelChange(entry.id)}
                  className={`${styles.themeButton} justify-between disabled:cursor-default disabled:opacity-50`}
                >
                  <span className="flex min-w-0 flex-col items-start py-1.5 text-left">
                    <span className="text-[12px] font-medium text-[var(--text)]">
                      {entry.label}
                    </span>
                    <span className="text-[10.5px] text-[var(--text-dim)]">{entry.note}</span>
                  </span>
                  {active && <Check size={13} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className={styles.legend}>Preferences</legend>
        {[
          { label: 'Reduce motion', value: settings.reducedMotion, set: settings.setReducedMotion },
          { label: 'Compact layout', value: settings.compactMode, set: settings.setCompactMode },
          { label: 'Background blur', value: settings.blurEffects, set: settings.setBlurEffects },
        ].map((item) => (
          <label key={item.label} className={styles.preferenceRow}>
            {item.label}
            <Switch aria-label={item.label} checked={item.value} onCheckedChange={item.set} />
          </label>
        ))}
      </fieldset>
    </div>
  );
}
