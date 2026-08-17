/**
 * URL do ícone oficial do Digimon, hotlinkado direto do grindosaur.com (fonte
 * dos dados). Não baixamos/versionamos as imagens no repositório.
 */
export function getDigimonImageUrl(slug: string): string {
  return `https://www.grindosaur.com/img/games/digimon-story-time-stranger/icons/${slug}-icon.png`
}
