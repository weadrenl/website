/**
 * The store switch. NEXT_PUBLIC_STORE_OPEN=true opens the shop (bag, size pick, add to bag, offers, /checkout); anything else, or
 * unset, keeps it closed and the tee pages a lookbook. It is read at BUILD time (NEXT_PUBLIC_ values are baked into the bundle), so
 * changing it needs a new build and deploy. Every closed/open difference in the site keys off this switch.
 *
 * Where the OPEN wording itself ("preorder", "Ships in 3 to 7...") must not reach a closed build, the test is written inline as
 * `process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? open : closed`: the bundler folds that and drops the open text. A shared const
 * like STORE_OPEN is not folded across modules, so it is used only where the text is harmless.
 */
export const STORE_OPEN = process.env.NEXT_PUBLIC_STORE_OPEN === 'true';

/** The one line shown instead of a buy button while the store is closed. */
export const LAUNCH_LINE = 'Launching 15 January, 1 PM.';
/** The badge that replaces "open" copy while closed. */
export const CLOSED_BADGE = 'Batch 01 · 15 January';
