/**
 * Repli des popovers pour les navigateurs qui ne les connaissent pas (Safari avant
 * iOS 17) : sans lui, chaque panneau reste affiché et rien ne le ferme. L'ouverture se
 * marque par la classe popover-open, que base.css lit sous html.no-popover.
 */

const POPOVER_OPEN = 'popover-open';

/** true si le panneau element est ouvert, avec ou sans popovers natifs. */
function isPopoverOpen(element) {
  if (!element) return false;
  return 'popover' in HTMLElement.prototype
    ? element.matches(':popover-open')
    : element.classList.contains(POPOVER_OPEN);
}

/** Ouvre ou ferme un panneau sans popover natif et émet son événement toggle. */
function setPopover(element, open) {
  if (element.classList.contains(POPOVER_OPEN) === open) return;
  element.classList.toggle(POPOVER_OPEN, open);
  element.dispatchEvent(Object.assign(new Event('toggle'), {
    newState: open ? 'open' : 'closed',
  }));
}

/** Ferme chaque panneau ouvert qui ne contient pas target ; les infobulles restent. */
function closePopovers(target) {
  for (const panel of document.querySelectorAll(`[popover].${POPOVER_OPEN}`)) {
    if (panel.getAttribute('popover') !== 'manual' && !panel.contains(target)) {
      setPopover(panel, false);
    }
  }
}

/** Remplace showPopover, hidePopover, popovertarget et la fermeture au toucher. */
function installPopoverFallback() {
  document.documentElement.classList.add('no-popover');
  HTMLElement.prototype.showPopover = function () {
    setPopover(this, true);
  };
  HTMLElement.prototype.hidePopover = function () {
    setPopover(this, false);
  };
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[popovertarget]');
    const panel = toggle && document.getElementById(toggle.getAttribute('popovertarget'));
    const open = panel && !isPopoverOpen(panel);
    closePopovers(panel || event.target);
    if (panel) setPopover(panel, open);
  });
  // Safari iOS n'émet pas click hors d'un contrôle : le toucher ferme aussi.
  document.addEventListener('touchstart', event => {
    if (!event.target.closest('[popovertarget]')) closePopovers(event.target);
  }, {passive: true});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePopovers(null);
  });
}

if (typeof HTMLElement === 'function' && !('popover' in HTMLElement.prototype)) {
  installPopoverFallback();
}
