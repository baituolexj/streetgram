// Peta markers and Street View cameras are independent. Verify outdoor coverage on the named road.
import { data, type Text } from './episodes'
import type { TokohId } from './tokoh'

export interface StreetView {
  lat: number
  lng: number
  heading?: number
  pitch?: number
  fov?: number
}

export interface OldPhoto {
  src: string
  credit: string
  licence: string
  year: string
  caption: Text
  href: string
  licenceUrl: string
}

export interface LatLng {
  lat: number
  lng: number
}

export interface Street {
  slug: string
  plate: string
  /** Road type on the sign when it is not "Jalan", e.g. "Lebuhraya". */
  kind?: string
  /** Town for map searches. Defaults to Kuala Lumpur. */
  city?: string
  /** Map marker on /jalan, a point on the street from OpenStreetMap. */
  pin: LatLng
  tokoh?: TokohId
  line?: Text
  oldName?: string
  renamed?: string
  // Marked when the rename year still needs checking.
  renamedUnverified?: boolean
  view?: StreetView
  old?: OldPhoto
  near: string[]
  soon?: boolean
}

export const streets: Street[] = [
  {
    slug: 'jalan-yap-ah-loy',
    pin: { lat: 3.14689, lng: 101.6969 },
    plate: 'YAP AH LOY',
    tokoh: 'yap',
    line: {
      ms: 'Kapitan Cina ketiga Kuala Lumpur, 1868',
      en: 'Third Kapitan Cina of Kuala Lumpur, from 1868, who helped rebuild the town after fire and floods.',
    },
    view: { lat: 3.14689, lng: 101.6969 },
    old: {
      src: '/img/old-yap-1884.jpg',
      caption: { ms: 'Panorama Kuala Lumpur', en: 'Kuala Lumpur panorama' },
      credit: 'G.R. Lambert & Co.',
      licence: 'Public domain',
      licenceUrl: 'https://commons.wikimedia.org/wiki/File:Panorama_of_Kuala_Lumpur_ca._1884.jpg#Licensing',
      year: 'c. 1884',
      href: 'https://commons.wikimedia.org/wiki/File:Panorama_of_Kuala_Lumpur_ca._1884.jpg',
    },
    near: ['jalan-tun-h-s-lee'],
  },
  {
    slug: 'jalan-p-ramlee',
    pin: { lat: 3.1525, lng: 101.7069 },
    plate: 'P. RAMLEE',
    tokoh: 'ramlee',
    line: {
      ms: 'Seniman Agung. Dahulu jalan ini dikenali sebagai Jalan Parry.',
      en: 'Seniman Agung (Great Artist). This street used to be Jalan Parry.',
    },
    oldName: 'JALAN PARRY',
    view: { lat: 3.15528, lng: 101.70882 },
    old: {
      src: '/img/ramlee-sign.jpg',
      year: '2008',
      caption: { ms: 'Papan tanda Jalan P. Ramlee, Kuala Lumpur', en: 'Jalan P. Ramlee street sign, Kuala Lumpur' },
      credit: 'Victor Pogadaev',
      href: 'https://commons.wikimedia.org/wiki/File:Jl_P.Ramlee.jpg',
      licence: 'CC0 1.0',
      licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    near: ['jalan-saloma', 'jalan-raja-chulan', 'jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-razak',
    pin: { lat: 3.1577, lng: 101.72117 },
    plate: 'TUN RAZAK',
    tokoh: 'razak',
    line: {
      ms: 'Perdana Menteri Malaysia kedua, dikenali sebagai Bapa Pembangunan. Dahulu Jalan Pekeliling.',
      en: 'Malaysia’s second Prime Minister, known as the Father of Development. Formerly Jalan Pekeliling.',
    },
    oldName: 'JALAN PEKELILING',
    view: { lat: 3.16376, lng: 101.71628 },
    old: {
      src: '/img/old-razak-2004.jpg',
      year: '2004',
      caption: { ms: 'Persimpangan Jalan Ampang dan Jalan Tun Razak', en: 'The junction of Jalan Ampang and Jalan Tun Razak' },
      credit: 'Azreey',
      href: 'https://commons.wikimedia.org/wiki/File:JalanAmpang-JalanTunRazak.JPG',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: ['jalan-p-ramlee'],
  },
  {
    slug: 'jalan-chan-sow-lin',
    pin: { lat: 3.1283, lng: 101.7153 },
    plate: 'CHAN SOW LIN',
    tokoh: 'chan',
    line: {
      ms: 'Pembuka kilang besi Chop Mee Lee. Jalan ini kini terkenal dengan bengkel besi.',
      en: 'Founder of the Chop Mee Lee ironworks. The street is now known for its iron workshops.',
    },
    view: { lat: 3.12351, lng: 101.71320 },
    old: {
      src: '/img/old-chan-2007.jpg',
      year: '2007',
      caption: { ms: 'Bahagian luar Stesen LRT Chan Sow Lin, Kuala Lumpur', en: 'Exterior of Chan Sow Lin LRT station, Kuala Lumpur' },
      credit: 'Two hundred percent',
      href: 'https://commons.wikimedia.org/wiki/File:Chan_Sow_Lin_station_(Star_Line)_(exterior),_Kuala_Lumpur.jpg',
      licence: 'CC BY-SA 2.5',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/',
    },
    near: ['jalan-tun-razak'],
  },
  {
    slug: 'jalan-tun-sambanthan',
    pin: { lat: 3.1305, lng: 101.6862 },
    plate: 'TUN SAMBANTHAN',
    tokoh: 'sambanthan',
    line: {
      ms: 'Pengasas bersama koperasi tanah pekerja ladang. Dahulu Jalan Brickfields.',
      en: 'Co-founder of a land cooperative for plantation workers. Formerly Jalan Brickfields.',
    },
    oldName: 'JALAN BRICKFIELDS',
    view: { lat: 3.13397, lng: 101.68881 },
    old: {
      src: '/img/old-sambanthan-2013.jpg',
      year: '2013',
      caption: { ms: 'Jalan Tun Sambanthan di Little India, Brickfields', en: 'Jalan Tun Sambanthan in Little India, Brickfields' },
      credit: 'Yun Huang Yong',
      href: 'https://commons.wikimedia.org/wiki/File:Little_India,_Brickfields,_Kuala_Lumpur.jpg',
      licence: 'CC BY 2.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-wu-lien-teh',
    city: 'Ipoh',
    pin: { lat: 4.6114, lng: 101.1205 },
    plate: 'WU LIEN TEH',
    tokoh: 'wu',
    line: {
      ms: 'Doktor wabak dari Pulau Pinang, di Ipoh. Papan tandanya pernah dilaporkan dieja Wu Lean Teh.',
      en: 'Plague doctor from Penang, remembered in Ipoh. The street sign was once reported to spell the name Wu Lean Teh.',
    },
    view: { lat: 4.61118, lng: 101.11996 },
    old: {
      src: '/img/old-wu-ca1928.jpg',
      year: 'c. 1928',
      caption: { ms: 'Dr Wu Lien-teh bersama dua orang lain di Tanjung Priok, Batavia (kini Jakarta)', en: 'Dr Wu Lien-teh with two others in Tanjung Priok, Batavia (now Jakarta)' },
      credit: 'Collectie Wereldmuseum · TM 60010953',
      href: 'https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Groepsfoto_van_de_heren_Jan_van_L._dr._Wu_Lien_Teh_en_professor_De_Langen_Tandjong_Priok_Batavia._TMnr_60010953.jpg',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-leftenan-adnan',
    city: 'Seremban',
    pin: { lat: 2.7245, lng: 101.9405 },
    plate: 'LEFTENAN ADNAN',
    tokoh: 'adnan',
    line: {
      ms: 'Pegawai Rejimen Melayu dari Kajang. Dahulu Locke Road, Seremban.',
      en: 'Malay Regiment officer from Kajang. Formerly Locke Road, Seremban.',
    },
    oldName: 'LOCKE ROAD',
    view: { lat: 2.72979, lng: 101.94186 },
    old: {
      src: '/img/old-adnan-ca1910.jpg',
      year: 'c. 1910',
      caption: { ms: 'Panorama bandar Seremban', en: 'Panorama of Seremban' },
      credit: 'C. J. Kleingrothe · KITLV 79932',
      href: 'https://commons.wikimedia.org/wiki/File:KITLV_-_79932_-_Kleingrothe,_C.J._-_Medan_-_Seremban_-_circa_1910.tif',
      licence: 'Public Domain Mark',
      licenceUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-munshi-abdullah',
    city: 'Melaka',
    pin: { lat: 2.1990, lng: 102.2480 },
    plate: 'MUNSHI ABDULLAH',
    tokoh: 'munshi',
    line: {
      ms: 'Guru bahasa dan penulis Hikayat Abdullah, dari Melaka.',
      en: 'Language teacher and author of the Hikayat Abdullah, from Melaka.',
    },
    view: { lat: 2.20021, lng: 102.25143 },
    old: {
      src: '/img/old-munshi-1985.jpg',
      year: '1985',
      caption: { ms: 'Sungai Melaka dari Jambatan Chan Koon Cheng. Hotel Emperor di Jalan Munshi Abdullah kelihatan di sebelah kanan.', en: 'Melaka River from Chan Koon Cheng Bridge. The Emperor Hotel on Jalan Munshi Abdullah is visible on the right.' },
      credit: 'Spielvogel',
      href: 'https://commons.wikimedia.org/wiki/File:1985_Melaka_river._Spielvogel_archive.jpg',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: ['jalan-tun-tan-cheng-lock'],
  },
  {
    slug: 'lebuhraya-tun-dr-lim-chong-eu',
    city: 'Pulau Pinang',
    pin: { lat: 5.3820, lng: 100.3270 },
    plate: 'TUN DR LIM CHONG EU',
    kind: 'Lebuhraya',
    tokoh: 'lim',
    line: {
      ms: 'Ketua Menteri Pulau Pinang. Lebuh raya ini melalui zon perindustrian Bayan Lepas.',
      en: 'Chief Minister of Penang. The expressway runs through the Bayan Lepas industrial zone.',
    },
    view: { lat: 5.34803, lng: 100.30957 },
    old: {
      src: '/img/old-lim-2020.jpg',
      year: '2020',
      caption: { ms: 'Lebuhraya Tun Dr Lim Chong Eu berhampiran Queensbay Mall', en: 'Tun Dr Lim Chong Eu Expressway near Queensbay Mall' },
      credit: 'Wenjay Tew',
      href: 'https://commons.wikimedia.org/wiki/File:MCO_covid19_Penang_Malaysia_(49687038551).jpg',
      licence: 'CC BY-SA 2.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    },
    near: ['persiaran-karpal-singh'],
  },
  {
    slug: 'jalan-sybil-kathigasu',
    city: 'Ipoh',
    pin: { lat: 4.6076, lng: 101.0950 },
    plate: 'SYBIL KATHIGASU',
    tokoh: 'sybil',
    line: {
      ms: 'Jururawat dan bidan yang merawat orang miskin di Papan, Perak.',
      en: 'Nurse and midwife who treated the poor in Papan, Perak.',
    },
    view: { lat: 4.60766, lng: 101.09494 },
    old: {
      src: '/img/old-sybil-ca1910.jpg',
      year: 'c. 1910',
      caption: { ms: 'Jalan Stesen (Station Road), Ipoh', en: 'Station Road, Ipoh' },
      credit: 'C. J. Kleingrothe · KITLV 79987',
      href: 'https://commons.wikimedia.org/wiki/File:KITLV_-_79987_-_Kleingrothe,_C.J._-_Medan_-_Station_Road_at_Ipoh,_Malaysia_-_circa_1910.tif',
      licence: 'Public Domain Mark',
      licenceUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-saloma',
    pin: { lat: 3.15980, lng: 101.70971 },
    plate: 'SALOMA',
    tokoh: 'saloma',
    line: {
      ms: 'Biduanita Negara yang pertama. Pintasan Saloma berakhir di jalan ini.',
      en: 'The first Biduanita Negara (National Songstress). The Saloma Link bridge ends on this street.',
    },
    view: { lat: 3.16024, lng: 101.70948 },
    old: {
      src: '/img/old-saloma-2007.jpg',
      year: '2007',
      caption: { ms: 'Saloma Bistro, Kuala Lumpur', en: 'Saloma Bistro, Kuala Lumpur' },
      credit: 'Farhan',
      href: 'https://commons.wikimedia.org/wiki/File:Saloma_Bistro.jpg',
      licence: 'CC BY 2.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/2.0/',
    },
    near: ['jalan-p-ramlee', 'jalan-chow-kit'],
  },
  {
    slug: 'jalan-chow-kit',
    pin: { lat: 3.16642, lng: 101.69714 },
    plate: 'CHOW KIT',
    tokoh: 'loke',
    line: {
      ms: 'Saudagar dari Pulau Pinang yang merayu bantuan untuk wad pesakit miskin.',
      en: 'Merchant from Penang who appealed for help for a ward for poor patients.',
    },
    view: { lat: 3.16646, lng: 101.69692 },
    old: {
      src: '/img/old-loke-1908.jpg',
      year: 'c. 1908',
      caption: { ms: 'Kedai utama Chow Kit & Co., Kuala Lumpur', en: 'Chow Kit & Co. main store, Kuala Lumpur' },
      credit: 'Twentieth Century Impressions of British Malaya',
      href: 'https://commons.wikimedia.org/wiki/File:Chow_Kit_%26_Co._Main_premises,_Kuala_Lumpur.png',
      licence: 'Public domain',
      licenceUrl: 'https://commons.wikimedia.org/wiki/File:Chow_Kit_%26_Co._Main_premises,_Kuala_Lumpur.png#Licensing',
    },
    near: ['jalan-saloma', 'jalan-tun-razak'],
  },
  {
    slug: 'jalan-sudirman',
    city: 'Temerloh',
    pin: { lat: 3.44909, lng: 102.41521 },
    plate: 'SUDIRMAN',
    tokoh: 'sudirman',
    line: {
      ms: 'Penyanyi kelahiran Temerloh yang mengadakan konsert percuma di Chow Kit.',
      en: 'Temerloh-born singer who gave a free concert in Chow Kit.',
    },
    view: { lat: 3.44909, lng: 102.41521 },
    old: {
      src: '/img/old-sudirman-2007.jpg',
      year: '2007',
      caption: { ms: 'Jambatan lama Temerloh', en: 'The old Temerloh bridge' },
      credit: 'Tabdulla',
      href: 'https://commons.wikimedia.org/wiki/File:Old_Temerloh_bridge_damaged_in_1972_flood.JPG',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-datuk-ajibah-abol',
    city: 'Kuching',
    pin: { lat: 1.55767, lng: 110.339 },
    plate: 'DATUK AJIBAH ABOL',
    tokoh: 'ajibah',
    line: {
      ms: 'Guru yang membuka tadika percuma di bawah rumahnya di Kuching.',
      en: 'Teacher who opened a free kindergarten under her house in Kuching.',
    },
    view: { lat: 1.55767, lng: 110.339 },
    old: {
      src: '/img/old-ajibah-1931.jpg',
      year: '1931',
      caption: { ms: 'Masjid lama Kuching, dengan perancah di bumbungnya', en: 'The old Kuching mosque, with scaffolding on its roof' },
      credit: 'The National Archives UK · CO 1069-549-53',
      href: 'https://commons.wikimedia.org/wiki/File:Kuching_city_mosque_1931.jpg',
      licence: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    near: [],
  },
  {
    slug: 'persiaran-mokhtar-dahari',
    city: 'Shah Alam',
    pin: { lat: 3.14128, lng: 101.48542 },
    plate: 'MOKHTAR DAHARI',
    kind: 'Persiaran',
    tokoh: 'mokhtar',
    line: {
      ms: 'Penyerang Selangor dan Malaysia yang digelar Supermokh.',
      en: 'Selangor and Malaysia striker nicknamed Supermokh.',
    },
    oldName: 'LEBUHRAYA SHAH ALAM–BATU ARANG',
    view: { lat: 3.14128, lng: 101.48542 },
    old: {
      src: '/img/old-mokhtar-2007.jpg',
      year: '2007',
      caption: { ms: 'Stadium Merdeka di Kuala Lumpur, tempat Malaysia menewaskan Arsenal', en: 'Stadium Merdeka in Kuala Lumpur, where Malaysia beat Arsenal' },
      credit: 'Malaysian1966',
      href: 'https://commons.wikimedia.org/wiki/File:Stadium_Merdeka_Complete.jpg',
      licence: 'Public domain',
      licenceUrl: 'https://commons.wikimedia.org/wiki/File:Stadium_Merdeka_Complete.jpg#Licensing',
    },
    near: [],
  },
  {
    slug: 'jalan-tun-tan-cheng-lock',
    city: 'Melaka',
    pin: { lat: 2.19537, lng: 102.24649 },
    plate: 'TUN TAN CHENG LOCK',
    tokoh: 'tcl',
    line: {
      ms: 'Presiden pertama MCA, yang pernah tinggal di jalan ini di Melaka.',
      en: 'First president of the MCA, who once lived on this street in Melaka.',
    },
    oldName: 'HEEREN STREET',
    view: { lat: 2.19537, lng: 102.24649 },
    old: {
      src: '/img/old-tcl-1905.jpg',
      year: 'c. 1905',
      caption: { ms: 'Jambatan pejalan kaki di bandar Melaka, dengan Gereja St Francis Xavier di belakang', en: 'A footbridge in Melaka town, with St Francis Xavier’s Church behind' },
      credit: 'C. J. Kleingrothe · KITLV 101101',
      href: 'https://commons.wikimedia.org/wiki/File:KITLV_-_101101_-_Kleingrothe,_C.J._-_Medan_-_Footbridge_at_Malaka_and_in_the_background_the_St._Francis_Xavier%27s_Church_-_circa_1905.tif',
      licence: 'Public domain',
      licenceUrl: 'https://commons.wikimedia.org/wiki/File:KITLV_-_101101_-_Kleingrothe,_C.J._-_Medan_-_Footbridge_at_Malaka_and_in_the_background_the_St._Francis_Xavier%27s_Church_-_circa_1905.tif#Licensing',
    },
    near: ['jalan-munshi-abdullah'],
  },
  {
    slug: 'jalan-raja-chulan',
    pin: { lat: 3.1499, lng: 101.71355 },
    plate: 'RAJA CHULAN',
    tokoh: 'chulan',
    line: {
      ms: 'Raja di Hilir Perak yang membela orang Melayu dan orang miskin.',
      en: 'A Perak royal who spoke up for Malays and for the poor.',
    },
    oldName: 'WELD ROAD',
    renamed: '1982',
    view: { lat: 3.1499, lng: 101.71355 },
    old: {
      src: '/img/old-chulan-1906.jpg',
      year: '1906',
      caption: { ms: 'Raja Chulan (kiri) dan Sultan Idris di Parlimen, London. Gambar dari buku terbitan 1906', en: 'Raja Chulan (left) and Sultan Idris at Parliament, London. From a book published in 1906' },
      credit: 'Sir Benjamin Stone',
      href: 'https://commons.wikimedia.org/wiki/File:Sir_Benjamin_Stone%27s_pictures;_records_of_national_life_and_history_reproduced_from_the_collection_of_photographs_made_by_Sir_Benjamin_Stone,_M.P_(1906)_(14592056410).jpg',
      licence: 'Public domain',
      licenceUrl: 'https://commons.wikimedia.org/wiki/File:Sir_Benjamin_Stone%27s_pictures;_records_of_national_life_and_history_reproduced_from_the_collection_of_photographs_made_by_Sir_Benjamin_Stone,_M.P_(1906)_(14592056410).jpg#Licensing',
    },
    near: ['jalan-p-ramlee', 'jalan-saloma'],
  },
  {
    slug: 'persiaran-karpal-singh',
    city: 'Pulau Pinang',
    pin: { lat: 5.39934, lng: 100.32964 },
    plate: 'KARPAL SINGH',
    kind: 'Persiaran',
    tokoh: 'karpal',
    line: {
      ms: 'Peguam dan ahli Parlimen yang digelar Harimau Jelutong. Juga dipanggil Karpal Singh Drive.',
      en: 'Lawyer and MP known as the Tiger of Jelutong. This seafront road is also called Karpal Singh Drive.',
    },
    oldName: 'IJM PROMENADE',
    renamed: '2014',
    view: { lat: 5.3974, lng: 100.32936 },
    old: {
      src: '/img/old-karpal-2014.jpg',
      year: '2014',
      caption: { ms: 'Papan tanda Persiaran Karpal Singh 2 pada September 2014, dengan nama lama Lebuh Sungai Pinang 5', en: 'Persiaran Karpal Singh 2 sign in September 2014, with the old name Lebuh Sungai Pinang 5' },
      credit: 'Visnu92',
      href: 'https://commons.wikimedia.org/wiki/File:Persiarankarpal1.JPG',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: ['lebuhraya-tun-dr-lim-chong-eu'],
  },
  {
    slug: 'jalan-tun-fuad-stephens',
    city: 'Kota Kinabalu',
    pin: { lat: 5.97728, lng: 116.0693 },
    plate: 'TUN FUAD STEPHENS',
    tokoh: 'fuad',
    line: {
      ms: 'Pengasas Sabah Times dan Ketua Menteri Sabah yang pertama, dahulu dikenali sebagai Donald Stephens.',
      en: 'Founder of the Sabah Times and Sabah’s first Chief Minister, earlier known as Donald Stephens.',
    },
    view: { lat: 5.97728, lng: 116.0693 },
    old: {
      src: '/img/old-fuad-2009.jpg',
      year: '2009',
      caption: { ms: 'Jalan Tun Fuad Stephens di tepi laut', en: 'Jalan Tun Fuad Stephens beside the sea' },
      credit: 'Stefan Fussan',
      href: 'https://commons.wikimedia.org/wiki/File:Kota_Kinabalu_Jl_Tun_Fuad_Stephens_0001.jpg',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: [],
  },
  {
    slug: 'persiaran-zaaba',
    pin: { lat: 3.14541, lng: 101.62584 },
    plate: 'ZAABA',
    kind: 'Persiaran',
    tokoh: 'zaba',
    line: {
      ms: 'Pendeta Zainal Abidin Ahmad, ahli bahasa Melayu dengan nama pena Za’ba.',
      en: 'Zainal Abidin Ahmad, the Malay language scholar with the pen name Za’ba.',
    },
    view: { lat: 3.14559, lng: 101.6256 },
    old: {
      src: '/img/old-zaba-2005.jpg',
      year: '2005',
      caption: { ms: 'Stesen lama Tanjung Malim, di pekan tempat Za’ba bekerja', en: 'The old station in Tanjung Malim, the town where Za’ba worked' },
      credit: 'Slleong',
      href: 'https://commons.wikimedia.org/wiki/File:Old_Tanjung_Malim_2.jpg',
      licence: 'CC0 1.0',
      licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    near: [],
  },
  {
    slug: 'jalan-tun-h-s-lee',
    pin: { lat: 3.14475, lng: 101.69665 },
    plate: 'TUN H. S. LEE',
    oldName: 'HIGH STREET',
    tokoh: 'hslee',
    line: {
      ms: 'Menteri Kewangan pertama Tanah Melayu.',
      en: 'Malaya’s first Finance Minister.',
    },
    view: { lat: 3.14475, lng: 101.69665 },
    old: {
      src: '/img/old-hslee-2007.jpg',
      year: '2007',
      caption: { ms: 'Jalan Tun H. S. Lee berhampiran Jalan Sultan, memandang ke utara', en: 'Jalan Tun H. S. Lee near Jalan Sultan, looking north' },
      credit: 'Two hundred percent',
      href: 'https://commons.wikimedia.org/wiki/File:Jalan_Tun_H_S_Lee_(High_Street)_(between_Jalan_Sultan_and_Lorong_Bandar_20,_21),_central_Kuala_Lumpur.jpg',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: ['jalan-yap-ah-loy'],
  },
  {
    slug: 'jalan-foss',
    pin: { lat: 3.13075, lng: 101.71288 },
    plate: 'FOSS',
    tokoh: 'foss',
    line: {
      ms: 'Guru besar Pudu English School, 1926 hingga 1942.',
      en: 'Headmistress of Pudu English School, 1926 to 1942.',
    },
    view: { lat: 3.13075, lng: 101.71288 },
    old: {
      src: '/img/old-foss-2007.jpg',
      year: '2007',
      caption: { ms: 'Rumah kedai di Jalan Pudu. Pudu English School dahulu menumpang di rumah kedai di jalan ini', en: 'Shophouses on Jalan Pudu. Pudu English School was once in a shophouse on this road' },
      credit: 'Two hundred percent',
      href: 'https://commons.wikimedia.org/wiki/File:381-383,_Jalan_Pudu,_Pudu,_Kuala_Lumpur.jpg',
      licence: 'CC BY-SA 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    near: ['jalan-chan-sow-lin'],
  },
]

export const streetBySlug = (s: string) => streets.find((x) => x.slug === s)

export const titleCase = (plate: string, kind = 'Jalan') =>
  kind + ' ' + plate.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase())

/** Full road name, e.g. "Jalan Yap Ah Loy" or "Lebuhraya Tun Dr Lim Chong Eu". */
export const streetName = (s: Pick<Street, 'plate' | 'kind'>) => titleCase(s.plate, s.kind)

function camera(v: StreetView) {
  return {
    ...(v.heading != null && { heading: String(v.heading) }),
    ...(v.pitch != null && { pitch: String(v.pitch) }),
    ...(v.fov != null && { fov: String(v.fov) }),
  }
}

export function streetViewEmbed(v: StreetView, key: string): string {
  const q = new URLSearchParams({ key, location: `${v.lat},${v.lng}`, source: 'outdoor', ...camera(v) })
  return `https://www.google.com/maps/embed/v1/streetview?${q}`
}

// The separate map action must stay usable even when Google has no imagery.
export function locationLink(s: Street): string {
  const v = s.view ?? s.pin
  const q = new URLSearchParams({ api: '1', query: `${v.lat},${v.lng}` })
  return `https://www.google.com/maps/search/?${q}`
}

export function mapsLink(s: Street): string {
  const v = s.view ?? s.pin
  const q = new URLSearchParams({ api: '1', map_action: 'pano', viewpoint: `${v.lat},${v.lng}`, ...camera(v) })
  return `https://www.google.com/maps/@?${q}`
}

interface StreetStory {
  photo: `/img/street-${string}.jpg` | '/img/ipoh.jpg'
  caption: Text
  title: string
  note: Text
  source: { site: string; href: string }
}

export function coverPhoto(story: StreetStory) {
  return story.photo.replace('/img/street-', '/img/wide/street-')
}

function episodeNote(id: TokohId, clue: 0 | 1 | 2, site: string) {
  const episode = data.episodes.find(e => e.id === id)!
  return { note: episode.clues[clue], source: episode.sources.find(s => s.site === site)! }
}

// Only documented photographs belong here. Context photos are labelled separately from road views.
export const streetStories: Record<TokohId, StreetStory> = {
  yap: {
    photo: '/img/street-yap.jpg',
    caption: { ms: 'Simpang Jalan Yap Ah Loy · 2007', en: 'Jalan Yap Ah Loy junction · 2007' },
    title: 'Kuala Lumpur · c. 1884',
    ...episodeNote('yap', 0, 'pam.org.my'),
  },
  ramlee: {
    photo: '/img/street-ramlee.jpg',
    caption: { ms: 'Papan tanda · 2025', en: 'Street sign · 2025' },
    title: 'Jalan Parry',
    note: {
      ms: 'Jalan Parry di Kuala Lumpur mengambil nama P. Ramlee sebagai penghormatan kepada seniman itu. Dua papan tanda yang dirakam pada 2008 dan 2025 menunjukkan nama beliau pada jalan yang sama.',
      en: 'Kuala Lumpur’s Jalan Parry was renamed in honour of the performer P. Ramlee. Two photographs, taken in 2008 and 2025, record his name on signs along the street.',
    },
    source: { site: 'Utusan Malaysia', href: 'https://www.utusan.com.my/lipatan-sejarah/2021/07/jalan-parry-ditukar-jalan-p-ramlee/' },
  },
  razak: {
    photo: '/img/street-razak.jpg',
    caption: { ms: 'Jalan Tun Razak · 2014', en: 'Jalan Tun Razak · 2014' },
    title: 'Jalan Pekeliling',
    note: {
      ms: 'Nama Jalan Pekeliling merujuk kepada laluannya yang mengelilingi bandar. Pada 1983, jalan ini dinamakan sempena Tun Abdul Razak, perdana menteri kedua Malaysia. Foto 2004 menunjukkan persimpangannya dengan Jalan Ampang.',
      en: 'Circular Road, or Jalan Pekeliling, took its name from its route around the city. In 1983 it was named for Tun Abdul Razak, Malaysia’s second prime minister. The 2004 photograph shows the junction with Jalan Ampang.',
    },
    source: { site: 'city.trx.my', href: 'https://city.trx.my/jalan-tun-razak-drive-along-kls-beltway-0' },
  },
  chan: {
    photo: '/img/street-chan.jpg',
    caption: { ms: 'Jalan Chan Sow Lin · 2024', en: 'Jalan Chan Sow Lin · 2024' },
    title: 'Chop Mee Lee',
    ...episodeNote('chan', 0, 'thestar.com.my'),
  },
  sambanthan: {
    photo: '/img/street-sambanthan.jpg',
    caption: { ms: 'Brickfields · 2024', en: 'Brickfields · 2024' },
    title: 'Jalan Brickfields',
    note: {
      ms: 'Jalan ini pernah merentasi sebuah ladang kelapa. Selepas kebakaran dan banjir di Kuala Lumpur pada 1881, kawasan ini menjadi pusat pembuatan batu bata untuk membina semula bandar.',
      en: 'The road once ran through a coconut plantation. After fire and flooding struck Kuala Lumpur in 1881, the area supplied bricks to rebuild the town.',
    },
    source: { site: 'The Edge Malaysia', href: 'https://theedgemalaysia.com/article/streetscapes-fields-bricks-urbanisation' },
  },
  wu: {
    photo: '/img/ipoh.jpg',
    caption: { ms: 'Foto bandar · Dewan Bandaraya Ipoh', en: 'City photo · Ipoh City Hall' },
    title: 'Wu Lien-teh · 2015',
    ...episodeNote('wu', 2, 'thestar.com.my'),
  },
  adnan: {
    photo: '/img/street-adnan.jpg',
    caption: { ms: 'Bangunan Persatuan Fui Chiu · 2025', en: 'Fui Chiu Association building · 2025' },
    title: 'Locke Road',
    ...episodeNote('adnan', 2, 'penang-traveltips.com'),
  },
  munshi: {
    photo: '/img/street-munshi.jpg',
    caption: { ms: 'Jalan Munshi Abdullah · 2021', en: 'Jalan Munshi Abdullah · 2021' },
    title: 'Hikayat Abdullah',
    ...episodeNote('munshi', 0, 'eresources.nlb.gov.sg'),
  },
  lim: {
    photo: '/img/street-lim.jpg',
    caption: { ms: 'Bayan Lepas · 2023', en: 'Bayan Lepas · 2023' },
    title: 'Bayan Lepas',
    ...episodeNote('lim', 0, 'mida.gov.my'),
  },
  sybil: {
    photo: '/img/street-sybil.jpg',
    caption: { ms: 'Bekas kliniknya di Papan · 2018', en: 'Her former clinic in Papan · 2018' },
    title: 'Ipoh & Papan',
    note: {
      ms: 'Jalan Sybil Kathigasu terletak di Fair Park, Ipoh. Foto arkib menunjukkan Jalan Stesen di Ipoh sekitar 1910. Foto 2018 pula menunjukkan bekas klinik Sybil di Papan, tempat jururawat itu merawat pesakit.',
      en: 'Jalan Sybil Kathigasu is in Fair Park, Ipoh. The archive photograph shows Station Road in Ipoh around 1910. The 2018 photograph shows the former clinic in Papan where Kathigasu worked as a nurse.',
    },
    source: { site: 'Ipoh Echo', href: 'https://ipohecho.com.my/pdf/IE173.pdf#page=3' },
  },
  saloma: {
    photo: '/img/street-saloma.jpg',
    caption: { ms: 'Papan tanda · 2025', en: 'Street sign · 2025' },
    title: 'Radio Malaya',
    ...episodeNote('saloma', 1, 'dewanbudaya.jendeladbp.my'),
  },
  loke: {
    photo: '/img/street-loke.jpg',
    caption: { ms: 'Jalan Chow Kit · 2023', en: 'Jalan Chow Kit · 2023' },
    title: 'Wad Tai Wah',
    ...episodeNote('loke', 1, 'ejournal.um.edu.my'),
  },
  sudirman: {
    photo: '/img/street-sudirman.jpg',
    caption: { ms: 'Esplanade Temerloh · 2025', en: 'Temerloh Esplanade · 2025' },
    title: 'Chow Kit · 1986',
    ...episodeNote('sudirman', 1, 'thevibes.com'),
  },
  ajibah: {
    photo: '/img/street-ajibah.jpg',
    caption: { ms: 'Masjid Bandaraya Kuching, dekat jalan ini · 2019', en: 'Kuching City Mosque, near this road · 2019' },
    title: 'Kampung Masjid',
    ...episodeNote('ajibah', 0, 'ejournal.ukm.my'),
  },
  mokhtar: {
    photo: '/img/street-mokhtar.jpg',
    caption: { ms: 'Persiaran Mokhtar Dahari, Seksyen U10 · 2023', en: 'Persiaran Mokhtar Dahari, Seksyen U10 · 2023' },
    title: 'Lebuhraya Shah Alam–Batu Arang',
    ...episodeNote('mokhtar', 2, 'mstar.com.my'),
  },
  tcl: {
    photo: '/img/street-tcl.jpg',
    caption: { ms: 'Jalan Tun Tan Cheng Lock, Melaka · 2021', en: 'Jalan Tun Tan Cheng Lock, Melaka · 2021' },
    title: 'Heeren Street',
    ...episodeNote('tcl', 2, 'iseas.edu.sg'),
  },
  chulan: {
    photo: '/img/street-chulan.jpg',
    caption: { ms: 'Jalan Raja Chulan · 2026', en: 'Jalan Raja Chulan · 2026' },
    title: 'Weld Road',
    ...episodeNote('chulan', 2, 'penang-traveltips.com'),
  },
  karpal: {
    photo: '/img/street-karpal.jpg',
    caption: { ms: 'Persiaran Karpal Singh dari udara · 2023', en: 'Karpal Singh Drive from the air · 2023' },
    title: 'IJM Promenade',
    ...episodeNote('karpal', 2, 'thestar.com.my'),
  },
  fuad: {
    photo: '/img/street-fuad.jpg',
    caption: { ms: 'Jalan Tun Fuad Stephens, Kota Kinabalu · 2024', en: 'Jalan Tun Fuad Stephens, Kota Kinabalu · 2024' },
    title: 'Sabah Times',
    ...episodeNote('fuad', 1, 'seadelt.net'),
  },
  zaba: {
    photo: '/img/street-zaba.jpg',
    caption: { ms: 'Taman Tun Dr Ismail dari Bukit Kiara · 2021', en: 'Taman Tun Dr Ismail seen from Bukit Kiara · 2021' },
    title: 'Zaaba, Za’ba',
    ...episodeNote('zaba', 2, 'theedgemalaysia.com'),
  },
  hslee: {
    photo: '/img/street-hslee.jpg',
    caption: { ms: 'Rumah kedai lama di Jalan Tun H. S. Lee · 2022', en: 'Old shophouses on Jalan Tun H. S. Lee · 2022' },
    title: 'High Street',
    ...episodeNote('hslee', 2, 'theedgemalaysia.com'),
  },
  foss: {
    photo: '/img/street-foss.jpg',
    caption: { ms: 'Jalan Pudu, tidak jauh dari Jalan Foss · 2024', en: 'Jalan Pudu, not far from Jalan Foss · 2024' },
    title: 'Foss Road',
    ...episodeNote('foss', 2, 'slideserve.com'),
  },
}
