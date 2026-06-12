import './style.css'
import { initQuiz } from './counter.js'

// =========================================================
// HEADER — scroll behaviour
// =========================================================

function initHeader() {
  const header = document.querySelector('.site-header')
  if (!header) return

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

// =========================================================
// MOBILE NAV
// =========================================================

function initNav() {
  const hamburger = document.getElementById('nav-hamburger')
  const menu = document.getElementById('nav-menu')
  if (!hamburger || !menu) return

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('is-open')
    menu.classList.toggle('is-open', isOpen)
    hamburger.setAttribute('aria-expanded', String(isOpen))
  })

  menu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('is-open')
      menu.classList.remove('is-open')
      hamburger.setAttribute('aria-expanded', 'false')
    })
  })
}

// =========================================================
// HERO — image load animation
// =========================================================

function initHero() {
  const hero = document.querySelector('.hero')
  const img = hero?.querySelector('.hero-img')
  if (!hero || !img) return

  const activate = () => hero.classList.add('loaded')
  if (img.complete) {
    activate()
  } else {
    img.addEventListener('load', activate)
  }
}

// =========================================================
// ANIMATED COUNTERS (cycle stats)
// =========================================================

function animateCounter(el, target, duration = 1800) {
  const start = performance.now()
  const update = (now) => {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    el.textContent = Math.round(eased * target)
    if (progress < 1) requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}

function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]')
  if (!counters.length) return

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target
        const target = parseInt(el.dataset.target, 10)
        animateCounter(el, target)
        observer.unobserve(el)
      }
    })
  }, { threshold: 0.5 })

  counters.forEach(el => observer.observe(el))
}

// =========================================================
// CAROUSEL
// =========================================================

function initCarousel() {
  const track = document.getElementById('carousel-track')
  const prevBtn = document.getElementById('carousel-prev')
  const nextBtn = document.getElementById('carousel-next')
  const dotsContainer = document.getElementById('carousel-dots')
  if (!track) return

  const slides = track.querySelectorAll('.carousel-slide')
  const total = slides.length
  let current = 0
  let autoInterval

  const dotsEl = []

  slides.forEach((_, i) => {
    const dot = document.createElement('button')
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '')
    dot.setAttribute('aria-label', `Ir para imagem ${i + 1}`)
    dot.setAttribute('role', 'listitem')
    dot.addEventListener('click', () => goTo(i))
    dotsContainer.appendChild(dot)
    dotsEl.push(dot)
  })

  const goTo = (index) => {
    current = (index + total) % total
    track.style.transform = `translateX(-${current * 100}%)`
    dotsEl.forEach((d, i) => {
      d.classList.toggle('active', i === current)
    })
    slides.forEach((s, i) => {
      s.setAttribute('aria-hidden', String(i !== current))
    })
  }

  prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAuto() })
  nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAuto() })

  // Swipe support
  let startX = 0
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX }, { passive: true })
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      diff > 0 ? goTo(current + 1) : goTo(current - 1)
      resetAuto()
    }
  })

  const startAuto = () => { autoInterval = setInterval(() => goTo(current + 1), 5000) }
  const resetAuto = () => { clearInterval(autoInterval); startAuto() }

  goTo(0)
  startAuto()

  // Pause on hover
  track.closest('.carousel-wrapper')?.addEventListener('mouseenter', () => clearInterval(autoInterval))
  track.closest('.carousel-wrapper')?.addEventListener('mouseleave', startAuto)
}

// =========================================================
// CURIOSITY CARDS — flip interaction
// =========================================================

function initCuriosities() {
  const cards = document.querySelectorAll('.curiosity-card')

  cards.forEach(card => {
    const toggle = () => {
      const isFlipped = card.classList.toggle('flipped')
      card.setAttribute('aria-expanded', String(isFlipped))
    }

    card.addEventListener('click', toggle)
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggle()
      }
    })
  })
}

// =========================================================
// BENEFIT CARDS — accordion
// =========================================================

function initBenefits() {
  const cards = document.querySelectorAll('.benefit-card')

  cards.forEach(card => {
    const btn = card.querySelector('.benefit-header')
    const body = card.querySelector('.benefit-body')
    if (!btn || !body) return

    btn.addEventListener('click', () => {
      const isExpanded = card.getAttribute('aria-expanded') === 'true'

      // Close all others
      cards.forEach(c => {
        if (c !== card) {
          c.setAttribute('aria-expanded', 'false')
          c.querySelector('.benefit-header')?.setAttribute('aria-expanded', 'false')
          const b = c.querySelector('.benefit-body')
          if (b) b.hidden = true
        }
      })

      // Toggle this one
      const next = !isExpanded
      card.setAttribute('aria-expanded', String(next))
      btn.setAttribute('aria-expanded', String(next))
      body.hidden = !next
    })
  })
}

// =========================================================
// FADE-IN ON SCROLL
// =========================================================

function initFadeIn() {
  const elements = document.querySelectorAll(
    '.about-card, .cycle-step, .curiosity-card, .benefit-card, .section-header, .comic-panel'
  )

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in', 'visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })

  elements.forEach((el, i) => {
    el.classList.add('fade-in')
    el.style.transitionDelay = `${(i % 4) * 80}ms`
    observer.observe(el)
  })
}

// =========================================================
// ACCESSIBILITY — font size + high contrast
// =========================================================

function initAccessibility() {
  const toggle = document.getElementById('a11y-toggle')
  const panel = document.getElementById('a11y-panel')
  const increaseBtn = document.getElementById('font-increase')
  const decreaseBtn = document.getElementById('font-decrease')
  const resetBtn = document.getElementById('font-reset')
  const contrastBtn = document.getElementById('high-contrast')

  let scale = parseFloat(localStorage.getItem('ouro-verde-font-scale') || '1')
  let highContrast = localStorage.getItem('ouro-verde-contrast') === 'true'

  const applyScale = () => {
    document.documentElement.style.setProperty('--font-scale', scale)
    localStorage.setItem('ouro-verde-font-scale', scale)
  }

  const applyContrast = () => {
    document.body.classList.toggle('high-contrast', highContrast)
    contrastBtn?.setAttribute('aria-pressed', String(highContrast))
    localStorage.setItem('ouro-verde-contrast', String(highContrast))
  }

  // Restore on load
  applyScale()
  applyContrast()

  toggle?.addEventListener('click', () => {
    const isOpen = panel?.classList.toggle('is-open')
    toggle.setAttribute('aria-expanded', String(!!isOpen))
  })

  increaseBtn?.addEventListener('click', () => {
    if (scale < 1.4) { scale = Math.round((scale + 0.1) * 10) / 10; applyScale() }
  })

  decreaseBtn?.addEventListener('click', () => {
    if (scale > 0.8) { scale = Math.round((scale - 0.1) * 10) / 10; applyScale() }
  })

  resetBtn?.addEventListener('click', () => {
    scale = 1
    applyScale()
  })

  contrastBtn?.addEventListener('click', () => {
    highContrast = !highContrast
    applyContrast()
  })

  // Close panel when clicking outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.accessibility-bar')) {
      panel?.classList.remove('is-open')
      toggle?.setAttribute('aria-expanded', 'false')
    }
  })
}

// =========================================================
// INIT
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
  initHeader()
  initNav()
  initHero()
  initCounters()
  initCarousel()
  initCuriosities()
  initBenefits()
  initFadeIn()
  initAccessibility()
  initQuiz()
})
