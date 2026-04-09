import swaggerJSDoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'

export function swaggerMiddleware(app) {
  const port = process.env.PORT || 4000

  const spec = swaggerJSDoc({
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Polling API',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${port}`,
        },
      ],
    },
    apis: ['./src/routes/*.js'],
  })

  app.get('/openapi.json', (req, res) => res.json(spec))
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec))
}
