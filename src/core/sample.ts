import { defaultSections, emptyContent, uid, type Content, type Image, type Portfolio, type TemplateId } from './model'
import { TEMPLATE_DESIGN } from './presets'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

const art = (width: number, height: number, alt: string, body: string): Image => ({
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${body}</svg>`)}`,
  width,
  height,
  alt,
})

const ferry = art(1600, 1200, 'Illustration of a small ferry crossing a fjord at dusk', `
<linearGradient id="s" x2="0" y2="1"><stop stop-color="#f3b38c"/><stop offset="1" stop-color="#f9dcc0"/></linearGradient>
<linearGradient id="w" x2="0" y2="1"><stop stop-color="#3f6288"/><stop offset="1" stop-color="#1b3352"/></linearGradient>
<path fill="url(#s)" d="M0 0h1600v760H0z"/><circle cx="1120" cy="430" r="120" fill="#fff3df"/>
<path fill="#c3a5ae" d="M0 560 210 380l170 130 240-250 260 270 190-150 260 210 270-170v400H0z"/>
<path fill="#7b88a8" d="M0 640l260-170 210 150 220-120 250 180 280-150 380 170v120H0z"/>
<path fill="#43597f" d="M0 480c120 40 210 160 360 190 120 25 210 60 260 100H0zM1600 420c-150 70-190 200-330 250-90 30-180 60-220 100h550z"/>
<path fill="url(#w)" d="M0 770h1600v430H0z"/><path fill="#f3c7a4" opacity=".5" d="M1040 790h160v12h-160zM1000 840h250v10h-250zM1060 892h130v10h-130zM980 960h290v12H980z"/>
<path fill="#16294a" opacity=".45" d="M480 900h520l-60 60H560z"/>
<path fill="#fbfaf6" d="M430 800h640l-70 110H510z"/><path fill="#d8472b" d="M457 842h586l-21 32H478z"/>
<path fill="#fbfaf6" d="M560 700h350v100H560z"/><path fill="#e4ddd0" d="M820 700h90v100h-90z"/><path fill="#fbfaf6" d="M640 620h170v80H640z"/><path fill="#d8472b" d="M690 540h70v80h-70z"/>
<path fill="#23406a" d="M590 726h46v40h-46zM656 726h46v40h-46zM722 726h46v40h-46zM660 640h130v34H660z"/>
<path stroke="#e9f0f5" stroke-width="7" opacity=".55" fill="none" d="M300 930c60-18 110 14 170 0s90-10 130 0M930 940c70-18 130 14 200 0s110-10 160 0"/>`)

const beds = [
  [90, 90, 430, 470, '#3f7a45'], [590, 90, 420, 220, '#8a9f3c'], [590, 380, 420, 180, '#c65a3a'], [1080, 90, 430, 470, '#5d9a55'],
  [90, 640, 640, 470, '#76a04b'], [800, 640, 300, 470, '#2f6a50'], [1170, 640, 340, 470, '#d59a35'],
] as const
const garden = art(1600, 1200, 'Illustration of garden beds seen from above', `<path fill="#e6d8b8" d="M0 0h1600v1200H0z"/>${beds
  .map(([x, y, w, h, color]) => {
    const cols = Math.floor((w - 50) / 72)
    const rows = Math.floor((h - 50) / 72)
    const [ox, oy] = [x + (w - cols * 72) / 2 + 36, y + (h - rows * 72) / 2 + 36]
    return `<rect x="${x + 14}" y="${y + 16}" width="${w}" height="${h}" rx="14" fill="#bfa877"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#6b4a33"/>${range(rows * cols)
      .map((i) => {
        const [cx, cy] = [ox + (i % cols) * 72, oy + Math.floor(i / cols) * 72]
        return `<circle cx="${cx}" cy="${cy}" r="27" fill="${color}"/><circle cx="${cx - 7}" cy="${cy - 7}" r="12" fill="#fff" opacity=".22"/>`
      })
      .join('')}`
  })
  .join('')}`)

const sound = art(1600, 1200, 'Illustration of a waveform', `<path fill="#2b1b3d" d="M0 0h1600v1200H0z"/><circle cx="800" cy="600" r="470" fill="#3a2552"/><circle cx="800" cy="600" r="330" fill="#4d3069"/>${range(41)
  .map((i) => {
    const h = 60 + 720 * Math.abs(Math.sin(i * 0.52) * Math.cos(i * 0.17)) * (1 - Math.abs(i - 20) / 26)
    return `<rect x="${108 + i * 34}" y="${600 - h / 2}" width="18" height="${h}" rx="9" fill="${i < 24 ? '#ffb27a' : '#8f74ad'}"/>`
  })
  .join('')}<path fill="#fff" d="M921 170h6v860h-6z"/><circle cx="924" cy="170" r="17" fill="#fff"/>`)

const numerals = art(1600, 1200, 'Illustration of the numerals eight, zero and seven on coloured panels', `
<path fill="#f0c33c" d="M0 0h534v1200H0z"/><path fill="#e9e4da" d="M534 0h533v1200H534z"/><path fill="#d9482b" d="M1067 0h533v1200h-533z"/>
<g fill="none" stroke="#161616" stroke-width="78"><circle cx="267" cy="430" r="122"/><circle cx="267" cy="742" r="150"/><rect x="655" y="308" width="290" height="584" rx="145"/></g>
<path fill="#f6efe2" d="M1150 269h370v80l-196 582h-90l192-580h-276z"/>`)

const portrait = art(1200, 1500, 'Illustrated portrait of a person with short dark hair and round glasses', `
<path fill="#c9d6e6" d="M0 0h1200v1500H0z"/><circle cx="860" cy="430" r="330" fill="#dfe8f2"/>
<path fill="#1f3a63" d="M130 1500c10-250 150-370 350-410h240c200 40 340 160 350 410z"/><path fill="#17294a" d="M720 1090c200 40 340 160 350 410H820c20-160-20-300-100-410z"/>
<path fill="#d79a78" d="M490 900h220v210c-30 80-190 80-220 0z"/><path fill="#bd7f60" d="M490 960c60 70 150 80 220 20v60c-70 40-160 20-220-30z"/>
<path fill="#e8b08d" d="M400 560c0-190 90-280 200-280s200 90 200 280c0 210-80 400-200 400S400 770 400 560z"/><path fill="#d79a78" d="M690 330c70 50 110 120 110 230 0 210-80 400-200 400 90-90 130-240 130-400 0-90-10-170-40-230z"/>
<path fill="#241c1f" d="M380 600c-40-240 60-390 230-390 190 0 260 150 215 390-20-60-30-120-60-170-130 20-230-10-290-60-40 60-70 130-95 230z"/>
<g fill="none" stroke="#241c1f" stroke-width="13"><circle cx="512" cy="590" r="64"/><circle cx="688" cy="590" r="64"/><path d="M576 580q24-16 48 0"/></g>
<circle cx="514" cy="594" r="11" fill="#241c1f"/><circle cx="686" cy="594" r="11" fill="#241c1f"/>
<path fill="none" stroke="#b06f52" stroke-width="12" stroke-linecap="round" d="M600 640q-24 60 8 74M540 806q60 46 124-4"/>`)

/** Invented content that shows a template at its best. */
export function sampleContent(): Content {
  return {
    ...emptyContent(),
    profile: {
      name: 'Maren Holt',
      role: 'Product designer and front-end developer',
      tagline: 'I design calm software for everyday infrastructure: ferries, gardens, public services.',
      location: 'Bergen, Norway',
      status: 'Open to projects from March',
      photo: portrait,
      bio: 'I work where interface design meets code. Most of my projects start with **watching people use something frustrating**, and end with fewer screens than they had before.\n\nBefore going independent I led design at a transit company, where I learned to care about gloves, bad signal and low sun on a phone screen.',
      resume: null,
    },
    contact: {
      message: 'Working on something people rely on? I’d like to hear about it.',
      email: 'maren@example.com',
      phone: '',
      formEndpoint: '',
    },
    socials: [
      { id: uid(), label: 'GitHub', url: 'https://github.com' },
      { id: uid(), label: 'LinkedIn', url: 'https://linkedin.com' },
      { id: uid(), label: 'Are.na', url: 'https://are.na' },
    ],
    projects: [
      {
        id: uid(), title: 'Fjordline', role: 'Design lead', year: '2026', image: ferry,
        summary: 'A ferry timetable that works without signal. It opens on the next departure from the nearest quay, because that is what nine in ten people came to find.',
        tags: ['iOS', 'Offline first', 'Field research'], liveUrl: 'https://example.com', repoUrl: '',
      },
      {
        id: uid(), title: 'Allotment', role: 'Design and code', year: '2025', image: garden,
        summary: 'A shared planner for community gardens. Neighbours can see which beds are free, what grows well together and whose turn it is to water.',
        tags: ['React', 'TypeScript', 'Maps'], liveUrl: 'https://example.com', repoUrl: 'https://github.com',
      },
      {
        id: uid(), title: 'Undertone', role: 'Interface design', year: '2024', image: sound,
        summary: 'A browser tool for cleaning up field recordings. One slider replaces a rack of filters, and every change can be heard before it is kept.',
        tags: ['Web Audio', 'Prototyping'], liveUrl: 'https://example.com', repoUrl: '',
      },
      {
        id: uid(), title: 'Plain Numbers', role: 'Type design', year: '2023', image: numerals,
        summary: 'A set of numerals drawn for departure boards, legible at forty metres and in the rain.',
        tags: ['Type design', 'Accessibility'], liveUrl: '', repoUrl: 'https://github.com',
      },
    ],
    experience: [
      { id: uid(), role: 'Independent designer', company: 'Holt Studio', url: '', start: '2024', end: 'Present', location: 'Bergen', summary: 'Product design and front-end work for transport, culture and civic teams.' },
      { id: uid(), role: 'Lead product designer', company: 'Kystruten', url: '', start: '2021', end: '2024', location: 'Bergen', summary: '- Led a team of four across the passenger app and quay displays\n- Set up the design system used by six product teams' },
      { id: uid(), role: 'Interface designer', company: 'Northlight', url: '', start: '2018', end: '2021', location: 'Oslo', summary: 'Designed and built interactive guides for museums and archives.' },
    ],
    skills: [
      { id: uid(), name: 'Design', description: '', items: ['Interface design', 'Prototyping', 'Design systems', 'Field research'] },
      { id: uid(), name: 'Front end', description: '', items: ['TypeScript', 'React', 'CSS', 'Accessibility'] },
      { id: uid(), name: 'Tools', description: '', items: ['Figma', 'Blender', 'Git', 'Paper'] },
    ],
    education: [
      { id: uid(), degree: 'MA Interaction Design', school: 'Oslo School of Design', start: '2016', end: '2018', details: 'Thesis on wayfinding for people with low vision.' },
    ],
    achievements: [
      { id: uid(), title: 'Service Design Award', issuer: 'Nordic Transport Forum', year: '2026', url: '', description: 'For Fjordline.' },
      { id: uid(), title: 'Talk: Designing for gloves', issuer: 'Interface Days', year: '2025', url: '', description: '' },
    ],
    writing: [
      { id: uid(), title: 'The next departure is the whole product', date: 'May 2026', excerpt: 'What two winters on a quay taught me about defaults.', url: 'https://example.com', image: null },
      { id: uid(), title: 'Fewer screens, better questions', date: 'November 2025', excerpt: 'A way of running discovery that ends with less to build.', url: 'https://example.com', image: null },
    ],
  }
}

export function createPortfolio(template: TemplateId, content: Content = emptyContent(), name = ''): Portfolio {
  const now = Date.now()
  return {
    id: uid(),
    name: name || content.profile.name || 'Untitled portfolio',
    createdAt: now,
    updatedAt: now,
    content,
    design: { ...TEMPLATE_DESIGN[template] },
    sections: defaultSections(),
    seo: { title: '', description: '', url: '', lang: 'en' },
  }
}
