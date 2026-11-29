/* Russian lesson lists, built once from the Kyrgyz data plus overlays. Missing overlays fall back to Kyrgyz. */
import { applyRu } from './apply.js';
import c0 from './course0.js';
import c1 from './course1.js';
import c2 from './course2.js';
import c3 from './course3.js';
import c4 from './course4.js';
import c5 from './course5.js';
import c6 from './course6.js';
import w0 from './web0.js';
import w1 from './web1.js';
const COURSE_RU = [...c0, ...c1, ...c2, ...c3, ...c4, ...c5, ...c6];
let cache = null;
export function courseRu(ky) { if (!cache) cache = ky.map((L, i) => applyRu(L, COURSE_RU[i])); return cache; }

const WEB_RU = [...w0, ...w1];
let wcache = null;
export function webRu(ky) { if (!wcache) wcache = ky.map((L, i) => applyRu(L, WEB_RU[i])); return wcache; }
