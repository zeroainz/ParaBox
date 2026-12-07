// Render the small Markdown subset used in docs/guide-*.md at build time.
// No runtime fetches or third-party Markdown engine are needed offline.
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function inline(s){
 return escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  .replace(/`([^`]+)`/g,'<code>$1</code>')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>{
   if(!url.startsWith('https://'))return label;
   return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
  });
}
module.exports=function render(markdown){
 const sections=markdown.trim().split(/\n\s*\n/);
 return sections.map(block=>{
  const lines=block.split('\n');
  const drawing=block.match(/^!\[([^\]]+)\]\(ParaBox-150x150\.svg\)$/);
  if(drawing)return '<img class="guideDrawing" alt="'+escape(drawing[1])+'">';
  if(/^# /.test(block))return '<h2>'+inline(block.slice(2))+'</h2>';
  if(/^## /.test(block))return '<h3>'+inline(block.slice(3))+'</h3>';
  if(block.startsWith('|')){
   const cells=row=>row.slice(1,-1).split('|').map(x=>inline(x.trim()));
   const row=(s,tag)=>'<tr>'+cells(s).map(x=>'<'+tag+'>'+x+'</'+tag+'>').join('')+'</tr>';
   return '<table><thead>'+row(lines[0],'th')+'</thead><tbody>'+lines.slice(2).map(s=>row(s,'td')).join('')+'</tbody></table>';
  }
  if(/^(- |\d+\. )/.test(block)){
   const tag=block.startsWith('-')?'ul':'ol';
   return '<'+tag+'>'+lines.map(x=>'<li>'+inline(x.replace(/^(- |\d+\. )/,''))+'</li>').join('')+'</'+tag+'>';
  }
  return '<p>'+inline(lines.join(' '))+'</p>';
 }).join('\n');
};

