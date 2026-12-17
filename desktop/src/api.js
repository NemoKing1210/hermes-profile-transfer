let restRef = null
let apiRef = null

export function setRest(fn) {
  restRef = fn
  apiRef = null
}

export function getApi() {
  if (!apiRef) {
    apiRef = createApi((path, opts) => {
      if (!restRef) return Promise.reject(new Error('plugin is not ready'))
      return restRef(path, opts)
    })
  }
  return apiRef
}

export function createApi(rest) {
  const call = (path, opts) => rest(path, opts)
  const get = (path) => call(path)
  const post = (path, body = {}) => call(path, { method: 'POST', body })

  return {
    health: () => get('/health'),
    profiles: () => get('/profiles'),
    exportProfiles: (payload) => post('/export', payload),
    listExports: () => get('/exports'),
    deleteExport: (name) => call(`/exports/${encodeURIComponent(name)}`, { method: 'DELETE' }),
    inspectPath: (path) => post('/import/inspect', { path }),
    inspectUpload: ({ fileName, contentType, bytes }) =>
      call('/import/inspect-upload', {
        method: 'POST',
        upload: {
          filename: fileName,
          contentType: contentType || 'application/octet-stream',
          bytes,
        },
      }),
    applyImport: (payload) => post('/import/apply', payload),
    history: () => get('/history'),
    diagnostics: () => get('/diagnostics'),
  }
}
