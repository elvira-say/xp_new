// Minimal runtime for the XP pages: components with state + lit-html rendering.
import { html, svg, render, nothing } from './vendor/lit-html.js';

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = this.state || {}; }
  setState(u, cb) {
    const p = typeof u === 'function' ? u(this.state, this.props) : u;
    if (p) this.state = Object.assign({}, this.state, p);
    this.__schedule();
    if (cb) Promise.resolve().then(cb);
  }
  forceUpdate() { this.__schedule(); }
  __schedule() {
    if (this.__queued || !this.__host) return;
    this.__queued = true;
    queueMicrotask(() => { this.__queued = false; this.__render(); });
  }
  __render() {
    if (!this.__host) return;
    const v = this.renderVals ? (this.renderVals() || {}) : {};
    render(this.__tpl(v, html, svg, nothing), this.__host);
  }
}

export function mount(Cls, tpl, host, props) {
  const c = new Cls(props || {});
  c.__tpl = tpl; c.__host = host;
  c.__render();
  if (c.componentDidMount) c.componentDidMount();
  return c;
}

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

// A child component used inside a template, e.g. <dc-field preset="union" nodes="…">
export function defineChild(tag, Cls, tpl) {
  if (customElements.get(tag)) return;
  customElements.define(tag, class extends HTMLElement {
    props() { const p = {}; for (const a of this.attributes) p[camel(a.name)] = a.value; return p; }
    connectedCallback() {
      if (this.__c) return;
      this.style.display = 'block';
      this.__mo = new MutationObserver(() => { if (this.__c) { this.__c.props = this.props(); this.__c.__schedule(); } });
      this.__mo.observe(this, { attributes: true });
      this.__c = new Cls(this.props());
      this.__c.__tpl = tpl; this.__c.__host = this;
      this.__c.__render();
      if (this.__c.componentDidMount) this.__c.componentDidMount();
    }
    disconnectedCallback() {
      if (!this.__c) return;
      if (this.__mo) this.__mo.disconnect();
      if (this.__c.componentWillUnmount) this.__c.componentWillUnmount();
      this.__c.__host = null; this.__c = null; this.innerHTML = '';
    }
  });
}
