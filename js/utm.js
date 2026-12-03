;(function () {
  const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck']
  const params = new URLSearchParams(location.search)
  let tracking = {}
  try {
    const saved = sessionStorage.getItem('utmTracking')
    if (saved) tracking = JSON.parse(saved)
  } catch (error) {
    console.error('Não foi possível recuperar os parâmetros UTM:', error)
  }
  if (fields.some(field => params.has(field))) {
    tracking = {}
    for (const field of fields) {
      if (params.has(field)) tracking[field] = params.get(field)
    }
    try {
      sessionStorage.setItem('utmTracking', JSON.stringify(tracking))
    } catch (error) {
      console.error('Não foi possível preservar os parâmetros UTM nesta sessão:', error)
    }
  }
  window.getUtmTracking = () => ({...tracking})
})()
