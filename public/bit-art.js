function bitArt(mood){
  const cream='#fff3d7',pink='#ff949d',fur='#ff9f27',ink='#42201d'
  const both=shape=>shape+'<g transform="translate(240 0) scale(-1 1)">'+shape+'</g>'
  const text=(value,x,y,size,color)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Geist,Arial,sans-serif" font-weight="950" font-size="${size}" fill="${color}" stroke-width="1.5">${value}</text>`
  const star=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-10 Q1-1 9 0 Q1 1 0 10 Q-1 1-9 0 Q-1-1 0-10" fill="#ffe37a" stroke-width="1.6"/>`
  const paw=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-18 0C-20-24 18-24 18 0C18 21-16 22-18 0" fill="${fur}"/>
    <g fill="${pink}" stroke="none"><ellipse cy="5" rx="8" ry="6"/><circle cx="-10" cy="-4" r="3.5"/><circle cy="-9" r="4"/><circle cx="10" cy="-4" r="3.5"/></g></g>`
  const drop='<path fill="#70ddff" d="M0 0Q-11 15 0 15Q11 15 0 0" stroke-width="1.7" stroke="#1d6097"/><path stroke="white" stroke-width="2" d="M-2 8v2"/>'
  const eye=`<g><ellipse cx="85" cy="101" rx="18.5" ry="21" fill="#38b96c"/>
    <ellipse cx="86" cy="98" rx="15" ry="17" fill="#241925" stroke="none"/>
    <g stroke="none"><path fill="#c7f257" d="M76 112q10 6 18-1q-7 15-18 1"/>
    <circle fill="white" cx="79" cy="92" r="6.7"/><circle fill="#f4ffab" cx="77" cy="106" r="1.9"/><circle fill="white" cx="92" cy="104" r="3.3"/></g></g>`
  const happy='<path fill="none" d="M71 106q13-20 28-1" stroke-width="5"/>'
  const mouth='<path fill="none" stroke-width="3.6" d="M107 134q5 10 13 0q8 10 13 0"/>'
  const smile='<path d="M106 133q14 4 28 0c-2 26-26 26-28 0" fill="#863641"/><path d="M111 145q9-8 18 0q-9 11-18 0" fill="#ff96a5" stroke="none"/>'
  const worried='<path d="M109 140q11-10 22 0" fill="none"/>'
  const brow='<path fill="none" d="M70 75q12 2 22-5" stroke-width="3.5"/>'
  let eyes=both(eye), lips=mouth, prop='',angle=0
  switch(mood){
    case 'hello':
      lips=smile
      prop=`<g class="bit-wave">${paw(199,109,18)}<path d="M214 90q6 4 7 10m-3-18q10 6 11 18" fill="none" stroke-width="2.7"/></g>${star(32,62)}`
      break
    case 'password':
      eyes='';prop=both(paw(85,101,-14))
      break
    case 'happy':
    case 'pet':
      eyes=both(happy);lips=smile;angle=-4
      prop=star(23,70)+star(213,54,.95)
      if(mood==='pet')prop+='<g class="bit-love" fill="#ff738c" stroke-width="2.4"><path d="M116 29C80 7 110-7 116 7C125-7 153 7 116 29"/><path d="M204 87C181 72 199 62 204 72C211 61 227 74 204 87"/></g>'
      break
    case '401':
      eyes=both('<path d="M72 100q14 12 27 0" fill="none" stroke-width="5"/>')
      lips='<ellipse fill="#9a4749" cx="120" cy="139" rx="6" ry="8"/>'
      prop='<g class="bit-zzz">'+text('z',185,67,20,'#c2e5ff')+text('z',204,48,27,'#c2e5ff')+text('Z',219,26,26,'#c2e5ff')+'</g>'
      angle=7
      break
    case '403':
      eyes+=both('<path d="M66 79l34 9" stroke-width="5"/>')
      lips='<path d="M111 137h18"/>'
      prop='<path d="M210 65v88" stroke-width="8"/><path d="M210 65v88" stroke="#dfe5ef"/><path d="M198 22h24l16 16v23l-16 16h-24l-16-16V38Z" fill="#d6303b"/>'+text('403',210,56,19,'white').replace('stroke-width="1.5"','stroke="none"')+paw(207,135,18)
      break
    case '404':
      eyes+=brow;angle=-8;lips=worried
      prop=text('?',216,62,41,'#ffdf55')+text('?',22,64,26,'#b0e4ff')+
        '<g class="bit-lens"><path d="M189 131l28 35" stroke-width="12"/><path d="M189 131l28 35" stroke="#a06144" stroke-width="5"/><circle cx="176" cy="114" r="26" fill="#bdefff" fill-opacity=".52"/><path stroke="white" stroke-width="5" fill="none" d="M160 111q3-11 15-13"/>'+paw(195,154,26)+'</g>'
      break
    case '405':
      eyes+=both(brow);angle=5
      prop='<path d="M209 71v101" stroke-width="7"/><path d="M182 128v-20h28V98l28 20-28 20v-10Z" fill="#c1ea45"/><path d="M231 67v20h-27v10l-28-20 28-20v10Z" fill="#fcf6db"/>'+paw(203,153,16)
      break
    case '500':
      eyes=both('<circle cx="84" cy="101" r="18" fill="white"/><path fill="none" stroke-width="3" d="M84 101c4 4 9-5 2-7c-13-4-16 17-2 18c20 2 19-26-1-26"/>')
      lips='<ellipse fill="#aa4257" cx="120" cy="139" rx="6" ry="8"/>'
      prop='<g class="bit-dizzy"><path stroke-dasharray="2 7" stroke-width="2" fill="none" d="M41 36q75-48 159-4"/>'+star(54,29,1.4)+star(123,13)+star(194,30,1.5)+'</g>'
      break
    case '503':
      eyes=eye+happy.replace('M71','M141')
      prop='<path d="M54 70C54-8 186-8 186 70Z" fill="#ffcc26"/><path d="M114 13v52m12-52v52" stroke="#c28319"/><rect x="46" y="62" width="148" height="13" rx="6" fill="#ffe666"/><path d="M185 163l27-46q-9-17 11-23l-3 13 9 5 9-10q6 21-13 22l-28 46Z" fill="#b8cbd8" stroke-width="3"/>'+paw(187,158,12)
      break
    case 'offline':
      eyes+=both(brow+'<g transform="translate(73 118)">'+drop+'</g>');lips=worried
      prop=both('<path d="M4 210q15-24 46-15" stroke="#242339" fill="none" stroke-width="7"/><path d="M69 191h14m-14 9h14" stroke-width="5"/><rect x="48" y="184" width="22" height="22" rx="4" fill="#657994"/>'+paw(51,176,-25))
      break
    case 'wrong':
      eyes+=both(brow);lips=worried
      prop='<g transform="translate(199 63) scale(1.35)">'+drop+'</g>'
  }
  return `<svg viewBox="0 0 240 240" aria-hidden="true" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" fill="${fur}">
    <g class="bit-tail"><path d="M158 192C207 225 187 164 213 168C240 174 197 246 152 212" fill="#ef8424"/>
    <path d="M197 183l17 8m-27 7 9 12" stroke="#bc561f" stroke-width="6"/></g>
    <path d="M74 141C33 231 95 228 120 228S207 231 166 141Z"/>
    <ellipse cx="120" cy="193" rx="29" ry="32" stroke="none" fill="${cream}"/>
    ${both('<path d="M71 182l14 5-16 3" fill="#c5681a" stroke="none"/>')}
    <g class="bit-feet">${both(`<g class="bit-step"><path d="M68 224c-2-22 32-22 32 0 0 10-31 10-32 0Z" fill="${cream}"/><path d="M78 230v-5m10 5v-5" stroke-width="2.4"/></g>`)}</g>
    <path d="M82 149v20q38 15 76 0v-20" fill="#ade53c"/>
    <g class="bit-bell"><circle cx="120" cy="179" r="12" fill="#ffda44" stroke-width="3.6"/><path d="M115 181h10m-5 0v6" stroke-width="3"/><path d="M114 175l2-2" stroke="white" stroke-width="3"/></g>
    <g transform="rotate(${angle} 120 145)"><g class="bit-head">
      ${both(`<g class="bit-ear"><path d="M50 86L39 26Q37 9 50 17L101 54Z"/><path d="M57 68L50 31L85 57" fill="${pink}" stroke="none"/><path d="M58 66l-2-13 7 4 1-6 10 6-8 10" fill="${cream}" stroke="none"/></g>`)}
      <path d="M120 42C71 42 44 70 41 103l-8 9 10 6-7 8 13 4c12 23 42 34 71 34s59-11 71-34l13-4-7-8 10-6-8-9c-3-33-30-61-79-61Z"/>
      <path d="M52 82q14-30 49-35" fill="none" stroke="#ffc761" stroke-width="3"/>
      <path fill="#be5919" stroke="none" d="M120 45l-7 20h14ZM102 46l-7 19 12-3Zm36 0 7 19-12-3Z"/>
      ${both('<path d="M44 101l19 5-20 5m3 9 14 2-11 4" fill="#c6611e" stroke="none"/>')}
      <path fill="${cream}" stroke="none" d="M78 146c-11-21 10-21 23-25q19-9 38 0c13 4 34 4 23 25-13 21-71 21-84 0"/>
      ${both('<ellipse cx="68" cy="126" rx="13" ry="7" fill="#ff94a0" fill-opacity=".8" stroke="none"/><path d="M60 126l2-3m5 4 2-3m5 3 2-3" stroke="#ffcebb" stroke-width="2.5"/><path d="M71 130l-38-6m38 13-35 3" fill="none" stroke-width="3"/>')}
      <g class="bit-eyes">${eyes}</g>
      <path d="M112 123q8-4 16 0-8 14-16 0" fill="${pink}" stroke-width="3"/>
      ${lips}
    </g></g>${prop}
  </svg>`
}
