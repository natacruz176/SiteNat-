import { PageFlip } from "page-flip"
import { useEffect, useRef, useState } from "react"
import CadernoAberto from "../assets/VisualElements/CadernoAberto.png"
import CadernoFechado from "../assets/VisualElements/CadernoFechado.png"
import "./Projects.css"

const projects = []
const projectsPerSpread = 2
const spreadCount = Math.max(1, Math.ceil(projects.length / projectsPerSpread))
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

function createProjectPage(project, pageNumber, showEmptyMessage) {
  const page = document.createElement("div")
  page.className = "projects-book__page"

  if (project) {
    const card = document.createElement("article")
    card.className = "projects-book__project"

    if (project.image) {
      const image = document.createElement("img")
      image.className = "projects-book__project-image"
      image.src = project.image
      image.alt = project.imageAlt || ""
      card.appendChild(image)
    }

    const title = document.createElement("h3")
    title.textContent = project.name
    card.appendChild(title)

    const description = document.createElement("p")
    description.textContent = project.description
    card.appendChild(description)

    const links = document.createElement("div")
    links.className = "projects-book__project-links"

    project.links?.forEach((link) => {
      const anchor = document.createElement("a")
      anchor.href = link.href
      anchor.rel = "noreferrer"
      anchor.target = "_blank"
      anchor.textContent = link.label
      links.appendChild(anchor)
    })

    card.appendChild(links)
    page.appendChild(card)
  } else if (showEmptyMessage) {
    const emptyMessage = document.createElement("p")
    emptyMessage.className = "projects-book__empty"
    emptyMessage.textContent =
      "Os projetos aparecerão aqui assim que forem adicionados ao portfólio."
    page.appendChild(emptyMessage)
  }

  const pageNumberElement = document.createElement("span")
  pageNumberElement.className = "projects-book__page-number"
  pageNumberElement.textContent = String(pageNumber).padStart(2, "0")
  page.appendChild(pageNumberElement)

  return page
}

function createBookPages(coverSource) {
  const pages = []
  const cover = document.createElement("div")
  cover.className = "projects-book__page projects-book__cover-page"
  cover.dataset.density = "hard"

  const coverImage = document.createElement("img")
  coverImage.alt = ""
  coverImage.src = coverSource
  cover.appendChild(coverImage)
  pages.push(cover)

  const pageCount = spreadCount * projectsPerSpread

  for (let index = 0; index < pageCount; index += 1) {
    pages.push(
      createProjectPage(
        projects[index],
        index + 1,
        projects.length === 0 && index === 0,
      ),
    )
  }

  const backCover = document.createElement("div")
  backCover.className = "projects-book__page projects-book__back-cover"
  backCover.dataset.density = "hard"
  pages.push(backCover)

  return pages
}

export function Projects() {
  const flipBookHostRef = useRef(null)
  const flipBookRef = useRef(null)
  const [coverSource, setCoverSource] = useState("")
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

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

    const host = flipBookHostRef.current
    const reducedMotion = window.matchMedia(reducedMotionQuery).matches
    const flipBookElement = document.createElement("div")
    flipBookElement.className = "projects-book__flip-instance"
    flipBookElement.setAttribute("role", "group")
    flipBookElement.setAttribute("aria-label", "Caderno de projetos")
    host.appendChild(flipBookElement)

    const flipBook = new PageFlip(flipBookElement, {
      width: 520,
      height: 700,
      size: "stretch",
      minWidth: 100,
      maxWidth: 900,
      minHeight: 140,
      maxHeight: 1200,
      autoSize: false,
      usePortrait: true,
      showCover: true,
      flippingTime: reducedMotion ? 1 : 900,
      maxShadowOpacity: reducedMotion ? 0 : 0.5,
    })
    let active = true
    flipBook.on("flip", ({ data }) => {
      const nextPageIndex = Number(data)

      if (active) {
        setCurrentPageIndex(nextPageIndex)
        setIsOpen(nextPageIndex !== 0)
      }
    })
    flipBook.loadFromHTML(createBookPages(coverSource))
    flipBookRef.current = flipBook

    return () => {
      active = false
      flipBookRef.current = null
      flipBook.destroy()
    }
  }, [coverSource])

  function changePage(direction) {
    if (direction === "next") {
      flipBookRef.current?.flipNext()
      return
    }

    flipBookRef.current?.flipPrev()
  }

  const lastPageIndex = spreadCount * projectsPerSpread + 1
  const currentSpread = Math.min(
    spreadCount,
    Math.max(0, Math.ceil(currentPageIndex / projectsPerSpread)),
  )

  return (
    <section className="projects-page" aria-labelledby="projects-page-title">
      <h1 className="projects-page__heading" id="projects-page-title">
        Projetos
      </h1>

      <div className={`projects-book${isOpen ? " projects-book--open" : ""}`}>
        <img
          alt=""
          aria-hidden="true"
          className="projects-book__open-image"
          src={CadernoAberto}
        />

        <div className="projects-book__flip-host" ref={flipBookHostRef} />
      </div>

      <div className="projects-book__controls" aria-live="polite">
        <button
          aria-label="Ver páginas anteriores"
          disabled={currentPageIndex === 0}
          onClick={() => changePage("previous")}
          type="button"
        >
          Anterior
        </button>
        <span>
          {currentPageIndex === 0
            ? "Capa"
            : currentPageIndex === lastPageIndex
              ? "Contracapa"
              : `${currentSpread} / ${spreadCount}`}
        </span>
        <button
          aria-label="Ver próximas páginas"
          disabled={currentPageIndex === lastPageIndex}
          onClick={() => changePage("next")}
          type="button"
        >
          Próxima
        </button>
      </div>
    </section>
  )
}
