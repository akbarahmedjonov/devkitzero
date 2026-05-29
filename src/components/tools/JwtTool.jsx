import { useState, useCallback } from 'react'
import { KeyRound, Clipboard, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

function b64encode(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function b64decode(str) {
  try {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=')
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

function fmt(obj) {
  return JSON.stringify(obj, null, 2)
}

const DEFAULT_HEADER = JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2)
const DEFAULT_PAYLOAD = JSON.stringify({ sub: '1234567890', name: 'John Doe', iat: Math.floor(Date.now() / 1000) }, null, 2)

function SectionCard({ label, children, onCopy, copied }) {
  return (
    <div className="rounded-lg border border-[#222] bg-[#111] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#222]">
        <span className="text-sm font-mono text-white">{label}</span>
        <button onClick={onCopy} className="flex items-center justify-center h-7 w-7 rounded text-[#666] hover:text-white hover:bg-white/5 transition-colors">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Clipboard className="h-3.5 w-3.5" />}
        </button>
      </div>
      <div className="p-4">
        <pre className="font-mono text-sm text-white/80 whitespace-pre-wrap m-0 leading-relaxed">{children}</pre>
      </div>
    </div>
  )
}

export default function JwtTool() {
  const [mode, setMode] = useState('decode')
  const [token, setToken] = useState('')
  const [decoded, setDecoded] = useState(null)
  const [decodeErr, setDecodeErr] = useState('')

  const [headerJson, setHeaderJson] = useState(DEFAULT_HEADER)
  const [payloadJson, setPayloadJson] = useState(DEFAULT_PAYLOAD)
  const [secret, setSecret] = useState('')
  const [encodedToken, setEncodedToken] = useState('')
  const [encoding, setEncoding] = useState(false)
  const [encodeErr, setEncodeErr] = useState('')

  const [copied, setCopied] = useState('')

  const handleCopy = async (text, id) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(''), 1500)
  }

  const decodeToken = useCallback((tok) => {
    setDecodeErr('')
    if (!tok.trim()) { setDecoded(null); return }
    const parts = tok.trim().split('.')
    if (parts.length !== 3) {
      setDecodeErr('Invalid JWT — expected 3 parts')
      setDecoded({ header: null, payload: null, sig: parts.slice(2).join('.') })
      return
    }
    const [h, p, s] = parts
    let header = null, payload = null, errs = []
    try {
      const raw = b64decode(h)
      if (raw === null) throw new Error('decode failed')
      header = JSON.parse(raw)
    } catch { errs.push('Header') }
    try {
      const raw = b64decode(p)
      if (raw === null) throw new Error('decode failed')
      payload = JSON.parse(raw)
    } catch { errs.push('Payload') }
    if (errs.length) setDecodeErr('Invalid ' + errs.join(' + '))
    setDecoded({ header, payload, sig: s })
  }, [])

  const handleTokenChange = (e) => {
    const val = e.target.value
    setToken(val)
    decodeToken(val)
  }

  const status = (() => {
    if (!decoded || (!decoded.header && !decoded.payload)) return null
    if (!decoded.header || !decoded.payload) return { label: 'Invalid', color: 'text-red-400 bg-red-500/10 border-red-500/30' }
    const exp = decoded.payload.exp
    if (exp) {
      return exp < Math.floor(Date.now() / 1000)
        ? { label: 'Expired', color: 'text-red-400 bg-red-500/10 border-red-500/30' }
        : { label: 'Valid', color: 'text-green-400 bg-green-500/10 border-green-500/30' }
    }
    return { label: 'Valid structure', color: 'text-green-400 bg-green-500/10 border-green-500/30' }
  })()

  const generateToken = async () => {
    setEncodeErr('')
    setEncodedToken('')
    let hObj, pObj
    try { hObj = JSON.parse(headerJson) } catch { setEncodeErr('Invalid Header JSON'); return }
    try { pObj = JSON.parse(payloadJson) } catch { setEncodeErr('Invalid Payload JSON'); return }
    if (!secret.trim()) { setEncodeErr('Secret key is required'); return }
    setEncoding(true)
    try {
      const headerB64 = b64encode(JSON.stringify(hObj))
      const payloadB64 = b64encode(JSON.stringify(pObj))
      const data = headerB64 + '.' + payloadB64
      const enc = new TextEncoder()
      const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
      const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
      setEncodedToken(data + '.' + sigB64)
    } catch (e) { setEncodeErr('Signing failed: ' + e.message) }
    setEncoding(false)
  }

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl font-mono"><KeyRound className="h-5 w-5 text-primary" /> JWT Decoder / Encoder</CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        <div className="flex gap-0 border-b border-[#222]">
          {['decode', 'encode'].map((m) => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-4 py-2.5 text-sm font-mono transition-colors relative ${
                mode === m ? 'text-white' : 'text-[#666] hover:text-white'
              }`}
            >
              {m === 'decode' ? 'Decoder' : 'Encoder'}
              {mode === m && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white" />}
            </button>
          ))}
        </div>

        {mode === 'decode' ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-mono text-[#666] mb-1.5 block">Paste JWT token</label>
              <textarea value={token} onChange={handleTokenChange}
                className="w-full h-24 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm text-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 resize-none"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." spellCheck={false}
              />
            </div>

            {status && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono border ${status.color}`}>{status.label}</span>
                {decodeErr && <span className="text-xs font-mono text-red-400">{decodeErr}</span>}
              </div>
            )}

            <SectionCard label="Header" onCopy={() => handleCopy(decoded?.header ? fmt(decoded.header) : '', 'h')} copied={copied === 'h'}>
              {decoded?.header ? fmt(decoded.header) : <span className="text-[#444]">—</span>}
            </SectionCard>

            <SectionCard label="Payload" onCopy={() => handleCopy(decoded?.payload ? fmt(decoded.payload) : '', 'p')} copied={copied === 'p'}>
              {decoded?.payload ? fmt(decoded.payload) : <span className="text-[#444]">—</span>}
            </SectionCard>

            <SectionCard label="Signature" onCopy={() => handleCopy(decoded?.sig || '', 's')} copied={copied === 's'}>
              {decoded?.sig ? decoded.sig : <span className="text-[#444]">—</span>}
            </SectionCard>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-mono text-[#666] mb-1.5 block">Header (JSON)</label>
              <textarea value={headerJson} onChange={(e) => setHeaderJson(e.target.value)}
                className="w-full h-28 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm text-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 resize-none"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="text-sm font-mono text-[#666] mb-1.5 block">Payload (JSON)</label>
              <textarea value={payloadJson} onChange={(e) => setPayloadJson(e.target.value)}
                className="w-full h-36 rounded-lg border border-[#222] bg-[#111] p-3 font-mono text-sm text-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 resize-none"
                spellCheck={false}
              />
            </div>
            <div className="max-w-xs">
              <label className="text-sm font-mono text-[#666] mb-1.5 block">Secret key</label>
              <Input type="password" value={secret} onChange={(e) => setSecret(e.target.value)}
                placeholder="your-256-bit-secret" className="font-mono bg-[#111] border-[#222] text-white placeholder-[#444]" />
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={generateToken} disabled={encoding} className="font-mono">{encoding ? 'Signing...' : 'Generate Token'}</Button>
              {encodeErr && <span className="text-xs font-mono text-red-400">{encodeErr}</span>}
            </div>
            {encodedToken && (
              <div>
                <label className="text-sm font-mono text-[#666] mb-1.5 block">Encoded JWT</label>
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center rounded-lg border border-[#222] bg-[#111] px-3 py-3 min-h-[52px] text-sm font-mono text-white overflow-auto">
                    <code className="break-all whitespace-pre-wrap leading-relaxed">{encodedToken}</code>
                  </div>
                  <Button variant="outline" size="icon" className="mt-0 shrink-0" onClick={() => handleCopy(encodedToken, 'e')}>
                    {copied === 'e' ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
