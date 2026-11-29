/* hand-made SVG icons for the app shell and the learning path */
const S = (p, ch) => <svg viewBox="0 0 48 48" width={p.size || 28} height={p.size || 28} aria-hidden="true" className={p.className}>{ch}</svg>;
export const IStar = p => S(p, <path d="M24 5.5l5.4 11.4 12.4 1.6-9.1 8.6 2.3 12.3L24 33.4l-11 6 2.3-12.3-9.1-8.6 12.4-1.6z" fill={p.fill || '#fff'} stroke={p.stroke || 'none'} strokeWidth="2" strokeLinejoin="round" />);
export const ICheck = p => S(p, <path d="M11 25l9 9 17-19" fill="none" stroke={p.fill || '#fff'} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />);
export const ILock = p => S(p, <g fill={p.fill || '#afafaf'}><rect x="11" y="21" width="26" height="20" rx="5" /><path d="M16 22v-6a8 8 0 0116 0v6" fill="none" stroke={p.fill || '#afafaf'} strokeWidth="5" /></g>);
export const IBook = p => S(p, <g fill={p.fill || '#fff'}><path d="M6 11c6-2 12-2 17 2v26c-5-4-11-4-17-2z" /><path d="M42 11c-6-2-12-2-17 2v26c5-4 11-4 17-2z" opacity=".85" /></g>);
export const IDumbbell = p => S(p, <g fill={p.fill || '#fff'} transform="rotate(-35 24 24)"><rect x="4" y="16" width="7" height="16" rx="2.5" /><rect x="11" y="13" width="6" height="22" rx="2.5" /><rect x="17" y="21.5" width="14" height="5" rx="2" /><rect x="31" y="13" width="6" height="22" rx="2.5" /><rect x="37" y="16" width="7" height="16" rx="2.5" /></g>);
export const ITrophy = p => S(p, <g><path d="M14 8h20v10a10 10 0 01-20 0z" fill={p.fill || '#ffc93c'} /><path d="M14 11H8a6 6 0 006 9M34 11h6a6 6 0 01-6 9" fill="none" stroke={p.fill || '#ffc93c'} strokeWidth="3.5" /><rect x="21" y="27" width="6" height="7" fill={p.dark || '#e0a400'} /><rect x="15" y="34" width="18" height="6" rx="2" fill={p.fill || '#ffc93c'} /></g>);
export const IFlame = p => S(p, <path d="M24 4c2 8 12 12 12 24a12 12 0 01-24 0c0-6 3-9 6-12 0 4 2 6 4 6-2-6 0-12 2-18z" fill={p.on ? '#ff9600' : '#d4d4d4'} stroke={p.on ? '#ff7a00' : 'none'} strokeWidth="1.5" />);
export const IGem = p => S(p, <g><path d="M24 4l16 9v22l-16 9-16-9V13z" fill="#5b8cff" /><path d="M24 4l16 9-16 9-16-9z" fill="#9db8ff" /><path d="M24 22v22l16-9V13z" fill="#3f6fe8" /></g>);
export const IHome = p => S(p, <g><path d="M8 22L24 8l16 14v18a2 2 0 01-2 2H10a2 2 0 01-2-2z" fill="#ff9a3d" /><path d="M5 23L24 6l19 17" fill="none" stroke="#e8573d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="19" y="28" width="10" height="14" rx="2" fill="#ffd36b" /></g>);
export const IGym = p => S(p, <g><circle cx="24" cy="24" r="20" fill="#e9f6ff" /><g transform="scale(.8) translate(6 6)"><IDumbbellG /></g></g>);
const IDumbbellG = () => <g fill="#1cb0f6" transform="rotate(-35 24 24)"><rect x="4" y="16" width="7" height="16" rx="2.5" /><rect x="11" y="13" width="6" height="22" rx="2.5" /><rect x="17" y="21.5" width="14" height="5" rx="2" /><rect x="31" y="13" width="6" height="22" rx="2.5" /><rect x="37" y="16" width="7" height="16" rx="2.5" /></g>;
export const ILessons = p => S(p, <g><rect x="7" y="8" width="16" height="32" rx="3" fill="#ce82ff" /><rect x="25" y="8" width="16" height="32" rx="3" fill="#a560e8" /><rect x="11" y="14" width="8" height="3" rx="1.5" fill="#fff" /><rect x="29" y="14" width="8" height="3" rx="1.5" fill="#fff" /></g>);
export const IShield = p => S(p, <g><path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z" fill="#ffc93c" /><path d="M24 4l17 6v12c0 11-7 18-17 22z" fill="#f5b400" /><path d="M16 22l6 6 11-12" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></g>);
export const IGuide = p => S(p, <g fill={p.fill || '#fff'}><rect x="12" y="7" width="24" height="34" rx="4" /><rect x="17" y="14" width="14" height="3" rx="1.5" fill={p.ink || '#000'} opacity=".35" /><rect x="17" y="21" width="14" height="3" rx="1.5" fill={p.ink || '#000'} opacity=".35" /><rect x="17" y="28" width="9" height="3" rx="1.5" fill={p.ink || '#000'} opacity=".35" /></g>);
export function IChest({ state = 'locked', size = 72 }) {
  const lock = state === 'locked', open = state === 'open';
  const body = lock ? '#d7d7d7' : '#c98a45', dark = lock ? '#b9b9b9' : '#9a6127', band = lock ? '#c4c4c4' : '#ffc93c';
  return <svg viewBox="0 0 64 56" width={size} height={size * 56 / 64} aria-hidden="true">
    <rect x="6" y="24" width="52" height="28" rx="5" fill={body} /><rect x="6" y="44" width="52" height="8" rx="4" fill={dark} />
    {open ? <path d="M6 22 L10 6 H54 L58 22 Z" fill={dark} opacity=".9" transform="translate(0 -4) skewX(-8)" /> : <path d="M6 26 V16 a8 8 0 018-8 H50 a8 8 0 018 8 V26 Z" fill={body} />}
    <rect x="6" y="24" width="52" height="5" fill={band} /><rect x="28" y="22" width="8" height="12" rx="2" fill={band} />
    {!lock && !open && <circle cx="32" cy="29" r="2" fill={dark} />}
    {open && <g fill="#ffe066"><circle cx="22" cy="20" r="3" /><circle cx="32" cy="16" r="3.5" /><circle cx="42" cy="20" r="3" /></g>}
  </svg>;
}
