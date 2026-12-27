import type { Work } from '../data/books'
import { casualEditions } from '../data/casual'
import { bookMinutes } from '../data/minutes'

// 巻に分けた作品は、全部の巻を足した時間
export const workMinutes = (work: Work): number => work.volumes.reduce((sum, { id }) => sum + bookMinutes[id], 0)

export const hasCasual = (work: Work): boolean => work.volumes.some(({ id }) => casualEditions[id])
