import { streetBySlug, streetName } from './streets'

interface CollectionNote {
  slug: string
  aliases: string[]
  recentCredit: { name: string; href: string; licence: string; licenceUrl: string }
}

export const collection: CollectionNote[] = [
  {
    slug: 'jalan-tun-razak',
    aliases: ['Circular Road'],
    recentCredit: { name: 'Azreey', href: 'https://commons.wikimedia.org/wiki/File:KL_-_Jalan_Tun_Razak.jpg', licence: 'CC BY-SA 3.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  },
  {
    slug: 'jalan-p-ramlee',
    aliases: ['Parry Road'],
    recentCredit: { name: 'BujangLapok05', href: 'https://commons.wikimedia.org/wiki/File:Jalan_P._Ramlee,_Kuala_Lumpur_(2).jpg', licence: 'Public domain', licenceUrl: 'https://commons.wikimedia.org/wiki/File:Jalan_P._Ramlee,_Kuala_Lumpur_(2).jpg#Licensing' },
  },
  {
    slug: 'jalan-sybil-kathigasu',
    aliases: ['Fair Park', 'Papan', 'Station Road', 'Jalan Stesen', 'Perak'],
    recentCredit: { name: 'Mzdannial', href: 'https://commons.wikimedia.org/wiki/File:Sybil_Kathigasu_House_03.jpg', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  },
]

const normalize = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function searchCollection(query: string) {
  const terms = normalize(query).split(/\s+/)
  return collection.filter(entry => {
    const street = streetBySlug(entry.slug)!
    const names = normalize([streetName(street), street.oldName, street.city ?? 'KL Kuala Lumpur', ...entry.aliases].join(' '))
    return terms.every(term => names.includes(term))
  })
}
