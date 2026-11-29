/* flags as SVG (Windows does not draw flag emoji) */
export function Flag({ code, size = 28 }) {
  const h = Math.round(size * 0.68);
  if (code === 'ru') return <svg viewBox="0 0 30 20" width={size} height={h} className="flag" aria-hidden="true"><rect width="30" height="20" fill="#fff" /><rect y="6.67" width="30" height="6.67" fill="#0039a6" /><rect y="13.33" width="30" height="6.67" fill="#d52b1e" /></svg>;
  // Kyrgyzstan: red field, yellow sun with 40 rays and the tunduk
  const rays = Array.from({ length: 40 }, (_, i) => { const a = i * Math.PI / 20, r1 = 3.2, r2 = 5.4; return `M${15 + r1 * Math.cos(a - .05)} ${10 + r1 * Math.sin(a - .05)}L${15 + r2 * Math.cos(a)} ${10 + r2 * Math.sin(a)}L${15 + r1 * Math.cos(a + .05)} ${10 + r1 * Math.sin(a + .05)}Z`; }).join('');
  return <svg viewBox="0 0 30 20" width={size} height={h} className="flag" aria-hidden="true"><rect width="30" height="20" fill="#e8112d" /><path d={rays} fill="#ffef00" /><circle cx="15" cy="10" r="3.2" fill="#ffef00" /><circle cx="15" cy="10" r="2.3" fill="#e8112d" /><path d="M12.9 9.4q2.1-1.6 4.2 0M12.8 10.4q2.2-1.4 4.4 0M14.2 8.1v3.8M15.8 8.1v3.8" stroke="#ffef00" strokeWidth=".45" fill="none" /></svg>;
}
