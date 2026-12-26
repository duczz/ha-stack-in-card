// @vitest-environment jsdom
//
// What the stack does to frames: the children's border, a nested
// stack-in-card, the gap variable, CSS fields that are not text, a failed build.
import { describe, it, expect, vi, afterEach } from 'vitest';
import '../stack-in-card';

const until = (check: () => void) => vi.waitFor(check, { timeout: 4000, interval: 20 });
/** A style pass ends by connecting the observers. */
const passDone = (el: any) => until(() => expect(el._childObserver).toBeTruthy());
/** Mount a card and wait for its first pass. */
async function mount(el: any, parent: Element = document.body) {
  parent.appendChild(el);
  await passDone(el);
  await el.updateComplete;
  return el;
}

function childWithCard() {
  const child = document.createElement('x-child');
  const haCard = document.createElement('ha-card');
  child.attachShadow({ mode: 'open' }).appendChild(haCard);
  return { child, haCard };
}

function stackWith(...children: Element[]) {
  const stack = document.createElement('div');
  const root = document.createElement('div');
  root.id = 'root';
  root.append(...children);
  stack.attachShadow({ mode: 'open' }).appendChild(root);
  return stack;
}

function card(config: Record<string, unknown>, stack?: Element) {
  const el = document.createElement('stack-in-card') as any;
  vi.spyOn(el, '_createStack').mockImplementation(() => {});
  el.setConfig({ type: 'custom:stack-in-card', cards: [{ type: 'markdown' }], ...config });
  el.hass = {};
  if (stack) el._card = stack;
  return el;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('border of the child cards', () => {
  it('is removed by default', async () => {
    const { child, haCard } = childWithCard();
    await mount(card({}, stackWith(child)));
    expect(haCard.style.borderWidth).toBe('0px');
  });

  it('stays with keep.border, the rest is still stripped', async () => {
    const { child, haCard } = childWithCard();
    await mount(card({ keep: { border: true } }, stackWith(child)));
    expect(haCard.style.borderWidth).toBe('');
    expect(haCard.style.borderRadius).toBe('0px');
  });
});

describe('a stack-in-card inside another one', () => {
  async function nested(outerKeep: any, innerKeep: any) {
    const inner = card({ keep: innerKeep }, stackWith(childWithCard().child));
    const outer = card({ keep: outerKeep }, stackWith(inner));
    await mount(outer);
    await passDone(inner);
    await inner.updateComplete;
    return { inner, frame: inner.shadowRoot.querySelector('ha-card') as HTMLElement };
  }
  const classes = (el: Element) => [...el.classList].sort();

  it('drops its own frame, through classes and not inline', async () => {
    const { frame } = await nested({}, {});
    expect(classes(frame)).toEqual([
      'embedded-background',
      'embedded-border',
      'embedded-radius',
      'embedded-shadow',
    ]);
    // Inline would outrank the CSS the inner card brings along.
    expect(frame.style.borderWidth).toBe('');
    expect(frame.style.background).toBe('');
  });

  it('keeps the whole frame with keep.border on the inner card', async () => {
    const { frame } = await nested({}, { border: true });
    expect(classes(frame)).toEqual([]);
  });

  it('follows the keep options of the outer card', async () => {
    const { frame } = await nested({ background: true, border: true }, {});
    expect(classes(frame)).toEqual(['embedded-radius', 'embedded-shadow']);
  });

  it('a card on its own keeps its frame', async () => {
    const el = card({}, stackWith(childWithCard().child));
    await mount(el);
    expect(classes(el.shadowRoot.querySelector('ha-card'))).toEqual([]);
  });

  // jsdom does not inherit custom properties across a shadow boundary: look the
  // inline value up along the composed tree, as a browser would.
  function inheritGap() {
    const real = window.getComputedStyle;
    vi.spyOn(window, 'getComputedStyle').mockImplementation((e: Element, p?: string | null) => {
      const style = real.call(window, e, p);
      return new Proxy(style, {
        get(target, key) {
          if (key !== 'getPropertyValue') return Reflect.get(target, key, target);
          return (name: string) => {
            if (name !== '--stack-card-gap') return target.getPropertyValue(name);
            for (let n: any = e; n; n = n.assignedSlot ?? n.parentNode ?? n.host) {
              const own = n.style?.getPropertyValue(name);
              if (own) return own === 'initial' ? '' : own;
            }
            return '';
          };
        },
      });
    });
  }

  it('keep.margin on the inner card undoes the inherited zero gap', async () => {
    inheritGap();
    const { inner } = await nested({}, { margin: true });
    expect(inner.style.getPropertyValue('--stack-card-gap')).toBe('initial');
  });

  it('keep.margin restores a gap a theme sets outside', async () => {
    inheritGap();
    document.body.style.setProperty('--stack-card-gap', '4px');
    const { inner } = await nested({}, { margin: true });
    expect(inner.style.getPropertyValue('--stack-card-gap')).toBe('4px');
    document.body.style.removeProperty('--stack-card-gap');
  });

  it('keep.margin leaves a gap alone that the outer card sets in its CSS', async () => {
    inheritGap();
    const inner = card({ keep: { margin: true } }, stackWith(childWithCard().child));
    const outer = card({}, stackWith(inner));
    // What `ha-card { --stack-card-gap: 2px !important }` does to our inline 0px.
    const apply = outer._applyGapVariable.bind(outer);
    outer._applyGapVariable = () => {
      apply();
      outer.shadowRoot.querySelector('ha-card').style.setProperty('--stack-card-gap', '2px');
    };
    await mount(outer);
    await passDone(inner);
    expect(inner.style.getPropertyValue('--stack-card-gap')).toBe('');
  });

  it('a card on its own never sets the variable on its host', async () => {
    const el = card({ keep: { margin: true } }, stackWith(childWithCard().child));
    await mount(el);
    expect(el.style.getPropertyValue('--stack-card-gap')).toBe('');
  });
});

describe('stack_in_card_styles that is not text', () => {
  it.each([[{ color: 'red' }], [42], [['a']], [true]])('%j is ignored', async (value) => {
    const a = childWithCard();
    const b = childWithCard();
    const el = card(
      {
        stack_in_card_styles: value,
        cards: [{ type: 'markdown', stack_in_card_styles: value }, { type: 'markdown' }],
      },
      stackWith(a.child, b.child),
    );
    await mount(el);
    // Pass 2 sets the background; it was never reached when `.trim` threw.
    expect(a.haCard.style.background).toBe('transparent');
    expect(b.haCard.style.background).toBe('transparent');
    expect(el.shadowRoot.getElementById('stack-in-card-mother-style')).toBeNull();
  });
});

describe('a stack that cannot be built', () => {
  it('shows the reason, and the card once a later build works', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    delete (window as any).loadCardHelpers;
    const el = document.createElement('stack-in-card') as any;
    const config = { type: 'custom:stack-in-card', cards: [{ type: 'markdown' }] };
    el.setConfig(config);
    el.hass = {};
    document.body.appendChild(el);
    await until(() =>
      expect(el.shadowRoot.querySelector('ha-alert[alert-type="error"]')?.textContent).toContain(
        'loadCardHelpers is not available',
      ),
    );
    expect(consoleError).toHaveBeenCalled();

    (window as any).loadCardHelpers = async () => ({
      createCardElement: () => stackWith(childWithCard().child),
    });
    el.setConfig(config);
    await until(() =>
      expect(el.shadowRoot.querySelector('.stack-in-card-content > div')).toBeTruthy(),
    );
    expect(el.shadowRoot.querySelector('ha-alert')).toBeNull();
  });
});

// jsdom has no layout, so this pins the rules themselves; what they do was
// measured in Chrome.
describe('the rules behind frame and height', () => {
  const css = (customElements.get('stack-in-card') as any).styles.cssText.replace(/\s+/g, ' ');
  const rule = (selector: string) => css.split(`${selector} {`)[1]?.split('}')[0].trim();

  it.each([
    [':where(ha-card.embedded-border)', 'border-width: 0;'],
    [':where(ha-card.embedded-radius)', 'border-radius: 0;'],
    [':where(ha-card.embedded-background)', 'background: none;'],
    [':where(ha-card.embedded-shadow)', 'box-shadow: none;'],
  ])('%s', (selector, body) => {
    expect(rule(selector)).toBe(body);
  });

  it('fills the given height without a fixed one, which a flex row would not stretch', () => {
    expect(rule(':host')).toContain('min-height: 100%');
    expect(rule(':host')).not.toMatch(/(^|; )height:/);
    expect(rule(':host')).toContain('display: grid');
    // Anything here at normal specificity would beat the custom CSS.
    expect(rule('} ha-card')).toBe('overflow: hidden;');
  });
});
