import { FaceLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const video = document.querySelector("#video");
const canvas = document.querySelector("#overlay");
const ctx = canvas.getContext("2d");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");
const snapshotBtn = document.querySelector("#snapshotBtn");
const placeholder = document.querySelector("#placeholder");
const statusText = document.querySelector("#statusText");
const hint = document.querySelector("#hint");
const effectLabel = document.querySelector("#effectLabel");

let stream = null, landmarker = null, running = false, selected = "cyber", lastVideoTime = -1;

const names = { cyber:"CYBER HERO", fox:"MOON FOX", alien:"PIXEL ALIEN", royal:"ROYAL STAR" };
document.querySelectorAll(".effect").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".effect").forEach(b => b.classList.remove("selected"));
    button.classList.add("selected");
    selected = button.dataset.effect;
    effectLabel.textContent = names[selected];
    hint.textContent = "Selected: " + names[selected] + ". Start your camera to preview it.";
  });
});

async function loadFaceModel() {
  if (landmarker) return landmarker;
  statusText.textContent = "Loading face tracking…";
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );
  landmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numFaces: 1
  });
  return landmarker;
}

startBtn.addEventListener("click", async () => {
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access needs HTTPS or localhost in a supported browser.");
    startBtn.disabled = true;
    hint.textContent = "Requesting camera permission…";
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:1280},height:{ideal:720}},audio:false});
    video.srcObject = stream;
    await video.play();
    await loadFaceModel();
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    placeholder.hidden = true;
    running = true;
    stopBtn.disabled = false;
    snapshotBtn.disabled = false;
    statusText.textContent = "Camera is on";
    hint.textContent = "Move your head gently. The fictional effect follows your face.";
    requestAnimationFrame(trackFrame);
  } catch (error) {
    console.error(error);
    hint.textContent = error.message || "Could not start the camera. Check browser permissions and try again.";
    statusText.textContent = "Camera unavailable";
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    startBtn.disabled = false;
  }
});

function point(landmarks, index) {
  const p = landmarks[index];
  return {x:p.x*canvas.width, y:p.y*canvas.height};
}
function drawLine(points, color, width=4) {
  ctx.beginPath();
  points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.strokeStyle=color; ctx.lineWidth=width; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.stroke();
}
function drawEffect(lm) {
  const forehead=point(lm,10), chin=point(lm,152), left=point(lm,234), right=point(lm,454);
  const le=point(lm,33), re=point(lm,263), nose=point(lm,1);
  const cx=(left.x+right.x)/2, cy=(forehead.y+chin.y)/2;
  const w=Math.hypot(right.x-left.x, right.y-left.y), h=Math.hypot(chin.x-forehead.x,chin.y-forehead.y);
  const angle=Math.atan2(right.y-left.y,right.x-left.x);
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(angle);
  const eyeY=((le.y+re.y)/2-cy);
  const eyeDist=Math.hypot(re.x-le.x,re.y-le.y);
  const glow = selected==="fox"?"#ff9bc7":selected==="alien"?"#70f5db":selected==="royal"?"#ffd66e":"#72f4ff";

  // Decorative frame, side accents and forehead ornament stay aligned to facial landmarks.
  ctx.globalAlpha=.92;
  ctx.strokeStyle=glow; ctx.lineWidth=Math.max(2,w*.012);
  ctx.shadowColor=glow; ctx.shadowBlur=14;
  ctx.beginPath(); ctx.ellipse(0,0,w*.53,h*.58,0,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
  ctx.shadowBlur=0;
  ctx.fillStyle=glow;
  ctx.beginPath(); ctx.arc(0,-h*.48,Math.max(4,w*.025),0,Math.PI*2); ctx.fill();

  if(selected==="cyber"){
    drawLine([{x:-w*.48,y:eyeY},{x:-w*.28,y:eyeY-h*.035},{x:-w*.12,y:eyeY+h*.01}],glow,Math.max(3,w*.018));
    drawLine([{x:w*.48,y:eyeY},{x:w*.28,y:eyeY-h*.035},{x:w*.12,y:eyeY+h*.01}],glow,Math.max(3,w*.018));
    ctx.fillStyle="#72f4ff"; ctx.font=`bold ${Math.max(12,w*.07)}px sans-serif`;ctx.textAlign="center";ctx.fillText("✦",0,-h*.39);
  } else if(selected==="fox"){
    ctx.fillStyle="#ff9bc7";ctx.strokeStyle="#ffd1e5";ctx.lineWidth=3;
    for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*w*.31,-h*.42);ctx.lineTo(s*w*.52,-h*.83);ctx.lineTo(s*w*.54,-h*.36);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.fillStyle="#ffe2ef";ctx.beginPath();ctx.arc(0,-h*.38,w*.045,0,Math.PI*2);ctx.fill();
  } else if(selected==="alien"){
    ctx.fillStyle="#70f5db";ctx.shadowColor="#70f5db";ctx.shadowBlur=15;
    for(const p of [le,re]){ctx.beginPath();ctx.ellipse(p.x-cx,p.y-cy,w*.09,h*.045,0,0,Math.PI*2);ctx.fill();}
    ctx.shadowBlur=0;ctx.strokeStyle="#70f5db";ctx.lineWidth=3;
    for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*w*.22,-h*.47);ctx.quadraticCurveTo(s*w*.34,-h*.72,s*w*.28,-h*.8);ctx.stroke();ctx.beginPath();ctx.arc(s*w*.28,-h*.81,5,0,Math.PI*2);ctx.fill();}
  } else if(selected==="royal"){
    ctx.fillStyle="#ffd66e";ctx.strokeStyle="#fff0b7";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-w*.27,-h*.43);ctx.lineTo(-w*.3,-h*.62);ctx.lineTo(-w*.1,-h*.51);ctx.lineTo(0,-h*.7);ctx.lineTo(w*.1,-h*.51);ctx.lineTo(w*.3,-h*.62);ctx.lineTo(w*.27,-h*.43);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#fff3c4";ctx.font=`${Math.max(12,w*.06)}px sans-serif`;ctx.textAlign="center";ctx.fillText("✧",0,h*.42);
  }
  // Small cheek marks make the overlay visibly stylized rather than impersonating another person.
  ctx.fillStyle=glow;ctx.globalAlpha=.8;
  for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*w*.32,h*.12,w*.018,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}

function trackFrame() {
  if(!running) return;
  if(video.currentTime!==lastVideoTime && landmarker) {
    lastVideoTime=video.currentTime;
    const result=landmarker.detectForVideo(video,performance.now());
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(result.faceLandmarks?.length) drawEffect(result.faceLandmarks[0]);
  }
  requestAnimationFrame(trackFrame);
}

stopBtn.addEventListener("click", stopCamera);
function stopCamera() {
  running=false;
  if(stream) stream.getTracks().forEach(t=>t.stop());
  stream=null; video.srcObject=null; ctx.clearRect(0,0,canvas.width,canvas.height);
  placeholder.hidden=false; startBtn.disabled=false;stopBtn.disabled=true;snapshotBtn.disabled=true;
  statusText.textContent="Camera is off";hint.textContent="Camera stopped. Start it again whenever you're ready.";
}
snapshotBtn.addEventListener("click",()=>{
  if(!stream)return;
  const out=document.createElement("canvas");out.width=canvas.width;out.height=canvas.height;
  const c=out.getContext("2d");
  c.translate(out.width,0);c.scale(-1,1);c.drawImage(video,0,0,out.width,out.height);c.setTransform(1,0,0,1,0,0);c.drawImage(canvas,0,0);
  const link=document.createElement("a");link.download="face-switch-live.png";link.href=out.toDataURL("image/png");link.click();
});
window.addEventListener("beforeunload",()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});
effectLabel.textContent=names[selected];
