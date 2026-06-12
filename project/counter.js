// =========================================================
// QUIZ — state, questions, and rendering
// =========================================================

const QUESTIONS = [
  {
    question: 'O que é o biogás e de onde ele é originado?',
    options: [
      'Um combustível fóssil extraído do subsolo',
      'Um gás produzido pela decomposição de matéria orgânica por bactérias anaeróbias',
      'Um subproduto da destilação do petróleo',
      'Um gás liberado pela fotossíntese das plantas'
    ],
    correct: 1,
    feedback: 'O biogás é produzido pela digestão anaeróbia (sem oxigênio) de matéria orgânica por microrganismos. É composto principalmente de metano (CH₄) e CO₂.'
  },
  {
    question: 'O Paraná ocupa qual posição na produção nacional de soja?',
    options: [
      '1º lugar, maior produtor do Brasil',
      '2º lugar, representando cerca de 19% da produção nacional',
      '3º lugar, com menos de 10% da produção',
      '5º lugar, com produção concentrada no litoral'
    ],
    correct: 1,
    feedback: 'O Paraná é o 2º maior produtor de soja do Brasil, respondendo por aproximadamente 19% da produção nacional, com destaque para a região Oeste do estado.'
  },
  {
    question: 'O que é economia circular no contexto do agronegócio sustentável?',
    options: [
      'Um modelo em que os resíduos de um processo se tornam insumo de outro, fechando o ciclo produtivo',
      'A rotação de culturas em forma circular no campo',
      'Um sistema financeiro de cooperativas agrícolas',
      'A venda de produtos agrícolas em mercados locais'
    ],
    correct: 0,
    feedback: 'Na economia circular, os resíduos (dejetos animais, palha da soja) alimentam o biodigestor, gerando biogás (energia) e biofertilizante (nutrição do solo), eliminando o desperdício.'
  },
  {
    question: 'Qual é o principal benefício ambiental do biodigestor em relação aos dejetos animais?',
    options: [
      'Aumenta a produção de leite das vacas',
      'Elimina a necessidade de água na granja',
      'Reduz em até 90% as emissões de metano na atmosfera',
      'Aumenta a temperatura do solo para cultivo no inverno'
    ],
    correct: 2,
    feedback: 'O metano (CH₄) liberado por dejetos ao ar livre é um gás de efeito estufa 28 vezes mais potente que o CO₂. O biodigestor captura esse metano e o transforma em energia limpa.'
  },
  {
    question: 'Como o biofertilizante (digestato) beneficia o solo das lavouras?',
    options: [
      'Acidifica o solo para evitar pragas',
      'Substitui completamente a água de irrigação',
      'Fornece nutrientes como N, P e K e melhora a retenção de água no solo',
      'Impermeabiliza o solo contra erosão'
    ],
    correct: 2,
    feedback: 'O digestato é rico em nitrogênio, fósforo e potássio em formas prontamente disponíveis às plantas. Além disso, melhora a estrutura e a capacidade de retenção de água do solo.'
  }
]

function buildQuestionHTML(q, index) {
  const letters = ['A', 'B', 'C', 'D']
  return `
    <div class="quiz-question" data-index="${index}">
      <h3>${q.question}</h3>
      <div class="quiz-options" role="group" aria-label="Opções de resposta">
        ${q.options.map((opt, i) => `
          <button
            class="quiz-option"
            data-option="${i}"
            aria-label="Opção ${letters[i]}: ${opt}"
          >
            <span class="option-letter" aria-hidden="true">${letters[i]}</span>
            <span>${opt}</span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback-${index}" aria-live="polite"></div>
    </div>
  `
}

function getScoreMessage(score, total) {
  const pct = score / total
  if (pct === 1) return { title: 'Parabéns! Especialista em Agro Sustentável!', msg: 'Você acertou tudo! Seu conhecimento sobre biogás, soja e sustentabilidade é impressionante. O campo precisa de pessoas como você!' }
  if (pct >= 0.8) return { title: 'Excelente! Quase perfeito!', msg: 'Você tem ótimo domínio sobre agronegócio sustentável. Continue aprendendo sobre as tecnologias verdes que estão transformando o campo!' }
  if (pct >= 0.6) return { title: 'Bom trabalho!', msg: 'Você conhece bem o tema! Explore mais este site para aprofundar seu conhecimento sobre soja sustentável e biogás.' }
  return { title: 'Continue aprendendo!', msg: 'Este é só o começo! Leia as seções sobre o ciclo do biogás e os benefícios da economia circular para descobrir mais sobre o campo do futuro.' }
}

export function initQuiz() {
  const container = document.getElementById('quiz-container')
  const questionArea = document.getElementById('quiz-question-area')
  const resultEl = document.getElementById('quiz-result')
  const progressFill = document.getElementById('quiz-progress-fill')
  const progressText = document.getElementById('quiz-progress-text')
  if (!container || !questionArea) return

  let current = 0
  let score = 0
  let answered = false

  const updateProgress = () => {
    const pct = (current / QUESTIONS.length) * 100
    if (progressFill) {
      progressFill.style.width = `${pct}%`
      progressFill.setAttribute('aria-valuenow', pct)
    }
    if (progressText) {
      progressText.textContent = `Pergunta ${current + 1} de ${QUESTIONS.length}`
    }
  }

  const renderQuestion = (index) => {
    answered = false
    questionArea.innerHTML = buildQuestionHTML(QUESTIONS[index], index)
    updateProgress()

    const options = questionArea.querySelectorAll('.quiz-option')
    options.forEach(btn => {
      btn.addEventListener('click', () => {
        if (answered) return
        answered = true
        const chosen = parseInt(btn.dataset.option, 10)
        const correct = QUESTIONS[index].correct
        const isCorrect = chosen === correct
        if (isCorrect) score++

        options.forEach(b => {
          b.disabled = true
          const i = parseInt(b.dataset.option, 10)
          if (i === correct) b.classList.add('correct')
          if (i === chosen && !isCorrect) b.classList.add('wrong')
        })

        const feedbackEl = document.getElementById(`quiz-feedback-${index}`)
        if (feedbackEl) {
          feedbackEl.textContent = QUESTIONS[index].feedback
          feedbackEl.className = `quiz-feedback show feedback-${isCorrect ? 'correct' : 'wrong'}`
        }

        renderNav(index)
      })
    })

    renderNav(index)
  }

  const renderNav = (index) => {
    const existing = questionArea.querySelector('.quiz-nav')
    if (existing) existing.remove()

    const nav = document.createElement('div')
    nav.className = 'quiz-nav'

    if (answered) {
      const isLast = index === QUESTIONS.length - 1
      const btn = document.createElement('button')
      btn.className = 'btn btn-green'
      btn.style.marginLeft = 'auto'
      btn.textContent = isLast ? 'Ver Resultado' : 'Próxima Pergunta →'
      btn.addEventListener('click', () => {
        if (isLast) {
          showResult()
        } else {
          current++
          renderQuestion(current)
        }
      })
      nav.appendChild(btn)
    } else {
      const hint = document.createElement('p')
      hint.style.cssText = 'font-size:0.82rem;color:var(--color-text-muted);margin:0;'
      hint.textContent = 'Selecione uma resposta para continuar'
      nav.appendChild(hint)
    }

    questionArea.appendChild(nav)
  }

  const showResult = () => {
    questionArea.hidden = true
    if (progressText) progressText.textContent = 'Quiz concluído!'
    if (progressFill) {
      progressFill.style.width = '100%'
      progressFill.setAttribute('aria-valuenow', 100)
    }

    const { title, msg } = getScoreMessage(score, QUESTIONS.length)
    const scoreColor = score >= 4 ? 'var(--color-primary)' : score >= 3 ? 'var(--gold-500)' : 'var(--error-500)'

    if (resultEl) {
      resultEl.removeAttribute('hidden')
      resultEl.innerHTML = `
        <div class="quiz-score-circle" style="border-color:${scoreColor}; background:${scoreColor}15;">
          <span class="quiz-score-num" style="color:${scoreColor};">${score}</span>
          <span class="quiz-score-label">de ${QUESTIONS.length}</span>
        </div>
        <h3 class="quiz-result-title">${title}</h3>
        <p class="quiz-result-msg">${msg}</p>
        <button class="btn btn-green" id="quiz-restart">Tentar Novamente</button>
      `

      document.getElementById('quiz-restart')?.addEventListener('click', () => {
        current = 0
        score = 0
        answered = false
        resultEl.hidden = true
        questionArea.hidden = false
        renderQuestion(0)
      })
    }
  }

  renderQuestion(0)
}
