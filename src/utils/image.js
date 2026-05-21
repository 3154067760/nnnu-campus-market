const MAX_WIDTH = 960
const JPEG_QUALITY = 0.72
const MAX_FILE_SIZE = 8 * 1024 * 1024

/**
 * 压缩图片为 JPEG base64，便于本地演示存储
 */
export function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('请选择图片文件'))
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      reject(new Error('单张图片不能超过 8MB'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('图片格式不支持'))
      img.onload = () => {
        let { width, height } = img
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width)
          width = MAX_WIDTH
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        try {
          resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
        } catch {
          reject(new Error('图片处理失败'))
        }
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export function getProductImages(product) {
  if (!product) return []
  if (Array.isArray(product.images) && product.images.length) {
    return product.images.slice(0, 3)
  }
  if (product.cover) return [product.cover]
  return []
}

export function getProductCover(product) {
  return getProductImages(product)[0] || ''
}
