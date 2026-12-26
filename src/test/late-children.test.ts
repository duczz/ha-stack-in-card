// @vitest-environment jsdom
//
// Children that arrive or change after the first style pass: HA cards whose
// module is still loading, children of nested stacks, children that are hidden.
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../stack-in-card';

const until = (check: () => void) => vi.waitFor(check, { timeout: 4000, interval: 20 });
/** A style pass ends by connecting the observers. */
const passDone = (el: any) => until(() => expect(el._childObserver).toBeTruthy());
let serial = 0;

/** An element with `#root`, the way HA's stacks render. */
function stackElement(tag = 'div') {
  const stack = document.createElement(tag);
  const root = document.createElement('div');
  root.id = 'root';
  stack.attachShadow({ mode: 'open' }).appendChild(root);
  return { stack, root };
}

/** `hui-card > x-child`, the child's ha-card behind its own shadow root. */
function childCard() {
  const hui = document.createElement('hui-card');
  const child = document.createElement('x-child');
  const haCard = document.createElement('ha-card');
  child.attachShadow({ mode: 'open' }).appendChild(haCard);
  hui.appendChild(child);
  return { hui, haCard };
}

async function mount(stack: Element, config: Record<string, unknown> = {}) {
  (window as any).loadCardHelpers = async () => ({ createCardElement: () => stack });
  const el = document.createElement('stack-in-card') as any;
  // The helpers promise is cached per module, so hand the element over directly.
  vi.spyOn(el, '_createStack').mockImplementation(() => {});
  el.setConfig({ type: 'custom:stack-in-card', cards: [{ type: 'markdown' }], ...config });
  el.hass = {};
  document.body.appendChild(el);
  el._card = stack;
  await passDone(el);
  return el;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('HA cards that are still loading', () => {
  it('styles the children once the stack element itself is defined', async () => {
    const tag = `hui-late${++serial}-stack-card`;
    const { hui, haCard } = childCard();
    const stack = document.createElement(tag);
    await mount(stack);
    expect(stack.shadowRoot).toBeNull();

    customElements.define(
      tag,
      class extends HTMLElement {
        constructor() {
          super();
          const root = document.createElement('div');
          root.id = 'root';
          root.appendChild(hui);
          this.attachShadow({ mode: 'open' }).appendChild(root);
        }
      },
    );
    await until(() => expect(haCard.style.borderRadius).toBe('0px'));
  });

  it('styles a single child that is defined late', async () => {
    const tag = `hui-late${++serial}-card`;
    const { stack, root } = stackElement();
    const hui = document.createElement('hui-card');
    const child = document.createElement(tag);
    hui.appendChild(child);
    root.appendChild(hui);
    await mount(stack);

    customElements.define(
      tag,
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: 'open' }).appendChild(document.createElement('ha-card'));
        }
      },
    );
    const haCard = child.shadowRoot!.querySelector('ha-card') as HTMLElement;
    await until(() => expect(haCard.style.borderRadius).toBe('0px'));
  });

  it('waits for a tag only once, however many passes run', async () => {
    const tag = `hui-late${++serial}-card`;
    const { stack, root } = stackElement();
    root.appendChild(document.createElement(tag));
    const whenDefined = vi.spyOn(customElements, 'whenDefined');
    const el = await mount(stack);
    await el._applyAllStyles();
    await el._applyAllStyles();
    expect(whenDefined.mock.calls.filter(([t]) => t === tag)).toHaveLength(1);
  });
});

describe('children of a nested stack that show up late', () => {
  it.each(['hui-horizontal-stack-card', 'hui-grid-card'])('are styled inside %s', async (tag) => {
    const { stack, root } = stackElement();
    const nested = stackElement(tag);
    const hui = document.createElement('hui-card');
    hui.appendChild(nested.stack);
    root.appendChild(hui);
    nested.root.appendChild(childCard().hui);
    await mount(stack);

    const late = childCard();
    nested.root.appendChild(late.hui);
    await until(() => expect(late.haCard.style.borderRadius).toBe('0px'));
  });

  it('a light-DOM ha-card in a grid does not hide the other children', async () => {
    const { stack, root } = stackElement();
    const grid = stackElement('hui-grid-card');
    const light = document.createElement('hui-card');
    const lightChild = document.createElement('x-light');
    lightChild.appendChild(document.createElement('ha-card'));
    light.appendChild(lightChild);
    const other = childCard();
    grid.root.append(light, other.hui);
    root.appendChild(grid.stack);
    await mount(stack);

    expect(other.haCard.style.borderRadius).toBe('0px');
  });
});

describe('the card hides itself while all children are hidden', () => {
  async function mounted(hidden: boolean[]) {
    const { stack, root } = stackElement();
    const huis = hidden.map((h) => {
      const { hui } = childCard();
      hui.hidden = h;
      root.appendChild(hui);
      return hui;
    });
    const el = await mount(stack);
    const events: boolean[] = [];
    el.addEventListener('card-visibility-changed', (e: any) => events.push(e.detail.value));
    return { el, huis, events };
  }

  it('hides, stays mounted for HA, and comes back with the first visible child', async () => {
    const { el, huis, events } = await mounted([true, true]);
    expect(el.hidden).toBe(true);
    expect(el.connectedWhileHidden).toBe(true);

    huis[1].hidden = false;
    el._syncVisibility();
    expect(el.hidden).toBe(false);
    expect(el.connectedWhileHidden).toBe(false);
    expect(events).toEqual([true]);
  });

  it('comes back on the event a child card sends, without a style pass', async () => {
    const hui = document.createElement('hui-card');
    hui.hidden = true;
    const inner = document.createElement('div');
    const root = document.createElement('div');
    root.id = 'root';
    root.appendChild(hui);
    inner.attachShadow({ mode: 'open' }).appendChild(root);
    (window as any).loadCardHelpers = async () => ({ createCardElement: () => inner });
    const el = document.createElement('stack-in-card') as any;
    el.setConfig({ type: 'custom:stack-in-card', cards: [{ type: 'markdown' }] });
    el.hass = {};
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.hidden).toBe(true), { timeout: 4000 });

    hui.hidden = false;
    hui.dispatchEvent(new CustomEvent('card-visibility-changed', { bubbles: true, composed: true }));
    expect(el.hidden).toBe(false);
    delete (window as any).loadCardHelpers;
  });

  it('stays visible while one child is', async () => {
    const { el } = await mounted([true, false]);
    expect(el.hidden).toBe(false);
  });

  it('never touches `hidden` set by somebody else', async () => {
    const { el } = await mounted([false]);
    el.hidden = true;
    el._syncVisibility();
    expect(el.hidden).toBe(true);
  });
});
