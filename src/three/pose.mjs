import {poseAt} from '../character/motion.mjs';
const rad = Math.PI / 180;
const mouthScale = Object.freeze({rest:[0.18,0.035],M:[0.14,0.025],A:[0.13,0.11],E:[0.22,0.055],O:[0.10,0.11]});
export function threePose(frame,fps,cues){
 const p=poseAt(frame,fps,cues),t=frame/fps;
 return {headYaw:0.11*Math.sin(t*0.9),headRoll:p.head*rad,bodyY:p.body*0.009,
 armRoll:(8-p.arm)*rad,blink:p.eyes,mouth:mouthScale[p.mouth].slice(),
 cameraX:0.45*Math.sin(t*0.6),cameraZ:8.7-0.45*(1-Math.cos(t*0.4))};
}
