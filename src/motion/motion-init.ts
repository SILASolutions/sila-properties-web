/**
 * Runs in <head> before the first paint, so hidden-until-revealed content never flashes. It
 * applies the same rules as `initialTier` (tier.ts; a test keeps the two in step) and marks the
 * root element:
 * - `data-tier`: full | lite | off
 * - class `motion` (full, lite) or `still` (off): CSS hides reveal targets only under `.motion`
 * - class `preload`: the preloader shows (full tier, first visit in the session)
 * If the app's JavaScript never starts, a timer falls back to `still` so nothing stays hidden.
 * Without JavaScript none of this runs and the page renders in its final state.
 *
 * The server sets `data-motion-setting` (Site Settings tier) and `data-preloader="off"`.
 */
export const PRELOADED_KEY = 'sila-preloaded'
export const READY_ATTRIBUTE = 'data-motion-ready'
export const FAILSAFE_MS = 4000

export const MOTION_INIT_SCRIPT = `(function(){var d=document.documentElement;try{
var q=location.search,n=navigator,c=n.connection,
still=/[?&]still\\b/.test(q),f=q.match(/[?&]motion=(full|lite|off)\\b/),
rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
s=d.getAttribute('data-motion-setting'),
weak=(n.deviceMemory!==undefined&&n.deviceMemory<=4)||(n.hardwareConcurrency!==undefined&&n.hardwareConcurrency<=4)||!!(c&&c.saveData),
t=rm||still?'off':f?f[1]:(s==='full'||s==='lite'||s==='off')?s:weak?'lite':'full';
d.setAttribute('data-tier',t);d.classList.add(t==='off'?'still':'motion');
if(t==='full'&&d.getAttribute('data-preloader')!=='off'&&!sessionStorage.getItem('${PRELOADED_KEY}'))d.classList.add('preload');
setTimeout(function(){if(!d.hasAttribute('${READY_ATTRIBUTE}')){d.classList.remove('motion','preload');d.classList.add('still');d.setAttribute('data-tier','off');}},${FAILSAFE_MS});
}catch(e){d.classList.remove('motion','preload');d.classList.add('still');d.setAttribute('data-tier','off');}})();`
