import crypto, { BinaryLike } from "crypto"

export function createHashCode (bytesSize: number, state?: BinaryLike | null) {
    const s: string = crypto.randomBytes(bytesSize).toString('hex');
    const stateHash = crypto
                .createHash('sha256')
                .update(state ?? s)
                .digest('hex');
    return [state ?? s, stateHash]
}