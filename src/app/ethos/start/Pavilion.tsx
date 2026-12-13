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
      <path d="M22 248H538M56 253H504M105 258H455M280 19V46M276 39l4-8 4 8-4 6Z" />
      <path d="M218 121C201 85 245 78 280 46C315 78 359 85 342 121ZM226 121Q210 97 280 46Q350 97 334 121M246 121Q236 93 280 46Q324 93 314 121M267 121Q261 87 280 46Q299 87 293 121" />
      <path
        d="M140 243H420V248H140ZM148 238H412V243H148ZM158 238V151H215M402 238V151H345M215 151H150L145 145H215M345 151H410L415 145H345M154 142H215M345 142H406M215 238V117H345V238M210 117H350L354 110H206ZM221 238V123H339V238"
        fill="var(--paper)"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(560 0) scale(-1 1)' : undefined}>
          <path d="M104 248V87M104 231C67 230 87 147 104 57C121 147 141 230 104 231Z" strokeWidth="1.8" />
          {Array.from({ length: 17 }, (_, j) => {
            const y = 110 + j * 6,
              w = Math.min(18, 7 + j * 0.9);
            return <path key={j} d={`M${104 - w} ${y - 9}q4 9 ${w} 15q10-5 ${w} -17`} strokeWidth=".9" />;
          })}
          <path d="M43 247q9-16 21-8q11-21 29-4M115 240q11-15 24-3q8-9 19-5M166 238V160H207V238M170 238V191Q170 181 186 170Q203 181 203 191V238M175 238V192Q175 183 186 176Q198 183 198 192V238M230 238V188Q230 159 280 133M236 238V189Q236 162 280 140M250 238V195Q250 174 280 159M256 238V196Q256 178 280 166M264 238V200H280M264 207H280M272 207V238M280 200V238" />
          {Array.from({ length: 6 }, (_, j) => (
            <path key={j} d={`M${176 + 4 * j} 197v40`} opacity=".5" strokeWidth=".85" />
          ))}
          <path d="M218 265L122 334H280M225 270L143 328H280M184 265L42 321M127 266L57 286M197 319h49m-24-5h43m-49-16h31m-17-5h14m-3-15h20M226 270H280M218 265H280" />
          <path d="M268 273l-6 21 10 7M253 274l-6 12m-1 6-3 12 20 9" opacity=".45" strokeDasharray="6 4" />
        </g>
      ))}
      <path d="M265 280h23m-11 7h29m-47 19h34m-16 14h22" />
    </svg>
  );
}
