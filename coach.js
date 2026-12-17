// Timo's joints use the SVG clock. The host can pause, seek and resume the whole pose.
function coachSVG(move) {
  const march = move === 'march';
  const reach = move === 'reach';
  const duration = march ? 1.6 : reach ? 4 : 3.6;
  const mirror = (shape) => shape + `<g transform="translate(320 0) scale(-1 1)">${shape}</g>`;

  // Every frame describes the elbow (x,y), paw (x,y) and paw angle on the left.
  // The right arm repeats the same motion half a cycle later, except for a stretch.
  const rest = [97, 201, 87, 240, -12];
  const high = [72, 109, 64, 33, -9];
  const wave = [72, 161, 53, 106, -8];
  const out = [73, 161, 29, 122, -47];
  const forward = [90, 199, 118, 166, -8];
  const back = [90, 192, 63, 221, 25];
  const middle = [96, 200, 99, 234, 12];
  const poses = march
    ? [forward, middle, back, middle, forward]
    : reach
      ? [
          rest,
          [84, 195, 45, 217, -55],
          [67, 166, 24, 140, -70],
          [65, 139, 36, 86, -33],
          high,
          high,
          high,
          [65, 139, 36, 86, -33],
          [67, 166, 24, 140, -70],
          [84, 195, 45, 217, -55],
          rest,
          rest,
          rest,
        ]
      : [
          wave,
          out,
          wave,
          out,
          wave,
          [78, 189, 43, 177, -65],
          rest,
          rest,
          rest,
          rest,
          rest,
          [78, 189, 43, 177, -65],
          wave,
        ];

  // Animate one attribute at a time. The first value also gives a usable still frame.
  function motion(kind, values) {
    if (values.every((value) => value === values[0])) return '';
    const isPath = kind === 'd';
    const tag = isPath ? 'animate' : 'animateTransform';
    const attr = isPath ? 'attributeName="d"' : `attributeName="transform" type="${kind}"`;
    return `<${tag} ${attr} dur="${duration}s" repeatCount="indefinite"
      values="${values.join(';')}" calcMode="spline"
      keyTimes="${values.map((_, i) => i / (values.length - 1)).join(';')}"
      keySplines="${values
        .slice(1)
        .map(() => '.28 0 .72 1')
        .join(';')}"/>`;
  }
  function group(kind, frames, body) {
    return `<g transform="${kind}(${frames[0]})">${motion(kind, frames)}${body}</g>`;
  }
  function otherSide(frames) {
    const half = (frames.length - 1) / 2;
    return frames.slice(half, -1).concat(frames.slice(0, half + 1));
  }

  function arm(frames) {
    const joints = frames.map(([x, y, px, py]) => `M121 161 L${x} ${y} L${px} ${py}`);
    const forearm = frames.map(([x, y, px, py]) => `M${x} ${y} L${px} ${py}`);
    const sleeves = frames.map(([x, y]) => (180 / Math.PI) * Math.atan2(121 - x, y - 161));
    const sleeve = `<path fill="url(#tc-shirt)" stroke="#064c56" d="M-17 3C-17-19 17-21 17 2V21Q0 29-17 21Z"/>
      <path fill="none" stroke="#57e6ce" stroke-width="2.7" d="M-14 16Q0 23 14 16"/>`;
    const pads = `<g fill="#f0976a" stroke="#b45431" stroke-width="1.5">
      <ellipse cx="-10" cy="-4" rx="3.4" ry="4.2"/>
      <ellipse cy="-9" rx="3.5" ry="4.2"/>
      <ellipse cx="10" cy="-4" rx="3.4" ry="4.2"/>
      <path d="M-8 7Q0-5 8 7Q12 14 0 12Q-12 14-8 7Z"/>
    </g>`;
    const fist = `<path d="M-12-9v6q4 7 8 0v-9m0 9q4 7 8 0v-9M4-3q6 6 10-2M4 11q-5-6 0-9l10-2" fill="none" stroke="#b45424" stroke-width="2.5"/>`;
    const paw = `<path fill="url(#tc-fur)" d="M-16 6q-8-15 5-19 2-11 14-7 8-1 10 8 9 4 5 15-1 15-17 15-12 0-17-12Z"/>${march ? fist : pads}`;
    return `<g fill="none">
      <path stroke-width="29" d="${joints[0]}">${motion('d', joints)}</path>
      <path stroke="#ff9621" stroke-width="23" d="${joints[0]}">${motion('d', joints)}</path>
      <path stroke="#743621" stroke-width="23" stroke-dasharray="0 32 6 27 4 160" stroke-linecap="butt" d="${joints[0]}">${motion('d', joints)}</path>
      <g transform="translate(121 161)">${group('rotate', sleeves, sleeve)}</g>
      ${
        march
          ? `<path stroke-width="29" d="${forearm[0]}">${motion('d', forearm)}</path>
        <path stroke="#ff9d24" stroke-width="23" d="${forearm[0]}">${motion('d', forearm)}</path>
        <path stroke="#7a3820" stroke-width="23" stroke-dasharray="0 9 5 100" stroke-linecap="butt" d="${forearm[0]}">${motion('d', forearm)}</path>`
          : ''
      }
      ${group(
        'translate',
        frames.map((a) => a[2] + ' ' + a[3]),
        group(
          'rotate',
          frames.map((a) => a[4]),
          paw,
        ),
      )}
    </g>`;
  }

  function leg(lifts) {
    const shoe = `<path fill="#e83d3d" d="M-24 2q0-13 10-15 9-1 15-6 14-4 19 5l2 19-1 8h-45Z"/>
      <path fill="#fff5da" d="M-23 13q-6-15 7-18 17-5 23 10l1 9Z"/>
      <path fill="#fffdf5" stroke="#403045" d="M-26 8q17 5 48-1v7q-17 8-47 2Z"/>
      <path fill="none" stroke="#fff8dc" stroke-width="3.4" d="m-8-10 13-3m-6 7 11-3"/>
      <circle fill="#ffcb4c" stroke="none" cx="15" cy="0" r="3"/>`;
    return group(
      'translate',
      lifts.map((lift) => `${132 - lift * 0.12} ${243 - lift}`),
      `
      <path fill="url(#tc-fur)" d="M-17-8q-5 10 0 35 14 6 30 1l4-30Z"/>
      <path fill="#6e3522" stroke="none" d="M-17 7l15 4-15 4Z"/>
      <path fill="#fffbdd" d="M-19 21q14 6 34 1l1 13-36 1Z"/>
      <path fill="#203e58" stroke="#182939" d="M-19-30q19-5 38 6l3 22q-23 9-47 0Z"/>
      <path stroke="#4f8397" fill="none" d="M-19-8Q0-2 17-8"/>
      <g transform="translate(-4 41)">${group(
        'rotate',
        lifts.map((lift) => -lift / 3),
        shoe,
      )}</g>`,
    );
  }

  const tail = `<g transform="translate(191 229)">
    ${group(
      'rotate',
      [-5, 6, -5],
      `
      <path fill="none" stroke-width="24" d="M0 0C17 10 33 31 58 22S90-12 78-22"/>
      <path fill="none" stroke="#fa8615" stroke-width="18" d="M0 0C17 10 33 31 58 22S90-12 78-22"/>
      <path fill="none" stroke="#663224" stroke-width="19" stroke-dasharray="0 23 10 17 10 16 10 12 20" stroke-linecap="butt" d="M0 0C17 10 33 31 58 22S90-12 78-22"/>
      <circle cx="78" cy="-22" r="9" fill="#663224" stroke="none"/>`,
    )}
    </g>`;
  const shirt = `<path fill="url(#tc-shirt)" stroke="#094c56" d="M117 154Q156 123 203 154l-6 24q0 15 9 32-43 17-92 0 10-22 9-32Z"/>
    <path fill="none" stroke="#48cfbb" stroke-width="3" d="M123 206Q160 216 197 206"/>
    <path fill="#dc2533" stroke="#922333" d="M117 145q7 14 43 16 37-2 43-16Z"/>
    <path fill="#ffcd29" stroke="#c37111" d="M160 161l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z"/>
    <path fill="#fff584" stroke="none" d="m160 165 1 18-19-5 12-1Z"/>`;

  const face = `
    ${mirror(`<circle cx="111" cy="55" r="23" fill="#6a3126"/>
      <circle cx="111" cy="55" r="17" fill="#ffe6b4" stroke="none"/>
      <circle cx="111" cy="55" r="11" fill="#ff9771" stroke="none"/>`)}
    <path fill="url(#tc-fur)" d="M94 93Q93 45 140 39l-4-7 16 4 2-10 15 12q57 4 57 55l8 9-6 1 7 9-8 2q-8 31-67 38-59-7-67-38l-8-2 7-9-6-1Z"/>
    <path fill="#fff2cb" stroke="none" d="M91 109q13 4 29 0 40-10 80 0 16 4 29 0-11 37-69 41-58-4-69-41Z"/>
    <path fill="#672e22" stroke="none" d="M143 51l6 19 3-16 8 22 8-22 3 16 6-19Z"/>
    ${mirror(`
      <path fill="#642e21" stroke="none" d="M97 82l19 12-21-5Zm-5 19q16-4 33 3l-30 3Zm6 20q11-8 28-9l-20 15Z"/>
      <path fill="none" stroke-width="5" d="M116 75Q126 66 137 72"/>
      <ellipse fill="#fffae8" stroke-width="2.6" cx="133" cy="91" rx="14" ry="16"/>
      <ellipse fill="#ae5617" stroke-width="2.4" cx="135" cy="93" rx="11.7" ry="13"/>
      <circle fill="#281822" stroke="none" cx="135" cy="91" r="10.6"/>
      <circle fill="#fff" stroke="none" cx="131" cy="86.5" r="4.5"/>
      <circle fill="#fff" stroke="none" cx="141" cy="95" r="2.2"/>
      <ellipse fill="#fa9970" stroke="none" cx="116" cy="111" rx="7" ry="3.5"/>`)}
    <path fill="#7c2531" d="M136 115q23 7 48 0-4 25-24 25t-24-25Z"/>
    <path fill="#ff7377" stroke="none" d="M145 131q14-9 30 0-5 7-15 7t-15-7Z"/>
    <path fill="#fff" stroke="none" d="M141 117l7 1-3 7Zm38 0-7 1 3 7Z"/>
    <path fill="#fff6d8" stroke-width="2.3" d="M160 104c-28-11-42 16-19 16q14 0 19-7 5 7 19 7c23 0 9-27-19-16Z"/>
    <path fill="#ee5960" stroke-width="2.3" d="M160 111c-3 0-12-5-10-9 1-4 19-4 20 0 2 4-7 9-10 9Z"/>
    <path fill="#ffcaba" stroke="none" d="M153 103q3-3 9-1Z"/>
    <path fill="url(#tc-shirt)" stroke="#034a55" d="M95 76Q160 36 225 76l-6-16q-59-41-118 0Z"/>
    <path fill="none" stroke="#51dfc9" stroke-width="2.7" d="M112 58q34-18 73-10"/>
  `;

  // The pair sit on the grass. Show the ball only after the child chooses it.
  function playTogether() {
    const mia = `
      ${mirror(`<path fill="#fff8ef" d="M111 63Q79-30 108-38Q137-40 142 55Z"/>
        <path fill="#ffaba3" stroke="none" d="M118 52Q94-17 109-24Q126-21 132 54Z"/>`)}
      <path d="M91 95Q91 38 160 38Q229 38 229 95C246 123 206 151 160 151S74 123 91 95Z" fill="#fffbef"/>
      <path d="M92 80q60-31 136-1l-8-18q-57-29-120 0Z" fill="#9d62d4" stroke="#633399"/>
      <g transform="translate(101 63) rotate(-27)" stroke="#9e3957">
        <path d="M0 0q-32-28-23 9Q-21 18 0 6Q25 19 25 3Q28-22 0 0Z" fill="#ff749e"/>
        <circle r="7" fill="#ffdc73"/>
      </g>
      ${mirror(`<ellipse cx="132" cy="96" rx="11" ry="14" fill="#351e2b"/>
        <circle fill="#fff" stroke="none" cx="128" cy="91" r="4.6"/>
        <ellipse fill="#ffa497" stroke="none" cx="111" cy="112" rx="10" ry="5"/>
        <path d="M119 80q9-7 18-2" fill="none"/>`)}
      <path d="M142 116q18 7 36 0-2 20-18 20t-18-20Z" fill="#fc7f8f"/>
      <path d="M151 109q9-7 18 0-9 15-18 0Z" fill="#e8757a" stroke-width="2"/>`;
    function seated(bunny) {
      const fur = bunny ? '#fff8ef' : 'url(#tc-fur)';
      const top = bunny ? '#a77de3' : 'url(#tc-shirt)';
      const trim = bunny ? '#643c91' : '#07555a';
      const feet = mirror(`<g transform="translate(115 240) rotate(-24)">
        <ellipse rx="22" ry="28" fill="${fur}"/>
        <ellipse cy="6" rx="13" ry="11" stroke="none" fill="#ffac87"/>
        <path d="M-10-7v-3M0-11v-3M10-7v-3" stroke="#c66b49" stroke-width="5"/>
      </g>`);
      return `<g>
        <ellipse cx="162" cy="262" rx="87" ry="12" fill="#305849" opacity=".18" stroke="none"/>
        <ellipse cx="159" cy="228" rx="60" ry="27" fill="#23496b" stroke="#15334d"/>
        <path d="M113 151Q159 125 207 151L218 209Q159 234 103 209Z" fill="${top}" stroke="${trim}"/>
        ${
          bunny
            ? '<path fill="#ff91b3" stroke="#803e72" d="M160 198Q126 174 146 166q9-5 14 6 5-11 14-6Q194 174 160 198Z"/>'
            : '<g transform="translate(139 157) scale(.43)" stroke-width="7">' + starShape + '</g>'
        }
        ${mirror(`<path d="M115 168Q81 192 109 214" stroke-width="29" fill="none"/>
          <path d="M115 168Q81 192 109 214" stroke-width="22" stroke="${fur}" fill="none"/>
          <path d="M96 155Q112 140 126 159l-11 23q-20 0-27-12Z" fill="${top}" stroke="${trim}"/>
          <ellipse cx="111" cy="211" rx="17" ry="15" fill="${fur}"/>`)}
        ${feet}
        ${group(
          'rotate',
          (bunny ? [-4, 3, -4] : [4, -3, 4]).map((d) => d + ' 160 140'),
          bunny ? mia : face,
        )}
      </g>`;
    }
    return `<g>
      <path fill="#a1dc74" stroke="none" d="M10 211q149-36 300 0-35 102-150 102T10 211"/>
      <path d="M74 235H244L277 262H41Z" stroke="#286f93" fill="#8bceec"/>
      <path d="M65 245h192m-203 9h211" stroke="#dff9fa"/>
      <g transform="translate(-34 62) scale(.72)">${seated(false)}</g>
      <g transform="translate(122 65) scale(.71)">${seated(true)}</g>
      <g class="rolling-ball" visibility="hidden">
        <g transform="translate(160 248)">
          ${motion('translate', ['113 248', '207 248', '113 248'])}
          <ellipse cy="21" rx="26" ry="5" fill="#294763" opacity=".22" stroke="none"/>
          ${group('rotate', [-112, 112, -112], '<g transform="translate(-26 -26) scale(.52)" fill="none">' + art.ball + '</g>')}
        </g>
      </g>
    </g>`;
  }

  const knee = march ? [0, 0, 31, 0, 0] : [0];
  const tilt = march ? [3, 0, -3, 0, 3] : reach ? [0, -2, 0] : [-4, 0, 4, 0, -4];
  const bounce = march ? [-4, 1, -4, 1, -4] : reach ? [1, -6, 1] : [0, 3, 0, 3, 0];
  return `<svg class="tiger-coach" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true" focusable="false" stroke="#5d2f25" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="tc-fur" x2=".2" y2="1">
        <stop stop-color="#ffbf38"/><stop offset="1" stop-color="#ff811b"/>
      </linearGradient>
      <linearGradient id="tc-shirt" x2=".2" y2="1">
        <stop stop-color="#19c9b9"/><stop offset="1" stop-color="#007987"/>
      </linearGradient>
    </defs>
    ${
      move === 'sit'
        ? playTogether()
        : `<ellipse fill="#174359" fill-opacity=".16" stroke="none" cx="160" cy="303" rx="86" ry="10"/>
    ${tail}
    <path fill="#c12439" stroke="#8d2433" d="M130 153Q119 199 79 228l44 6h80l40-6q-40-29-53-75Z"/>
    <path fill="#1e344e" stroke="#182939" d="M119 201q-5 15-3 33 44 11 88 0 2-18-3-33Z"/>
    ${leg(knee)}
    <g transform="translate(320 0) scale(-1 1)">${leg(otherSide(knee))}</g>
    ${group(
      'translate',
      bounce.map((y) => '0 ' + y),
      `
      ${shirt}
      ${arm(poses)}
      <g transform="translate(320 0) scale(-1 1)">${arm(reach ? poses : otherSide(poses))}</g>
      ${group(
        'rotate',
        tilt.map((deg) => deg + ' 160 135'),
        face,
      )}
    `,
    )}`
    }
  </svg>`;
}
