require('dotenv').config(); // 1. Carrega as variáveis do arquivo .env primeiro
const oracledb = require('oracledb');
const express = require('express');
const app = express();

// 2. Configuração do Banco usando o process.env
const dbConfig = {
  user          : process.env.DB_USER,
  password      : process.env.DB_PASSWORD,
  connectString : process.env.DB_CONNECTION
};

// 3. Função que faz a mágica no Oracle
async function consultaBanco() {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    const result = await connection.execute(
      `SELECT NOME_DO_PRODUTO, PRECO_DE_LISTA,
       CASE WHEN PRECO_DE_LISTA >= 12 THEN 'CARO' ELSE 'BARATO' END AS CLASSIFICACAO
       FROM TABELA_DE_PRODUTOS`,
      [], 
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  } catch (err) {
    console.error("Erro no Oracle:", err);
    return { erro: "Falha ao conectar no banco" };
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

// 4. Rota da API
app.get('/api/produtos-real', async (req, res) => {
  const dados = await consultaBanco();
  res.json(dados);
});

// 5. Inicia o servidor (apenas uma vez, no final do arquivo)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
