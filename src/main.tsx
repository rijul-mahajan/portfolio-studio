import '@fontsource-variable/instrument-sans/wght.css'
import './styles/base.css'
import './styles/landing.css'
import './styles/library.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { allFontFaces } from './render/fonts'

const faces = document.createElement('style')
faces.textContent = allFontFaces()
document.head.append(faces)

createRoot(document.getElementById('root')!).render(<App />)
