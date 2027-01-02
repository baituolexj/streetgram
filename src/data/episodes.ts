// Episode data. Add a road by adding a street and an episode entry.
// Copy must come only from approved, sourced facts.

export type Lang = "ms" | "en";
export type Text = Record<Lang, string>;

export interface Street {
	name: string;
	plate: string;
}

export interface Source {
	label: Text;
	site: string;
	href: string;
}

export interface Episode {
	id: string;
	/** Day the street page went live, YYYY-MM-DD in Kuala Lumpur. */
	published: string;
	/** Day its facts or questions last changed. Leave out until they do. */
	updated?: string;
	/** The person's Wikidata id. It tells search engines which Sudirman this is. */
	wikidata?: string;
	hash: string;
	answer: string;
	person: string;
	video: string;
	poster: string;
	clues: [Text, Text, Text];
	contribution: { title: Text; body: Text; also: Text };
	timeline: Array<Text & { year: string }>;
	sources: Source[];
}

export interface GameData {
	streets: Record<string, Street>;
	distractors: string[];
	episodes: Episode[];
	deck: string;
}

const same = (s: string): Text => ({ ms: s, en: s });

export const data: GameData = {
	deck: "/assets/jalan-siapa.pdf",
	streets: {
		yap: { name: "Jalan Yap Ah Loy", plate: "YAP AH LOY" },
		ramlee: { name: "Jalan P. Ramlee", plate: "P. RAMLEE" },
		razak: { name: "Jalan Tun Razak", plate: "TUN RAZAK" },
		chan: { name: "Jalan Chan Sow Lin", plate: "CHAN SOW LIN" },
		lim: { name: "Lebuhraya Tun Dr Lim Chong Eu", plate: "TUN DR LIM CHONG EU" },
		munshi: { name: "Jalan Munshi Abdullah", plate: "MUNSHI ABDULLAH" },
		adnan: { name: "Jalan Leftenan Adnan", plate: "LEFTENAN ADNAN" },
		wu: { name: "Jalan Wu Lien Teh", plate: "WU LIEN TEH" },
		sybil: { name: "Jalan Sybil Kathigasu", plate: "SYBIL KATHIGASU" },
		saloma: { name: "Jalan Saloma", plate: "SALOMA" },
		sudirman: { name: "Jalan Sudirman", plate: "SUDIRMAN" },
		loke: { name: "Jalan Chow Kit", plate: "CHOW KIT" },
		ajibah: { name: "Jalan Datuk Ajibah Abol", plate: "DATUK AJIBAH ABOL" },
		mokhtar: { name: "Persiaran Mokhtar Dahari", plate: "MOKHTAR DAHARI" },
		sambanthan: { name: "Jalan Tun Sambanthan", plate: "TUN SAMBANTHAN" },
		hslee: { name: "Jalan Tun H. S. Lee", plate: "TUN H. S. LEE" },
		tcl: { name: "Jalan Tun Tan Cheng Lock", plate: "TUN TAN CHENG LOCK" },
		chulan: { name: "Jalan Raja Chulan", plate: "RAJA CHULAN" },
		karpal: { name: "Persiaran Karpal Singh", plate: "KARPAL SINGH" },
		fuad: { name: "Jalan Tun Fuad Stephens", plate: "TUN FUAD STEPHENS" },
		zaba: { name: "Persiaran Zaaba", plate: "ZAABA" },
		foss: { name: "Jalan Foss", plate: "FOSS" },
		tar: { name: "Jalan Tuanku Abdul Rahman", plate: "TUANKU ABDUL RAHMAN" },
	},
	distractors: ["tar"],
	episodes: [
		{
			id: "yap",
			published: "2026-12-15",
			updated: "2026-12-25",
			wikidata: "Q714236",
			hash: "yap",
			answer: "yap",
			person: "Yap Ah Loy",
			video: "/assets/yap.mp4",
			poster: "/assets/yap.jpg",
			clues: [
				{
					ms: "Pada Januari 1881, deretan kedai kayu di Kuala Lumpur terbakar. Banjir pula melanda pada bulan Disember. Kilang bata Yap turut membekalkan bahan untuk membina semula pekan.",
					en: "In January 1881, fire swept through rows of wooden shops in Kuala Lumpur. Floods followed in December. Yap’s brickworks helped supply the rebuilding effort.",
				},
				{
					ms: "Dia tiba di Melaka pada 1854, baru berusia 17 tahun, lalu bekerja dalam perlombongan bijih timah.",
					en: "He reached Melaka in 1854, just 17, and went to work in tin mining.",
				},
				{
					ms: "Pada 1868 dia menjadi Kapitan Cina ketiga Kuala Lumpur.",
					en: "In 1868 he became the third Kapitan Cina of Kuala Lumpur.",
				},
			],
			contribution: {
				title: {
					ms: "Bila lombong dibuka semula, pekerja pun kembali.",
					en: "Reopening the mines brought workers back.",
				},
				body: {
					ms: "Selepas Perang Saudara Selangor, Yap Ah Loy meminjam wang untuk membuka semula lombong. Pekerja dan peniaga kembali ke Kuala Lumpur. Selepas kebakaran dan banjir pada 1881, kilang batanya turut membekalkan bahan untuk membina semula pekan.",
					en: "After the Selangor Civil War, Yap Ah Loy borrowed money to reopen the mines. Workers and traders returned to Kuala Lumpur. Following the fire and floods of 1881, his brickworks supplied materials to rebuild the town.",
				},
				also: {
					ms: "Pada 1884, sebanyak 234 bangunan baharu daripada bata dan genting didirikan di seluruh Kuala Lumpur. Itu hasil usaha ramai.",
					en: "In 1884, Kuala Lumpur gained 234 new brick-and-tile buildings. That citywide total reflects a collective effort.",
				},
			},
			timeline: [
				{
					year: "1854",
					ms: "Tiba di Melaka pada usia 17 tahun. Bekerja dalam perlombongan bijih timah.",
					en: "Reaches Melaka aged 17. Works in tin mining.",
				},
				{
					year: "1868",
					ms: "Menjadi Kapitan Cina ketiga Kuala Lumpur.",
					en: "Becomes the third Kapitan Cina of Kuala Lumpur.",
				},
				{
					year: "1873+",
					ms: "Selepas Perang Saudara Selangor, membantu membawa pekerja pulang dan membina semula pekan.",
					en: "After the Selangor Civil War, helps bring workers back and rebuild the town.",
				},
				{
					year: "1881",
					ms: "Kebakaran pada Januari disusuli banjir pada Disember.",
					en: "A fire in January is followed by floods in December.",
				},
				{
					year: "1884",
					ms: "Kuala Lumpur mendapat 234 bangunan baharu daripada bata dan genting.",
					en: "The town gains 234 new buildings made of brick and tile.",
				},
				{ year: "1885", ms: "Meninggal dunia.", en: "Dies." },
				{
					year: "2024",
					ms: "Pada Ogos 2024, DBKL menafikan khabar angin bahawa Jalan Yap Ah Loy ditukar nama.",
					en: "In August 2024, Kuala Lumpur City Hall denied a rumour that Jalan Yap Ah Loy had been renamed.",
				},
			],
			sources: [
				{
					label: same("Kapitan Yap Ah Loy and the Early Years of Kuala Lumpur"),
					site: "thessssytemplekl.com",
					href: "https://thessssytemplekl.com/artifact/kapitan-yap-ah-loy-and-the-early-years-of-kuala-lumpur/",
				},
				{
					label: {
						ms: "Malaysiakini · Asal usul Kuala Lumpur",
						en: "Malaysiakini · Kuala Lumpur’s origins",
					},
					site: "malaysiakini.com",
					href: "https://www.malaysiakini.com/columns/783626",
				},
				{
					label: { ms: "Bernama, tentang Jalan Yap Ah Loy", en: "Bernama, on Jalan Yap Ah Loy" },
					site: "bernama.com",
					href: "https://www.bernama.com/en/news.php?id=2333506",
				},
				{
					label: same("Pertubuhan Akitek Malaysia · Brickfields (PDF, 45)"),
					site: "pam.org.my",
					href: "https://www.pam.org.my/images/publications/am2023/35-4/AM35.4.pdf#page=45",
				},
				{
					label: same("Phin-Keong Voon · Malaysian Journal of Chinese Studies (2024, 47)"),
					site: "newera.edu.my",
					href: "https://www.newera.edu.my/files/publication/Journal/mjcs/MJCS.202406_13%281%29.0003%20Article%20by%20Phin-Keong%20Voon.pdf#page=11",
				},
				{
					label: same("Yen Ching-hwang · Modern Asian Studies (439–440)"),
					site: "doi.org",
					href: "https://doi.org/10.1017/S0026749X0000915X",
				},
				{
					label: { ms: "Malay Mail, tentang nama Jalan Yap Ah Loy (2024)", en: "Malay Mail, on the name Jalan Yap Ah Loy (2024)" },
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/malaysia/2024/08/26/dbkl-no-jln-yap-ah-loy-isnt-being-renamed-as-jln-palestin-jln-raja-laut-1-already-called-that-since-2020/148280",
				},
			],
		},
		{
			id: "ramlee",
			published: "2026-12-15",
			updated: "2026-12-31",
			wikidata: "Q3058202",
			hash: "ramlee",
			answer: "ramlee",
			person: "P. Ramlee",
			video: "/assets/ramlee.mp4",
			poster: "/assets/ramlee.jpg",
			clues: [
				{
					ms: "Dalam Chinta (1948), dia membawa watak kecil sebagai penjahat. Apabila hero lakonan S. Roomai Noor menyanyi, suara P. Ramlee yang kita dengar.",
					en: "In Chinta (1948) he played a minor villain. Yet the hero’s songs were sung in his voice, as playback for S. Roomai Noor.",
				},
				{
					ms: "Jalan ini dahulu dikenali sebagai Jalan Parry.",
					en: "This street used to be Jalan Parry.",
				},
				{
					ms: "Lahir di Pulau Pinang pada 1929. Dalam Anakku Sazali dia membawa dua watak, bapa dan anak.",
					en: "Born in Penang in 1929. In Anakku Sazali he played both father and son.",
				},
			],
			contribution: {
				title: {
					ms: "Penarik beca pun boleh jadi hero.",
					en: "A trishaw rider takes the lead.",
				},
				body: {
					ms: "Dalam filem pertama arahannya, Penarek Becha (1955), P. Ramlee menjadikan seorang penarik beca sebagai hero. Kisah cintanya mengajak penonton memikirkan soal maruah dan darjat.",
					en: "His first film as director, Penarek Becha (1955), put a working trishaw rider’s dignity and the question of social class at the centre of the story.",
				},
				also: {
					ms: "Komedi Bujang Lapok bersama Aziz Sattar dan S. Shamsuddin pula menunjukkan orang biasa mengharungi perubahan sosial.",
					en: "His Bujang Lapok comedy with Aziz Sattar and S. Shamsuddin showed ordinary people navigating social change.",
				},
			},
			timeline: [
				{
					year: "1929",
					ms: "Lahir di Pulau Pinang sebagai Teuku Zakaria. Huruf P dalam nama pentasnya merujuk kepada bapanya, Teuku Nyak Puteh.",
					en: "Born in Penang as Teuku Zakaria. The P in his stage name stands for his father, Teuku Nyak Puteh.",
				},
				{
					year: "1948",
					ms: "Dalam Chinta, dia melakonkan watak penjahat dan menyanyi untuk hero lakonan S. Roomai Noor.",
					en: "Chinta. A minor villain on screen and the playback voice of the hero’s songs for S. Roomai Noor.",
				},
				{
					year: "1950",
					ms: "Bakti. Watak utama, menyanyi dengan suaranya sendiri.",
					en: "Bakti. A lead role, singing for himself.",
				},
				{
					year: "1955",
					ms: "Penarek Becha, filem pertama arahannya.",
					en: "Penarek Becha, his debut as director.",
				},
				{
					year: "1957",
					ms: "Memenangi anugerah Pelakon Lelaki Terbaik di Festival Filem Asia di Tokyo untuk dua wataknya sebagai bapa dan anak dalam Anakku Sazali.",
					en: "Wins Best Actor at the Asian Film Festival in Tokyo for playing both father and son in Anakku Sazali.",
				},
				{
					year: "1964",
					ms: "Berpindah ke studio Merdeka di Kuala Lumpur.",
					en: "Moves to the Merdeka studio in Kuala Lumpur.",
				},
				{ year: "1973", ms: "Meninggal dunia.", en: "Dies." },
				{
					year: "1982",
					ms: "Jalan Parry dinamakan semula Jalan P. Ramlee.",
					en: "Jalan Parry is renamed Jalan P. Ramlee.",
				},
				{
					year: "1983",
					ms: "Utusan merekodkan pengumuman Datuk Bandar Kuala Lumpur tentang nama baharu jalan itu pada 8 Julai.",
					en: "Utusan dates its report of the mayor’s announcement of the new street name to 8 July.",
				},
			],
			sources: [
				{
					label: same("BiblioAsia, P. Ramlee, The Singapore Years"),
					site: "biblioasia.nlb.gov.sg",
					href: "https://biblioasia.nlb.gov.sg/all-sections/vol-22-issue-1-apr-jun-2026-p-ramlee-the-singapore-years/",
				},
				{
					label: {
						ms: "Arkib Negara Malaysia, P. Ramlee Di Mana Kan Ku Cari Ganti (PDF, hlm. 9)",
						en: "National Archives of Malaysia, P. Ramlee Di Mana Kan Ku Cari Ganti (PDF, p. 9)",
					},
					site: "arkib.gov.my",
					href: "https://www.arkib.gov.my/images/pameran-maya/pramlee-dimana-kan-ku-cari-ganti.pdf#page=9",
				},
				{
					label: same("Utusan Malaysia · Jalan Parry ditukar Jalan P. Ramlee"),
					site: "utusan.com.my",
					href: "https://www.utusan.com.my/lipatan-sejarah/2021/07/jalan-parry-ditukar-jalan-p-ramlee/",
				},
			],
		},
		{
			id: "razak",
			published: "2026-12-15",
			updated: "2026-12-31",
			wikidata: "Q264516",
			hash: "razak",
			answer: "razak",
			person: "Tun Abdul Razak Hussein",
			video: "/api/video?file=razak-58703a7a.mp4",
			poster: "/img/reel-razak.jpg",
			clues: [
				{ ms: "Beliau dikenali sebagai Bapa Pembangunan.", en: "He was known as the Father of Development." },
				{ ms: "Beliau menjadi Perdana Menteri Malaysia kedua.", en: "He was Malaysia’s second prime minister." },
				{ ms: "Penyata Razak 1956 membawa cadangan pembaharuan pendidikan.", en: "The 1956 Razak Report proposed education reforms." },
			],
			contribution: {
				title: { ms: "Pembangunan luar bandar", en: "Rural development" },
				body: {
					ms: "Tun Abdul Razak mengutamakan usaha memperbaiki kehidupan penduduk kampung.",
					en: "Tun Abdul Razak made improving life in rural communities a priority.",
				},
				also: {
					ms: "Beliau turun padang untuk melihat sendiri kemajuan projek pembangunan.",
					en: "He visited communities to check the progress of development projects.",
				},
			},
			timeline: [
				{ year: "1956", ms: "FELDA ditubuhkan pada 1 Julai 1956.", en: "FELDA was established on 1 July 1956." },
				{
					year: "1983",
					ms: "Jalan Pekeliling di Kuala Lumpur dinamakan semula Jalan Tun Razak pada 1983.",
					en: "Jalan Pekeliling in Kuala Lumpur was renamed Jalan Tun Razak in 1983.",
				},
				{
					year: "1990",
					ms: "Menjelang 1990, FELDA telah menempatkan 112,635 peneroka di 317 rancangan di seluruh negara.",
					en: "By 1990, FELDA had settled 112,635 settlers in 317 schemes nationwide.",
				},
			],
			sources: [
				{
					label: same("FELDA · Mengenai FELDA"),
					site: "felda.gov.my",
					href: "https://www.felda.gov.my/umum/felda/mengenai-felda",
				},
				{
					label: same("Arkib Negara Malaysia · Tun Razak Penggerak Pembangunan Rakyat / Negara"),
					site: "pustakailmu.arkib.gov.my",
					href: "https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/jendela-sejarah/tun-razak-penggerak-pembangunan-rakyat-negara",
				},
				{
					label: same("TRX · Jalan Tun Razak, A Drive Along KL’s Beltway"),
					site: "city.trx.my",
					href: "https://city.trx.my/jalan-tun-razak-drive-along-kls-beltway-0",
				},
			],
		},
		{
			id: "chan",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q97189166",
			hash: "chan",
			answer: "chan",
			person: "Chan Sow Lin",
			video: "https://www.youtube.com/shorts/54LQjg3tyCc",
			poster: "/img/reel-chan.jpg",
			clues: [
				{
					ms: "Dia membuka kilang besi Chop Mee Lee di Jalan Ampang, antara yang terawal milik orang Cina di Selangor.",
					en: "He opened the Chop Mee Lee iron foundry on Jalan Ampang, one of the earliest Chinese-owned foundries in Selangor.",
				},
				{
					ms: "Dia lahir di Panyu, Guangdong, dalam keluarga miskin.",
					en: "He was born in Panyu, Guangdong, to a poor family.",
				},
				{
					ms: "Hari ini namanya juga nama sebuah stesen pertukaran LRT dan MRT di Kuala Lumpur.",
					en: "Today his name is also the name of an LRT and MRT interchange station in Kuala Lumpur.",
				},
			],
			contribution: {
				title: { ms: "Kita buat sendiri.", en: "We make it ourselves." },
				body: {
					ms: "Chan Sow Lin bermula sebagai pelombong bijih timah, kemudian menjadi pemilik lombong. Kilang besinya membuat alat dan jentera, terutamanya untuk perlombongan bijih timah.",
					en: "Chan Sow Lin started as a tin miner and later became a mine owner. His foundry made tools and machinery, mainly for tin mining.",
				},
				also: {
					ms: "Juruteknik dari Guangzhou dan Hong Kong dibawa untuk melatih pekerja tempatan. Kemudian, lebih banyak bengkel besi dibuka.",
					en: "Technicians from Guangzhou and Hong Kong were brought in to train local workers. More ironworks opened after that.",
				},
			},
			timeline: [
				{ year: "1845", ms: "Chan Sow Lin lahir di Panyu, Guangdong, pada 1845.", en: "Chan Sow Lin was born in Panyu, Guangdong, in 1845." },
				{ year: "1927", ms: "Chan Sow Lin meninggal dunia pada 1927.", en: "Chan Sow Lin died in 1927." },
			],
			sources: [
				{
					label: same("The Star · Chan Sow Lin's legacy: father of iron works (2014)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/news/community/2014/03/21/chan-sow-lins-legacy-father-of-iron-works-contributed-much-to-establishing-modern-kl",
				},
				{
					label: same("Pek Wee Chuen · Malaysiakini (2018)"),
					site: "malaysiakini.com",
					href: "https://www.malaysiakini.com/columns/443601",
				},
			],
		},
		{
			id: "sambanthan",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q3524210",
			hash: "sambanthan",
			answer: "sambanthan",
			person: "Tun V. T. Sambanthan",
			video: "",
			poster: "/img/reel-sambanthan.jpg",
			clues: [
				{
					ms: "Dia dan MIC menubuhkan sebuah koperasi supaya pekerja ladang boleh membeli ladang getah sendiri.",
					en: "He and the MIC set up a cooperative so estate workers could buy a rubber estate of their own.",
				},
				{ ms: "Dia lahir di Sungai Siput, Perak.", en: "He was born in Sungai Siput, Perak." },
				{
					ms: "Ladang pertama koperasi itu ialah Ladang Bukit Sidim di Kedah.",
					en: "The cooperative's first estate was Bukit Sidim in Kedah.",
				},
			],
			contribution: {
				title: { ms: "Sepuluh ringgit sebulan.", en: "Ten ringgit a month." },
				body: {
					ms: "Selepas Merdeka, banyak ladang getah dijual sekeping-sekeping, dan pekerjanya hilang kerja dan rumah. MIC di bawah V. T. Sambanthan menubuhkan koperasi supaya pekerja boleh membeli ladang sendiri.",
					en: "After Merdeka, many rubber estates were sold off in small lots, and their workers lost jobs and homes. The MIC under V. T. Sambanthan set up a cooperative so the workers could buy estates themselves.",
				},
				also: {
					ms: "Pekerja ladang digalakkan membeli satu saham bernilai $100, dibayar $10 sebulan.",
					en: "Estate workers were urged to buy a $100 share, paid at $10 a month.",
				},
			},
			timeline: [
				{ year: "1919", ms: "V. T. Sambanthan lahir di Sungai Siput, Perak, pada 1919.", en: "V. T. Sambanthan was born in Sungai Siput, Perak, in 1919." },
				{ year: "1960", ms: "Koperasi NLFCS ditubuhkan pada 1960.", en: "The NLFCS cooperative was founded in 1960." },
				{ year: "1979", ms: "V. T. Sambanthan meninggal dunia pada 1979.", en: "V. T. Sambanthan died in 1979." },
				{ year: "1982", ms: "Jalan Brickfields ditukar nama kepada Jalan Tun Sambanthan pada 1982.", en: "Jalan Brickfields was renamed Jalan Tun Sambanthan in 1982." },
			],
			sources: [
				{
					label: same("IKMA · Kisah Kejayaan Koperasi di Malaysia: NLFCS"),
					site: "ikma.edu.my",
					href: "https://www.ikma.edu.my/images/dokumen/penerbitan/kisah/Kisah-Kejayaan-Koperasi-di-Malaysia-NLFCS.pdf",
				},
				{
					label: same("NLFCS · About us"),
					site: "nlfcs.com.my",
					href: "https://www.nlfcs.com.my/About_us.html",
				},
				{
					label: { ms: "Malaysiakini, tentang nama Jalan Tun Sambanthan (2019)", en: "Malaysiakini, on the name Jalan Tun Sambanthan (2019)" },
					site: "malaysiakini.com",
					href: "https://www.malaysiakini.com/news/477385",
				},
			],
		},
		{
			id: "wu",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q1036871",
			hash: "wu",
			answer: "wu",
			person: "Wu Lien-teh",
			video: "",
			poster: "/img/reel-wu.jpg",
			clues: [
				{
					ms: "Di Harbin, dia menyuruh semua orang memakai pelitup kain kasa dan kapas untuk melawan wabak.",
					en: "In Harbin he had everyone wear gauze-and-cotton masks to fight the plague.",
				},
				{ ms: "Dia lahir di Pulau Pinang pada 1879.", en: "He was born in Penang in 1879." },
				{
					ms: "Pada 2015, papan tanda jalan namanya di Ipoh dilaporkan dieja Wu Lean Teh.",
					en: "In 2015, the sign for his street in Ipoh was reported to read Wu Lean Teh.",
				},
			],
			contribution: {
				title: { ms: "Berguna. Semua orang mesti pakai.", en: "It works. Everyone must wear one." },
				body: {
					ms: "Di Harbin, dia mendapati wabak itu merebak dari orang ke orang melalui udara, bukan melalui kutu tikus. Pelitup kain kasa dan kapas dibuat dalam jumlah yang besar.",
					en: "In Harbin he found that the plague spread from person to person through the air, not through rat fleas. Gauze-and-cotton masks were made in huge numbers.",
				},
				also: {
					ms: "Kemudian dia membuka klinik di Ipoh dan merawat orang miskin secara percuma selama lebih dua dekad.",
					en: "Later he opened a clinic in Ipoh and treated the poor for free for more than two decades.",
				},
			},
			timeline: [
				{ year: "1879", ms: "Wu Lien-teh lahir di Pulau Pinang pada 1879. Nama Cinanya ditulis 伍連德.", en: "Wu Lien-teh was born in Penang in 1879. His Chinese name is written 伍連德." },
				{ year: "1910", ms: "Dia tiba di Harbin pada Disember 1910.", en: "He reached Harbin in December 1910." },
				{ year: "1935", ms: "Dia dicalonkan untuk Hadiah Nobel dalam Fisiologi atau Perubatan pada 1935.", en: "He was nominated for the Nobel Prize in Physiology or Medicine in 1935." },
				{ year: "1960", ms: "Wu Lien-teh meninggal dunia pada 1960.", en: "Wu Lien-teh died in 1960." },
			],
			sources: [
				{
					label: same("BiblioAsia (NLB) · The Plague Fighter"),
					site: "biblioasia.nlb.gov.sg",
					href: "https://biblioasia.nlb.gov.sg/files/pdf/vol-16/issue-2/v16-issue2_PlagueFighter.pdf",
				},
				{
					label: same("Protein & Cell · Wu Lien-teh (PMC4291938)"),
					site: "pmc.ncbi.nlm.nih.gov",
					href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4291938",
				},
				{
					label: same("The Star · A tale of a doctor and a misspelled street name (2015)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/metro/community/2015/08/01/a-tale-of-a-doctor-and-a-misspelled-street-name-the-influence-of-nobel-prize-nominee-is-still-felt-t",
				},
			],
		},
		{
			id: "adnan",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q4683942",
			hash: "adnan",
			answer: "adnan",
			person: "Leftenan Adnan Saidi",
			video: "",
			poster: "/img/reel-adnan.jpg",
			clues: [
				{ ms: "Dia menyertai Rejimen Melayu pada 1933.", en: "He joined the Malay Regiment in 1933." },
				{ ms: "Dia lahir di Kampung Sungai Ramal, Kajang, Selangor.", en: "He was born in Kampung Sungai Ramal, Kajang, Selangor." },
				{ ms: "Jalan namanya di Seremban dahulu dikenali sebagai Locke Road.", en: "His street in Seremban used to be Locke Road." },
			],
			contribution: {
				title: { ms: "Dia kira, dia tunggu.", en: "He counted, and he waited." },
				body: {
					ms: "Rejimen Melayu bermula di Port Dickson sebagai kompeni percubaan seramai 25 rekrut. Adnan Saidi naik pangkat daripada sarjan hingga menjadi leftenan muda.",
					en: "The Malay Regiment began at Port Dickson as an experimental company of 25 recruits. Adnan Saidi rose from sergeant to second lieutenant.",
				},
				also: {
					ms: "Menurut catatan, di Bukit Chandu dia perasan sepasukan askar yang menyamar berbaris empat, bukan tiga seperti askar British.",
					en: "According to the accounts, at Bukit Chandu he noticed that a column of disguised soldiers marched in fours, not in threes like British troops.",
				},
			},
			timeline: [
				{ year: "1915", ms: "Adnan Saidi lahir pada 1915.", en: "Adnan Saidi was born in 1915." },
				{ year: "1933", ms: "Rejimen Melayu bermula di Port Dickson pada 1933.", en: "The Malay Regiment began at Port Dickson in 1933." },
				{ year: "1942", ms: "Dia gugur dalam Pertempuran Pasir Panjang pada Februari 1942.", en: "He fell in the Battle of Pasir Panjang in February 1942." },
			],
			sources: [
				{
					label: same("NLB Infopedia · Adnan Saidi"),
					site: "eresources.nlb.gov.sg",
					href: "https://eresources.nlb.gov.sg/infopedia/articles/SIP_456_2005-01-18.html",
				},
				{
					label: same("NLB Infopedia · Malay Regiment"),
					site: "eresources.nlb.gov.sg",
					href: "https://eresources.nlb.gov.sg/infopedia/articles/SIP_1748_2011-01-07.html",
				},
				{
					label: same("Penang Travel Tips · Jalan Leftenan Adnan, Seremban"),
					site: "penang-traveltips.com",
					href: "https://www.penang-traveltips.com/malaysia/negeri-sembilan/seremban/jalan-leftenan-adnan.htm",
				},
			],
		},
		{
			id: "munshi",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q317767",
			hash: "munshi",
			answer: "munshi",
			person: "Munsyi Abdullah",
			video: "",
			poster: "/img/reel-munshi.jpg",
			clues: [
				{
					ms: "Dia menulis Hikayat Abdullah, yang pertama kali dicetak dalam tulisan Jawi pada 1849.",
					en: "He wrote Hikayat Abdullah, first printed in Jawi in 1849.",
				},
				{ ms: "Dia lahir di Kampung Pali, Melaka.", en: "He was born in Kampung Pali, Melaka." },
				{
					ms: "Semasa kecil, dia menyaksikan kubu Melaka dimusnahkan dengan ubat bedil pada 1807.",
					en: "As a boy he watched the Melaka fortress being demolished with gunpowder in 1807.",
				},
			],
			contribution: {
				title: { ms: "Seorang budak yang menulis semuanya.", en: "A boy who wrote it all down." },
				body: {
					ms: "Abdullah bin Abdul Kadir menjadi munsyi, iaitu guru bahasa, di Melaka dan Singapura. Hikayat Abdullah menceritakan kehidupan dan zamannya sendiri.",
					en: "Abdullah bin Abdul Kadir became a munsyi, a language teacher, in Melaka and Singapore. Hikayat Abdullah tells of his own life and times.",
				},
				also: {
					ms: "Dia sering digelar bapa kesusasteraan Melayu moden.",
					en: "He is often called the father of modern Malay literature.",
				},
			},
			timeline: [
				{ year: "1807", ms: "Kubu Melaka dimusnahkan pada 1807. Hanya pintu gerbangnya yang tinggal.", en: "The Melaka fortress was demolished in 1807. Only its gateway survives." },
				{ year: "1849", ms: "Hikayat Abdullah dicetak pada 1849.", en: "Hikayat Abdullah was printed in 1849." },
				{ year: "1854", ms: "Munsyi Abdullah meninggal dunia pada 1854.", en: "Munsyi Abdullah died in 1854." },
			],
			sources: [
				{
					label: same("NLB Infopedia · Abdullah Abdul Kadir"),
					site: "eresources.nlb.gov.sg",
					href: "https://eresources.nlb.gov.sg/infopedia/articles/SIP_503_2004-12-27.html",
				},
				{
					label: same("New Straits Times · When Napoleon destroyed Melaka fort (2018)"),
					site: "nst.com.my",
					href: "https://www.nst.com.my/lifestyle/sunday-vibes/2018/04/357531/when-napoleon-destroyed-melaka-fort",
				},
			],
		},
		{
			id: "lim",
			published: "2026-12-16",
			updated: "2026-12-25",
			wikidata: "Q713971",
			hash: "lim",
			answer: "lim",
			person: "Tun Dr Lim Chong Eu",
			video: "",
			poster: "/img/reel-lim.jpg",
			clues: [
				{
					ms: "Zon Perdagangan Bebas Bayan Lepas, yang pertama di Malaysia, dibuka pada 1972.",
					en: "The Bayan Lepas Free Trade Zone, Malaysia's first, opened in 1972.",
				},
				{
					ms: "Dia lahir di George Town, Pulau Pinang, dan dilatih sebagai doktor perubatan.",
					en: "He was born in George Town, Penang, and trained as a medical doctor.",
				},
				{
					ms: "Lebuh raya pesisir yang melalui zon perindustrian itu kini membawa namanya.",
					en: "The coastal expressway that serves the industrial zone now carries his name.",
				},
			],
			contribution: {
				title: { ms: "Sawah tepi lapangan terbang jadi kilang.", en: "Rice fields by the airport became factories." },
				body: {
					ms: "Selepas George Town kehilangan status pelabuhan bebas, ramai orang hilang kerja. Sebagai Ketua Menteri Pulau Pinang, Lim Chong Eu memilih untuk membuka kilang di tanah tepi lapangan terbang Bayan Lepas.",
					en: "After George Town lost its free-port status, many people lost their work. As Chief Minister of Penang, Lim Chong Eu chose to open factories on land beside the Bayan Lepas airport.",
				},
				also: {
					ms: "Ramai anak muda mendapat kerja di kilang elektronik di zon itu.",
					en: "Many young people found work in the zone's electronics factories.",
				},
			},
			timeline: [
				{ year: "1919", ms: "Lim Chong Eu lahir di George Town pada 1919.", en: "Lim Chong Eu was born in George Town in 1919." },
				{ year: "1969", ms: "Dia menjadi Ketua Menteri Pulau Pinang pada 1969.", en: "He became Chief Minister of Penang in 1969." },
				{ year: "1972", ms: "Zon Perdagangan Bebas Bayan Lepas dibuka pada 1972.", en: "The Bayan Lepas Free Trade Zone opened in 1972." },
				{ year: "2010", ms: "Lebuhraya Jelutong dan Lebuhraya Bayan Lepas dinamakan semula Lebuhraya Tun Dr Lim Chong Eu pada 2010.", en: "The Jelutong and Bayan Lepas expressways were renamed Lebuhraya Tun Dr Lim Chong Eu in 2010." },
			],
			sources: [
				{
					label: same("MIDA · From local to global: the impact of Bayan Lepas FTZ"),
					site: "mida.gov.my",
					href: "https://www.mida.gov.my/mida-news/from-local-to-global-the-impact-of-bayan-lepas-free-trade-zone/",
				},
				{
					label: same("Penang Monthly · The man who industrialised Penang"),
					site: "penangmonthly.com",
					href: "https://www.penangmonthly.com/the-man-who-industrialised-penang-2-2/",
				},
				{
					label: same("Wikipedia · Tun Dr Lim Chong Eu Expressway"),
					site: "en.wikipedia.org",
					href: "https://en.wikipedia.org/wiki/Tun_Dr_Lim_Chong_Eu_Expressway",
				},
			],
		},
		{
			id: "sybil",
			published: "2026-12-22",
			updated: "2026-12-31",
			wikidata: "Q3536352",
			hash: "sybil",
			answer: "sybil",
			person: "Sybil Kathigasu",
			video: "",
			poster: "/img/reel-sybil.jpg",
			clues: [
				{ ms: "Dia jururawat dan bidan terlatih, dan fasih berbahasa Kantonis.", en: "She was a trained nurse and midwife, and spoke Cantonese fluently." },
				{ ms: "Di kliniknya di Papan, Perak, dia merawat orang miskin secara percuma.", en: "At her clinic in Papan, Perak, she treated the poor for free." },
				{ ms: "Jalan namanya di Fair Park, Ipoh, dinamakan selepas merdeka.", en: "Her road in Fair Park, Ipoh, was named after independence." },
			],
			contribution: {
				title: { ms: "Radio di bawah lantai.", en: "A radio under the floor." },
				body: {
					ms: "Semasa pendudukan Jepun, memiliki radio boleh dihukum mati. Sybil menyorok radio gelombang pendek di bawah lantai dan mendengar siaran BBC. Dia dan suaminya membekalkan ubat, rawatan dan maklumat kepada gerila anti-Jepun.",
					en: "Under the Japanese occupation, owning a radio could mean death. Sybil hid a shortwave radio under the floor and listened to the BBC. She and her husband supplied medicine, treatment and information to the anti-Japanese guerrillas.",
				},
				also: {
					ms: "Dia ditangkap Kempeitai dan diseksa. Menurut sumber, dia enggan menyebut nama orang yang dibantunya.",
					en: "She was arrested by the Kempeitai and tortured. According to the sources, she refused to name the people she had helped.",
				},
			},
			timeline: [
				{ year: "1899", ms: "Sybil Kathigasu lahir di Medan pada 1899.", en: "Sybil Kathigasu was born in Medan in 1899." },
				{ year: "1943", ms: "Dia ditangkap Kempeitai pada Ogos 1943.", en: "She was arrested by the Kempeitai in August 1943." },
				{ year: "1947", ms: "Dia menerima Pingat George di London pada 1947.", en: "She received the George Medal in London in 1947." },
				{ year: "1948", ms: "Dia meninggal dunia di Scotland pada 12 Jun 1948.", en: "She died in Scotland on 12 June 1948." },
				{ year: "1949", ms: "Jenazahnya dikebumikan semula di Ipoh pada 1949.", en: "She was reburied in Ipoh in 1949." },
				{ year: "1954", ms: "Memoirnya, No Dram of Mercy, diterbitkan di United Kingdom pada 1954.", en: "Her memoir, No Dram of Mercy, was published in the United Kingdom in 1954." },
			],
			sources: [
				{
					label: same("Wikipedia · Sybil Kathigasu"),
					site: "en.wikipedia.org",
					href: "https://en.wikipedia.org/wiki/Sybil_Kathigasu",
				},
				{
					label: same("ipohWorld · Sybil Kathigasu GM, Malaya's War Heroine From Ipoh"),
					site: "db.ipohworld.org",
					href: "https://db.ipohworld.org/view/id/685",
				},
				{
					label: same("Museum Volunteers JMM · An Unbroken Mind: Sybil Kathigasu GM (2025)"),
					site: "museumvolunteersjmm.com",
					href: "https://museumvolunteersjmm.com/2025/05/14/an-unbroken-mind-sybil-kathigasu-gm/",
				},
				{
					label: same("FIAMC · Sybil M. Kathigasu"),
					site: "fiamc.org",
					href: "https://www.fiamc.org/health-care/nurses/kathigasu-sybil-m/",
				},
			],
		},
		{
			id: "saloma",
			published: "2026-12-23",
			updated: "2026-12-25",
			wikidata: "Q7405392",
			hash: "saloma",
			answer: "saloma",
			person: "Saloma",
			video: "",
			poster: "/img/reel-saloma.jpg",
			clues: [
				{ ms: "Nama sebenarnya ialah Salmah binti Ismail, dan dia lahir di Singapura.", en: "Her real name was Salmah binti Ismail, and she was born in Singapore." },
				{ ms: "Suaranya mula-mula ke udara di Radio Malaya, menggantikan penyanyi yang tidak datang.", en: "Her voice first went on air at Radio Malaya, in place of a singer who did not come." },
				{ ms: "Pintasan Saloma menghubungkan Kampung Baru dengan Jalan Saloma, dekat KLCC.", en: "The Saloma Link bridge connects Kampung Baru with Jalan Saloma, near KLCC." },
			],
			contribution: {
				title: { ms: "Datang tengok orkestra, balik jadi penyanyi.", en: "She came to watch the orchestra and ended up singing." },
				body: {
					ms: "Bapa tirinya membawa dia menonton orkestra bermain untuk siaran Radio Malaya. Penyanyi yang dijadualkan, Rokiah Hanafi, tidak datang. Salmah dipujuk untuk menyanyi, dan itulah kali pertama suaranya keluar di radio.",
					en: "Her stepfather took her to watch an orchestra play for a Radio Malaya broadcast. The scheduled singer, Rokiah Hanafi, did not come. Salmah was persuaded to sing, and that was the first time her voice was heard on the radio.",
				},
				also: {
					ms: "Selepas itu, banyak orkestra di Singapura menawarkan dia tempat sebagai penyanyi utama. Dia kemudian menjadi Biduanita Negara yang pertama.",
					en: "After that, many orchestras in Singapore offered her a place as their lead singer. She later became the first Biduanita Negara, Malaysia's national songstress.",
				},
			},
			timeline: [
				{ year: "1961", ms: "Saloma berkahwin dengan P. Ramlee pada 1961.", en: "Saloma married P. Ramlee in 1961." },
				{ year: "1983", ms: "Dia meninggal dunia pada 25 April 1983.", en: "She died on 25 April 1983." },
				{ year: "2017", ms: "Jabatan Muzium Malaysia mempamerkan busananya di Kuala Lumpur pada 2017.", en: "The Department of Museums Malaysia exhibited her costumes in Kuala Lumpur in 2017." },
				{ year: "2020", ms: "Pintasan Saloma dibuka kepada orang ramai pada 5 Februari 2020.", en: "The Saloma Link opened to the public on 5 February 2020." },
			],
			sources: [
				{
					label: same("Dewan Budaya · Apa Ukuran Sebenar Kelayakan Biduanita Negara? (2024)"),
					site: "dewanbudaya.jendeladbp.my",
					href: "https://dewanbudaya.jendeladbp.my/2024/12/09/11048/",
				},
				{
					label: same("Google Doodles · Celebrating Saloma"),
					site: "doodles.google",
					href: "https://doodles.google/doodle/celebrating-saloma/",
				},
				{
					label: same("Jabatan Muzium Malaysia · Saloma: Ikon Fesyen Retro"),
					site: "jmm.gov.my",
					href: "https://www.jmm.gov.my/en/node/4725",
				},
				{
					label: same("Jabatan Wilayah Persekutuan · Pintasan Saloma"),
					site: "jwp.gov.my",
					href: "https://www.jwp.gov.my/a/2685",
				},
			],
		},
		{
			id: "loke",
			published: "2026-12-23",
			updated: "2026-12-25",
			wikidata: "Q123110550",
			hash: "loke",
			answer: "loke",
			person: "Loke Chow Kit",
			video: "",
			poster: "/img/reel-loke.jpg",
			clues: [
				{ ms: "Loke Chow Kit salah seorang pemilik Chow Kit & Co., kedai besar di Kuala Lumpur.", en: "Loke Chow Kit was one of the owners of Chow Kit & Co., a large store in Kuala Lumpur." },
				{ ms: "Dia ahli jawatankuasa Wad Tai Wah, yang menjaga pesakit Cina yang uzur dan miskin.", en: "He sat on the committee of the Tai Wah Ward, which cared for frail and poor Chinese patients." },
				{ ms: "Dia saudagar dari Pulau Pinang, dan Jalan Chow Kit di Kuala Lumpur dinamakan sempena namanya.", en: "He was a businessman from Penang, and Jalan Chow Kit in Kuala Lumpur is named after him." },
			],
			contribution: {
				title: { ms: "Dua orang tauke, satu rayuan untuk pesakit.", en: "Two businessmen, one appeal for the patients." },
				body: {
					ms: "Wad Tai Wah dijangka kekurangan dana untuk tahun 1917. Dalam mesyuarat pada 17 November 1916, Loke Chow Kit dan Low Leong Gan mendesak pihak British menampungnya. Tanpa bantuan, wad itu mungkin terpaksa mengurangkan jumlah pesakit.",
					en: "The Tai Wah Ward expected to run short of money for 1917. At a meeting on 17 November 1916, Loke Chow Kit and Low Leong Gan pressed the British to cover the gap. Without help, the ward might have had to take fewer patients.",
				},
				also: {
					ms: "Chow Kit & Co. bermula sebagai kedai kecil dengan enam orang pekerja. Menjelang 1908, cawangan-cawangannya menggaji kira-kira seratus orang.",
					en: "Chow Kit & Co. began as a small store with a staff of six. By 1908 its branches employed about a hundred people.",
				},
			},
			timeline: [
				{ year: "1892", ms: "Chow Kit & Co. bermula sebagai kedai kecil pada 1892.", en: "Chow Kit & Co. began as a small store in 1892." },
				{ year: "1905", ms: "Pada September 1905, Chow Kit & Co. dibuka di bangunan besar di sudut Holland Road dan Clarke Street.", en: "In September 1905, Chow Kit & Co. opened in a large building at the corner of Holland Road and Clarke Street." },
				{ year: "1916", ms: "Dia dan Low Leong Gan mendesak pihak British membantu Wad Tai Wah pada November 1916.", en: "He and Low Leong Gan pressed the British to help the Tai Wah Ward in November 1916." },
				{ year: "1918", ms: "Dia meninggal dunia pada Ogos 1918.", en: "He died in August 1918." },
				{ year: "1986", ms: "Sudirman mengadakan konsert percuma di Jalan Chow Kit pada 1986.", en: "Sudirman gave a free concert on Jalan Chow Kit in 1986." },
			],
			sources: [
				{
					label: same("Jurnal Sejarah, Universiti Malaya · Wad Tai Wah, 1894–1940 (2019)"),
					site: "ejournal.um.edu.my",
					href: "https://ejournal.um.edu.my/index.php/SEJARAH/article/download/37560/14626/91494",
				},
				{
					label: same("Heritage Buildings of Malaysia · Formerly Chow Kit & Co. Department Store (2016)"),
					site: "myheritagebuilding.wordpress.com",
					href: "https://myheritagebuilding.wordpress.com/2016/01/23/formerly-chow-kit-co-department-store-the-first-ever-department-store-in-kuala-lumpur/",
				},
				{
					label: same("Malay Mail · In the hustle bustle of Chow Kit (2017)"),
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/eat/drink/2017/06/05/in-the-hustle-bustle/1392297",
				},
				{
					label: same("Arkib Negara Malaysia · Datuk (Allahyarham) Sudirman Haji Arshad"),
					site: "pustakailmu.arkib.gov.my",
					href: "https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/kenali-tokoh/datuk-allahyarham-sudirman-haji-arshad",
				},
				{
					label: same("Wikipedia · Loke Chow Kit"),
					site: "en.wikipedia.org",
					href: "https://en.wikipedia.org/wiki/Loke_Chow_Kit",
				},
			],
		},
		{
			id: "sudirman",
			published: "2026-12-24",
			updated: "2026-12-25",
			wikidata: "Q7633880",
			hash: "sudirman",
			answer: "sudirman",
			person: "Sudirman Arshad",
			video: "",
			poster: "/img/reel-sudirman.jpg",
			clues: [
				{ ms: "Selain lagu Melayu, dia juga menyanyikan lagu dalam bahasa Cina dan Tamil.", en: "Besides Malay songs, he also sang in Chinese and Tamil." },
				{ ms: "Pada 1986, dia mengadakan konsert jalanan percuma di Chow Kit, Kuala Lumpur.", en: "In 1986 he gave a free street concert in Chow Kit, Kuala Lumpur." },
				{ ms: "Dia lahir di Temerloh, Pahang, dan Jalan Sudirman di sana dinamakan sempena namanya.", en: "He was born in Temerloh, Pahang, and Jalan Sudirman there is named after him." },
			],
			contribution: {
				title: { ms: "Konsert percuma, enam jam untuk bersiap.", en: "A free concert, with six hours to set up." },
				body: {
					ms: "Sudirman mahu menghargai peminat yang menyokongnya, jadi konsertnya di Chow Kit dibuat percuma. Jalan perlu ditutup, dan pasukannya hanya ada enam jam untuk menyiapkan semuanya.",
					en: "Sudirman wanted to thank the fans who supported him, so his Chow Kit concert was free. The road had to be closed, and his team had only six hours to get everything ready.",
				},
				also: {
					ms: "Dalam konsert di Ayer Keroh, Melaka, dia menyanyikan lagu Tamil Puthiya Vaanam. Katanya, lagu itu khas untuk semua rakyat Malaysia.",
					en: "At a concert in Ayer Keroh, Melaka, he sang the Tamil song Puthiya Vaanam. He said the song was for all Malaysians.",
				},
			},
			timeline: [
				{ year: "1954", ms: "Sudirman lahir di Temerloh, Pahang, pada 25 Mei 1954.", en: "Sudirman was born in Temerloh, Pahang, on 25 May 1954." },
				{ year: "1976", ms: "Dia menjadi Juara Bintang RTM pada 1976.", en: "He won the Bintang RTM singing contest in 1976." },
				{ year: "1986", ms: "Dia mengadakan konsert percuma di Chow Kit, Kuala Lumpur, pada 1986.", en: "He gave a free concert in Chow Kit, Kuala Lumpur, in 1986." },
				{ year: "1989", ms: "Dia menang anugerah Penghibur No. 1 Asia di Royal Albert Hall, London, pada 1989.", en: "He won the Asia's No. 1 Performer award at the Royal Albert Hall, London, in 1989." },
				{ year: "2019", ms: "Google menerbitkan doodle sempena ulang tahun kelahirannya yang ke-65 pada 2019.", en: "Google ran a doodle for his 65th birthday in 2019." },
			],
			sources: [
				{
					label: same("Jurnal Pengajian Melayu, Universiti Malaya · Jilid 33(2), ms. 12–18 (2022)"),
					site: "juku.um.edu.my",
					href: "https://juku.um.edu.my/index.php/JOMAS/article/download/39750/15014/97619",
				},
				{
					label: same("The Vibes · Remembering Sudirman and the glory of Chow Kit Road (2022)"),
					site: "thevibes.com",
					href: "https://www.thevibes.com/articles/lifestyles/58640/remembering-sudirman-and-the-glory-of-chow-kit-road/",
				},
				{
					label: same("FMT · Malam Sudirman menempa sejarah di Jalan Chow Kit (2021)"),
					site: "freemalaysiatoday.com",
					href: "https://www.freemalaysiatoday.com/category/bahasa/tempatan/2021/08/31/malam-sudirman-menempa-sejarah-di-jalan-chow-kit",
				},
				{
					label: same("Majlis Perbandaran Temerloh · Terminal Utama Jalan Sudirman"),
					site: "mpt.gov.my",
					href: "https://www.mpt.gov.my/ms/perniagaan/tender-sebutharga/sebutharga/menaiktaraf-tandas-awam-terminal-utama-jalan-sudirman",
				},
			],
		},
		{
			id: "ajibah",
			published: "2026-12-25",
			hash: "ajibah",
			answer: "ajibah",
			person: "Ajibah Abol",
			video: "",
			poster: "/img/reel-ajibah.jpg",
			clues: [
				{ ms: "Pada 1950-an, dia membuka tadika percuma di bawah rumahnya di Kampung Masjid, Kuching.", en: "In the 1950s she opened a free kindergarten under her house in Kampung Masjid, Kuching." },
				{ ms: "Dia turut membuka kelas untuk orang dewasa yang belum boleh membaca.", en: "She also ran classes for adults who could not yet read." },
				{ ms: "Dia guru dari Kuching, dan sebatang jalan di sana dinamakan sempena namanya.", en: "She was a teacher from Kuching, and a road there is named after her." },
			],
			contribution: {
				title: { ms: "Tadika di bawah rumah, tanpa bayaran.", en: "A kindergarten under the house, free of charge." },
				body: {
					ms: "Penduduk kampung mengenali Ajibah sebagai Cikgu Patung. Tadikanya serba kekurangan, tetapi ramai ibu bapa menghantar anak mereka. Dia mahu kanak-kanak kampung lebih bersedia sebelum masuk sekolah rendah.",
					en: "Villagers knew Ajibah as Cikgu Patung. Her kindergarten was short of everything, but many parents sent their children. She wanted village children to be better prepared before they started primary school.",
				},
				also: {
					ms: "Tadika dibuka pada waktu pagi, dan kelas untuk penduduk kampung diadakan pada waktu petang. Selepas menjadi menteri pun, dia masih membuka tadika itu.",
					en: "The kindergarten opened in the morning, and classes for the villagers were held in the afternoon. Even after she became a minister, she kept the kindergarten open.",
				},
			},
			timeline: [
				{ year: "1947", ms: "Dia meletak jawatan sebagai guru pada 1947 kerana membantah penyerahan Sarawak kepada Britain.", en: "She resigned as a teacher in 1947 in protest at the cession of Sarawak to Britain." },
				{ year: "1969", ms: "Dia menang dalam pilihan raya negeri pada 1969, dan kemudian menjadi menteri wanita pertama Sarawak.", en: "She won a seat in the 1969 state election, and later became Sarawak’s first woman minister." },
				{ year: "1974", ms: "Dia menang sekali lagi dalam pilihan raya negeri pada 1974.", en: "She won again in the 1974 state election." },
				{ year: "1976", ms: "Dia meninggal dunia pada 15 Julai 1976.", en: "She died on 15 July 1976." },
			],
			sources: [
				{
					label: same("Jebat, Universiti Kebangsaan Malaysia · Jilid 51(4), ms. 410–411 (2024)"),
					site: "ejournal.ukm.my",
					href: "https://ejournal.ukm.my/jebat/article/download/82378/16888",
				},
				{
					label: same("The Borneo Post · Beating social taboos to pursue change (2021)"),
					site: "theborneopost.com",
					href: "https://www.theborneopost.com/2021/10/24/beating-social-taboos-to-pursue-change/",
				},
				{
					label: same("DayakDaily · Remembering two Sarawakian icons on Int’l Women’s Day (2023)"),
					site: "dayakdaily.com",
					href: "https://dayakdaily.com/remembering-two-sarawakian-icons-on-intl-womens-day-barbara-mendu-bay-and-ajibah-abol",
				},
				{
					label: same("Utusan Sarawak · Wanita besi bakar semangat antipenyerahan di Sarawak (2025)"),
					site: "utusansarawak.com.my",
					href: "https://utusansarawak.com.my/wanita-besi-bakar-semangat-antipenyerahan-di-sarawak/",
				},
			],
		},
		{
			id: "mokhtar",
			published: "2026-12-26",
			wikidata: "Q1943172",
			hash: "mokhtar",
			answer: "mokhtar",
			person: "Mokhtar Dahari",
			video: "",
			poster: "/img/reel-mokhtar.jpg",
			clues: [
				{ ms: "Pada 11 Mei 1975, dia menjaringkan kedua-dua gol Malaysia ketika menewaskan Arsenal 2–0 di Stadium Merdeka.", en: "On 11 May 1975 he scored both goals in Malaysia’s 2–0 win over Arsenal at Stadium Merdeka." },
				{ ms: "Dia menjaringkan 89 gol dalam 142 perlawanan antarabangsa untuk Malaysia. Kiraan 125 gol pula termasuk perlawanan menentang kelab, pasukan pilihan dan skuad B.", en: "He scored 89 goals in 142 internationals for Malaysia. The count of 125 goals also includes matches against clubs, selections and B teams." },
				{ ms: "Pada 2014, namanya diberikan kepada Lebuhraya Shah Alam–Batu Arang di Selangor, sebagai menghargai pengorbanannya dalam bola sepak negara.", en: "In 2014, his name was given to the Shah Alam–Batu Arang highway in Selangor, in recognition of his sacrifices for the nation’s football." },
			],
			contribution: {
				title: { ms: "Siang kerani bank, petang penyerang negara.", en: "Bank clerk by day, national striker by evening." },
				body: {
					ms: "Mokhtar Dahari memenangi 10 Piala Malaysia bersama Selangor. Bola sepak ketika itu belum memberi gaji besar, jadi dia bekerja sebagai kerani bank pada waktu siang dan terus ke padang untuk berlatih selepas habis kerja.",
					en: "Mokhtar Dahari won 10 Malaysia Cups with Selangor. Football did not pay big wages then, so he worked as a bank clerk by day and went straight to the field to train after work.",
				},
				also: {
					ms: "Peminat memanggilnya Supermokh, dan dia terkenal dengan jersi nombor 10. Dia menyimpan keratan akhbar tentang dirinya dalam buku skrap, lengkap dengan catatan sendiri.",
					en: "Fans called him Supermokh, and he was famous for his number 10 jersey. He kept newspaper cuttings about himself in a scrapbook, with his own notes.",
				},
			},
			timeline: [
				{ year: "1972", ms: "Dia bermain dalam perlawanan antarabangsa pertamanya untuk Malaysia pada 5 Jun 1972, menentang Sri Lanka di Jakarta.", en: "He played his first international for Malaysia on 5 June 1972, against Sri Lanka in Jakarta." },
				{ year: "1974", ms: "Dia menjaringkan lima gol ketika Malaysia menewaskan Filipina 11–0 di Sukan Asia 1974. Malaysia memenangi pingat gangsa.", en: "He scored five goals as Malaysia beat the Philippines 11–0 at the 1974 Asian Games. Malaysia won the bronze medal." },
				{ year: "1975", ms: "R. Arumugam menjaga gawang Malaysia ketika menewaskan Arsenal 2–0 pada 1975, dan tidak melepaskan sebarang gol.", en: "R. Arumugam kept goal in Malaysia’s 2–0 win over Arsenal in 1975, and let nothing in." },
				{ year: "1976", ms: "Pada 12 Ogos 1976, dia menjadi pemain termuda yang mencapai 50 gol antarabangsa, pada umur 22 tahun 273 hari, menurut Guinness World Records.", en: "On 12 August 1976 he became the youngest player to reach 50 international goals, aged 22 years and 273 days, according to Guinness World Records." },
				{ year: "1978", ms: "Dia menjaringkan gol penyamaan dari jarak 30 meter ketika seri 1–1 dengan England B di Stadium Merdeka pada 30 Mei 1978.", en: "He scored the equaliser from 30 metres in a 1–1 draw with England B at Stadium Merdeka on 30 May 1978." },
				{ year: "1985", ms: "Perlawanan antarabangsa terakhirnya ialah menentang Korea Selatan di Seoul pada 19 Mei 1985.", en: "His last international was against South Korea in Seoul on 19 May 1985." },
				{ year: "1991", ms: "Dia meninggal dunia pada 11 Julai 1991.", en: "He died on 11 July 1991." },
				{ year: "2014", ms: "Lebuhraya Shah Alam–Batu Arang, yang menghubungkan Shah Alam dan Puncak Alam di Selangor, menjadi Persiaran Mokhtar Dahari pada 2014.", en: "The Shah Alam–Batu Arang highway, which links Shah Alam and Puncak Alam in Selangor, became Persiaran Mokhtar Dahari in 2014." },
			],
			sources: [
				{
					label: same("RSSSF · Arsenal FC tour of South East Asia 1975"),
					site: "rsssf.org",
					href: "https://www.rsssf.org/tablesa/arsenal-sea75.html",
				},
				{
					label: same("RSSSF · Mohamed Mokhtar Dahari, Century of International Appearances"),
					site: "rsssf.org",
					href: "https://www.rsssf.org/miscellaneous/malay-dahari-intlg.html",
				},
				{
					label: same("mStar · Pesiaran Mokhtar Dahari (2014)"),
					site: "mstar.com.my",
					href: "https://www.mstar.com.my/lokal/semasa/2014/07/08/pesiaran-mokhtar-dahari",
				},
				{
					label: same("Utusan Malaysia · Mokhtar Dahari pemukau Arsenal, penggegar England (2019)"),
					site: "utusan.com.my",
					href: "https://www.utusan.com.my/nasional/2019/07/mokhtar-dahari-pemukau-arsenal-penggegar-england/",
				},
				{
					label: same("Legasi Lagenda · Malaysia, Arsenal beraksi di Stadium Merdeka (2025)"),
					site: "legasilagenda.com",
					href: "https://legasilagenda.com/2025/05/11/malaysia-arsenal-beraksi-di-stadium-merdeka/",
				},
				{
					label: same("The Patriots · Kenapa Mokhtar Dahari tolak tawaran Real Madrid?"),
					site: "thepatriots.asia",
					href: "https://thepatriots.asia/kenapa-mokhtar-dahari-tolak-tawaran-real-madrid/",
				},
				{
					label: same("Guinness World Records · Youngest player to score 50 international football goals"),
					site: "guinnessworldrecords.com",
					href: "https://www.guinnessworldrecords.com/world-records/411326-youngest-player-to-score-50-international-football-soccer-goals",
				},
				{
					label: same("The Star · Google Doodle: Supermokh (2014)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/news/nation/2014/11/13/google-doodle-supermokh",
				},
			],
		},
		{
			id: "tcl",
			published: "2026-12-27",
			wikidata: "Q713909",
			hash: "tcl",
			answer: "tcl",
			person: "Tun Tan Cheng Lock",
			video: "",
			poster: "/img/reel-tcl.jpg",
			clues: [
				{ ms: "Dia ialah presiden MCA ketika parti itu memulakan loteri kebajikan pada Februari 1950. Kutipannya membantu keluarga Cina yang memerlukan, terutamanya mereka yang dipindahkan ke Kampung Baru.", en: "He was president of the MCA when it started a welfare lottery in February 1950. The money helped needy Chinese families, especially those moved to the New Villages." },
				{ ms: "Dia bermula sebagai guru di Raffles Institution, Singapura, pada 1902. Pada 1908, dia beralih ke ladang getah.", en: "He began as a teacher at Raffles Institution, Singapore, in 1902. In 1908 he moved to the rubber estates." },
				{ ms: "Jalan ini di Melaka dahulu dikenali sebagai Heeren Street. Dia pernah tinggal di nombor 111. Jalan yang sama namanya di Kuala Lumpur pula dahulu dikenali sebagai Foch Avenue.", en: "This street in Melaka used to be called Heeren Street. He once lived at number 111. The street of the same name in Kuala Lumpur used to be Foch Avenue." },
			],
			contribution: {
				title: { ms: "Rumah, makanan dan ubat untuk penduduk Kampung Baru.", en: "Homes, food and medicine for the New Villages." },
				body: {
					ms: "Menurut sejarah rasmi MCA, parti yang dipimpin Tun Tan Cheng Lock itu membantu penduduk Kampung Baru membina rumah serta memberi makanan, ubat dan bantuan wang. Kemudian, parti itu turut membantu mendapatkan elektrik dan air paip.",
					en: "According to the MCA’s own history, the party led by Tun Tan Cheng Lock helped people in the New Villages build homes and gave them food, medicine and money. Later it also helped them get electricity and piped water.",
				},
				also: {
					ms: "Dia berketurunan Baba Nyonya Melaka dan tidak bertutur dalam mana-mana dialek Cina. Hobinya membaca dan sastera.",
					en: "He came from Melaka’s Baba Nyonya community and did not speak any Chinese dialect. His hobbies were reading and literature.",
				},
			},
			timeline: [
				{ year: "1883", ms: "Dia lahir di Melaka pada 5 April 1883.", en: "He was born in Melaka on 5 April 1883." },
				{ year: "1908", ms: "Dia menjadi penolong pengurus Bukit Kajang Rubber Estates. Pada 1909 dan 1910, dia membantu menubuhkan tiga syarikat getah.", en: "He became assistant manager of Bukit Kajang Rubber Estates. In 1909 and 1910 he helped start three rubber companies." },
				{ year: "1912", ms: "Dia mula berkhidmat sebagai pesuruhjaya perbandaran Melaka.", en: "He began serving as a municipal commissioner of Melaka." },
				{ year: "1923", ms: "Dia mula menganggotai Majlis Perundangan Negeri-Negeri Selat dan berkhidmat selama 12 tahun.", en: "He joined the Straits Settlements Legislative Council and served for 12 years." },
				{ year: "1926", ms: "Dia sudah menyuarakan gagasan Malaya yang bersatu seawal 1926, menurut cucunya.", en: "He was already speaking of a united Malaya as early as 1926, according to his granddaughter." },
				{ year: "1949", ms: "MCA ditubuhkan pada 27 Februari 1949 dengan Tun Tan Cheng Lock sebagai presiden pertamanya. Dia memegang jawatan itu hingga 1958.", en: "The MCA was formed on 27 February 1949 with Tun Tan Cheng Lock as its first president. He held the post until 1958." },
				{ year: "1950", ms: "Bermula pada 1950, Rancangan Briggs memindahkan penduduk luar bandar, kebanyakannya orang Cina, ke penempatan berpagar. Penempatan itu kemudian dinamakan Kampung Baru.", en: "From 1950, the Briggs Plan moved rural people, most of them Chinese, into fenced settlements. These were later named New Villages." },
				{ year: "1960", ms: "Dia meninggal dunia pada Disember 1960.", en: "He died in December 1960." },
			],
			sources: [
				{
					label: same("MCA · Sejarah parti, 1949–1959"),
					site: "mca.org.my",
					href: "https://www.mca.org.my/2/History/History/",
				},
				{
					label: same("ISEAS Library · Tan Cheng Lock, a 1947 biographical sketch"),
					site: "iseas.edu.sg",
					href: "https://iseas.edu.sg/library/blog/highlights-happenings/tan-cheng-lock",
				},
				{
					label: same("ICTM · Proceedings on the performing arts of Southeast Asia, p. 84"),
					site: "ictmd.org",
					href: "https://www.ictmd.org/sites/default/files/documents/study%20groups/publications/PASEA%20Proceedings01_upload.pdf#page=84",
				},
				{
					label: same("Penang Travel Tips · Jalan Tun Tan Cheng Lock, Kuala Lumpur"),
					site: "penang-traveltips.com",
					href: "https://www.penang-traveltips.com/malaysia/kuala-lumpur/jalan-tun-tan-cheng-lock.htm",
				},
				{
					label: same("The Star · Quest to know illustrious grandfather better (2026)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/news/nation/2026/08/28/quest-to-know-illustrious-grandfather-better",
				},
				{
					label: same("The Star · Life, legacy of pioneer statesman (2026)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/metro/metro-news/2026/11/13/life-legacy-of-pioneer-statesman",
				},
				{
					label: same("Esplanade · The Malayan Emergency (2024)"),
					site: "esplanade.com",
					href: "https://www.esplanade.com/offstage/articles/2024/the-malayan-emergency-and-anticolonial-insurgency",
				},
			],
		},
		{
			id: "chulan",
			published: "2026-12-28",
			wikidata: "Q7285425",
			hash: "chulan",
			answer: "chulan",
			person: "Raja Chulan",
			video: "",
			poster: "/img/reel-chulan.jpg",
			clues: [
				{ ms: "Beliau membantah duti import ke atas minyak tanah dan petrol, kerana beban itu akan jatuh kepada orang miskin.", en: "He opposed an import duty on kerosene and petrol, because the burden would fall on the poor." },
				{ ms: "Sehari sebelum mesyuarat Majlis Persekutuan, beliau biasanya singgah di rumah seorang rakan pada waktu minum petang untuk memberitahu apa yang akan diucapkannya.", en: "The day before a Federal Council meeting, he would usually turn up at a friend’s house around tea time to go over what he was going to say." },
				{ ms: "Jalan ini dahulu bernama Weld Road. Nama itu, juga ditulis Jalan Weld, diambil daripada Sir Frederick Weld, Gabenor Negeri-Negeri Selat, dan ditukar pada 1982.", en: "This street used to be Weld Road, or Jalan Weld. That name came from Sir Frederick Weld, Governor of the Straits Settlements, and was changed in 1982." },
			],
			contribution: {
				title: { ms: "Lebih banyak kerja kerajaan untuk orang Melayu.", en: "More government jobs for Malays." },
				body: {
					ms: "Dalam mesyuarat Majlis Persekutuan pada 1931, Raja Chulan meminta kerajaan British mengambil lebih ramai orang Melayu bekerja. Beliau juga mahu orang Melayu digalakkan belajar perubatan dan pergigian, dengan bantuan dana biasiswa.",
					en: "At a Federal Council meeting in 1931, Raja Chulan asked the British government to hire more Malays. He also wanted Malays encouraged to study medicine and dentistry, with help from a scholarship fund.",
				},
				also: {
					ms: "Raja Chulan yang mengarang Misa Melayu ialah orang lain. Pengarang itu penulis sejarah istana Perak pada abad ke-18.",
					en: "The Raja Chulan who wrote the Misa Melayu was a different man, a historian at the Perak court in the 18th century.",
				},
			},
			timeline: [
				{ year: "1869", ms: "Raja Chulan lahir pada 1 Julai 1869. Beliau anak kedua Sultan Abdullah dari Perak.", en: "Raja Chulan was born on 1 July 1869, the second son of Sultan Abdullah of Perak." },
				{ year: "1886", ms: "Beliau mula bekerja di Pejabat Setiausaha Kerajaan Perak.", en: "He started work at the Perak Secretariat." },
				{ year: "1889", ms: "Beliau melawat bapanya, yang hidup dalam buangan di Seychelles.", en: "He visited his father, who was living in exile in the Seychelles." },
				{ year: "1902", ms: "Beliau mengiringi Sultan Perak ke England untuk pertabalan Raja Edward VII. Selepas pulang, beliau menjadi Pegawai Daerah Hulu Perak.", en: "He went to England with the Sultan of Perak for the coronation of King Edward VII. On his return he became District Officer of Upper Perak." },
				{ year: "1907", ms: "Beliau menjadi ahli Majlis Negeri Perak.", en: "He became a member of the Perak State Council." },
				{ year: "1920", ms: "Raja Chulan diberi gelaran Raja di Hilir Perak pada 1 Disember 1920. Raja di Hilir ialah gelaran seorang waris takhta Perak.", en: "Raja Chulan was made Raja di Hilir of Perak on 1 December 1920. It is the title of one of the heirs to the Perak throne." },
				{ year: "1924", ms: "Raja Chulan menjadi orang Melayu pertama yang dilantik sebagai ahli tidak rasmi Majlis Persekutuan, pada Januari 1924. Beliau berkhidmat di situ selama sembilan tahun.", en: "Raja Chulan became the first Malay unofficial member of the Federal Council in January 1924. He served there for nine years." },
				{ year: "1930", ms: "Beliau menerima gelaran KBE daripada Raja George V, lalu dikenali sebagai Raja Sir Chulan.", en: "He was made a KBE by King George V, and became known as Raja Sir Chulan." },
				{ year: "1933", ms: "Beliau meninggal dunia pada 10 April 1933.", en: "He died on 10 April 1933." },
			],
			sources: [
				{
					label: same("SembangKuala · Raja Sir Chulan ibni Sultan Abdullah, 1869–1933"),
					site: "sembangkuala.wordpress.com",
					href: "https://sembangkuala.wordpress.com/2009/07/18/raja-sir-chulan-ibni-al-marhum-sultan-abdullah-1869-1933/",
				},
				{
					label: same("J. H. M. Robson · Records and Recollections, 1889–1934"),
					site: "books.google.com",
					href: "https://books.google.com/books?id=3Vp19D4F1qIC",
				},
				{
					label: same("Penang Travel Tips · Jalan Raja Chulan, Kuala Lumpur"),
					site: "penang-traveltips.com",
					href: "https://www.penang-traveltips.com/malaysia/kuala-lumpur/jalan-raja-chulan.htm",
				},
				{
					label: same("TRX City · KL Roads: What’s in a Name"),
					site: "city.trx.my",
					href: "https://city.trx.my/kl-roads-whats-name",
				},
				{
					label: same("Malay Mail · Raja Muda, Raja di Hilir Perak take oath as heirs to throne (2014)"),
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/malaysia/2014/07/01/raja-muda-raja-di-hilir-perak-take-oath-as-heirs-to-throne/698379",
				},
				{
					label: same("Wikipedia · Misa Melayu"),
					site: "en.wikipedia.org",
					href: "https://en.wikipedia.org/wiki/Misa_Melayu",
				},
			],
		},
		{
			id: "karpal",
			published: "2026-12-29",
			wikidata: "Q6373289",
			hash: "karpal",
			answer: "karpal",
			person: "Karpal Singh",
			video: "",
			poster: "/img/reel-karpal.jpg",
			clues: [
				{ ms: "Beliau menjadi peguam Lim Kit Siang dalam kes mahkamah 1987 yang membantah kontrak Lebuhraya Utara–Selatan. Mahkamah Agung memihak kepada kerajaan, tiga hakim lawan dua.", en: "He was Lim Kit Siang’s lawyer in the 1987 court case against the North–South Expressway contract. The Supreme Court sided with the government, three judges to two." },
				{ ms: "Beliau digelar Harimau Jelutong selepas berbalas kata dengan Samy Vellu pada 1982. Samy Vellu menggelar dirinya singa, lalu dijawab: dia boleh menjadi harimau, kerana tiada singa di Malaysia.", en: "He became the Tiger of Jelutong after trading words with Samy Vellu in 1982. Samy Vellu had called himself a lion, and the reply was that he could be the tiger, because there are no lions in Malaysia." },
				{ ms: "IJM Promenade di tepi laut Jelutong, Pulau Pinang, dinamakan semula sempena beliau pada 12 Jun 2014. Dua jalan di sebelahnya, Lebuh Sungai Pinang 4 dan 5, turut menerima nama itu.", en: "The IJM Promenade, on the Jelutong seafront in Penang, was given his name on 12 June 2014. Two roads beside it, Lebuh Sungai Pinang 4 and 5, took the name too." },
			],
			contribution: {
				title: { ms: "Khidmat guaman percuma untuk orang miskin.", en: "Free legal help for the poor." },
				body: {
					ms: "Karpal Singh memberi khidmat guaman percuma kepada orang miskin, menurut keluarganya dalam majlis mengenangnya di Pulau Pinang pada 2024. Beliau menganggap dirinya lebih sebagai peguam daripada ahli politik.",
					en: "Karpal Singh gave free legal help to the poor, his family said at a tribute in Penang in 2024. He thought of himself as more of a lawyer than a politician.",
				},
				also: {
					ms: "Laluan tepi laut Persiaran Karpal Singh sepanjang 1.55 kilometer. Angka 800 meter yang sering disebut ialah panjang dua jalan di sebelahnya, Persiaran Karpal Singh 1 dan 2.",
					en: "The seafront walkway of Karpal Singh Drive is 1.55 kilometres long. The 800 metres often quoted is the length of the two roads beside it, Persiaran Karpal Singh 1 and 2.",
				},
			},
			timeline: [
				{ year: "1940", ms: "Karpal Singh lahir pada 28 Jun 1940 di George Town, Pulau Pinang.", en: "Karpal Singh was born on 28 June 1940 in George Town, Penang." },
				{ year: "1961", ms: "Beliau mula belajar undang-undang di Universiti Singapura.", en: "He started reading law at the University of Singapore." },
				{ year: "1969", ms: "Beliau diterima masuk sebagai peguam pada 15 Januari 1969.", en: "He was called to the Bar on 15 January 1969." },
				{ year: "1970", ms: "Beliau menyertai DAP.", en: "He joined the DAP." },
				{ year: "1978", ms: "Karpal Singh, seorang peguam, menjadi Ahli Parlimen Jelutong pada 1978. Beliau memegang kerusi itu selama 21 tahun.", en: "Karpal Singh, a lawyer, became the MP for Jelutong in 1978. He held the seat for 21 years." },
				{ year: "1987", ms: "Lim Kit Siang ke mahkamah untuk menghentikan kontrak Lebuhraya Utara–Selatan, dengan Karpal Singh sebagai peguamnya. Mahkamah memberi injunksi sementara.", en: "Lim Kit Siang went to court to stop the North–South Expressway contract, with Karpal Singh as his lawyer. The court granted an interim injunction." },
				{ year: "1988", ms: "Mahkamah Agung membenarkan rayuan kerajaan dan syarikat UEM. Kontrak lebuh raya itu diteruskan.", en: "The Supreme Court allowed the appeals by the government and the company, UEM. The highway contract went ahead." },
				{ year: "2004", ms: "Beliau kembali ke Parlimen sebagai Ahli Parlimen Bukit Gelugor.", en: "He returned to Parliament as the MP for Bukit Gelugor." },
				{ year: "2014", ms: "Beliau meninggal dunia pada 17 April 2014. Jalan tepi laut di Jelutong dinamakan sempena namanya pada bulan Jun.", en: "He died on 17 April 2014. The seafront road in Jelutong was named after him that June." },
				{ year: "2023", ms: "Mahkamah Persekutuan berkata keputusan majoriti 1988 dalam kes Lebuhraya Utara–Selatan tidak lagi mewakili undang-undang tentang siapa yang boleh membawa kes ke mahkamah, khususnya kes kepentingan awam.", en: "The Federal Court said the 1988 majority decision in the North–South Expressway case no longer represents the law on who may bring a case to court, particularly in public interest cases." },
			],
			sources: [
				{
					label: same("Lim Kit Siang · Media statement on the North–South Expressway (2004)"),
					site: "dapmalaysia.org",
					href: "https://dapmalaysia.org/all-archive/English/2004/dec04/lks/lks3299.htm",
				},
				{
					label: same("Federal Court · Datuk Bandar Kuala Lumpur v. Perbadanan Pengurusan Trellises & Ors (2023), paragraphs 410 to 455"),
					site: "elaw.my",
					href: "https://www.elaw.my/JE/01/JE_2023_21.html",
				},
				{
					label: same("Kuala Lumpur Bar · In Memoriam, Karpal Singh s/o Ram Singh"),
					site: "klbar.org.my",
					href: "https://klbar.org.my/memoriam/karpal-singh-so-ram-singh/",
				},
				{
					label: same("The Star · IJM Promenade renamed Karpal Singh Drive (2014)"),
					site: "thestar.com.my",
					href: "https://www.thestar.com.my/news/nation/2014/06/12/ijm-promenade-renamed-karpal-singh-drive",
				},
				{
					label: same("Buletin Mutiara · 16–30 Jun 2014, p. 5"),
					site: "buletinmutiara.com",
					href: "https://www.buletinmutiara.com/download/2014/BuletinMutiaraJune22014-BM.pdf#page=5",
				},
				{
					label: same("Buletin Mutiara · Tributes for Karpal Singh and a call to continue his legacy (2024)"),
					site: "buletinmutiara.com",
					href: "https://www.buletinmutiara.com/tributes-for-karpal-singh-and-a-call-to-continue-his-legacy/",
				},
				{
					label: same("Penang Travel Tips · Karpal Singh Drive"),
					site: "penang-traveltips.com",
					href: "https://www.penang-traveltips.com/karpal-singh-drive.htm",
				},
				{
					label: same("Malay Mail · The life and times of Karpal Singh (2014)"),
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/malaysia/2014/04/18/the-life-and-times-of-karpal-singh-a-fighter-to-the-very-end/654373",
				},
				{
					label: same("Malay Mail · 10 things about Karpal Singh, the Tiger of Jelutong (2014)"),
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/malaysia/2014/04/18/10-things-about-karpal-singh-the-tiger-of-jelutong/654355",
				},
			],
		},
		{
			id: "fuad",
			published: "2026-12-30",
			wikidata: "Q2459736",
			hash: "fuad",
			answer: "fuad",
			person: "Tun Fuad Stephens",
			video: "",
			poster: "/img/reel-fuad.jpg",
			clues: [
				{ ms: "Beliau memulakan Sabah Times pada Januari 1953. Itulah akhbar harian Inggeris pertama di Borneo Utara, nama Sabah pada masa itu.", en: "He started the Sabah Times in January 1953. It was the first English daily in North Borneo, as Sabah was then called." },
				{ ms: "Akhbar beliau berbahasa Inggeris. Selepas bergabung dengan North Borneo News pada 1954, akhbar itu turut memuatkan satu halaman berita dalam bahasa Melayu dan Dusun.", en: "His paper was in English. After it merged with the North Borneo News in 1954, it also carried a page of news in Malay and Dusun." },
				{ ms: "Jalan ini menyusuri tepi laut Kota Kinabalu dan membawa nama Ketua Menteri Sabah yang pertama. Satu bahagian melalui pusat bandar, satu lagi dari pelabuhan ke Jalan UMS.", en: "This street follows the Kota Kinabalu waterfront and carries the name of Sabah’s first Chief Minister. One stretch runs through the city centre, the other from the port to Jalan UMS." },
			],
			contribution: {
				title: { ms: "Ruang untuk bahasa Melayu dan Dusun dalam akhbar harian.", en: "Room for Malay and Dusun in a daily newspaper." },
				body: {
					ms: "Tun Fuad Stephens mengasaskan Sabah Times. Laporan kerajaan bagi tahun 1954 mencatat bahawa halaman berita Melayu dan Dusun dalam akhbar gabungannya menarik minat penduduk pribumi dan menambah edaran.",
					en: "Tun Fuad Stephens founded the Sabah Times. The government’s report for 1954 noted that the page of Malay and Dusun news in the merged paper appealed to native communities and raised its circulation.",
				},
				also: {
					ms: "Sesetengah peta mengeja nama jalan ini tanpa huruf s di hujung: Jalan Tun Fuad Stephen.",
					en: "Some maps spell the road without the last s: Jalan Tun Fuad Stephen.",
				},
			},
			timeline: [
				{ year: "1920", ms: "Lahir pada 14 September 1920 di Kudat, Sabah.", en: "Born on 14 September 1920 in Kudat, Sabah." },
				{ year: "1948", ms: "Beliau bekerja tetap dengan akhbar North Borneo News. Beliau juga menulis ruangan dengan nama pena seperti Vox Populi.", en: "He worked regularly for the North Borneo News. He also wrote columns under pen names such as Vox Populi." },
				{ year: "1953", ms: "Beliau memulakan Sabah Times.", en: "He started the Sabah Times." },
				{ year: "1954", ms: "Sabah Times bergabung dengan North Borneo News. Penyunting kedua-dua akhbar bersama-sama mengendalikan akhbar baharu itu.", en: "The Sabah Times merged with the North Borneo News. The editors of both papers ran the new one together." },
				{ year: "1959", ms: "Pada November 1959, beliau mencadangkan supaya nama Borneo Utara ditukar kepada Sabah. Gabenor menasihati beliau supaya menarik balik usul itu.", en: "In November 1959 he proposed changing the name of North Borneo to Sabah. The Governor advised him to withdraw the motion." },
				{ year: "1961", ms: "Beliau pada mulanya menentang cadangan Malaysia, kemudian mengubah pendirian. Pada Julai 1961, beliau dan Yeo Cheng Hoe dari Sarawak mencadangkan Malaysia Solidarity Consultative Committee untuk mengkaji cadangan itu.", en: "He first opposed the plan for Malaysia, then changed his mind. In July 1961 he and Yeo Cheng Hoe of Sarawak proposed the Malaysia Solidarity Consultative Committee to study it." },
				{ year: "1963", ms: "Tun Fuad Stephens, pengasas Sabah Times, menjadi Ketua Menteri Sabah yang pertama apabila Malaysia dibentuk pada 1963.", en: "Tun Fuad Stephens, founder of the Sabah Times, became Sabah’s first Chief Minister when Malaysia was formed in 1963." },
				{ year: "1973", ms: "Beliau menjadi ketua negeri Sabah pada September 1973. Sebelum awal 1970-an, beliau dikenali sebagai Donald Stephens.", en: "He became Sabah’s head of state in September 1973. Until the early 1970s he was known as Donald Stephens." },
				{ year: "1976", ms: "Beliau kembali sebagai Ketua Menteri pada bulan April. Beliau meninggal dunia pada 6 Jun 1976.", en: "He returned as Chief Minister in April. He died on 6 June 1976." },
				{ year: "1998", ms: "Beliau dianugerahi gelaran Tokoh Wartawan Negara selepas meninggal dunia, atas kerja perintisnya dalam kewartawanan di Sabah.", en: "He was named National Journalism Laureate after his death, for his pioneering work in Sabah journalism." },
			],
			sources: [
				{
					label: same("Colony of North Borneo · Annual Report 1954, pp. 124–125"),
					site: "seadelt.net",
					href: "https://seadelt.net/Asset/Source/Document_ID-432_No-01.pdf#page=142",
				},
				{
					label: same("Yayasan Tun Fuad Stephens · Biography"),
					site: "yayasantunfuad.org.my",
					href: "https://yayasantunfuad.org.my/tun-fuad-stephen-biography/",
				},
				{
					label: same("Danny Wong Tze Ken · The Name of Sabah and the Sustaining of a New Identity in a New Nation (Archipel, 2015)"),
					site: "journals.openedition.org",
					href: "https://journals.openedition.org/archipel/495",
				},
				{
					label: same("Saimin Ginsari and Joseph M. Fernando · Donald Stephens and the formation of Malaysia (Sejarah), p. 184"),
					site: "ejournal.um.edu.my",
					href: "https://ejournal.um.edu.my/index.php/SEJARAH/article/download/9289/6588/18919",
				},
				{
					label: same("Malay Mail · Fuad Stephens’s children on “Bapa dari Sabah” (2018)"),
					site: "malaymail.com",
					href: "https://www.malaymail.com/news/malaysia/2018/09/16/malaysia-today-through-the-eyes-of-bapa-dari-sabah-fuad-stephenss-children/1672981",
				},
				{
					label: same("Penang Travel Tips · Jalan Tun Fuad Stephen"),
					site: "penang-traveltips.com",
					href: "https://www.penang-traveltips.com/malaysia/sabah/kota-kinabalu/jalan-tun-fuad-stephen.htm",
				},
			],
		},
		{
			id: "zaba",
			published: "2026-12-31",
			wikidata: "Q8064849",
			hash: "zaba",
			answer: "zaba",
			person: "Za’ba",
			video: "",
			poster: "/img/reel-zaba.jpg",
			clues: [
				{ ms: "Pada usia 12 tahun, ketika belajar bahasa Arab, beliau berazam menulis sebuah buku nahu, iaitu tatabahasa, untuk bahasa Melayu.", en: "At 12, while learning Arabic, he made up his mind to write a book of nahu, or grammar, for Malay." },
				{ ms: "Beliau ketua pengarang dan penterjemah kanan Pejabat Karang Mengarang di Tanjung Malim. Menjelang 1931, pejabat kecil itu telah menghasilkan 40 buku teks untuk sekolah Melayu.", en: "He was chief editor and senior translator at the Pejabat Karang Mengarang, the book office in Tanjung Malim. By 1931 that small office had produced 40 textbooks for Malay schools." },
				{ ms: "Persiaran Zaaba jalan gelung di Taman Tun Dr Ismail, Kuala Lumpur, yang keluar dari Jalan Datuk Sulaiman. Papan tandanya dieja Zaaba, manakala nama pena Zainal Abidin Ahmad dieja Za’ba.", en: "Persiaran Zaaba is a loop road in Taman Tun Dr Ismail, Kuala Lumpur, off Jalan Datuk Sulaiman. The sign spells it Zaaba, while the pen name of Zainal Abidin Ahmad is spelt Za’ba." },
			],
			contribution: {
				title: { ms: "Buku nahu dan karangan untuk sekolah Melayu.", en: "Grammar and composition books for Malay schools." },
				body: {
					ms: "Za’ba menulis Pelita Bahasa Melayu dalam tiga jilid. Jilid pertama tentang nahu, manakala jilid kedua dan ketiga mengajar murid mengarang. Hampir semua contoh dalam jilid ketiga dipetik daripada tulisan dan akhbar Melayu sebenar.",
					en: "Za’ba wrote Pelita Bahasa Melayu in three volumes. The first is about grammar, while the second and third teach pupils to write compositions. Nearly all the examples in the third come from real Malay writing and newspapers.",
				},
				also: {
					ms: "Buku teks Pejabat Karang Mengarang ialah kerja berpasukan. R. O. Winstedt menjadi Pengarang Am dan O. T. Dussek menjadi Pengarang.",
					en: "The office’s textbooks were team work. R. O. Winstedt was General Editor and O. T. Dussek was Editor.",
				},
			},
			timeline: [
				{ year: "1895", ms: "Lahir pada 16 September 1895 di Kampung Bukit Kerdas, Batu Kikir, Negeri Sembilan.", en: "Born on 16 September 1895 in Kampung Bukit Kerdas, Batu Kikir, Negeri Sembilan." },
				{ year: "1915", ms: "Beliau lulus peperiksaan Senior Cambridge, anak Melayu pertama di Negeri Sembilan yang berjaya.", en: "He passed the Senior Cambridge examination, the first Malay in Negeri Sembilan to do so." },
				{ year: "1916", ms: "Beliau mula mengajar di Johor Bahru dan mula menulis rencana untuk akhbar.", en: "He began teaching in Johor Bahru and writing articles for newspapers." },
				{ year: "1924", ms: "Beliau berpindah ke Maktab Perguruan Sultan Idris di Tanjung Malim dan bekerja di sana hingga 1939. Rumahnya di situ kini sebuah muzium.", en: "He moved to the Sultan Idris Training College in Tanjung Malim and worked there until 1939. His house there is now a museum." },
				{ year: "1930", ms: "Beliau menerbitkan Rahsia Ejaan Jawi. Pada 1941 terbit pula Daftar Ejaan Melayu, senarai ejaan Jawi dan Rumi.", en: "He published Rahsia Ejaan Jawi, on Jawi spelling. In 1941 came Daftar Ejaan Melayu, a list of spellings in Jawi and Rumi." },
				{ year: "1947", ms: "Beliau menandatangani prakata jilid ketiga Pelita Bahasa Melayu di Kuala Lumpur pada 19 April 1947. Dalam prakata itu, beliau menulis bahawa setiap bahasa yang hidup akan berkembang dan berubah.", en: "He signed the preface to the third volume of Pelita Bahasa Melayu in Kuala Lumpur on 19 April 1947. In it he wrote that every living language grows and changes." },
				{ year: "1956", ms: "Zainal Abidin Ahmad, yang menulis dengan nama pena Za’ba, menerima gelaran Pendeta daripada Kongres Bahasa dan Persuratan Melayu di Johor Bahru pada September 1956.", en: "Zainal Abidin Ahmad, who wrote under the pen name Za’ba, was given the title Pendeta, meaning scholar, by the Malay language and literature congress in Johor Bahru in September 1956." },
				{ year: "1965", ms: "Koleksi buku dan suratnya diserahkan kepada Universiti Malaya pada 16 Oktober 1965.", en: "His collection of books and letters was given to Universiti Malaya on 16 October 1965." },
				{ year: "1973", ms: "Universiti Kebangsaan Malaysia menganugerahi beliau ijazah kehormat pada 23 Jun 1973. Beliau meninggal dunia pada 23 Oktober 1973.", en: "Universiti Kebangsaan Malaysia gave him an honorary doctorate on 23 June 1973. He died on 23 October 1973." },
			],
			sources: [
				{
					label: same("Arkib Negara Malaysia · Tan Sri Zainal Abidin bin Ahmad (Za’ba)"),
					site: "pustakailmu.arkib.gov.my",
					href: "https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/kenali-tokoh/tan-sri-zainal-abidin-bin-ahmad-zaba",
				},
				{
					label: same("Za’ba · Pelita Bahasa Melayu, Penggal III, preface and list of works (scan)"),
					site: "commons.wikimedia.org",
					href: "https://commons.wikimedia.org/wiki/File:Pelita_Bahasa_Melayu_Penggal_III.pdf",
				},
				{
					label: same("Ishak Saat · Zainal Abidin Ahmad (Za’ba): Sejarah pemikiran dan perjuangan (Jurnal Melayu Sedunia, 2026), pp. 39–41"),
					site: "jummec.um.edu.my",
					href: "https://jummec.um.edu.my/index.php/jurnalmelayusedunia/article/download/77538/20968/219757#page=7",
				},
				{
					label: same("Universiti Pendidikan Sultan Idris · Za’ba’s House"),
					site: "pustaka2.upsi.edu.my",
					href: "https://pustaka2.upsi.edu.my/edutourism/zabas-house/",
				},
				{
					label: same("The Edge Malaysia · Streetscapes: Persiaran Zaaba"),
					site: "theedgemalaysia.com",
					href: "https://theedgemalaysia.com/article/streetscapes-where-streets-have-no-%E2%80%A6-people",
				},
				{
					label: same("Universiti Malaya Library · Special collections"),
					site: "umlib.um.edu.my",
					href: "https://umlib.um.edu.my/special-collection",
				},
			],
		},
		{
			id: "hslee",
			published: "2027-01-01",
			wikidata: "Q5724797",
			hash: "hslee",
			answer: "hslee",
			person: "Tun H.S. Lee",
			video: "",
			poster: "/img/reel-hslee.jpg",
			clues: [
				{ ms: "Pada Januari 1952, beliau selaku pengerusi MCA Selangor mengumumkan kerjasama dengan Dato’ Yahaya daripada UMNO Kuala Lumpur untuk pilihan raya perbandaran. Calon bersama mereka memenangi 9 daripada 12 kerusi.", en: "In January 1952, as chairman of MCA Selangor, he announced with Dato’ Yahaya of UMNO Kuala Lumpur that they would work together in the municipal election. Their joint candidates won 9 of the 12 seats." },
				{ ms: "Pada 1956 beliau ke London sebagai seorang daripada empat wakil Perikatan, yang diketuai Tunku Abdul Rahman. Beliau antara yang menandatangani laporan persidangan pada 8 Februari, yang menyasarkan kemerdekaan menjelang Ogos 1957 jika boleh.", en: "In 1956 he went to London as one of the four Alliance representatives, led by Tunku Abdul Rahman. He was among those who signed the conference report on 8 February, which aimed for independence by August 1957 if possible." },
				{ ms: "Jalan Tun H.S. Lee dahulu bernama High Street, kemudian Jalan Bandar. Ia menghubungkan Jalan Syed Putra dengan Jalan Gereja di Kuala Lumpur, dan ada rumah kedainya yang berasal dari 1880-an.", en: "Jalan Tun H.S. Lee was once High Street, then Jalan Bandar. It links Jalan Syed Putra with Jalan Gereja in Kuala Lumpur, and some of its shophouses date from the 1880s." },
			],
			contribution: {
				title: { ms: "Menteri Kewangan pertama Persekutuan Tanah Melayu.", en: "First Finance Minister of the Federation of Malaya." },
				body: {
					ms: "Tun H.S. Lee ialah Menteri Kewangan pertama Persekutuan Tanah Melayu, dari 1957 hingga 1959. Sebelum itu beliau membantu menubuhkan MCA, memainkan peranan penting dalam kerjasama pilihan raya dengan UMNO di Kuala Lumpur dan menyertai rundingan kemerdekaan di London.",
					en: "Tun H.S. Lee was the first Finance Minister of the Federation of Malaya, from 1957 to 1959. Before that he helped to found the MCA, played a key part in its election pact with UMNO in Kuala Lumpur and joined the independence talks in London.",
				},
				also: {
					ms: "Rundingan di London bukan kerja seorang. Tunku Abdul Rahman, Dato’ Abdul Razak, Dr Ismail dan empat wakil Raja-Raja Melayu turut berunding.",
					en: "The London talks were not one man’s work. Tunku Abdul Rahman, Dato’ Abdul Razak, Dr Ismail and four representatives of the Malay Rulers also took part.",
				},
			},
			timeline: [
				{ year: "1923", ms: "Beliau, yang lahir di Hong Kong, menerima ijazah daripada Universiti Cambridge pada 1923.", en: "He was born in Hong Kong and took his degree at the University of Cambridge in 1923." },
				{ year: "1924", ms: "Beliau datang ke Tanah Melayu pada 1924 dan kemudian melombong bijih timah di Kepong.", en: "He came to Malaya in 1924 and went into tin mining in Kepong." },
				{ year: "1949", ms: "Beliau membantu menubuhkan Persatuan Cina Tanah Melayu, atau MCA, pada 1949.", en: "He helped to found the Malayan Chinese Association, or MCA, in 1949." },
				{ year: "1952", ms: "Kuala Lumpur mengadakan pilihan raya perbandaran pada 16 Februari 1952. Calon UMNO dan MCA menang 9 kerusi, Parti Kemerdekaan Malaya 2 dan calon bebas 1.", en: "Kuala Lumpur held its municipal election on 16 February 1952. UMNO and MCA candidates won 9 seats, the Independence of Malaya Party 2 and an independent 1." },
				{ year: "1956", ms: "Persidangan kemerdekaan dibuka di Lancaster House, London, pada 18 Januari 1956 dan berlangsung selama tiga minggu.", en: "The independence conference opened at Lancaster House, London, on 18 January 1956 and lasted three weeks." },
				{ year: "1957", ms: "Persekutuan Tanah Melayu merdeka pada 31 Ogos 1957. Beliau menjadi Menteri Kewangannya yang pertama.", en: "The Federation of Malaya became independent on 31 August 1957. He became its first Finance Minister." },
				{ year: "1959", ms: "Beliau bersara daripada politik pada 1959.", en: "He retired from politics in 1959." },
				{ year: "1988", ms: "Beliau meninggal dunia pada 1988.", en: "He died in 1988." },
				{ year: "2010", ms: "Keluarganya menyerahkan kertas peribadinya kepada perpustakaan ISEAS di Singapura pada 2010. Koleksi itu mengandungi kira-kira 180,000 dokumen.", en: "His family gave his private papers to the ISEAS library in Singapore in 2010. The collection holds about 180,000 documents." },
			],
			sources: [
				{
					label: same("Arkib Negara Malaysia · Parti Perikatan: Simbol pakatan antara kaum"),
					site: "pustakailmu.arkib.gov.my",
					href: "https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/imbasan-fakta/parti-perikatan-simbol-pakatan-antara-kaum",
				},
				{
					label: same("Arkib Negara Malaysia · Persidangan Malaya Merdeka di London"),
					site: "pustakailmu.arkib.gov.my",
					href: "https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/jendela-sejarah/persidangan-malaya-merdeka-di-london",
				},
				{
					label: same("Report of the Federation of Malaya Constitutional Conference, London, 1956 (paragraph 75 and signatures)"),
					site: "en.wikisource.org",
					href: "https://en.wikisource.org/wiki/Federation_of_Malaya_Agreement",
				},
				{
					label: same("The Edge Malaysia · Jalan Tun H.S. Lee, once High Street (2023)"),
					site: "theedgemalaysia.com",
					href: "https://theedgemalaysia.com/node/667781",
				},
				{
					label: same("ISEAS Library · H.S. Lee private papers"),
					site: "iseas.edu.sg",
					href: "https://iseas.edu.sg/library/blog/highlights-happenings/hslee",
				},
				{
					label: same("ISEAS SEALionPLUS · H.S. Lee, biography"),
					site: "sealionplus.iseas.edu.sg",
					href: "https://sealionplus.iseas.edu.sg/nodes/view/5142",
				},
				{
					label: same("Sunway University · Malaya before Merdeka, mirrored in the life of H.S. Lee"),
					site: "sunwayuniversity.edu.my",
					href: "https://sunwayuniversity.edu.my/explore/thinkpieces/malaya-before-merdeka-mirrored-in-the-life-of-hs-lee",
				},
				{
					label: same("Kementerian Kewangan Malaysia · Mantan Menteri Kewangan"),
					site: "mof.gov.my",
					href: "https://www.mof.gov.my/portal/ms/profil/sejarah/mantan-menteri-kewangan",
				},
			],
		},
		{
			id: "foss",
			published: "2027-01-02",
			wikidata: "Q18534223",
			hash: "foss",
			answer: "foss",
			person: "Josephine Foss",
			video: "",
			poster: "/img/reel-foss.jpg",
			clues: [
				{ ms: "Beliau membantu membayar yuran sekolah dan yuran peperiksaan Constance Choong, kata bekas murid itu, yang masuk sekolah pada 1926 ketika berumur tujuh tahun. Kemudian beliau mencadangkan Constance menjadi guru, dan Constance mengajar di sebuah sekolah di Jalan Bukit Bintang selama 15 tahun.", en: "She helped to pay Constance Choong’s school and exam fees, said the former pupil, who joined the school in 1926 at the age of seven. Later she recommended Constance as a teacher, and Constance taught at a school in Bukit Bintang Road for 15 years." },
				{ ms: "Beliau memohon tanah daripada Pegawai Daerah, Raja Uda Raja Mohamed, untuk sekolah yang sudah sesak di rumah kedai. Sukarelawan membantu mengeringkan tanah paya itu, dan bangunan dengan empat bilik darjah siap pada 1928.", en: "She asked the District Officer, Raja Uda Raja Mohamed, for land for a school that had outgrown its shophouse. Volunteers helped to drain the swampy ground, and a building with four classrooms went up in 1928." },
				{ ms: "Jalan Foss di Pudu, Kuala Lumpur, mengambil nama beliau kerana usahanya untuk sekolah di situ. Jalan ke sekolah itu mula-mula dipanggil Foss Road. Sekolahnya kini SMK (P) Pudu.", en: "Jalan Foss in Pudu, Kuala Lumpur, took her name for the work she did for the school there. The road to the school was first called Foss Road. The school is now SMK (P) Pudu." },
			],
			contribution: {
				title: { ms: "Guru besar yang membesarkan sekolah perempuan di Pudu.", en: "The headmistress who built up a girls’ school in Pudu." },
				body: {
					ms: "Josephine Foss ialah guru besar Pudu English School di Kuala Lumpur dari 1926 hingga 1942. Beliau mendapatkan tanah dan dana untuk bangunan baharu, membuka asrama, dan memasukkan badminton, tenis, bola jaring dan bola keranjang dalam kehidupan sekolah.",
					en: "Josephine Foss was headmistress of Pudu English School in Kuala Lumpur from 1926 to 1942. She found land and money for new buildings, opened a boarding house, and made badminton, tennis, netball and basketball part of school life.",
				},
				also: {
					ms: "Josephine Foss bukan pengasas sekolah itu, walaupun ada laman yang menulis begitu. Cik Gage-Brown memulakannya pada 1914, tahun Josephine Foss pergi mengajar di Peking. Guru, sukarelawan dan penderma tempatan turut membangunkannya.",
					en: "Josephine Foss did not found the school, although some pages say so. Miss Gage-Brown started it in 1914, the year Josephine Foss went to teach in Peking. Teachers, volunteers and local donors helped to build it up.",
				},
			},
			timeline: [
				{ year: "1887", ms: "Lahir pada 1887, anak keenam daripada 13 beradik dalam sebuah keluarga dari Croydon, England.", en: "Born in 1887, the sixth of 13 children in a family from Croydon, England." },
				{ year: "1914", ms: "Cik Gage-Brown memulakan Pudu English School pada 1914. Pada tahun yang sama, Josephine Foss merentas Rusia dengan kereta api untuk mengajar di Peking.", en: "Miss Gage-Brown started Pudu English School in 1914. In the same year Josephine Foss crossed Russia by train to teach in Peking." },
				{ year: "1923", ms: "Pudu English School menumpang di rumah kedai dua tingkat di 77 Pudu Road, kini Jalan Pudu. Pada 1923 sekolah itu ada 84 murid dan sudah penuh sesak.", en: "Pudu English School was in a two-storey shophouse at 77 Pudu Road, now Jalan Pudu. In 1923 it had 84 pupils and was full to overflowing." },
				{ year: "1926", ms: "Beliau menjadi guru besar kedua sekolah itu pada 1926 dan berkhidmat hingga 1942, kira-kira 16 tahun.", en: "She became the school’s second headmistress in 1926 and served until 1942, about 16 years." },
				{ year: "1928", ms: "Bangunan setingkat dengan empat bilik darjah siap di tapak baharu pada 1928.", en: "A single-storey building with four classrooms was finished on the new site in 1928." },
				{ year: "1963", ms: "Beliau kembali melawat sekolah di Pudu itu pada 1963, atas jemputan bekas murid.", en: "She came back to visit the school in Pudu in 1963, at the invitation of former pupils." },
				{ year: "1981", ms: "Pudu English Secondary School ditukar nama menjadi SMK (P) Pudu pada 1981.", en: "Pudu English Secondary School was renamed SMK (P) Pudu in 1981." },
				{ year: "1983", ms: "Beliau meninggal dunia di London pada 1983, ketika berumur 96 tahun.", en: "She died in London in 1983, aged 96." },
			],
			sources: [
				{
					label: same("HELP University · At 101 years, Constance still cares for the future of young people"),
					site: "university.help.edu.my",
					href: "https://university.help.edu.my/at-101-years-constance-still-cares-for-the-future-of-young-people/",
				},
				{
					label: same("Dictionary of Christian Biography in Asia · Josephine Foss"),
					site: "dcbasia.org",
					href: "https://dcbasia.org/biography/foss-josephine",
				},
				{
					label: same("Pudu English School · School history slides"),
					site: "slideserve.com",
					href: "https://www.slideserve.com/mcrowley/history-powerpoint-ppt-presentation",
				},
				{
					label: same("Free Malaysia Today · Jalan Foss and Josephine Foss (2024)"),
					site: "freemalaysiatoday.com",
					href: "https://www.freemalaysiatoday.com/category/nation/2024/01/07/pioneer-missionary-who-educated-girls-and-fed-bandits",
				},
				{
					label: same("Inside Croydon · Josephine Foss of Croydon (2026)"),
					site: "insidecroydon.com",
					href: "https://insidecroydon.com/2026/01/11/this-teachers-foss-way-always-led-her-back-to-south-east-asia/",
				},
				{
					label: same("Zafigo · Places in Malaysia named after women (2021)"),
					site: "zafigo.com",
					href: "https://zafigo.com/travel/zafigo-stories/20210813-places-in-malaysia-named-after-women/",
				},
				{
					label: same("Cambridge University Library · Pudu English School photographs"),
					site: "archivesearch.lib.cam.ac.uk",
					href: "https://archivesearch.lib.cam.ac.uk/repositories/2/resources/702",
				},
			],
		},
	],
};
