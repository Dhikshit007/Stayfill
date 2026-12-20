import React from "react";
export default function Skyline() {
  return (
    <svg className="sky" viewBox="0 0 490 230" aria-hidden="true">
      <circle cx="329" cy="103" r="90" fill="#ffd495" />
      <path
        d="M15 226L15 185H49V134H65V157H89V110H119V182H159V96H200V210H400V134H424V98H458V154H490V230Z"
        fill="#a4cfbd"
      />
      <g stroke="#205850" strokeWidth="2" fill="none">
        <path d="M90 64q10-3 15 7 5-10 16-8M122 44q7-2 11 6 5-8 12-7M410 47q6-3 11 4 6-8 12-6" />
      </g>
      {[
        [95, 112, 3],
        [211, 49, 5],
        [335, 139, 2],
      ].map(([x, y, n], k) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <path d="M0 0h95v185H0Z" fill={k === 1 ? "#fff4d8" : "#f49e71"} />
          <path
            d="M95 0l38 13v175H95Z"
            fill={k === 1 ? "#d69d6f" : "#ca694a"}
          />
          <path d="M-4 -5H98l39 14v5L95 2H-4Z" fill="#1b574c" />
          <path
            d="M11 -6V-18h40V-6M64 -6v-23m-8 6h17"
            stroke="#234d45"
            strokeWidth="3"
            fill="none"
          />
          {Array.from({ length: n }, (_, i) => (
            <g key={i} transform={"translate(0 " + (i * 36 + 10) + ")"}>
              {[12, 41, 69, 104, 118].map((a) => (
                <rect
                  key={a}
                  x={a}
                  y={a > 95 ? 9 : 0}
                  width={a > 95 ? 8 : 15}
                  height="21"
                  fill={i === 1 && a === 41 ? "#f7bb63" : "#23544e"}
                />
              ))}
              <path d="M4 21H90v6H4Z" fill="#fff0cd" />
              <path
                d="M5 21v-8H89v8M25 14v7M47 14v7M70 14v7"
                stroke="#337065"
                fill="none"
              />
            </g>
          ))}
        </g>
      ))}
      {[
        [72, 145, 0.81],
        [370, 94, 1.1],
        [435, 155, 0.8],
        [178, 177, 0.48],
      ].map(([x, y, s]) => (
        <g
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
        >
          <path d="M-3 150Q14 52 0 0Q24 61 8 150Z" fill="#244a40" />
          {[-1, 1].map((i) => (
            <g key={i} transform={"scale(" + i + " 1)"} fill="#18675a">
              <path d="M0 1Q-23-38-57-11Q-33-14 0 4M0 0Q-42-17-69 23Q-40 7 0 6M1 1Q-36 0-34 44Q-19 17 3 4M0 3Q-20-32-7-47L5 4Z" />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M0 230q15-34 46-18 13-42 53-4 27-19 49 9 23-33 54 0 21-42 56-3 19-43 60-8 12-21 43-4 30-39 51-2 54-36 78 6v24Z"
        fill="#155147"
      />
    </svg>
  );
}
