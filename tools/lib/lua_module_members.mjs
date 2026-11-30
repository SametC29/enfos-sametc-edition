import luaparse from 'luaparse';

const prefix='game/scripts/vscripts/';
function walk(node,visit){
  if(!node || typeof node!=='object')return;
  if(Array.isArray(node)){for(const child of node)walk(child,visit);return;}
  if(node.type)visit(node);
  for(const [key,value]of Object.entries(node))if(key!=='range'&&key!=='loc')walk(value,visit);
}
function requiredFile(node){
  if(!node || node.base?.type!=='Identifier' || node.base.name!=='require')return;
  const argument=node.type==='CallExpression'&&node.arguments.length===1?node.arguments[0]
    :node.type==='StringCallExpression'?node.argument:null;
  const name=argument?.type==='StringLiteral'&&argument.raw?.match(/^(['"])([A-Za-z0-9_/-]+)\1$/)?.[2];
  if(name)return prefix+name+'.lua';
}
function calls(nodes){
  const result=[];
  walk(nodes,node=>{
    const member=node.type==='CallExpression'?node.base:null;
    if(member?.type==='MemberExpression'&&member.base.type==='Identifier')
      result.push([member.base.name,member.identifier.name]);
  });
  return result;
}
// Conservative static hints only. Resolve literal top-level imports and named
// exported methods by file, never by a global alias/class-name match. Unknown,
// rebound/shadowed aliases and dynamic return/call forms remain unresolved.
export function createModuleMemberReader(sources){
  const modules=new Map();
  for(const [file,source]of sources){
    const ast=luaparse.parse(source,{ranges:true}),imports=new Map(),first=new Map();
    const returned=ast.body.find(node=>node.type==='ReturnStatement');
    const namespace=returned?.arguments.length===1&&returned.arguments[0].type==='Identifier'?returned.arguments[0].name:null;
    for(const node of ast.body){
      if(node.type==='LocalStatement'||node.type==='AssignmentStatement')for(const [i,v]of node.variables.entries()){
        if(v.type!=='Identifier')continue;
        if(!first.has(v.name))first.set(v.name,v);
        if(node.type==='LocalStatement'){
          const target=requiredFile(node.init[i]);if(target)imports.set(v.name,target);
        }
      }
    }
    const tracked=new Set([...imports.keys(),...(namespace?[namespace]:[])]),blocked=new Set();
    walk(ast,node=>{
      if(['LocalStatement','AssignmentStatement','ForGenericStatement'].includes(node.type))for(const v of node.variables){
        if(v.type==='Identifier'&&tracked.has(v.name)&&v!==first.get(v.name))blocked.add(v.name);
      }
      if(node.type==='ForNumericStatement'&&tracked.has(node.variable.name))blocked.add(node.variable.name);
      if(node.type==='FunctionDeclaration'){
        for(const p of node.parameters)if(p.type==='Identifier'&&tracked.has(p.name))blocked.add(p.name);
        if(node.identifier?.type==='Identifier'&&tracked.has(node.identifier.name))blocked.add(node.identifier.name);
      }
    });
    const methods=new Map();
    if(namespace&&!blocked.has(namespace))for(const node of ast.body){
      if(node.type==='FunctionDeclaration'&&node.identifier?.type==='MemberExpression'
        &&node.identifier.base.type==='Identifier'&&node.identifier.base.name===namespace)
        methods.set(node.identifier.identifier.name,{text:source.slice(...node.range),calls:calls(node.body)});
    }
    // An explicit member assignment may replace a declared method dynamically.
    walk(ast,node=>{if(node.type==='AssignmentStatement')for(const v of node.variables)
      if(v.type==='MemberExpression'&&v.base.type==='Identifier'&&v.base.name===namespace)methods.delete(v.identifier.name);});
    modules.set(file,{imports,namespace,blocked,methods});
  }
  return (text,file)=>{
    if(!text||!modules.has(file))return '';
    const queue=[],seen=new Set(),bodies=[];
    function enqueue(links,from){
      const info=modules.get(from);if(!info)return;
      for(const [alias,method]of links){
        if(info.blocked.has(alias))continue;
        const target=info.imports.get(alias)||(alias===info.namespace?from:null);
        if(target)queue.push([target,method]);
      }
    }
    enqueue(calls(luaparse.parse(text).body),file);
    for(let i=0;i<queue.length;i++){
      const [target,name]=queue[i],key=target+'\0'+name;
      if(seen.has(key))continue;seen.add(key);
      const method=modules.get(target)?.methods.get(name);if(!method)continue;
      bodies.push(method.text);enqueue(method.calls,target);
    }
    return bodies.join('\n');
  };
}
