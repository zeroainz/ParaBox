const fs=require('node:fs'),path=require('node:path'),messages=require('./dictionaries.cjs');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n');
const page=read('page.html').replace('/*FEATURE_STYLE*/',()=>read('controls.css')+'\n'+read('planner.css'));
for(const [,key] of page.matchAll(/data-(?:t|aria)="([^"]+)"/g)){
 if(!messages.en[key])throw Error('Missing label '+key);
}
const renderGuide=require('./guides.cjs');
const guides=Object.fromEntries(Object.keys(messages).map(code=>{
 const md=read('../docs/guide-'+code+'.md');
 const dimensions=md.replaceAll('мм','mm');
 if(!dimensions.includes('200 × 150')||!['60 mm','80 mm','18 mm'].every(v=>dimensions.includes(v))||!dimensions.includes('20 mm'))throw Error('Check guide dimensions: '+code);
 return [code,renderGuide(md)];
}));
const drawing='data:image/svg+xml;base64,'+Buffer.from(read('../docs/ParaBox-200x150.svg')).toString('base64');
const scripts=['const guideDrawing='+JSON.stringify(drawing)+';','const guides='+JSON.stringify(guides).replaceAll('<','\\u003c')+';','const messages='+JSON.stringify(messages).replaceAll('<','\\u003c')+';',
 ...['i18n','template','model','shell','flat','handle','modular','organizer','dock','pins','step','mesh','bed','view','shell-controls','controls','planner','mounts','dock-export','bed-controls','app'].map(s=>read(s+'.js'))].join('\n');
const html=page.replace('/*SCRIPTS*/',()=>scripts);
const target=path.join(__dirname,'..','index.html');
for(const preset of ['50','250','angles','pins']){
 const standalone=process.argv.indexOf('--start-'+preset);
 if(standalone<0)continue;
 const output=path.resolve(process.argv[standalone+1]);
 if(output===target)throw Error('Use a separate output file for a preset');
 fs.writeFileSync(output,html.replace('<html lang="en">','<html lang="en" data-start="'+preset+'">'));
}
if(process.argv.includes('--check')){
 if(!fs.existsSync(target)||fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==html)throw Error('Run node src/build.cjs and commit index.html');
}else{
 fs.writeFileSync(target,html);
 // Keep the familiar offline filename in existing local workspaces.
 const offline=path.join(__dirname,'..','ParaBox.html');
 if(fs.existsSync(offline)||process.argv.includes('--offline'))fs.writeFileSync(offline,html);
}
