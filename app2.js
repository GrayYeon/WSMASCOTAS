require('dotenv').config();

const express = require('express');//Framework
const pool = require('./db');//Acceso BD

//Framework
const app = express();

//COnfiguración comunicacion JSON
app.use(express.json());

//Configuración puerto
const port = process.env.PORT || 3000;

//Middleware para manejar errores
const handDbError = (res, error) => {
  console.error('Error en la base de datos: ', error)
  res.status(500).json({error: 'Error interno en el servicio' });
};

//Verbos:
//ENDPOINT

//GET
app.get('/mascotas/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM mascotas WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }
    res.status(200).json(rows[0]);
  } catch (error) {
    handDbError(res, error);
  }
});

app.get('/mascotas', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM mascotas ORDER BY id DESC');
    res.status(200).json(rows);
  } catch (error) {
    handDbError(res, error);
  }
});


//POST
app.post('/mascotas', async (req, res) => {
    const {nombre, tipo, raza, color, peso, genero} = req.body;
    if (!nombre || !tipo || !raza || !color || !peso || !genero) {
      return res.status(400).json({error: "Todos los campos son obligatorios"});
    }

    //insertar un nuevo registro
    try {
      const [result] = await pool.query("INSERT INTO mascotas (nombre, tipo, raza, color, peso, genero) VALUES (?, ?, ?, ?, ?, ?)", [nombre, tipo, raza, color, peso, genero]);
      const nuevoRegistro = { id: result.insertId };
      res.status(201).json(nuevoRegistro);
    }catch (error) {
      handDbError(res, error);
    }
});
//PUT
app.put('/mascotas/:id', async (req, res) => {
  //ID (PK) viene como parte del endpoint
  const {id} = req.params;
  //Campos viene en JSON
  const {nombre, tipo, raza, color, peso, genero} = req.body;

  if (!id || !nombre || !tipo || !raza || !color || !peso || !genero) {
    return res.status(400).json({error: "Todos los campos son obligatorios"});
  }

  try{
    const [result] = await pool.query("UPDATE mascotas SET nombre = ?, tipo = ?, raza = ?, color = ?, peso = ?, genero = ? WHERE id = ?", [nombre, tipo, raza, color, peso, genero, id]);
    //Si no se actualizó ningún registro, significa que el ID no existe
    //no hubo cambios en la bd
    if (result.affectedRows === 0) {
      return res.status(404).json({error: "mascota no encontrada"});
    }
      //Si llegamos hasta aqui, se logro realizar un cambio
      return res.status(200).json({message: "mascota actualizado correctamente"});
      
  }catch (error) {
    handDbError(res, error);
  }

});
//DELETE
app.delete('/mascotas/:id', async (req, res) => {
  const {id} = req.params;

  try {
    const [result] = await pool.query("DELETE FROM mascotas WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({error: "Mascota no encontrada"});
    }

    return res.status(200).json({message: "Mascota eliminado correctamente"});
  } catch (error) {
    handDbError(res, error);
  }
});

//Ejecutar
app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});