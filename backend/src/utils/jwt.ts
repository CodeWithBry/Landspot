import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET as string

export interface JwtPayload {
  userId: string,
  role: 'user' | 'agent',
  sessionId: string
}

export const signToken = (payload: JwtPayload): string =>
  jwt.sign(payload, SECRET, { expiresIn: '15m' })

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, SECRET) as JwtPayload