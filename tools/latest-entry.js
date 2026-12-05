;(() => {
  const markup = '__APP_HTML__'
  const page = new DOMParser().parseFromString(markup, 'text/html')
  const entry = page.querySelector('script[src]')
  const source = entry.getAttribute('src')
  entry.remove()
  document.documentElement.lang = page.documentElement.lang
  document.head.replaceChildren(...page.head.childNodes)
  document.body.className = page.body.className
  document.body.replaceChildren(...page.body.childNodes)
  const app = document.createElement('script')
  app.src = new URL(source, document.baseURI)
  document.body.append(app)
})()
