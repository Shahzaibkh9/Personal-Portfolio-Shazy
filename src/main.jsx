import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import Root from './Root'
import './styles.css'
import './terminals.css'
import './launch.css'
import './games/games.css'

// keep transitions time-accurate even when frames are dropped (slow devices / background tabs)
gsap.ticker.lagSmoothing(0)

createRoot(document.getElementById('root')).render(<Root />)
