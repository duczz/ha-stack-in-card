// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import '../editor';

// Issue #1: @home-assistant/webawesome 3.14.x throws "tab.closest" when an
// <ha-tab-group> with no tabs becomes visible. The editor must not render one
// for an empty stack. Stubs stay registered for the whole file.
customElements.define('ha-tab-group', class extends HTMLElement {});
customElements.define('ha-tab-group-tab', class extends HTMLElement {});

async function makeEditor(cards: any[]) {
  const ed = document.createElement('stack-in-card-editor') as any;
  ed.hass = { localize: () => '' };
  ed.setConfig({ type: 'custom:stack-in-card', cards });
  document.body.appendChild(ed);
  await ed.updateComplete;
  return ed;
}

describe('native tab group', () => {
  it('is not rendered for an empty stack, the add button stays', async () => {
    const ed = await makeEditor([]);
    const row = ed.shadowRoot.querySelector('.tabs-row');
    expect(row.querySelector('ha-tab-group')).toBeNull();
    expect(row.querySelector('.tabs')).toBeTruthy();
    expect(row.querySelector('.tabs__add')).toBeTruthy();
    ed.remove();
  });

  it('is rendered with one tab per card', async () => {
    const ed = await makeEditor([{ type: 'markdown' }, { type: 'markdown' }]);
    const group = ed.shadowRoot.querySelector('.tabs-row ha-tab-group');
    expect(group).toBeTruthy();
    expect(group.querySelectorAll('ha-tab-group-tab').length).toBe(2);
    ed.remove();
  });

  it('disappears when the last card is deleted', async () => {
    const ed = await makeEditor([{ type: 'markdown' }]);
    expect(ed.shadowRoot.querySelector('ha-tab-group')).toBeTruthy();
    ed.setConfig({ type: 'custom:stack-in-card', cards: [] });
    await ed.updateComplete;
    expect(ed.shadowRoot.querySelector('ha-tab-group')).toBeNull();
    ed.remove();
  });
});
