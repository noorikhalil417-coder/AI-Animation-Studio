export function modelPath(value){
 if(typeof value!=='string'||!/^private\/models\/(?:[a-f0-9]{64}|demo|rigged-demo)\.(?:glb|gltf)$/.test(value))throw new Error('Invalid local model path');
 return value;
}
export function clipTime(frame,fps,duration){
 if(!Number.isInteger(frame)||frame<0||!Number.isFinite(fps)||fps<=0||!Number.isFinite(duration)||duration<=0)throw new RangeError('Invalid animation timing');
 return (frame/fps)%duration;
}
