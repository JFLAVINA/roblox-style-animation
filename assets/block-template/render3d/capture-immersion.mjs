import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const profile=path.join(root,".chrome-immersion-"+process.pid),chrome=process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ff=process.env.FFMPEG_PATH||"ffmpeg";
const mime={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".json":"application/json"};
const server=http.createServer((req,res)=>{
 let p;try{p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname))}catch{res.writeHead(400).end();return}
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}
 fs.stat(p,(e,s)=>{if(e||!s.isFile()){res.writeHead(404).end();return}res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).pipe(res)});
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
await new Promise(r=>server.listen(0,"127.0.0.1",r));
fs.mkdirSync(profile,{recursive:true});
const proc=spawn(chrome,["--headless=new","--remote-debugging-port=0","--user-data-dir="+profile,"--use-angle=swiftshader","--enable-unsafe-swiftshader","--enable-webgl","--no-first-run","--no-default-browser-check","--disable-background-networking","--disable-component-update","--disable-extensions","--disable-sync","http://127.0.0.1:"+server.address().port+"/render3d/immersion-example.html"],{windowsHide:true,stdio:"ignore"});
let ws,encoder;
try{
 let debug,page;
 for(let i=0;i<150;i++){try{debug=Number(fs.readFileSync(path.join(profile,"DevToolsActivePort"),"utf8").split(/\r?\n/)[0]);if(debug)break}catch{}await delay(200)}
 if(!debug)throw Error("Chrome debugging port unavailable");
 for(let i=0;i<150;i++){try{let list=await(await fetch("http://127.0.0.1:"+debug+"/json/list")).json();page=list.find(x=>x.type==="page"&&x.url.includes("/render3d/immersion-example.html"));if(page)break}catch{}await delay(200)}
 if(!page)throw Error("Render page unavailable");
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let seq=0;const pending=new Map();
 ws.onmessage=e=>{let x=JSON.parse(e.data);if(x.id&&pending.has(x.id)){let {r,j}=pending.get(x.id);pending.delete(x.id);x.error?j(Error(JSON.stringify(x.error))):r(x.result)}};
 const call=(method,params={})=>new Promise((r,j)=>{let id=++seq;pending.set(id,{r,j});ws.send(JSON.stringify({id,method,params}))});
 const evaluate=async expression=>{let x=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await call("Runtime.enable");let ready=false;
 for(let i=0;i<250;i++){ready=await evaluate("Boolean(window.captureAt)");if(ready)break;let err=await evaluate("window.__sceneError");if(err)throw Error(err);await delay(200)}
 if(!ready)throw Error("WebGL initialization timed out: "+await evaluate("window.__sceneError"));
 console.log("Render globals: "+await evaluate("JSON.stringify({render:typeof window.__renderAt,error:window.__sceneError||null})"));
 const frame=async t=>{let data=await evaluate("window.captureAt("+t+")");if(typeof data!=="string"||!data.startsWith("data:image/jpeg"))throw Error("Invalid frame "+t);return Buffer.from(data.split(",")[1],"base64")};
 if(process.argv.includes("--preview")){
  fs.mkdirSync(path.join(root,"review"),{recursive:true});
  let times=[0.4,1.5,3.4,4.9,5.4,6.8,8.5,10.5,12.8,14.8,15.8];
  for(let t of times)fs.writeFileSync(path.join(root,"review",t.toFixed(2)+".jpg"),await frame(t));
  console.log("Preview frames ready.");
 }else if(process.argv.includes("--benchmark")){
  let t=Date.now();for(let i=0;i<15;i++)await frame(8+i/30);console.log("15 frames in "+((Date.now()-t)/1000).toFixed(1)+" seconds.");
 }else{
  let rangeIndex=process.argv.indexOf("--range");
  encoder=spawn(ff,["-hide_banner","-loglevel","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","pipe:0","-c:v","libx264","-preset","veryfast","-crf","17","-pix_fmt","yuv420p","-an","-movflags","+faststart",path.join(root,"assets",rangeIndex<0?"immersion-world.mp4":"patch.mp4")],{windowsHide:true,stdio:["pipe","ignore","pipe"]});
  let err="";encoder.stderr.on("data",d=>err+=d.toString());
  let timeline=JSON.parse(fs.readFileSync(path.join(root,"immersion-timeline.json"),"utf8")),count=Math.round(timeline.duration*30);
  let first=rangeIndex<0?0:Number(process.argv[rangeIndex+1]),last=rangeIndex<0?count:Number(process.argv[rangeIndex+2]);
  for(let i=first;i<last;i++){let b=await frame(i/30);if(!encoder.stdin.write(b))await once(encoder.stdin,"drain");if((i-first)%60===0)console.log("Captured "+(i-first)+"/"+(last-first))}
  encoder.stdin.end();let [code]=await once(encoder,"close");if(code!==0)throw Error("FFmpeg "+code+" "+err);console.log("Native 1080p render complete.");
 }
}finally{if(ws)ws.close();if(encoder&&!encoder.killed)encoder.kill();proc.kill();server.close()}
