import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import useStore from '../store/useStore'
import { convertFile } from '../services/api'
import toast from 'react-hot-toast'
import { FaUpload, FaFile, FaPlay, FaTimes } from 'react-icons/fa'

function FileUpload() {
  const { 
    uploadedFile, 
    setUploadedFile, 
    settings, 
    setLatexOutput, 
    setConverting, 
    isConverting,
    setConversionError 
  } = useStore()
  
  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error('Invalid file type. Please upload .docx, .txt, or .md files.')
      return
    }
    
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      setUploadedFile(file)
      toast.success(`File "${file.name}" loaded successfully`)
    }
  }, [setUploadedFile])
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'text/html': ['.html', '.htm'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  })
  
  const handleConvert = async () => {
    if (!uploadedFile) {
      toast.error('Please upload a file first')
      return
    }
    
    setConverting(true)
    
    try {
      const result = await convertFile(uploadedFile, settings)
      
      if (result.success) {
        setLatexOutput(result.latex, result.body_only)
        toast.success(`Converted "${uploadedFile.name}" successfully!`)
      } else {
        throw new Error(result.error || 'Conversion failed')
      }
    } catch (error) {
      console.error('Conversion error:', error)
      setConversionError(error.message)
      toast.error(`Conversion failed: ${error.response?.data?.error || error.message}`)
    } finally {
      setConverting(false)
    }
  }
  
  const handleRemoveFile = () => {
    setUploadedFile(null)
    toast.success('File removed')
  }
  
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }
  
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800">
        📄 Upload Document
      </h2>
      
      <p className="text-slate-500 text-sm">
        Upload your Word document (.docx), text file (.txt), or Markdown file (.md) for conversion.
      </p>
      
      <div
        {...getRootProps()}
        className={`
          border-3 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
          ${isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center gap-4">
          <div className={`text-6xl ${isDragActive ? 'scale-110' : ''} transition-transform`}>
            {isDragActive ? '📥' : '📤'}
          </div>
          
          {isDragActive ? (
            <p className="text-blue-600 font-medium">Drop the file here...</p>
          ) : (
            <>
              <p className="text-slate-600 font-medium">
                Drag & drop your file here
              </p>
              <p className="text-slate-400">or</p>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <FaUpload className="inline mr-2" />
                Browse Files
              </button>
            </>
          )}
          
          <p className="text-slate-400 text-sm">
            Supported: .docx, .txt, .md, .html (Max 50MB)
          </p>
        </div>
      </div>
      
      {uploadedFile && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFile className="text-blue-600 text-2xl" />
              <div>
                <p className="font-medium text-slate-800">{uploadedFile.name}</p>
                <p className="text-sm text-slate-500">{formatFileSize(uploadedFile.size)}</p>
              </div>
            </div>
            <button
              onClick={handleRemoveFile}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <FaTimes />
            </button>
          </div>
        </div>
      )}
      
      <button
        onClick={handleConvert}
        disabled={isConverting || !uploadedFile}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold shadow-lg shadow-green-500/30 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isConverting ? (
          <>
            <span className="animate-spin">⏳</span>
            Converting...
          </>
        ) : (
          <>
            <FaPlay />
            Convert to LaTeX
          </>
        )}
      </button>
    </div>
  )
}

export default FileUpload
