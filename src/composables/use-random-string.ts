export type GenerateMode = 'custom' | 'base64' | 'hex' | 'uuid'

export interface CustomOptions {
  length: number
  uppercase: boolean
  lowercase: boolean
  digits: boolean
  special: boolean
}

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  special: '!@#$%^&*()_+-=[]{}|;:,.<>?',
}

function getRandomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count)
  crypto.getRandomValues(bytes)
  return bytes
}

function randomFromCharset(charset: string, length: number): string {
  const bytes = getRandomBytes(length)
  let result = ''
  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length]
  }
  return result
}

export function generateCustom(options: CustomOptions): string {
  let charset = ''
  if (options.uppercase) charset += CHARSETS.uppercase
  if (options.lowercase) charset += CHARSETS.lowercase
  if (options.digits) charset += CHARSETS.digits
  if (options.special) charset += CHARSETS.special

  if (charset.length === 0) {
    throw new Error('At least one character set must be selected')
  }

  return randomFromCharset(charset, options.length)
}

export function generateBase64(length: number): string {
  const byteCount = Math.ceil((length * 3) / 4)
  const bytes = getRandomBytes(byteCount)
  const binary = Array.from(bytes).map((b) => String.fromCharCode(b)).join('')
  const base64 = btoa(binary)
  return base64.slice(0, length)
}

export function generateHex(length: number): string {
  const byteCount = Math.ceil(length / 2)
  const bytes = getRandomBytes(byteCount)
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex.slice(0, length)
}

export function generateUUID(): string {
  return crypto.randomUUID()
}

export function generateBatch(
  mode: GenerateMode,
  options: Record<string, unknown>,
  count: number,
): string[] {
  const results: string[] = []
  for (let i = 0; i < count; i++) {
    switch (mode) {
      case 'custom':
        results.push(generateCustom(options as unknown as CustomOptions))
        break
      case 'base64':
        results.push(generateBase64((options.length as number) || 32))
        break
      case 'hex':
        results.push(generateHex((options.length as number) || 32))
        break
      case 'uuid':
        results.push(generateUUID())
        break
    }
  }
  return results
}
