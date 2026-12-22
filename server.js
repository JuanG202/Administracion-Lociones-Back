require("dotenv").config();

const express = require("express");
const cors = require("cors");
const conectarDB = require("./config/db");
const ventaRoutes = require("./routes/ventaRoutes");
const loteRoutes = require("./routes/loteRoutes");
const premiumRoutes = require("./routes/Premiumroutes");
const authRoutes = require("./routes/authRoutes");
const usuarioRoutes = require("./routes/usuarioRoutes");
const notaRoutes = require("./routes/notaRoutes");
const cajaRoutes = require("./routes/cajaRoutes");

const app = express();

conectarDB();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("API Perfumes Granja funcionando 🚀");
});

app.use("/api/ventas", ventaRoutes);
app.use("/api/lotes", loteRoutes);
app.use("/api/premium", premiumRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/notas", notaRoutes);
app.use("/api/caja", cajaRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Servidor iniciado en puerto ${PORT}`);
});