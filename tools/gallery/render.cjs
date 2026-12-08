// Optional documentation tool. Compile studio.cpp and install sharp first.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),sharp=require('sharp');
const [exe,input,output,quality='40',scale='1',...subset]=process.argv.slice(2);
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 for(const [name,[width,height,...camera]] of Object.entries(JSON.parse(fs.readFileSync(path.join(input,'shots.json'))))){
  if(subset.length&&!subset.includes(name))continue;
  const w=Math.round(width*scale),h=Math.round(height*scale),base=path.join(input,name);
  execFileSync(exe,[base+'.tri',base+'.rgb',w,h,quality,...camera]);
  await sharp(fs.readFileSync(base+'.rgb'),{raw:{width:w,height:h,channels:3}}).jpeg({quality:91,mozjpeg:true}).toFile(path.join(output,name+'.jpg'));
  console.log(name);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
