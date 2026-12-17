// Inline vector icons keep the menus sharp at any size, even offline.
const paths = {
  home: '<path fill="currentColor" d="M3 11 12 3l9 8v9h-6v-7H9v7H3z"/>',
  play: '<path fill="currentColor" d="M6 4Q6 2 8 3l13 8q2 1 0 2L8 21q-2 1-2-1Z"/>',
  arrow: '<path d="M4 12h16M13 5l7 7-7 7" stroke-width="3.5"/>',
  sound:
    '<path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z"/><path d="M16 10l5 5m0-5-5 5"/>',
  music:
    '<path d="M8 17V6l12-3v12M8 9l12-3"/><g fill="currentColor"><ellipse cx="5" cy="18" rx="3.2" ry="2.4"/><ellipse cx="17" cy="16" rx="3.2" ry="2.4"/></g>',
  check: '<path d="m4 12 5 5 11-11" stroke-width="3.8"/>',
  again: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
};
function icon(name) {
  return (
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    paths[name] +
    '</svg>'
  );
}
const starShape =
  '<path fill="#ffd332" stroke="#be610d" d="M50 6 64 34 96 38 73 60 79 93 50 77 21 93 27 60 4 38 36 34Z"/><path fill="#fff9a4" stroke="none" d="M50 12 50 52 11 41 39 37Z"/><path fill="#ffa715" stroke="none" d="M50 52 89 41 70 59 75 87Z"/>';
const art = {
  star: starShape,
  ball: `<g transform="rotate(18 50 50)" stroke="#214d79">
    <circle cx="50" cy="50" r="44" fill="#fff7d9"/>
    <path d="M40 31Q35 15 49 6a44 44 0 0 1 43 31Q73 24 40 31Z" fill="#ff7059"/>
    <path d="M40 31Q73 24 92 37a44 44 0 0 1-17 49Q76 49 40 31Z" fill="#ffd54f"/>
    <path d="M40 31Q76 49 75 86Q57 99 39 92Q20 64 40 31Z" fill="#39c8ed"/>
    <path d="M40 31Q20 64 39 92Q9 84 6 55Q6 21 40 31Z" fill="#fff9e5"/>
    <circle cx="39" cy="31" r="10" fill="#5570d8"/></g>`,
  clock: `<circle cx="50" cy="50" r="44" fill="#72d4f2" stroke="#195181"/>
    <circle cx="50" cy="50" r="35" fill="#fffdf8" stroke="#195181"/>
    <path d="M50 21v4m0 50v4M21 50h4m50 0h4" stroke="#3272a9" stroke-width="5"/>
    <path d="M50 32v18l15 9" stroke="#153a64" stroke-width="7"/><circle cx="50" cy="50" r="5" fill="#e44539"/>`,
  cola: `<g stroke="#8e2a2c"><rect x="22" y="14" width="55" height="77" rx="11" fill="#f44740"/>
    <path fill="#f8fbff" d="M22 40q15 10 29 3t26-4v16q-13-2-26 5t-29-2Z"/>
    <path d="M28 12h43M28 90h43" stroke="#495f83" stroke-width="7"/>
    <path d="M33 23v10m0 35v11" stroke="#ffad89" stroke-width="6"/></g>`,
  tea: `<path d="M68 43q34-7 21 18-6 12-23 10" stroke="#934117" stroke-width="8"/>
    <path d="M13 34h61Q74 88 45 88T13 34" fill="#ffbd48" stroke="#ad550f"/>
    <ellipse cx="43" cy="34" rx="31" ry="9" fill="#99512e" stroke="#ae5517"/>
    <path d="M31 18q-6-7 0-13M50 19q-6-8 0-13" stroke="#4c7498" stroke-width="5"/>
    <path d="M38 33h23v21" stroke="#fff6dd"/><rect x="53" y="52" width="15" height="17" rx="2" fill="#4dd4b1" stroke="#196755"/>`,
  bottle: `<g stroke="#185591"><rect x="36" y="6" width="28" height="14" rx="4" fill="#ffbe36"/>
    <path d="M36 20h28v8q11 7 11 18v36q0 11-10 11H35q-10 0-10-11V46q0-11 11-18Z" fill="#9feafb"/>
    <path d="M26 49h48v26H26Z" fill="#228fdb"/><path d="M37 37v6m0 37v4" stroke="#fff" stroke-width="5"/></g>`,
  musicNotes: `<g transform="rotate(8 50 50)" stroke="#5a2a99"><path fill="#b579ff" d="M24 31 82 9v55H72V35L34 49v31H24Z"/>
    <ellipse cx="21" cy="81" rx="14" ry="11" fill="#ff6d94"/><ellipse cx="70" cy="65" rx="14" ry="11" fill="#ff6d94"/></g>
    <path d="M14 8v14M7 15h14m60 61v14m-7-7h14" stroke="#ec9516" stroke-width="6"/>`,
  tv: `<g stroke="#1a4570"><path d="M33 78 22 90m45-12 11 12M30 7l20 17L70 7" stroke-width="6"/>
    <rect x="5" y="23" width="90" height="57" rx="10" fill="#5b7ed3"/>
    <rect x="13" y="31" width="59" height="41" rx="6" fill="#b8f3ff"/>
    <circle cx="83" cy="43" r="5" fill="#ffde55"/><circle cx="83" cy="60" r="5" fill="#ff8361"/>
    <path fill="#2c66aa" stroke="none" d="M35 39v25l20-13Z"/></g>`,
  moon: `<path d="M54 7a44 44 0 1 0 38 63Q30 80 54 7Z" fill="#ffd24c" stroke="#aa5b16"/>
    <path d="M23 51q4 7 10 0m-3 14q7 5 12 0" stroke="#74361d" stroke-width="4"/>
    <g transform="translate(57 11) scale(.36)" stroke-width="7">${starShape}</g>
    <g transform="translate(50 43) scale(.2)" stroke-width="10">${starShape}</g>`,
  bed: `<g stroke="#204b80"><rect x="11" y="45" width="77" height="28" rx="6" fill="#fffdf4"/>
    <rect x="15" y="31" width="31" height="16" rx="8" fill="#fff"/>
    <path d="M37 40h40q11 0 11 11v20H37Z" fill="#49b6e7"/>
    <path d="M5 87V20h10v46h70V48h10v39H85V76H15v11Z" fill="#ffb75b"/>
    <path d="M55 22h12L55 34h12m8-28h16L75 22h16" stroke-width="5"/></g>`,

  cup: `<g stroke="#924616">
    <path d="M30 19H8q2 35 30 34m32-34h22Q90 54 62 53" fill="none" stroke-width="10"/>
    <path d="M30 19H8q2 35 30 34m32-34h22Q90 54 62 53" fill="none" stroke="#ffca16" stroke-width="5"/>
    <path fill="#ffb615" d="M44 53h12q-2 24 12 24v7H32v-7q14 0 12-24"/>
    <path fill="#ffd223" d="M22 14h56q-1 49-28 49T22 14Z"/>
    <path fill="#ff991a" stroke="none" d="M70 20Q66 53 38 55q33 18 38-35Z"/>
    <path d="M31 24q1 10 4 14" stroke="#fff8c0" stroke-width="6"/>
    <rect x="18" y="8" width="64" height="11" rx="5" fill="#ffeb61"/>
    <rect x="23" y="79" width="54" height="13" rx="4" fill="#b76739"/>
    <path d="M39 85h22" stroke="#ffdd4b" stroke-width="6"/>
    <g transform="translate(32 22) scale(.36)" stroke-width="6">${starShape}</g></g>`,
  book: `<g transform="rotate(-9 50 50)" stroke="#194986">
    <path d="M7 24h86v60q-29-5-43 4Q34 79 7 84Z" fill="#2289fc" stroke-width="5"/>
    <path d="M12 17q22-6 38 6 16-12 38-6v57q-22-6-38 5-16-11-38-5Z" fill="#fffae8"/>
    <path d="M50 24v54" stroke="#ceb991"/><path d="M20 31h18M20 42h14m-14 11h18m23-22h18M61 42h18m-16 11h16" stroke="#85b9e4" stroke-width="5"/>
    <path d="M22 71v19l6-5 6 5V72" fill="#ff5e4c"/>
    <path fill="#ff5052" stroke="#b72c40" d="M50 66Q17 46 33 33q9-7 17 3 9-10 17-3 16 13-17 33Z"/><path stroke="#ffb9a2" stroke-width="5" d="M37 42q0-4 4-4"/></g>`,
  plate: `<circle cx="50" cy="51" r="44" fill="#b8deec" stroke="#166275"/>
    <circle cx="50" cy="48" r="43" fill="#fffdf6" stroke="#166275"/>
    <circle cx="50" cy="48" r="34" fill="#d2eef5" stroke="#8cc4d1" stroke-width="2"/>
    <g stroke="#25723c" fill="#77d536"><path d="M45 20q13-16 20 0 18-6 13 12 16 8 0 16 8 21-11 15-5 20-20 8L35 49Z"/><path d="M70 29 48 59m22-16-13 3V32" fill="none"/></g>
    <path d="M21 55q-11-8-2-16-3-9 8-10 3-12 15-7 12-1 10 10 7 7 2 19Z" fill="#fff9dc" stroke="#b6875f"/>
    <path d="m28 37 4-3m7 8 3-3" stroke="#dcb285"/>
    <path d="M19 54q13-10 29-4l15 16q-22 26-44-12Z" fill="#ffae38" stroke="#a24a21"/>
    <path d="m27 56 5 6m6-8 7 8" stroke="#d16125"/>
    <circle cx="68" cy="60" r="13" fill="#ff5640" stroke="#b42e22"/><path d="m61 47 7 4 4-8" fill="none" stroke="#338335"/>`,
  shoe: `<g transform="rotate(-13 50 50)" stroke="#902b25">
    <path d="M12 65q-1-23 4-33l18 7 14-15 23 29q24 7 22 23H10Z" fill="#ff563a"/>
    <path d="M16 32q10-2 18 3l10-12 8 7-14 16Q20 45 16 32" fill="#ffe79e"/>
    <path d="M11 68q29-3 49 0 19 1 32-3 6 7 0 15H10q-3-7 1-12Z" fill="#fff8ec"/>
    <path d="M21 54q10 12 36 2Q28 74 21 54" stroke="none" fill="#ffdc43"/>
    <path d="m55 38-10 4m17 4-10 4m17 4-8 3" stroke="white" stroke-width="5"/>
    </g><path d="M6 22h15M2 34h10M27 13h14" stroke="#f49611" stroke-width="5"/>`,
  quiz: `<g transform="rotate(9 50 50)">
    <path fill="#9751ec" stroke="#552899" d="M10 44Q10 8 50 8t40 36Q90 78 54 78L34 93l1-17Q10 68 10 44Z"/>
    <path d="M19 37q4-18 24-20" fill="none" stroke="#cf9eff" stroke-width="6"/>
    <path d="M36 35Q37 23 51 23q14 0 14 11 0 8-10 12-6 2-6 6" stroke="#fffbe7" fill="none" stroke-width="10"/><circle cx="49" cy="65" r="5" fill="#fffbe7" stroke="none"/></g>
    <g transform="translate(68 3) scale(.29)" stroke-width="6">${starShape}</g>`,
  water: `<path fill="#b7eeff" stroke="#15588e" d="M21 12h58l-8 74H29Z"/><path fill="#46b7fb" stroke="none" d="M27 38q12-7 24 0t22 0l-5 44H32Z"/><path stroke="#fff" d="m34 21 5 50"/>`,
  protein: `<ellipse cx="50" cy="74" rx="42" ry="12" stroke="#437e9f" fill="#f6fdff"/><path d="M19 50Q28 9 50 9t31 41q7 26-31 26T19 50" fill="#fffbf0" stroke="#aa6740"/><circle cx="50" cy="49" r="16" fill="#ffca30" stroke="#e88012"/>`,
};
function picture(name) {
  return (
    '<svg aria-hidden="true" class="picture" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6">' +
    art[name] +
    '</svg>'
  );
}
