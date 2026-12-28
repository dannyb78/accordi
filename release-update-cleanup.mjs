// PK13: cleanup esclusivamente dei worktree temporanei della prova.
// Una contesa transitoria (es. Windows/OneDrive) non deve impedire
// la rimozione degli altri worktree né mascherare errori del collaudo.
import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'

export async function cleanupWorktrees(tmp, worktrees, remove, wait=delay) {
  const root=path.resolve(tmp), failures=[]
  const paths=worktrees.map(cwd=>path.resolve(cwd))
  for(const cwd of paths) {
    if(path.dirname(cwd)!==root || !/^app-(A|B|A-rollback)$/.test(path.basename(cwd)))
      throw Error('Worktree PK13 fuori perimetro: '+cwd)
  }
  for(const cwd of paths.reverse()){
    for(let attempt=0;attempt<5;attempt++){
      try {
        // Non seguire mai il junction verso node_modules del checkout.
        const link=path.join(cwd,'node_modules')
        let stat
        try {stat=fs.lstatSync(link)} catch(error){if(error.code!=='ENOENT')throw error}
        if(stat) {
          if(!stat.isSymbolicLink())throw Error('node_modules non è un junction: '+link)
          fs.unlinkSync(link)
        }
        remove(cwd)
        break
      } catch(error) {
        if(attempt===4)failures.push(new Error('Worktree PK13 non rimosso: '+cwd,{cause:error}))
        else await wait(250*(attempt+1))
      }
    }
  }
  if(failures.length)throw new AggregateError(failures,'Cleanup PK13 incompleto; directory conservata: '+root)
  fs.rmSync(root,{recursive:true,force:true,maxRetries:4,retryDelay:250})
}
