import React, { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Save } from 'lucide-react'

interface MOTDEditorProps {
  serverId: string
  initialMotd: string
  onSave: (motd: string) => void
}

const colorCodes: { [key: string]: string } = {
  '0': '#000000', '1': '#0000AA', '2': '#00AA00', '3': '#00AAAA',
  '4': '#AA0000', '5': '#AA00AA', '6': '#FFAA00', '7': '#AAAAAA',
  '8': '#555555', '9': '#5555FF', 'a': '#55FF55', 'b': '#55FFFF',
  'c': '#FF5555', 'd': '#FF55FF', 'e': '#FFFF55', 'f': '#FFFFFF',
}

const formatCodes: { [key: string]: string } = {
  'l': 'bold',
  'o': 'italic',
  'n': 'underline',
  'm': 'strikethrough',
  'k': 'obfuscated',
  'r': 'reset',
}

export function MOTDEditor({ serverId, initialMotd, onSave }: MOTDEditorProps) {
  const lines = initialMotd.split('\n')
  const [line1, setLine1] = useState(lines[0] || '')
  const [line2, setLine2] = useState(lines[1] || '')

  const insertCode = (code: string, lineNumber: 1 | 2) => {
    if (lineNumber === 1) {
      setLine1(line1 + `§${code}`)
    } else {
      setLine2(line2 + `§${code}`)
    }
  }

  const handleSave = () => {
    const finalMOTD = line2 ? `${line1}\n${line2}` : line1
    onSave(finalMOTD)
  }

  const renderPreview = (text: string) => {
    const parts = text.split('§')
    return (
      <div className="font-mono">
        {parts.map((part, i) => {
          if (i === 0) return <span key={i}>{part}</span>
          const code = part[0]
          const content = part.slice(1)
          const color = colorCodes[code]
          const format = formatCodes[code]
          
          let style: any = {}
          if (color) style.color = color
          if (format === 'bold') style.fontWeight = 'bold'
          if (format === 'italic') style.fontStyle = 'italic'
          if (format === 'underline') style.textDecoration = 'underline'
          if (format === 'strikethrough') style.textDecoration = 'line-through'
          
          return <span key={i} style={style}>{content}</span>
        })}
      </div>
    )
  }

  return (
    <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-xl p-6 space-y-6">
      <div>
        <h3 className="text-white mb-4">MOTD Editor</h3>
        <p className="text-white/60 text-sm">
          Customize your server's Message of the Day using Minecraft color codes (§)
        </p>
      </div>

      {/* Color Picker */}
      <div className="space-y-2">
        <Label className="text-white">Color Codes</Label>
        <div className="grid grid-cols-8 gap-2">
          {Object.entries(colorCodes).map(([code, color]) => (
            <button
              key={code}
              onClick={() => insertCode(code, 1)}
              className="w-10 h-10 rounded border border-white/20 hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
              title={`§${code}`}
            />
          ))}
        </div>
      </div>

      {/* Format Codes */}
      <div className="space-y-2">
        <Label className="text-white">Format Codes</Label>
        <div className="flex gap-2 flex-wrap">
          {Object.entries(formatCodes).map(([code, format]) => (
            <Button
              key={code}
              onClick={() => insertCode(code, 1)}
              size="sm"
              variant="outline"
              className="bg-white/5 border-white/10 hover:bg-white/10 text-white"
            >
              §{code} ({format})
            </Button>
          ))}
        </div>
      </div>

      {/* Line Inputs */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-white">Line 1</Label>
          <Input
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            className="bg-white/5 border-white/10 text-white font-mono"
            placeholder="§aWelcome to §b§lMy Server"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white">Line 2 (Optional)</Label>
          <Input
            value={line2}
            onChange={(e) => setLine2(e.target.value)}
            className="bg-white/5 border-white/10 text-white font-mono"
            placeholder="§7Join us for fun!"
          />
        </div>
      </div>

      {/* Preview */}
      <div className="space-y-2">
        <Label className="text-white">Preview</Label>
        <div className="p-4 bg-black/60 rounded-lg border border-white/10">
          {renderPreview(line1)}
          {line2 && <div className="mt-1">{renderPreview(line2)}</div>}
        </div>
      </div>

      {/* Save Button */}
      <Button
        onClick={handleSave}
        className="bg-[var(--theme-color)] hover:bg-[var(--theme-color)]/80 text-black"
      >
        <Save className="w-4 h-4 mr-2" />
        Save MOTD
      </Button>
    </div>
  )
}
