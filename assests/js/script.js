const root = document.documentElement
const themeBtn = document.getElementById("theme-btn")
const menuBtn = document.getElementById("menu-btn")
const nav = document.getElementById("nav-links")

function syncThemeButton() {
  const isDark = root.dataset.theme === "dark"
  themeBtn.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode",
  )
}

function setMenu(open) {
  nav.classList.toggle("open", open)
  menuBtn.setAttribute("aria-expanded", String(open))
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu")
}

themeBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark"
  root.dataset.theme = next
  try {
    localStorage.setItem("theme", next)
  } catch {}
  syncThemeButton()
})

menuBtn.addEventListener("click", () =>
  setMenu(!nav.classList.contains("open")),
)

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false)
})

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false)
    menuBtn.focus()
  }
})

syncThemeButton()

const form = document.getElementById("contact-form")

if (form) {
  const FORM_ENDPOINT = ""
  const success = document.getElementById("success")
  const button = form.querySelector('[type="submit"]')

  const rules = {
    name: (value) =>
      value.length < 3 ? "Enter your name (at least 3 characters)." : "",
    email: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
        ? ""
        : "Enter a valid email, like name@example.com.",
    message: (value) =>
      value.length < 10 ? "Write a message of at least 10 characters." : "",
  }

  const check = (field) => {
    const input = form.elements.namedItem(field)
    const error = rules[field](input.value.trim())
    document.getElementById(`${field}-error`).textContent = error
    input.setAttribute("aria-invalid", String(Boolean(error)))
    return !error
  }

  const showStatus = (text) => {
    success.textContent = text
    success.classList.add("show")
  }

  Object.keys(rules).forEach((field) => {
    const input = form.elements.namedItem(field)
    input.addEventListener("blur", () => check(field))
    input.addEventListener("input", () => {
      success.classList.remove("show")
      if (input.getAttribute("aria-invalid") === "true") check(field)
    })
  })

  form.addEventListener("submit", async (event) => {
    event.preventDefault()
    success.classList.remove("show")

    const results = Object.keys(rules).map(check)
    if (!results.every(Boolean)) {
      form.querySelector('[aria-invalid="true"]').focus()
      return
    }

    if (!FORM_ENDPOINT) {
      showStatus(
        "Your details are valid, but this form is not connected yet, so nothing was sent.",
      )
      return
    }

    button.disabled = true
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      })
      if (!response.ok) throw new Error(`Request failed: ${response.status}`)
      form.reset()
      showStatus("Thank you. Your message has been sent.")
    } catch {
      showStatus("Your message could not be sent. Please try again.")
    } finally {
      button.disabled = false
    }
  })
}
