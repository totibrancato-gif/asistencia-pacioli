import { localRepository } from './localRepository'
import type { Repository } from './repository'

// Para pasar a una base de datos real alcanza con cambiar esta línea.
export const repo: Repository = localRepository
