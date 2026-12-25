const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
const crypto = require('crypto')

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
})

const BUCKET = process.env.AWS_S3_BUCKET

async function uploadFile(file) {
  if (!file || typeof file.originalname !== 'string' || !file.buffer) {
    throw new Error('uploadFile expected a Multer file object with originalname and buffer')
  }
  
  const ext = (file.originalname.split('.').pop() || 'mp3').toLowerCase()
  const key = `music/${Date.now()}-${crypto.randomUUID()}.${ext}`

  const putResult = await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    })
  )

  const url = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`

  return {
    key,
    filePath: `/${key}`,
    name: key.split('/').pop(),
    size: file.size,
    mimetype: file.mimetype,
    url,
    etag: putResult.ETag,
  }
}

module.exports = { uploadFile }
