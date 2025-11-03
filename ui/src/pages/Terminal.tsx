import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { Input } from '../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'

export function Terminal() {
  const [command, setCommand] = useState('')
  const [history, setHistory] = useState<string[]>([
  ])

  const executeCommand = () => {
    if (!command.trim()) return
    
    setHistory([...history, `$ ${command}`, `[INFO] Command executed: ${command}`])
    setCommand('')
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-white mb-2">Terminal</h1>
          <p className="text-white/60">Remote server management via SSH</p>
        </div>

        <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="mb-4">
            <Select defaultValue="node1">
              <SelectTrigger className="w-64 bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-black/90 border-white/10">
              </SelectContent>
            </Select>
          </div>

          <div className="backdrop-blur-sm bg-black/60 border border-white/10 rounded-xl p-4">
            <div className="h-96 overflow-y-auto mb-4 font-mono text-sm space-y-1">
              {history.map((line, i) => (
                <div key={i} className={`${line.startsWith('$') ? 'text-[var(--theme-color)]' : 'text-white/80'}`}>
                  {line}
                </div>
              ))}
            </div>
            
            <div className="flex gap-2">
              <span className="text-[var(--theme-color)] font-mono">$</span>
              <Input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && executeCommand()}
                placeholder="Enter command..."
                className="flex-1 bg-transparent border-none text-white font-mono focus:outline-none focus:ring-0"
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
