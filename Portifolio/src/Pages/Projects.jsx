import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"
import CadernoFechado from "../assets/VisualElements/CadernoFechado.png"
import "./Projects.css"

const projects = [
  {
    name: "Diário de Ideias",
    description:
      "Um conceito de aplicativo para guardar inspirações, organizar rascunhos e transformar pequenas notas em novos projetos.",
    imageAlt: "Ilustração abstrata de uma folha com anotações",
    note: "rascunho 01 · ideia em construção",
  },
]
const projectsPerSpread = 2
const spreadCount = Math.max(1, Math.ceil(projects.length / projectsPerSpread))
const projectEase = [0.2, 0.7, 0.18, 1]

function removeConnectedWhiteBackground(image) {
  const canvas = document.createElement("canvas")
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight

  const context = canvas.getContext("2d", { willReadFrequently: true })

  if (!context) {
    throw new Error("Não foi possível preparar a imagem da capa do caderno.")
  }

  context.drawImage(image, 0, 0)
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
  const { data } = imageData
  const pixelCount = canvas.width * canvas.height
  const queue = new Uint32Array(pixelCount)
  let queueStart = 0
  let queueEnd = 0

  function addBackgroundPixel(pixel) {
    const offset = pixel * 4
    const red = data[offset]
    const green = data[offset + 1]
    const blue = data[offset + 2]
    const lightest = Math.max(red, green, blue)
    const darkest = Math.min(red, green, blue)

    if (
      data[offset + 3] === 0 ||
      darkest < 238 ||
      lightest - darkest > 24
    ) {
      return
    }

    data[offset] = 0
    data[offset + 1] = 0
    data[offset + 2] = 0
    data[offset + 3] = 0
    queue[queueEnd] = pixel
    queueEnd += 1
  }

  for (let x = 0; x < canvas.width; x += 1) {
    addBackgroundPixel(x)
    addBackgroundPixel((canvas.height - 1) * canvas.width + x)
  }

  for (let y = 0; y < canvas.height; y += 1) {
    addBackgroundPixel(y * canvas.width)
    addBackgroundPixel(y * canvas.width + canvas.width - 1)
  }

  while (queueStart < queueEnd) {
    const pixel = queue[queueStart]
    const x = pixel % canvas.width
    const y = Math.floor(pixel / canvas.width)
    queueStart += 1

    if (x > 0) addBackgroundPixel(pixel - 1)
    if (x < canvas.width - 1) addBackgroundPixel(pixel + 1)
    if (y > 0) addBackgroundPixel(pixel - canvas.width)
    if (y < canvas.height - 1) {
      addBackgroundPixel(pixel + canvas.width)
    }
  }

  context.putImageData(imageData, 0, 0)
  return canvas.toDataURL("image/png")
}

function ProjectCard({ project, index, prefersReducedMotion }) {
  return (
    <motion.article
      className="projects-book__project"
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, x: index === 0 ? -12 : 12, y: 10 }
      }
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.4,
        delay: prefersReducedMotion ? 0 : index * 0.12,
        ease: projectEase,
      }}
    >
      <div
        className="projects-book__project-illustration"
        role="img"
        aria-label={project.imageAlt}
      >
        <span aria-hidden="true">IDEIA 01</span>
      </div>
      <h2>{project.name}</h2>
      <p>{project.description}</p>
      <span className="projects-book__project-note">{project.note}</span>
    </motion.article>
  )
}

export function Projects() {
  const prefersReducedMotion = useReducedMotion()
  const [coverSource, setCoverSource] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [currentSpread, setCurrentSpread] = useState(0)
  const [turnDirection, setTurnDirection] = useState("next")

  useEffect(() => {
    let cancelled = false
    const image = new Image()

    image.onload = () => {
      const coverWithTransparentBackground =
        removeConnectedWhiteBackground(image)

      if (!cancelled) {
        setCoverSource(coverWithTransparentBackground)
      }
    }
    image.onerror = () => {
      console.error("Não foi possível carregar a imagem da capa do caderno.")
    }
    image.src = CadernoFechado

    return () => {
      cancelled = true
      image.onload = null
      image.onerror = null
    }
  }, [])

  function changePage(direction) {
    if (direction === "next") {
      if (!isOpen) {
        setIsOpen(true)
        return
      }

      setTurnDirection("next")
      setCurrentSpread((spread) => Math.min(spread + 1, spreadCount - 1))
      return
    }

    if (currentSpread === 0) {
      setIsOpen(false)
      return
    }

    setTurnDirection("previous")
    setCurrentSpread((spread) => Math.max(spread - 1, 0))
  }

  const visibleProjects = projects.slice(
    currentSpread * projectsPerSpread,
    currentSpread * projectsPerSpread + projectsPerSpread,
  )

  return (
    <section className="projects-page" aria-labelledby="projects-page-title">
      <h1 className="projects-page__heading" id="projects-page-title">
        Projetos
      </h1>

      <motion.div
        animate={{ opacity: 1, x: isOpen ? 0 : "-25%" }}
        className={`projects-book${isOpen ? " projects-book--open" : ""}`}
        initial={
          prefersReducedMotion ? false : { opacity: 0, x: "-100vw" }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.9, ease: [0.2, 0.7, 0.18, 1] }
        }
      >
        <div
          className="projects-book__scene"
          role="group"
          aria-label="Caderno de projetos"
        >
          <div
            className="projects-book__spread"
            id="projects-book-pages"
            aria-hidden={!isOpen}
          >
            <motion.div
              className="projects-book__page projects-book__page--left"
              animate={{
                backgroundColor: isOpen ? "#f3efe3" : "#080808",
              }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.75,
                ease: projectEase,
              }}
            >
              <span className="projects-book__page-number">
                {String(currentSpread * projectsPerSpread + 1).padStart(
                  2,
                  "0",
                )}
              </span>
            </motion.div>
            <div className="projects-book__page projects-book__page--right">
              <span className="projects-book__page-number">
                {String(currentSpread * projectsPerSpread + 2).padStart(
                  2,
                  "0",
                )}
              </span>
            </div>
            <div className="projects-book__spine" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false} custom={turnDirection}>
              <motion.div
                key={currentSpread}
                className="projects-book__project-spread"
                aria-hidden={!isOpen}
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        opacity: 0,
                        x: turnDirection === "next" ? 12 : -12,
                      }
                }
                animate={{ opacity: isOpen ? 1 : 0, x: 0 }}
                exit={{
                  opacity: 0,
                  x: turnDirection === "next" ? -12 : 12,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.42,
                  delay: isOpen && !prefersReducedMotion ? 0.58 : 0,
                  ease: projectEase,
                }}
              >
                {visibleProjects.map((project, index) => (
                  <ProjectCard
                    index={index}
                    key={project.name}
                    prefersReducedMotion={prefersReducedMotion}
                    project={project}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.button
            animate={{ rotateY: isOpen ? -180 : 0 }}
            aria-controls="projects-book-pages"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Fechar caderno" : "Abrir caderno"}
            className="projects-book__cover"
            disabled={!coverSource}
            onClick={() => setIsOpen((open) => !open)}
            style={{ transformStyle: "preserve-3d" }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.95, ease: [0.22, 0.68, 0.18, 1] }
            }
            type="button"
          >
            <span className="projects-book__cover-face projects-book__cover-front">
              {coverSource && <img alt="" src={coverSource} />}
            </span>
            <span
              className="projects-book__cover-face projects-book__cover-back"
              aria-hidden="true"
            >
              <span>Ideias e rascunhos</span>
            </span>
          </motion.button>
        </div>
      </motion.div>

      <div className="projects-book__controls" aria-live="polite">
        <button
          aria-label="Ver páginas anteriores"
          disabled={!isOpen}
          onClick={() => changePage("previous")}
          type="button"
        >
          Anterior
        </button>
        <span>{isOpen ? `${currentSpread + 1} / ${spreadCount}` : "Capa"}</span>
        <button
          aria-label="Ver próximas páginas"
          disabled={isOpen && currentSpread >= spreadCount - 1}
          onClick={() => changePage("next")}
          type="button"
        >
          Próxima
        </button>
      </div>
    </section>
  )
}
