// The DSH loader expects one browser factory and one host module, with no bundler runtime.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
const root=new URL('.',import.meta.url)
const read=path=>readFileSync(new URL(path,root),'utf8')
const check=process.argv.includes('--check')
for(const [output,parts] of Object.entries(JSON.parse(read('src/parts.json')))) {
  const body=parts.map(read).join('')
  const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:body,encoding:'utf8'})
  if(result.status!==0) throw Error(result.stderr)
  if(check && read(output)!==body) throw Error(output+' is stale; run npm run build')
  if(!check) writeFileSync(fileURLToPath(new URL(output,root)),body)
}
