const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); // Usamos promise para usar async/await
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Configuración de Middlewares
// Permitimos CORS para que React (puerto 5173 usualmente) se pueda conectar sin error
app.use(cors());
app.use(express.json()); // Poder leer JSON en peticiones POST

// ==========================================
// CONFIGURACIÓN DE CONEXIÓN A AWS MYSQL
// ==========================================
// Usaremos un Pool de conexiones, es la mejor práctica para evitar desconexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST, // Ej: tu-instancia.xxxx.us-east-1.rds.amazonaws.com o la IP de tu Ubuntu
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Prueba la conexión al arrancar
pool.getConnection()
  .then(connection => {
    console.log("✅ Conectado exitosamente a la base de datos MySQL en AWS.");
    connection.release();
  })
  .catch(err => {
    console.error("❌ Error al conectar con AWS MySQL:", err.message);
  });

// ==========================================
// RUTAS DE EJEMPLO PARA REEMPLAZAR api.js
// ==========================================

// 1. Obtener todos los productos (Para AdminDashboard o Inicio)
app.get('/api/products', async (req, res) => {
  try {
    // Ejemplo de consulta: "SELECT * FROM products WHERE is_active = 1"
    const [rows] = await pool.query('SELECT * FROM products');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 2. Buscar productos dinámicamente
app.get('/api/products/search', async (req, res) => {
  try {
    const searchQuery = req.query.q || '';
    
    // LIKE se usa para coincidencias parciales. Evitamos Inyección SQL usando '?'
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE title LIKE ? OR description LIKE ?',
      [`%${searchQuery}%`, `%${searchQuery}%`]
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en la búsqueda' });
  }
});

// 3. Cambiar estado de un producto (Activar/Desactivar en Admin Dashboard)
app.patch('/api/products/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body; // true o false

    const [result] = await pool.query(
      'UPDATE products SET is_active = ? WHERE id = ?',
      [isActive ? 1 : 0, id]
    );

    res.json({ success: true, updated: result.affectedRows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'No se pudo actualizar el estado.' });
  }
});

// ==========================================
// INICIAR EL SERVIDOR
// ==========================================
app.listen(port, () => {
  console.log(`🚀 Servidor backend escuchando en http://localhost:${port}`);
  console.log(`🔍 Asegúrate de tener .env configurado con tus credenciales de AWS.`);
});
