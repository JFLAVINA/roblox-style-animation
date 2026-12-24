import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
fs.mkdirSync(path.join(root,"assets"),{recursive:true});
const profile=path.join(root,".chrome-roblox");
const chrome=process.env.CHROME_PATH || (process.platform==="win32"?"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe":"google-chrome");
const ff=process.env.FFMPEG_PATH || "ffmpeg";
const mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".json":"application/json",".mp4":"video/mp4"};
const server=http.createServer((req,res)=>{
 let p;
 try{p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));}catch{res.writeHead(400).end();return}
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.stat(p,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(res)})
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const port=server.address().port;
fs.mkdirSync(profile,{recursive:true});
fs.rmSync(path.join(profile,"DevToolsActivePort"),{force:true});
const sceneQuery=["world-life","eyes"].includes(process.env.BLOCK_SCENE)?"?scene="+process.env.BLOCK_SCENE:"";
const proc=spawn(chrome,["--headless=new","--remote-debugging-port=0","--user-data-dir="+profile,"--use-angle=swiftshader","--enable-unsafe-swiftshader","--enable-webgl","--no-first-run","--no-default-browser-check","--disable-background-networking","--disable-component-update","--disable-extensions","--disable-sync","--disable-default-apps","http://127.0.0.1:"+port+"/render3d/render.html"+sceneQuery],{windowsHide:true,stdio:"ignore"});
let ws,encoder;
try{
 let debug;
 for(let i=0;i<150;i++){try{debug=Number(fs.readFileSync(path.join(profile,"DevToolsActivePort"),"utf8").split(/\r?\n/)[0]);if(debug)break}catch{}await delay(200)}
 if(!debug)throw Error("Chrome debugging port unavailable");
 let page;
 for(let i=0;i<150;i++){try{const list=await(await fetch("http://127.0.0.1:"+debug+"/json/list")).json();page=list.find(x=>x.type==="page"&&x.url.includes("/render3d/render.html"));if(page)break}catch{}await delay(200)}
 if(!page)throw Error("Render page unavailable");
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let seq=0;const pending=new Map();
 ws.onmessage=e=>{let x=JSON.parse(e.data);if(x.id&&pending.has(x.id)){let {r,j}=pending.get(x.id);pending.delete(x.id);x.error?j(Error(JSON.stringify(x.error))):r(x.result)}};
 const call=(method,params={})=>new Promise((r,j)=>{let id=++seq;pending.set(id,{r,j});ws.send(JSON.stringify({id,method,params}))});
 const evaluate=async expr=>{const x=await call("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(x.exceptionDetails.text+" "+JSON.stringify(x.exceptionDetails.exception));return x.result.value};
 await call("Runtime.enable");
 let ready=false;
 for(let i=0;i<200;i++){try{ready=await evaluate("Boolean(window.captureAt)");if(ready)break;let problem=await evaluate("window.__sceneError");if(problem)throw Error(problem)}catch{}await delay(200)}
 if(!ready)throw Error("WebGL scene failed to initialize: "+await evaluate("window.__sceneError"));
 if(process.argv.includes("--still")){const data=await evaluate("window.captureAt("+Number(process.env.STILL_AT||1)+")");fs.writeFileSync(path.join(root,"shadow-preview.jpg"),Buffer.from(data.split(",")[1],"base64"));console.log("Shadow preview ready.");}else{
 encoder=spawn(ff,["-hide_banner","-loglevel","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","pipe:0","-vf","scale=720:1280:flags=bilinear","-c:v","libx264","-preset","ultrafast","-crf","19","-pix_fmt","yuv420p","-an","-movflags","+faststart",path.join(root,"assets","world.mp4")],{windowsHide:true,stdio:["pipe","ignore","pipe"]});
 let err="";encoder.stderr.on("data",d=>err+=d.toString());
 const seconds=Number(process.env.RENDER_SECONDS||10);
 if(!Number.isFinite(seconds)||seconds<1||seconds>600)throw Error("Invalid render duration");
 const frameCount=Math.round(seconds*30);
 for(let f=0;f<frameCount;f++){
  const data=await evaluate("window.captureAt("+f/30+")");
  if(typeof data!=="string"||!data.startsWith("data:image/jpeg"))throw Error("Invalid frame "+f);
  if(!encoder.stdin.write(Buffer.from(data.split(",")[1],"base64")))await once(encoder.stdin,"drain");
  if(f%30===0)console.log("Captured "+f+"/"+frameCount);
 }
 encoder.stdin.end();const [code]=await once(encoder,"close");if(code!==0)throw Error("FFmpeg "+code+" "+err);
 console.log("Block animation render complete.");
 }
}finally{
 if(ws)ws.close();if(encoder&&!encoder.killed)encoder.kill();proc.kill();server.close();
}
