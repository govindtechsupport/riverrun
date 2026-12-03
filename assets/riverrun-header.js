/**
 * Riverrun header behaviour.
 * - Home page (has #rr-opening): header appears once the big opening logo has scrolled
 *   up under the top edge. Other pages: always visible.
 * - Mobile menu toggle.
 * - Search popup: a native <dialog> opened from the search icon / phone menu item.
 */
class RrHeader extends HTMLElement {
  connectedCallback() {
    this.abort = new AbortController();
    const { signal } = this.abort;

    this.opening = document.querySelector('#rr-opening');
    this.openingLogo = this.opening?.querySelector('[data-rr-opening-logo]') ?? this.opening;
    this.toggle = this.querySelector('[data-rr-toggle]');
    this.mobile = this.querySelector('.rr-header__mobile');

    this.toggle?.addEventListener('click', () => this.setMenu(this.mobile.hidden), { signal });
    this.mobile?.addEventListener('click', (e) => e.target.closest('a') && this.setMenu(false), { signal });
    this.addEventListener('keydown', (e) => e.key === 'Escape' && this.setMenu(false), { signal });

    this.accountToggle = this.querySelector('[data-rr-account-toggle]');
    this.accountMenu = this.querySelector('.rr-header__dropdown');
    this.accountToggle?.addEventListener('click', () => this.setAccount(this.accountMenu.hidden), { signal });
    document.addEventListener(
      'click',
      (e) => e.target instanceof Node && !this.querySelector('[data-rr-account]')?.contains(e.target) && this.setAccount(false),
      { signal }
    );
    this.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape' || !this.accountMenu || this.accountMenu.hidden) return;
        this.setAccount(false);
        this.accountToggle?.focus();
      },
      { signal }
    );

    this.search = this.querySelector('[data-rr-search]');
    for (const opener of this.querySelectorAll('[data-rr-search-open]')) {
      opener.addEventListener('click', () => this.openSearch(opener), { signal });
    }
    this.querySelector('[data-rr-search-close]')?.addEventListener('click', () => this.search?.close(), { signal });
    // Click on the backdrop (the dialog element itself) closes the popup.
    this.search?.addEventListener('click', (e) => e.target === this.search && this.search.close(), { signal });
    this.search?.addEventListener('close', () => this.searchOpener?.focus(), { signal });

    this.update();
    // Horizon scrolls inside `.page-wrapper` on desktop (the window itself never scrolls),
    // and scroll events do not bubble, so listen on the document in the capture phase.
    document.addEventListener('scroll', () => this.update(), { passive: true, capture: true, signal });
    window.addEventListener('resize', () => this.update(), { passive: true, signal });
  }

  disconnectedCallback() {
    this.abort?.abort();
  }

  update() {
    const visible = this.openingLogo ? this.openingLogo.getBoundingClientRect().bottom < 0 : true;
    this.toggleAttribute('data-visible', visible);
    if (!visible) this.setMenu(false);
  }

  /** @param {Element} opener */
  openSearch(opener) {
    if (!this.search || this.search.open) return;
    this.setMenu(false);
    // The phone menu item is hidden once the menu closes, so return focus to the menu button then.
    this.searchOpener = opener instanceof HTMLElement && opener.offsetParent ? opener : this.toggle;
    this.search.showModal();
    this.search.querySelector('input[type="search"]')?.focus();
  }

  /** @param {boolean} open */
  setAccount(open) {
    if (!this.accountMenu || !this.accountToggle) return;
    this.accountMenu.hidden = !open;
    this.accountToggle.setAttribute('aria-expanded', String(open));
  }

  /** @param {boolean} open */
  setMenu(open) {
    if (!this.mobile || !this.toggle) return;
    this.mobile.hidden = !open;
    this.toggle.setAttribute('aria-expanded', String(open));
  }
}

if (!customElements.get('rr-header')) customElements.define('rr-header', RrHeader);
