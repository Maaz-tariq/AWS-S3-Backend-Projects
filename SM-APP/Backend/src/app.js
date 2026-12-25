const express = require('express')
const multer = require('multer')
const { uploadFile } = require('./services/storage.service')
const postModel = require('./model/post.model')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

const upload = multer({ storage: multer.memoryStorage() })

app.post('/create-post', upload.single('image'), async (req, res) => {
  
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' })
    }

    const uploadResult = await uploadFile(req.file)

    const post = await postModel.create({
      image: uploadResult.url,
      caption: req.body.caption,
    })

    return res.status(201).json({
      message: 'Post created successfully',
      post,
    })
})


app.get('/posts', async (req, res) => {
  try {
    const posts = await postModel.find().sort({ _id: -1 })
    return res.status(200).json({ posts })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Failed to fetch posts' })
  }
})

module.exports = app