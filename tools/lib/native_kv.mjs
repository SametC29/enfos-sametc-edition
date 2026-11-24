// Index the quoted KV1 subset in installed Valve text without flattening repeated
// fields. Consumers strictly parse only the entry/direct fields they need.
// This is not an engine loader: includes, conditionals and duplicate selected
// values deliberately fail instead of inventing first/last-wins semantics.
import {parseKV} from './kv.mjs';

export function indexNativeKV(text, rootName, source = 'Native KeyValues') {
  const tokens = [];
  const re = /\s+|\/\/[^\r\n]*|"((?:\\.|[^"\\])*)"|([{}])/gy;
  let offset = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  while (offset < text.length) {
    re.lastIndex = offset;
    const match = re.exec(text);
    if (!match) throw Error(`${source}: unsupported/invalid token at ${offset}`);
    if (match[1] !== undefined || match[2]) tokens.push({
      value: match[1] ?? match[2], quoted: match[1] !== undefined,
      start: offset, end: re.lastIndex,
    });
    offset = re.lastIndex;
  }
  let cursor = 0;
  function block(nested) {
    const fields = [];
    while (cursor < tokens.length) {
      const key = tokens[cursor++];
      if (!key.quoted && key.value === '}') {
        if (!nested) throw Error(`${source}: unexpected closing brace`);
        return {fields, end: key.end};
      }
      if (!key.quoted) throw Error(`${source}: expected key`);
      const value = tokens[cursor++];
      if (!value) throw Error(`${source}: missing value for ${key.value}`);
      if (value.quoted) fields.push({key: key.value, start: key.start, end: value.end});
      else if (value.value === '{') {
        const child = block(true);
        fields.push({key: key.value, start: key.start, end: child.end, children: child.fields});
      } else throw Error(`${source}: missing value for ${key.value}`);
    }
    if (nested) throw Error(`${source}: unclosed block`);
    return {fields};
  }
  const top = block(false).fields;
  if (top.length !== 1 || top[0].key !== rootName || !top[0].children) {
    throw Error(`${source}: expected one ${rootName} root block`);
  }
  const records = new Map(), seen = new Set();
  for (const entry of top[0].children) {
    if (seen.has(entry.key)) throw Error(`${source}: duplicate native entry ${entry.key}`);
    seen.add(entry.key);
    if (entry.children) records.set(entry.key, entry);
  }
  function required(id) {
    const entry = records.get(id);
    if (!entry) throw Error(`${source}: missing native entry ${id}`);
    return entry;
  }
  return {
    size: records.size,
    has: id => records.has(id),
    keys: () => records.keys(),
    hasFields(id, names) {
      const fields = required(id).children;
      return names.every(name => fields.some(field => field.key === name));
    },
    read(id) {
      const entry = required(id);
      return parseKV(text.slice(entry.start, entry.end), `${source}/${id}`)[id];
    },
    readFields(id, names) {
      const selected = new Set(names);
      const fields = required(id).children.filter(field => selected.has(field.key));
      const body = fields.map(field => text.slice(field.start, field.end)).join('\n');
      return parseKV(`"selected" { ${body} }`, `${source}/${id}`).selected;
    },
  };
}
