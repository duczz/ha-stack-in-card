// @vitest-environment jsdom
//
// Switching between child cards in the editor, and the clipboard HA shares.
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../editor';
import fireEvent from '../fireEvent';

customElements.define('ha-tab-group', class extends HTMLElement {});
customElements.define('ha-tab-group-tab', class extends HTMLElement {});

const CSS = 'ha-card{color:red}';
async function makeEditor(cards: any[] = [
  { type: 'markdown', stack_in_card_styles: CSS },
  { type: 'markdown' },
]) {
  const ed = document.createElement('stack-in-card-editor') as any;
  ed.hass = { localize: () => '' };
  ed.setConfig({ type: 'custom:stack-in-card', cards });
  document.body.appendChild(ed);
  await ed.updateComplete;
  const q = (s: string) => ed.shadowRoot.querySelector(s) as any;
  const show = async (i: number) => {
    fireEvent(q('ha-tab-group'), 'wa-tab-show', { name: String(i) });
    await ed.updateComplete;
  };
  return { ed, q, show };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
  sessionStorage.clear();
});

describe('GUI/YAML mode of the child editor', () => {
  it('does not reach the dialog around us', async () => {
    const { ed, q } = await makeEditor();
    const outside = vi.fn();
    document.body.addEventListener('GUImode-changed', outside);
    fireEvent(q('hui-card-element-editor'), 'GUImode-changed', { guiMode: false });
    document.body.removeEventListener('GUImode-changed', outside);
    expect(outside).not.toHaveBeenCalled();
    expect(ed._childGuiMode).toBe(false);
  });

  it('disables the toggle while the child has no visual editor', async () => {
    const { ed, q } = await makeEditor();
    const toggle = () => q('#card-options ha-icon-button').disabled;
    expect(toggle()).toBe(false);
    fireEvent(q('hui-card-element-editor'), 'GUImode-changed', {
      guiMode: false,
      guiModeAvailable: false,
    });
    await ed.updateComplete;
    expect(toggle()).toBe(true);
    // The other way HA reports it: along with a config change.
    fireEvent(q('hui-card-element-editor'), 'config-changed', {
      config: { type: 'markdown' },
      guiModeAvailable: true,
    });
    await ed.updateComplete;
    expect(toggle()).toBe(false);
  });

  it('starts over in the visual editor on another card', async () => {
    const { ed, q, show } = await makeEditor();
    fireEvent(q('hui-card-element-editor'), 'GUImode-changed', {
      guiMode: false,
      guiModeAvailable: false,
    });
    await show(1);
    expect(ed._selectedChild).toBe(1);
    expect(q('hui-card-element-editor').GUImode).toBe(true);
    expect(q('#card-options ha-icon-button').disabled).toBe(false);
  });
});

describe('the card picker closes when a tab is chosen', () => {
  it('another tab', async () => {
    const { ed, q, show } = await makeEditor();
    q('.tabs__add').click();
    await ed.updateComplete;
    expect(q('hui-card-picker')).toBeTruthy();
    await show(1);
    expect(q('hui-card-picker')).toBeNull();
  });

  it('the tab that is already active (it fires no wa-tab-show)', async () => {
    const { ed, q } = await makeEditor();
    q('.tabs__add').click();
    await ed.updateComplete;
    q('ha-tab-group-tab').click();
    await ed.updateComplete;
    expect(q('hui-card-picker')).toBeNull();
  });

  it('but stays open on a wa-tab-show that only echoes the selection', async () => {
    const { ed, q, show } = await makeEditor();
    q('.tabs__add').click();
    await ed.updateComplete;
    await show(0);
    expect(q('hui-card-picker')).toBeTruthy();
  });
});

describe('per-child CSS box', () => {
  const box = (ed: any) => [...ed.shadowRoot.querySelectorAll('ha-code-editor')].at(-1);

  it('is a new element for every card, so undo cannot cross over', async () => {
    const { ed, show } = await makeEditor();
    const first = box(ed);
    await show(1);
    expect(box(ed)).not.toBe(first);
    expect(box(ed).value).toBe('');
  });

  it('stays the same element while typing', async () => {
    const { ed } = await makeEditor();
    const first = box(ed);
    fireEvent(first, 'value-changed', { value: CSS + ' ' });
    ed.setConfig({ ...ed._config, cards: [{ type: 'markdown', stack_in_card_styles: CSS + ' ' }, { type: 'markdown' }] });
    await ed.updateComplete;
    expect(box(ed)).toBe(first);
  });

  it('shows nothing for a value that is not text', async () => {
    const { ed } = await makeEditor([{ type: 'markdown', stack_in_card_styles: { color: 'red' } }]);
    expect(box(ed).value).toBe('');
  });
});

describe('copying a card', () => {
  it('works without HA\'s stack editor', async () => {
    const { ed } = await makeEditor();
    ed._copyChild();
    expect(JSON.parse(sessionStorage.getItem('dashboardCardClipboard')!).stack_in_card_styles).toBe(CSS);
  });

  // HA's "Add card" dialog registers the picker, but not the stack editor.
  it('loads HA\'s stack editor even when the picker is there already', async () => {
    if (!customElements.get('hui-card-picker')) {
      customElements.define('hui-card-picker', class extends HTMLElement {});
    }
    const loadCardHelpers = vi.fn(async () => ({ createCardElement: () => null }));
    (window as any).loadCardHelpers = loadCardHelpers;
    await makeEditor();
    await vi.waitFor(() => expect(loadCardHelpers).toHaveBeenCalled());
    delete (window as any).loadCardHelpers;
  });

  it('goes through HA\'s storage-backed field, so its own picker sees it', async () => {
    const written: any[] = [];
    customElements.define(
      'hui-stack-card-editor',
      class extends HTMLElement {
        __initialized = false;
        set _clipboard(value: any) {
          if (this.__initialized) written.push(value);
        }
      },
    );
    const { ed } = await makeEditor();
    ed._copyChild();
    expect(written).toEqual([{ type: 'markdown', stack_in_card_styles: CSS }]);
  });

  it('hides the paste entry of the embedded picker, we show our own', async () => {
    const { q } = await makeEditor([]);
    expect(q('hui-card-picker').hasAttribute('hide-clipboard')).toBe(true);
  });
});

describe('keep.border', () => {
  it('is written and removed by its toggle', async () => {
    const { ed } = await makeEditor();
    const on = ed._applyFormChange({ ...ed._buildFormData(), 'keep.border': true });
    expect(on.keep).toEqual({ border: true });
    ed.setConfig(on);
    expect(ed._buildFormData()['keep.border']).toBe(true);
    expect('keep' in ed._applyFormChange({ ...ed._buildFormData(), 'keep.border': false })).toBe(false);
  });
});
