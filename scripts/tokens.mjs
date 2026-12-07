// Compiler for the DTCG subset used in this repository. It never fetches, runs
// code from the source file, or guesses how to serialize an unknown type.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const dir = new URL('../tokens/', import.meta.url);
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const finite = Number.isFinite;
const range = v => finite(v) && v >= 0 && v <= 1;
const byte = n => Math.round(n * 255).toString(16).padStart(2, '0');
const safeName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const variable = path => '--cp-' + path.replaceAll('.', '-');
function requireValue(condition, path, message) {
  if (!condition) throw new Error(path + ' — ' + message);
}

function serialize(type, value, path) {
  const check = (condition, reason = 'invalid ' + type) => requireValue(condition, path, reason);
  switch (type) {
    case 'dimension':
    case 'duration': {
      const units = type === 'dimension' ? ['px','rem'] : ['ms','s'];
      check(object(value) && finite(value.value) && units.includes(value.unit));
      if (type === 'duration') check(value.value >= 0);
      return value.value + value.unit;
    }
    case 'number':
      check(finite(value));
      return String(value);
    case 'fontWeight':
      check(finite(value) && value >= 1 && value <= 1000);
      return String(value);
    case 'fontFamily': {
      const fonts = Array.isArray(value) ? value : [value];
      check(fonts.length && fonts.every(x => typeof x === 'string' && /^[a-z0-9][a-z0-9 -]*$/i.test(x)));
      return fonts.map(x => x.includes(' ') ? JSON.stringify(x) : x).join(', ');
    }
    case 'cubicBezier':
      check(Array.isArray(value) && value.length === 4 && value.every(finite) && range(value[0]) && range(value[2]));
      return 'cubic-bezier(' + value.join(', ') + ')';
    case 'color': {
      check(object(value) && value.colorSpace === 'srgb' && Array.isArray(value.components));
      check(value.components.length === 3 && value.components.every(range));
      const rgb = '#' + value.components.map(byte).join('');
      if ('hex' in value) check(typeof value.hex === 'string' && value.hex.toLowerCase() === rgb, 'hex and sRGB components disagree');
      if ('alpha' in value) check(range(value.alpha));
      return rgb + (value.alpha === undefined || value.alpha === 1 ? '' : byte(value.alpha));
    }
    case 'shadow': {
      const layers = Array.isArray(value) ? value : [value];
      check(layers.length > 0);
      return layers.map((layer,i) => {
        check(object(layer) && (!('inset' in layer) || typeof layer.inset === 'boolean'));
        const parts = ['offsetX','offsetY','blur','spread'].map(key =>
          serialize('dimension',layer[key],path + '[' + i + '].' + key));
        check(layer.blur.value >= 0);
        parts.push(serialize('color',layer.color,path + '[' + i + '].color'));
        return (layer.inset ? 'inset ' : '') + parts.join(' ');
      }).join(', ');
    }
    default:
      throw new Error(path + ' — unsupported type ' + type);
  }
}

export function compileTokens(source) {
  const tokens = new Map(), names = new Set(), values = new Map(), pending = new Set();
  function walk(node, path = '') {
    requireValue(object(node), path, 'expected a group or token');
    const leaf = Object.hasOwn(node, '$value');
    for (const key of Object.keys(node)) {
      if (key === '$description') {
        requireValue(typeof node[key] === 'string' && node[key].trim(), path, 'empty description');
      } else if (leaf) {
        requireValue(key === '$type' || key === '$value', path, 'unexpected token property ' + key);
      } else {
        requireValue(safeName.test(key), path, 'unsupported group property or key ' + key);
        walk(node[key], path ? path + '.' + key : key);
      }
    }
    if (!leaf) return;
    requireValue(path && node.$description && typeof node.$type === 'string', path, 'each token needs a name, description and type');
    requireValue(!names.has(variable(path)), path, 'ambiguous CSS variable name');
    names.add(variable(path));
    tokens.set(path,node);
  }
  walk(source);
  requireValue(tokens.size, 'source', 'no tokens found');
  function visit(path) {
    if (values.has(path)) return values.get(path);
    requireValue(!pending.has(path), path, 'cyclic alias through ' + [...pending].join(' → '));
    pending.add(path);
    const {$type:type,$value:value} = tokens.get(path);
    const match = typeof value === 'string' && value.match(/^\{([^{}]+)\}$/);
    let css, resolved;
    if (match) {
      const target = match[1];
      requireValue(tokens.has(target), path, 'unknown alias ' + target);
      requireValue(tokens.get(target).$type === type, path, 'alias type mismatch with ' + target);
      resolved = visit(target).resolved;
      css = 'var(' + variable(target) + ')';
    } else {
      css = resolved = serialize(type,value,path);
    }
    pending.delete(path);
    values.set(path,{css,resolved});
    return values.get(path);
  }
  const keys = [...tokens.keys()].sort();
  const declarations = keys.map(key => '  ' + variable(key) + ': ' + visit(key).css + ';');
  const flat = Object.fromEntries(keys.map(key => [key,visit(key).resolved]));
  return {
    'chunky.css':'/* Generated from chunky.tokens.json by scripts/tokens.mjs */\n:root {\n' + declarations.join('\n') + '\n}\n',
    'resolved.json':JSON.stringify(flat,null,2) + '\n'
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--check')) throw new Error('Usage: node scripts/tokens.mjs [--check]');
  const check = args.includes('--check');
  const data = JSON.parse(readFileSync(new URL('chunky.tokens.json',dir),'utf8'));
  for (const [name,text] of Object.entries(compileTokens(data))) {
    const url = new URL(name,dir);
    if (check) {
      requireValue(readFileSync(url,'utf8') === text,name,'stale output. Run node scripts/tokens.mjs');
    } else writeFileSync(url,text);
  }
  console.log(check ? 'Token outputs match source.' : 'Built tokens/chunky.css and tokens/resolved.json.');
}
