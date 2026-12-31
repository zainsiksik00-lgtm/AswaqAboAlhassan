import {build} from 'vite';
import fs from 'node:fs';
import path from 'node:path';
const assets=JSON.parse(fs.readFileSync(new URL('./assets.json',import.meta.url),'utf8'));
for(const [name,data] of Object.entries(assets)){
 const file=path.join('public',name);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,Buffer.from(data,'base64'));
}
await build({configFile:false,esbuild:{tsconfigRaw:'{}'}});
