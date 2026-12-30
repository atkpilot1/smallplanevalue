export default defineNuxtPlugin(() => {
  window.dataLayer = window.dataLayer || []
  function gtag(..._args: unknown[]) {
    // gtag.js only treats Arguments objects as commands; a rest Array is ignored.
    window.dataLayer!.push(arguments)
  }
  gtag('js', new Date())
  const GA_ID = 'G-1Y4143JY7Y'
  const GA_DEBUG = new URLSearchParams(location.search).has('ga_debug')
  gtag('config', GA_ID, GA_DEBUG ? { debug_mode: true } : {})
  window.gtag = gtag
})
