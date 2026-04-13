# koyima

## Google Analytics (GA4)

La aplicacion envia metricas de navegacion como SPA (page_view por cambio de ruta), respetando el consentimiento de cookies.

### Configuracion

1. Crea un archivo .env con tu Measurement ID:

```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

2. Si no defines la variable, se usa el ID actual configurado en el proyecto.

### Consentimiento

- Si el usuario acepta cookies, se habilita analytics_storage y se envian metricas.
- Si el usuario rechaza cookies, analytics_storage queda en denied y no se envian eventos de analitica.