import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const convertText = async (text, settings) => {
  const response = await api.post('/convert/text/', {
    text,
    settings,
  })
  return response.data
}

export const convertFile = async (file, settings) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('settings', JSON.stringify(settings))
  
  const response = await api.post('/convert/file/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export const generatePDF = async (latex, filename = 'document') => {
  const response = await api.post('/generate/pdf/', {
    latex,
    filename,
  }, {
    responseType: 'blob',
  })
  return response
}

export const downloadTex = async (latex, filename = 'document') => {
  const response = await api.post('/download/tex/', {
    latex,
    filename,
  }, {
    responseType: 'blob',
  })
  return response
}

export const checkStatus = async () => {
  const response = await api.get('/status/')
  return response.data
}

export const getTemplates = async () => {
  const response = await api.get('/templates/')
  return response.data
}

export const previewLatex = async (latex) => {
  const response = await api.post('/preview/', { latex })
  return response.data
}

export default api
