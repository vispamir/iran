export function Pavilion() {
  return (
    <svg
      viewBox="0 0 560 360"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="280" cy="160" r="127" strokeDasharray="2 5" opacity=".42" />
      <path d="M22 248H538M56 253H504M105 258H455" />
      {/* Broad projecting eaves, a recessed iwan and timber lattice screens. */}
      <path
        d="M140 243H420V248H140ZM148 238H412V243H148ZM158 238V146H402V238M150 146H410L415 140H145ZM154 136H406"
        fill="var(--paper)"
      />
      <path
        d="M210 238V92H350V238M200 92H360L366 85H194ZM205 81H355M211 76H349M216 238V110H344V238"
        fill="var(--paper)"
      />
      <path d="M210 93H350V110H210Z" fill="var(--paper)" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${210 + i * 10} 101l5-6 5 6-5 6Z`} strokeWidth=".85" />
      ))}
      <path d="M216 110H344V238H216Z" fill="var(--paper)" stroke="none" />
      <path d="M216 238V110H344V238M230 186V174C230 150 244 137 280 119C316 137 330 150 330 174V186M236 238V176C236 153 249 141 280 126C311 141 324 153 324 176V238" />
      <path d="M249 238V185Q249 165 280 149Q311 165 311 185V238M254 238V186Q254 169 280 155Q306 169 306 186V238M254 186H306M254 195H306M267 186V238M280 186V238M293 186V238" />
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} d={`M${254 + i * 13} 195l13 16-13 16m13-32-13 16 13 16`} strokeWidth=".85" />
      ))}
      <path d="M280 155V186M258 172L280 186L302 172M266 164L280 186L294 164" strokeWidth="1" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(560 0) scale(-1 1)' : undefined}>
          <path d="M104 248V87M104 231C67 230 87 147 104 57C121 147 141 230 104 231Z" strokeWidth="1.8" />
          {Array.from({ length: 17 }, (_, j) => {
            const y = 110 + j * 6,
              w = Math.min(18, 7 + j * 0.9);
            return <path key={j} d={`M${104 - w} ${y - 9}q4 9 ${w} 15q10-5 ${w} -17`} strokeWidth=".9" />;
          })}
          <path d="M43 247q9-16 21-8q11-21 29-4M115 240q11-15 24-3q8-9 19-5M166 238V160H207V238M170 238V191Q170 181 186 170Q203 181 203 191V238M175 238V192Q175 183 186 176Q198 183 198 192V238M223 238V184H230V238M220 184H233L230 190H223ZM220 238V231H233V238M166 195H207M166 202H207" />
          {Array.from({ length: 6 }, (_, j) => (
            <path key={j} d={`M${176 + 4 * j} 197v40`} opacity=".5" strokeWidth=".85" />
          ))}
          <path d="M218 265L122 334H280M225 270L143 328H280M184 265L42 321M127 266L57 286M226 270H280M218 265H280" />
          <path d="M268 273l-6 21 10 7M253 274l-6 12m-1 6-3 12 20 9" opacity=".45" strokeDasharray="6 4" />
        </g>
      ))}
      <path d="M228 279q7-3 14 0t14 0t14 0M292 282q7-3 14 0t14 0M251 291q9-4 18 0t18 0t18 0M207 301q10-4 20 0t20 0M304 299q10-4 20 0t20 0M245 309q11-5 22 0t22 0t22 0M185 318q12-5 24 0t24 0M325 317q12-5 24 0t24 0M266 320q12-5 24 0t24 0" />
    </svg>
  );
}
