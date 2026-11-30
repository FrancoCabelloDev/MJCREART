import type { Company } from '../../payload-types'
import type { PublicImage } from '../catalog/publicProduct'

export type PublicCompany = Omit<Company, 'id' | 'logo' | 'heroImage' | 'legacyImported' | 'createdAt' | 'updatedAt'> & { logo: PublicImage | null; heroImage: PublicImage | null }
export type PublicService = { slug: string; name: string; description: string; whatsappMessage: string | null; image: PublicImage | null }
export const whatsappHref = (number: string, message?: string) => `https://wa.me/${number}` + (message ? `?text=${encodeURIComponent(message)}` : '')
export const whatsappLabel = (number: string) => /^51\d{9}$/.test(number) ? `+${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5, 8)} ${number.slice(8)}` : `+${number}`
