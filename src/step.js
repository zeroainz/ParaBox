// ISO 10303-21 / AP214. Each part is a named analytic B-rep, with shared
// topological edges. No triangulation or display offsets enter the STEP.
function stepFile(bodies,p){
 const lines=[],put=s=>{lines.push('#'+(lines.length+1)+'='+s+';');return '#'+lines.length};
 const real=x=>{let s=x.toFixed(11).replace(/0+$/,'');return s==='-0.'?'0.':s},list=a=>'('+a.join(',')+')',bool=b=>b?'.T.':'.F.';
 const pt=v=>put("CARTESIAN_POINT('',"+list(v.map(real))+")"),dir=v=>put("DIRECTION('',"+list(unit(v).map(real))+")");
 const axis=(v,n,x)=>put("AXIS2_PLACEMENT_3D('',"+[pt(v),dir(n),dir(x)]+")");
 const origin=axis([0,0,0],[0,0,1],[1,0,0]);
 const app=put("APPLICATION_CONTEXT('automotive design')");
 put("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+app+")");
 const pc=put("PRODUCT_CONTEXT('',"+app+",'mechanical')"),dc=put("PRODUCT_DEFINITION_CONTEXT('part definition',"+app+",'design')");
 const mm=put('(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))'),rad=put('(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))'),sr=put('(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())');
 const tol=put("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(0.000001),"+mm+",'distance_accuracy_value','')");
 const ctx=put("(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(("+tol+")) GLOBAL_UNIT_ASSIGNED_CONTEXT("+list([mm,rad,sr])+") REPRESENTATION_CONTEXT('','3D'))");
 function product(name,shape){
  const a=put("PRODUCT('"+name+"','"+name+"','',("+pc+"))"),b=put("PRODUCT_DEFINITION_FORMATION('','',"+a+")"),d=put("PRODUCT_DEFINITION('design','',"+b+","+dc+")"),s=put("PRODUCT_DEFINITION_SHAPE('','',"+d+")");
  const r=put((shape?'ADVANCED_BREP_':'')+"SHAPE_REPRESENTATION('',"+list(shape?[origin,shape]:[origin])+","+ctx+")");
  put('SHAPE_DEFINITION_REPRESENTATION('+s+','+r+')');return {d,r};
 }
 const root=bodies.length>1?product('ParaBox '+[cavitySize(p).l,cavitySize(p).w,p.h,innerDepth(p)].map(x=>+x.toFixed(5)).join('x')+(isFlat(p)?' flat':'')+' mm'):null;
 const types={P:'PLANE',C:'CIRCLE',E:'ELLIPSE',Y:'CYLINDRICAL_SURFACE',K:'CONICAL_SURFACE',T:'TOROIDAL_SURFACE'};
 const geom=([t,v,n,x,...r])=>put(types[t]+"('',"+[axis(v,n,x),...r.map(real)]+")");
 for(const body of bodies){
  const verts=new Map(),edges=new Map();
  function vertex(a){const k=key(a);if(!verts.has(k))verts.set(k,put("VERTEX_POINT('',"+pt(a)+")"));return verts.get(k)}
  for(const e of body.edges.values()){
   const v=sub(e.b,e.a),line=e.g[0]==='L';
   const g=line?put("LINE('',"+pt(e.a)+","+put("VECTOR('',"+dir(v)+",1.)")+")"):geom(e.g);
   edges.set(e,put("EDGE_CURVE('',"+[vertex(e.a),vertex(e.b),g,bool(line||e.s>0)]+")"));
  }
  const faces=body.faces.map(f=>{
   const bounds=f.loops.map((l,i)=>{
    const oe=l.map(o=>put("ORIENTED_EDGE('',*,*,"+edges.get(o.e)+","+bool(!o.rev)+")"));
    return put((i?'FACE_BOUND':'FACE_OUTER_BOUND')+"('',"+put("EDGE_LOOP('',"+list(oe)+")")+",.T.)");
   });
   return put("ADVANCED_FACE('',"+[list(bounds),geom(f.g),bool(f.s>0)]+")");
  });
  const shell=put("CLOSED_SHELL('',"+list(faces)+")"),obj=put("MANIFOLD_SOLID_BREP('"+body.name+"',"+shell+")"),child=product(body.name,obj);
  if(root){
   const u=put("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+body.name+"','"+body.name+"','',"+root.d+","+child.d+",$)"),s=put("PRODUCT_DEFINITION_SHAPE('','',"+u+")");
   const tr=put("ITEM_DEFINED_TRANSFORMATION('','',"+origin+","+origin+")");
   const r=put("(REPRESENTATION_RELATIONSHIP('','',"+child.r+","+root.r+") REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION("+tr+") SHAPE_REPRESENTATION_RELATIONSHIP())");
   put("CONTEXT_DEPENDENT_SHAPE_REPRESENTATION("+r+","+s+")");
  }
 }
 return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ParaBox analytic solids','"+modelCredit.replace('·','-').replace(' Changes include ',"','Changes include ")+"'),'2;1');\nFILE_NAME('ParaBox.step','"+new Date().toISOString().slice(0,19)+"',(''),(''),'ParaBox','ParaBox','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN'));\nENDSEC;\nDATA;\n"+lines.join('\n')+"\nENDSEC;\nEND-ISO-10303-21;\n";
}
