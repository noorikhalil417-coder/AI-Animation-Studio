import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {poseAt} from './motion.mjs';
const mouthPaths={rest:'M-24 0 Q0 12 24 0',M:'M-20 1 Q0 3 20 1',A:'M-24 0 Q0 -11 24 0 Q22 40 0 42 Q-22 40 -24 0Z',E:'M-33 0 Q0 -9 33 0 Q0 26 -33 0Z',O:'M0 -10 C30 -10 30 39 0 39 C-30 39 -30 -10 0 -10Z'};
export function CharacterDemo({audioFile,cues}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),p=poseAt(frame,fps,cues);
 return <AbsoluteFill style={{background:'#172635',overflow:'hidden'}}>
 {audioFile?<Html5Audio src={staticFile(audioFile)} />:null}
 <svg viewBox="0 0 1080 1920" width="100%" height="100%" aria-label="Illustrated teacher with animated face and arm">
  <defs>
   <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#223c45"/><stop offset="1" stopColor="#121e2c"/></linearGradient>
   <radialGradient id="light"><stop stopColor="#ffe1a0" stopOpacity=".44"/><stop offset="1" stopColor="#ffe1a0" stopOpacity="0"/></radialGradient>
   <linearGradient id="skin" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#edbd8e"/><stop offset="1" stopColor="#b97b58"/></linearGradient>
   <linearGradient id="vest" x2="1" y2="0"><stop stopColor="#513b32"/><stop offset=".5" stopColor="#815946"/><stop offset="1" stopColor="#4a322d"/></linearGradient>
  </defs>
  <g transform={'translate(540 960) scale('+p.camera+') translate(-540 -960)'}>
   <rect x="-100" y="-100" width="1280" height="2120" fill="url(#wall)"/>
   <rect x="95" y="185" width="890" height="1280" rx="50" fill="#263e3c" stroke="#907854" strokeWidth="13"/>
   <rect x="122" y="212" width="836" height="1226" rx="29" fill="#263f3e" stroke="#5f7060" strokeWidth="3"/>
   <path d="M170 420 H910 M170 470 H910" stroke="#b3a78a" strokeOpacity=".2" strokeWidth="4"/>
   <circle cx="130" cy="340" r="690" fill="url(#light)"/>
   <ellipse cx="530" cy="1680" rx="280" ry="48" fill="#08111a" opacity=".6"/>
   <g transform={'translate(540 '+(1000+p.body)+')'}>
    <path d="M-174 272 L-187 570 Q-85 613 -8 582 L15 375 L52 580 Q132 608 202 570 L174 270Z" fill="#b5ac94" stroke="#766f60" strokeWidth="6"/>
    <path d="M-190 552 L-210 614 Q-225 643 -154 645 H-28 V568 M50 570 V645 H188 Q229 638 204 605 L190 555" fill="#3c302e" stroke="#241e20" strokeWidth="7"/>
    <path d="M-155 -114 Q-240 -94 -256 105 L-220 280 Q-185 298 -160 267 L-172 115 L-116 32" fill="#e1cfad" stroke="#b0a081" strokeWidth="6"/>
    <ellipse cx="-218" cy="274" rx="35" ry="44" fill="url(#skin)"/>
    <g transform={'translate(151 -93) rotate('+p.arm+')'}>
     <path d="M-15 -28 Q62 -45 83 21 L77 184 Q47 226 13 191 L11 65" fill="#e1cfad" stroke="#b0a081" strokeWidth="6"/>
     <g transform="translate(46 178) rotate(-35)"><rect x="-30" y="-12" width="63" height="88" rx="30" fill="url(#skin)"/><path d="M-18 25 L-48 2" stroke="#d29b73" strokeWidth="21" strokeLinecap="round"/></g>
    </g>
    <path d="M-178 -112 Q-75 -150 0 -91 Q74 -150 178 -112 L204 312 Q0 346 -204 312Z" fill="#e1cfad" stroke="#b0a081" strokeWidth="6"/>
    <path d="M-178 -112 L-51 -134 L-9 -6 L-9 318 L-204 312Z M178 -112 L51 -134 L9 -6 L9 318 L204 312Z" fill="url(#vest)" stroke="#d0a469" strokeWidth="5"/>
    <path d="M-130 -75 V270 M130 -75 V270" stroke="#b79564" strokeWidth="5" strokeDasharray="9 12"/>
    <path d="M-100 180 H-45 M45 180 H100" stroke="#d9b786" strokeWidth="6"/>
    <rect x="-43" y="-179" width="86" height="99" rx="22" fill="url(#skin)"/>
    <g transform={'translate(0 -210) rotate('+p.head+' 0 60)'}>
     <ellipse cx="-125" cy="-25" rx="25" ry="39" fill="url(#skin)"/><ellipse cx="125" cy="-25" rx="25" ry="39" fill="url(#skin)"/>
     <path d="M-128 -118 Q0 -206 128 -118 L125 20 Q105 143 0 155 Q-105 143 -125 20Z" fill="url(#skin)" stroke="#966b52" strokeWidth="5"/>
     <path d="M-143 -113 Q-152 -161 -100 -180 Q0 -219 100 -180 Q152 -161 143 -113 Q0 -83 -143 -113Z" fill="#bcaa89" stroke="#847457" strokeWidth="6"/>
     <path d="M-139 -128 Q0 -105 139 -128" fill="none" stroke="#f0ddba" strokeWidth="9" strokeLinecap="round"/>
     <path d="M-94 -54 Q-65 -75 -35 -55 M35 -55 Q65 -75 94 -54" fill="none" stroke="#635c57" strokeWidth="10" strokeLinecap="round"/>
     {[-65,65].map(x=><g key={x} transform={'translate('+x+' -28) scale(1 '+p.eyes+')'}><ellipse rx="25" ry="17" fill="#fff5df"/><circle r="10" fill="#3f352b"/><circle cx="-3" cy="-4" r="3" fill="white"/></g>)}
     <path d="M0 -22 Q-17 13 -15 26 Q0 39 17 26" fill="none" stroke="#98674c" strokeWidth="7" strokeLinecap="round"/>
     <path d="M-116 38 Q-98 104 -60 136 Q0 187 60 136 Q98 104 116 38 Q83 60 58 45 Q24 28 0 52 Q-24 28 -58 45 Q-83 60 -116 38Z" fill="#99918a" stroke="#706964" strokeWidth="4"/>
     <path d="M-65 77 Q-35 47 0 61 Q35 47 65 77" fill="none" stroke="#d4cbc0" strokeWidth="12" strokeLinecap="round"/>
     <g transform="translate(0 82)"><path d={mouthPaths[p.mouth]} fill={p.mouth==='rest'||p.mouth==='M'?'none':'#552f2c'} stroke="#552f2c" strokeWidth="6" strokeLinecap="round"/></g>
    </g>
   </g>
   <rect x="80" y="1760" width="920" height="3" fill="#d2ad71" opacity=".7"/>
   <text x="540" y="1815" fill="#f3e4c9" fontSize="39" fontFamily="Arial, sans-serif" textAnchor="middle" letterSpacing="3">CHARACTER ENGINE</text>
   <text x="540" y="1864" fill="#b7c5c6" fontSize="25" fontFamily="Arial, sans-serif" textAnchor="middle">DETERMINISTIC 2D RIG / PHASE 3</text>
  </g>
 </svg>
 </AbsoluteFill>;
}
