// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../editor';

// hui-card-picker is never registered in this file, so the load-failure
// timeout would fire — unless the editor was detached first.
function makeEditor() {
  const ed = document.createElement('stack-in-card-editor') as any;
  ed.hass = { localize: () => '' };
  ed.setConfig({ type: 'custom:stack-in-card', cards: [] });
  document.body.appendChild(ed);
  return ed;
}

describe('hui-card-picker load timeout', () => {
  afterEach(() => vi.useRealTimers());

  it('is cancelled when the editor is detached before it fires', async () => {
    vi.useFakeTimers();
    const ed = makeEditor();
    await ed.updateComplete;
    ed.remove();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(10_000);
    expect(ed._cardPickerLoadFailed).toBe(false);
  });

  it('starts again on reattach', async () => {
    vi.useFakeTimers();
    const ed = makeEditor();
    await ed.updateComplete;
    ed.remove();
    document.body.appendChild(ed);
    vi.advanceTimersByTime(10_000);
    expect(ed._cardPickerLoadFailed).toBe(true);
    ed.remove();
  });
});
