import { useEffect, useState } from "react"
import CadernoAberto from "../assets/VisualElements/CadernoAberto.png"
import CadernoFechado from "../assets/VisualElements/CadernoFechado.png"
import "./Projects.css"

const projects = []
const projectsPerSpread = 2
const spreadCount = Math.max(1, Math.ceil(projects.length / projectsPerSpread))
const coverAnimationDuration = 2500
const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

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

function ProjectCard({ project }) {
  return (
    <article className="projects-book__project">
      {project.image && (
        <img
          className="projects-book__project-image"
          src={project.image}
          alt={project.imageAlt || ""}
        />
      )}
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <div className="projects-book__project-links">
        {project.links?.map((link) => (
          <a
            href={link.href}
            key={link.href}
            rel="noreferrer"
            target="_blank"
          >
            {link.label}
          </a>
        ))}
      </div>
    </article>
  )
}

export function Projects() {
  const [isOpening, setIsOpening] = useState(false)
  const [coverSource, setCoverSource] = useState("")
  const [isOpen, setIsOpen] = useState(
    () => window.matchMedia(reducedMotionQuery).matches,
  )
  const [page, setPage] = useState(0)
  const [pageDirection, setPageDirection] = useState("")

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

  useEffect(() => {
    if (!coverSource) {
      return undefined
    }

    if (window.matchMedia(reducedMotionQuery).matches) {
      return undefined
    }

    let openingTimeoutId
    let completionTimeoutId

    openingTimeoutId = window.setTimeout(() => {
      setIsOpening(true)
      completionTimeoutId = window.setTimeout(
        () => setIsOpen(true),
        coverAnimationDuration,
      )
    }, 2000)

    return () => {
      window.clearTimeout(openingTimeoutId)
      window.clearTimeout(completionTimeoutId)
    }
  }, [coverSource])

  const currentProjects = projects.slice(
    page * projectsPerSpread,
    (page + 1) * projectsPerSpread,
  )

  function changePage(nextPage) {
    setPageDirection(nextPage > page ? "next" : "previous")
    setPage(nextPage)
  }

  return (
    <section className="projects-page" aria-labelledby="projects-page-title">
      <h1 className="projects-page__heading" id="projects-page-title">
        Projetos
      </h1>

      <div
        className={`projects-book${isOpening ? " projects-book--opening" : ""}${isOpen ? " projects-book--open" : ""}`}
        style={{ "--projects-cover-duration": `${coverAnimationDuration}ms` }}
      >
        <img
          alt=""
          aria-hidden="true"
          className="projects-book__open-image"
          src={CadernoAberto}
        />

        <div
          aria-hidden={!isOpen}
          className={`projects-book__pages${pageDirection ? ` projects-book__pages--${pageDirection}` : ""}`}
          inert={!isOpen}
          key={page}
        >
          {[0, 1].map((side) => {
            const project = currentProjects[side]

            return (
              <div className="projects-book__page" key={side}>
                {project ? (
                  <ProjectCard project={project} />
                ) : (
                  <span className="projects-book__page-number">
                    {String(page * projectsPerSpread + side + 1).padStart(
                      2,
                      "0",
                    )}
                  </span>
                )}
              </div>
            )
          })}

          {currentProjects.length === 0 && (
            <p className="projects-book__empty">
              Os projetos aparecerão aqui assim que forem adicionados ao
              portfólio.
            </p>
          )}
        </div>

        <img
          alt=""
          aria-hidden="true"
          className="projects-book__cover"
          src={coverSource || CadernoFechado}
          style={{ opacity: coverSource ? undefined : 0 }}
        />
      </div>

      <div className="projects-book__controls" aria-live="polite">
        {projects.length > projectsPerSpread && (
          <>
            <button
              aria-label="Ver páginas anteriores"
              disabled={page === 0}
              onClick={() => changePage(page - 1)}
              type="button"
            >
              Anterior
            </button>
            <span>
              {page + 1} / {spreadCount}
            </span>
            <button
              aria-label="Ver próximas páginas"
              disabled={page === spreadCount - 1}
              onClick={() => changePage(page + 1)}
              type="button"
            >
              Próxima
            </button>
          </>
        )}
      </div>
    </section>
  )
}
