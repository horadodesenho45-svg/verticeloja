const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

const script = fs.readFileSync(path.join(__dirname, '..', 'js', 'utm.js'), 'utf8')
function visit(search, storage) {
  const context = {
    location: {search}, URLSearchParams, console, window: {},
    sessionStorage: {
      getItem: key => storage[key] || null,
      setItem: (key, value) => { storage[key] = value }
    }
  }
  vm.runInNewContext(script, context)
  return JSON.parse(JSON.stringify(context.window.getUtmTracking()))
}
test('preserva os parâmetros reais entre páginas e atualiza quando há nova campanha', () => {
  const storage = {}
  assert.deepEqual(visit('?utm_source=teste&utm_campaign=teste_utmify&src=origem_teste&sck=identificador_teste&irrelevante=1', storage), {
    utm_source: 'teste', utm_campaign: 'teste_utmify', src: 'origem_teste', sck: 'identificador_teste'
  })
  assert.deepEqual(visit('', storage), {
    utm_source: 'teste', utm_campaign: 'teste_utmify', src: 'origem_teste', sck: 'identificador_teste'
  })
  assert.deepEqual(visit('?utm_medium=novo', storage), {utm_medium: 'novo'})
  assert.deepEqual(visit('', {}), {})
})
