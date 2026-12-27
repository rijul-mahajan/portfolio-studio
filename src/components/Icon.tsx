const PATHS = {
  back: 'M10 3 5 8l5 5',
  next: 'm6 3 5 5-5 5',
  down: 'm3 6 5 5 5-5',
  plus: 'M8 3v10M3 8h10',
  close: 'm4 4 8 8M12 4l-8 8',
  check: 'm3 8.5 3.5 3.5L13 4.5',
  undo: 'M6 3 3 6l3 3M3 6h6a4 4 0 0 1 0 8H7',
  redo: 'm10 3 3 3-3 3M13 6H7a4 4 0 0 0 0 8h2',
  copy: 'M6 6h7v7H6zM3 10V3h7',
  trash: 'M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5',
  eye: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  hidden: 'M2 2l12 12M6.5 3.7A7 7 0 0 1 8 3.500C12 3.500 14.500 8 14.500 8a12 12 0 0 1-1.900 2.400M4 4.800A12 12 0 0 0 1.500 8S4 12.500 8 12.500a6.500 6.500 0 0 0 3-.7',
  desktop: 'M1.500 3h13v8h-13zM5.500 13.500h5M8 11v2.500',
  tablet: 'M3.500 1.500h9v13h-9zM7.200 12.500h1.600',
  phone: 'M4.500 1.500h7v13h-7zM7.200 12.500h1.600',
  download: 'M8 2.500v8M4.500 7.500 8 11l3.500-3.500M2.500 13.500h11',
  upload: 'M8 11V3M4.500 6 8 2.500 11.500 6M2.500 13.500h11',
  open: 'M6 3H3v10h10v-3M9 3h4v4M13 3 7.500 8.500',
  drag: 'M6 3.500v.01M10 3.500v.01M6 8v.01M10 8v.01M6 12.500v.01M10 12.500v.01',
  edit: 'm3 13 .7-3L10.500 3.200a1.400 1.400 0 0 1 2 2L5.800 12.200 3 13Z',
} as const

export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className={`icon icon-${name}`} viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
)
