import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
const derive = promisify(scrypt)
export async function encode(password: string) {
  if (password.length < 14 || password.length > 256)
    throw Error('Длина пароля от 14 до 256 символов')
  const salt = randomBytes(24).toString('hex')
  return (
    salt + ':' + ((await derive(password, salt, 64)) as Buffer).toString('hex')
  )
}
export async function verify(password: string, encoded: string | null) {
  if (!encoded || !/^[a-f0-9]{48}:[a-f0-9]{128}$/.test(encoded)) return false
  const [salt, key] = encoded.split(':')
  return timingSafeEqual(
    (await derive(password, salt, 64)) as Buffer,
    Buffer.from(key, 'hex'),
  )
}
