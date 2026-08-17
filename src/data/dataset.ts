import digimonsData from './digimons.json'
import type { DigimonDataset } from '../lib/buildEvolutionTree'

// O JSON importado não preserva os tipos literais do union EvolutionEdge
// (vem como `evolvesFrom: { type: string, ... }[]`), então o cast direto para
// DigimonDataset não tem overlap estrutural suficiente para o TS — passar por
// `unknown` primeiro é o padrão correto aqui (o formato é garantido pelo
// scraper, não há validação de shape em runtime).
export const dataset = digimonsData as unknown as DigimonDataset
