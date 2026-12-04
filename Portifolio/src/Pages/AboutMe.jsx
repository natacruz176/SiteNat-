import { animate } from "motion"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router"
import { useEffect, useState } from "react"
import bioPaper from "../assets/VisualElements/FolhaAboutMe.png"
import skillPaper from "../assets/VisualElements/FolhaAmarelaAboutme.png"
import "./AboutMe.css"

const skills = ["HTML", "CSS", "JavaScript", "React"]
const biography =
  "Olá, me chamo Natã, tenho 16 anos e sou desenvolvedor. Gosto do que faço e sou capaz de realizar projetos impactantes com criatividade, agilidade e precisão. Atualmente, sei HTML, CSS e JavaScript."

export function AboutMe() {
  const prefersReducedMotion = useReducedMotion()
  const [typedCharacters, setTypedCharacters] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined
    }

    const writing = animate(0, biography.length, {
      duration: 8,
      ease: "linear",
      onUpdate: (progress) => {
        setTypedCharacters(Math.floor(progress))
      },
      onComplete: () => {
        setTypedCharacters(biography.length)
      },
    })

    return () => writing.stop()
  }, [prefersReducedMotion])

  const visibleCharacterCount = prefersReducedMotion
    ? biography.length
    : typedCharacters
  const isTyping = visibleCharacterCount < biography.length

  return (
    <section className="about-me" aria-labelledby="about-me-title">
      <div
        className="about-me__portrait-placeholder"
        role="img"
        aria-label="Espaço reservado para uma foto"
      />

      <div className="about-me__intro">
        <h1 className="about-me__title" id="about-me-title">
          <span>coder and</span>
          <span>designer</span>
        </h1>
        <Link className="about-me__projects-button" to="/projetos">
          Ver Projetos
        </Link>
      </div>

      <div className="about-me__details">
        <div className="about-me__bio-placeholder">
          <img alt="" src={bioPaper} />
          <p className="about-me__bio-text" aria-hidden="true">
            {biography.slice(0, visibleCharacterCount)}
            {isTyping && (
              <motion.svg
                animate={
                  prefersReducedMotion
                    ? { rotate: -12, y: 0 }
                    : { rotate: [-12, 3, -12], y: [0, -1, 0] }
                }
                aria-hidden="true"
                className="about-me__writing-pencil"
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.5,
                        ease: "easeInOut",
                        repeat: Infinity,
                      }
                }
                viewBox="0 0 24 24"
              >
                <path
                  d="m4 20 4.2-1 10.9-10.9a2 2 0 0 0-2.8-2.8L5.4 16.2 4 20Z"
                  fill="#f5c400"
                  stroke="#4b3b0a"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
                <path
                  d="m14.8 6.4 2.8 2.8M4 20l1.4-3.8"
                  fill="none"
                  stroke="#4b3b0a"
                  strokeLinecap="round"
                  strokeWidth="1.5"
                />
              </motion.svg>
            )}
          </p>
          <p className="about-me__screen-reader-only">{biography}</p>
        </div>
        <ul className="about-me__skills" aria-label="Tecnologias">
          {skills.map((skill, index) => (
            <li
              className={`about-me__skill about-me__skill--${index + 1}`}
              key={skill}
            >
              <img alt="" aria-hidden="true" src={skillPaper} />
              <span>{skill}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
