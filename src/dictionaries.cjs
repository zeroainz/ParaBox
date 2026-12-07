const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const languages=['en','it','ru','de','fr','es'];
const messages=Object.fromEntries(languages.map(code=>[code,JSON.parse(fs.readFileSync(path.join(__dirname,'locales',code+'.json'),'utf8'))]));
const slots=text=>text.match(/\{\d+\}/g)?.sort()||[];
for(const [code,dict] of Object.entries(messages)){
 assert.deepEqual(Object.keys(dict).sort(),Object.keys(messages.en).sort(),code+' keys');
 for(const [key,value] of Object.entries(dict)){
  assert(typeof value==='string'&&value.trim()&&!value.includes('\uFFFD'),code+' '+key);
  assert.deepEqual(slots(value),slots(messages.en[key]),code+' '+key);
 }
}
module.exports=messages;
