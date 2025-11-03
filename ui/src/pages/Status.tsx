import React, { useState, useEffect } from 'react'
import { Server } from 'lucide-react'

export function Status() {
  const [servers] = useState([
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black">
      {/* Pixelated background */}
      <div className="fixed inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: `
               linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent),
               linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .05) 25%, rgba(255, 255, 255, .05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .05) 75%, rgba(255, 255, 255, .05) 76%, transparent 77%, transparent)
             `,
             backgroundSize: '4px 4px',
           }}
      />

      <div className="relative max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/30 blur-xl" />
              <div className="relative w-20 h-20 bg-green-500/20 border-2 border-green-500/40 rounded-xl flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-12 h-12" style={{ imageRendering: 'pixelated' }}>
                  <rect x="4" y="4" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="4" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="12" y="4" width="4" height="4" fill="#05DF72" />
                  <rect x="16" y="4" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="4" y="8" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="16" y="8" width="4" height="4" fill="#05DF72" opacity="0.7" />
                  <rect x="4" y="12" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="12" width="8" height="4" fill="#05DF72" opacity="0.5" />
                  <rect x="16" y="12" width="4" height="4" fill="#05DF72" />
                  <rect x="8" y="16" width="8" height="4" fill="#05DF72" opacity="0.7" />
                </svg>
              </div>
            </div>
          </div>
          <h1 className="text-3xl text-white mb-3 tracking-wide" style={{ imageRendering: 'pixelated' }}>
            Server Status
          </h1>
          <p className="text-white/60">Check the status of our Minecraft servers</p>
        </div>

        {/* Servers */}
        <div className="space-y-4">
          {servers.map((server, i) => (
            <div key={i} className="backdrop-blur-xl bg-black/60 border border-white/10 rounded-xl p-6 hover:bg-black/70 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-500/20 border border-green-500/40 rounded-lg flex items-center justify-center">
                    <Server className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <h3 className="text-white mb-1">{server.name}</h3>
                    <p className="text-white/60 text-sm">{server.ip}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-white/60 text-sm mb-1">Players</p>
                    <p className="text-white">{server.players}</p>
                  </div>
                  
                  <div className={`px-4 py-2 rounded-lg border ${
                    server.status === 'online'
                      ? 'bg-green-500/10 border-green-500/30 text-green-500'
                      : 'bg-red-500/10 border-red-500/30 text-red-400'
                  }`}>
                    {server.status.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-white/40 text-sm">
            Last updated: {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}
