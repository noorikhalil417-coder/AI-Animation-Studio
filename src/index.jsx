import React from 'react';
import {registerRoot, Composition, AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import {Teacher3D} from './three/Teacher3D.jsx';
import {ModelPreview} from './studio/ModelPreview.jsx';
import {MotionLab} from './motion-lab/MotionLab.jsx';
import {LAB_DEMO,validatePerformance} from './motion-lab/timeline.mjs';
import {FacialLab} from './facial/FacialLab.jsx';
import {FACIAL_DEMO,validateFacialPerformance} from './facial/expression.mjs';
import {VIDEO} from './timing.mjs';
import {CharacterDemo} from './character/Character.jsx';
import {DEMO, validateInput} from './character/motion.mjs';

function StudioSmoke() {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const entrance = spring({frame, fps, config: {damping: 20}});
  const fade = interpolate(frame, [durationInFrames - 25, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #36536b, #101a2d 68%)', color: '#f7e7bd', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif'}}>
    <div style={{opacity: fade, transform: `translateY(${(1 - entrance) * 100}px)`, textAlign: 'center', width: '90%'}}>
      <div style={{fontSize: 130, fontWeight: 700, letterSpacing: 8}}>AI</div>
      <div style={{fontSize: 64, fontWeight: 700}}>ANIMATION STUDIO</div>
      <div style={{height: 5, width: 460, background: '#d9af62', margin: '40px auto'}} />
      <div style={{fontSize: 36}}>RENDER ENGINE / SMOKE TEST</div>
      <div style={{fontSize: 30, marginTop: 32, color: '#d8e6ee'}}>1080 × 1920 · 60 FPS</div>
    </div>
  </AbsoluteFill>;
}
function Root() {
  return <>
    <Composition id="StudioSmoke" component={StudioSmoke} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={VIDEO.smokeFrames} />
    <Composition id="ModelPreview" component={ModelPreview} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={120} defaultProps={{modelFile:"private/models/demo.glb",animationIndex:0}} />
    <Composition id="FacialLab" component={FacialLab} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={360} defaultProps={FACIAL_DEMO} calculateMetadata={({props})=>({durationInFrames:validateFacialPerformance(props).durationInFrames})}/>
    <Composition id="MotionLab" component={MotionLab} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={360} defaultProps={LAB_DEMO} calculateMetadata={({props})=>({durationInFrames:validatePerformance(props).durationInFrames})}/>
    <Composition id="Teacher3D" component={Teacher3D} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={360} defaultProps={DEMO} calculateMetadata={({props})=>({durationInFrames:validateInput(props).durationInFrames})}/>
    <Composition id="CharacterDemo" component={CharacterDemo} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={360} defaultProps={DEMO} calculateMetadata={({props})=>({durationInFrames:validateInput(props).durationInFrames})}/>
  </>;
}
registerRoot(Root);
