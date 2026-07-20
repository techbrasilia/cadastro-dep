import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import multer from 'multer';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// CONFIGURAÇÃO DO POSTGRES USANDO VARIÁVEIS DE AMBIENTE
const pool = new Pool({
  user: process.env.DB_USER || 'fabiorodrigues',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'db_cadastro_dep',
  password: process.env.DB_PASSWORD || '060122',
  port: Number(process.env.DB_PORT) || 5432,
});

app.use('/fotos', express.static(path.join(__dirname, '../public/fotos')));

const DATA_PATH = path.join(__dirname, '../data/cadastros.json');
const FOTOS_DIR = path.join(__dirname, '../public/fotos');

// Garante que o diretório de fotos existe
if (!fs.existsSync(FOTOS_DIR)) {
  fs.mkdirSync(FOTOS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, FOTOS_DIR); },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `foto_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

const lerJsonLocal = (): any[] => {
  if (!fs.existsSync(DATA_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  } catch (err) {
    console.error("Erro ao ler JSON local:", err);
    return [];
  }
};

const salvarJsonLocal = (dados: any[]) => {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(dados, null, 2), 'utf-8');
  } catch (err) {
    console.error("Erro ao salvar JSON local:", err);
  }
};

// --- FUNÇÃO AUXILIAR DE UPSERT NO BANCO ---
async function upsertRegistro(c: any) {
  const query = `
    INSERT INTO cadastros (
      id, nome_completo, nome_coordenacao, telefone_whatsapp, regiao_atuacao,
      data_nascimento, endereco, profissao, escolaridade, religiao,
      como_chegou, pauta_atuacao, expectativa_votos, estrategia_meta, observacoes, foto_url
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    ON CONFLICT (id) DO UPDATE SET
      nome_completo = EXCLUDED.nome_completo,
      nome_coordenacao = EXCLUDED.nome_coordenacao,
      telefone_whatsapp = EXCLUDED.telefone_whatsapp,
      regiao_atuacao = EXCLUDED.regiao_atuacao,
      data_nascimento = EXCLUDED.data_nascimento,
      endereco = EXCLUDED.endereco,
      profissao = EXCLUDED.profissao,
      escolaridade = EXCLUDED.escolaridade,
      religiao = EXCLUDED.religiao,
      como_chegou = EXCLUDED.como_chegou,
      pauta_atuacao = EXCLUDED.pauta_atuacao,
      expectativa_votos = EXCLUDED.expectativa_votos,
      estrategia_meta = EXCLUDED.estrategia_meta,
      observacoes = EXCLUDED.observacoes,
      foto_url = COALESCE(EXCLUDED.foto_url, cadastros.foto_url);
  `;
  const valores = [
    c.id, c.nomeCompleto || c.nome_completo, c.nomeCoordenacao || c.nome_coordenacao, c.telefoneWhatsapp || c.telefone_whatsapp,
    c.regiaoAtuacao || c.regiao_atuacao, c.dataNascimento || c.data_nascimento, c.endereco, c.profissao, c.escolaridade,
    c.religiao, c.comoChegou || c.como_chegou, c.pautaAtuacao || c.pauta_atuacao, c.expectativaVotos || c.expectativa_votos,
    c.estrategiaMeta || c.estrategia_meta, c.observacoes, c.fotoUrl || c.foto_url
  ];
  await pool.query(query, valores);
}

// --- ROTAS DO CRUD NO POSTGRES ---

// 1. LISTAR TODOS
app.get('/api/cadastros', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM cadastros ORDER BY id ASC');
    const mapeado = resultado.rows.map(r => ({
      id: r.id, nomeCompleto: r.nome_completo, nomeCoordenacao: r.nome_coordenacao,
      telefoneWhatsapp: r.telefone_whatsapp, regiaoAtuacao: r.regiao_atuacao,
      dataNascimento: r.data_nascimento, endereco: r.endereco, profissao: r.profissao,
      escolaridade: r.escolaridade, religiao: r.religiao, comoChegou: r.como_chegou,
      pautaAtuacao: r.pauta_atuacao, expectativaVotos: r.expectativa_votos,
      estrategiaMeta: r.estrategia_meta, observacoes: r.observacoes, fotoUrl: r.foto_url
    }));
    res.json(mapeado);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar dados no banco.' }); 
  }
});

// 2. SALVAR OU EDITAR INDIVIDUAL
app.post('/api/cadastros', upload.single('foto'), async (req, res) => {
  try {
    const dadosForm = JSON.parse(req.body.dados);
    const resId = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 AS proximo FROM cadastros');
    const proximoId = resId.rows[0].proximo;
    const fotoUrl = req.file ? `http://localhost:${PORT}/fotos/${req.file.filename}` : '';

    const novo = { ...dadosForm, id: proximoId, fotoUrl };
    await upsertRegistro(novo);
    res.status(201).json(novo);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro ao salvar no banco.' }); 
  }
});

app.put('/api/cadastros/:id', upload.single('foto'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const dadosForm = JSON.parse(req.body.dados);
    const fotoUrl = req.file ? `http://localhost:${PORT}/fotos/${req.file.filename}` : undefined;

    await upsertRegistro({ ...dadosForm, id, fotoUrl });
    res.json({ success: true });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro ao editar no banco.' }); 
  }
});

// 3. EXCLUIR
app.delete('/api/cadastros/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM cadastros WHERE id = $1', [id]);
    
    // Deleta também do JSON local para evitar ressincronização
    const dadosJson = lerJsonLocal();
    const dadosFiltrados = dadosJson.filter((item: any) => Number(item.id) !== id);
    salvarJsonLocal(dadosFiltrados);

    res.json({ success: true });
  } catch (error) { 
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar do banco/JSON.' }); 
  }
});

// 4. PERSISTIR DADOS DO JSON PARA POSTGRES
app.post('/api/cadastros/sincronizar-json', async (req, res) => {
  try {
    const dadosJson = lerJsonLocal();
    if (dadosJson.length === 0) return res.status(400).json({ error: 'Arquivo JSON local está vazio ou não existe.' });

    for (const item of dadosJson) {
      await upsertRegistro(item);
    }
    res.json({ message: `${dadosJson.length} registros do JSON foram sincronizados com o banco com sucesso!` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao sincronizar arquivo JSON com o banco.' });
  }
});

// 5. IMPORTAÇÃO EM MASSA VIA ARQUIVO TEXTO/CSV SALVO APENAS NO JSON LOCAL
app.post('/api/cadastros/importar-arquivo', upload.single('arquivo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado.' });

  try {
    const conteudo = fs.readFileSync(req.file.path, 'utf-8');
    const linhas = conteudo.split('\n');

    const dadosJson = lerJsonLocal();
    let contagem = 0;

    for (let linha of linhas) {
      if (!linha.trim() || linha.startsWith('ID;')) continue;

      const dados = linha.split(';');
      if (dados.length < 5) continue;

      const registro = {
        id: Number(dados[0]),
        nomeCompleto: dados[1] || '',
        nomeCoordenacao: dados[2] || '',
        telefoneWhatsapp: dados[3] || '',
        regiaoAtuacao: dados[4] || '',
        dataNascimento: dados[5] || '',
        endereco: dados[6] || '',
        profissao: dados[7] || '',
        escolaridade: dados[8] || '',
        religiao: dados[9] || '',
        comoChegou: dados[10] ? dados[10].replace(/\[NL\]/g, '\n') : '',
        pautaAtuacao: dados[11] || '',
        expectativaVotos: dados[12] || '',
        estrategiaMeta: dados[13] || '',
        observacoes: dados[14] ? dados[14].replace(/\[NL\]/g, '\n') : '',
        fotoUrl: dados[15] ? dados[15].trim() : ''
      };

      if (!isNaN(registro.id)) {
        const index = dadosJson.findIndex((item: any) => item.id === registro.id);
        if (index !== -1) {
          dadosJson[index] = {
            ...dadosJson[index],
            ...registro,
            fotoUrl: registro.fotoUrl || dadosJson[index].fotoUrl
          };
        } else {
          dadosJson.push(registro);
        }
        contagem++;
      }
    }

    dadosJson.sort((a, b) => a.id - b.id);
    salvarJsonLocal(dadosJson);

    res.json({ message: `Sucesso! ${contagem} registros foram importados e salvos no arquivo JSON.` });
  } catch (error) {
    console.error("Erro na importação:", error);
    res.status(500).json({ error: 'Erro ao processar importação do arquivo.' });
  } finally {
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error("Erro ao apagar arquivo temporário:", err);
      }
    }
  }
});

// 5.1 VERIFICAR STATUS DE SINCRONIZAÇÃO ENTRE JSON LOCAL E POSTGRES
app.get('/api/cadastros/status-sincronizacao', async (req, res) => {
  try {
    const dadosJson = lerJsonLocal();
    if (dadosJson.length === 0) {
      return res.json({ sincronizado: true, diferencas: 0 });
    }

    const resultado = await pool.query('SELECT * FROM cadastros');
    const dbRows = resultado.rows;

    const dbMap = new Map<number, any>();
    for (const row of dbRows) {
      dbMap.set(row.id, row);
    }

    let diferencas = 0;

    for (const item of dadosJson) {
      const dbItem = dbMap.get(item.id);
      if (!dbItem) {
        diferencas++;
        continue;
      }

      const normalize = (val: any) => (val === undefined || val === null ? '' : String(val).trim());
      
      const camposDiferentes = 
        normalize(item.nomeCompleto) !== normalize(dbItem.nome_completo) ||
        normalize(item.nomeCoordenacao) !== normalize(dbItem.nome_coordenacao) ||
        normalize(item.telefoneWhatsapp) !== normalize(dbItem.telefone_whatsapp) ||
        normalize(item.regiaoAtuacao) !== normalize(dbItem.regiao_atuacao) ||
        normalize(item.dataNascimento) !== normalize(dbItem.data_nascimento) ||
        normalize(item.endereco) !== normalize(dbItem.endereco) ||
        normalize(item.profissao) !== normalize(dbItem.profissao) ||
        normalize(item.escolaridade) !== normalize(dbItem.escolaridade) ||
        normalize(item.religiao) !== normalize(dbItem.religiao) ||
        normalize(item.comoChegou) !== normalize(dbItem.como_chegou) ||
        normalize(item.pautaAtuacao) !== normalize(dbItem.pauta_atuacao) ||
        normalize(item.expectativaVotos) !== normalize(dbItem.expectativa_votos) ||
        normalize(item.estrategiaMeta) !== normalize(dbItem.estrategia_meta) ||
        normalize(item.observacoes) !== normalize(dbItem.observacoes) ||
        (item.fotoUrl && normalize(item.fotoUrl) !== normalize(dbItem.foto_url));

      if (camposDiferentes) {
        diferencas++;
      }
    }

    res.json({ sincronizado: diferencas === 0, diferencas });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao verificar sincronização.' });
  }
});

// 6. EXPORTAR BASE COMPLETA PARA CSV
app.get('/api/cadastros/csv', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM cadastros ORDER BY id ASC');
    const cadastros = resultado.rows;

    const colunas = [
      'ID', 'Nome Completo', 'Nome na Coordenacao', 'Telefone Whatsapp', 'Regiao de Atuacao',
      'Data de Nascimento', 'Endereco', 'Profissao', 'Escolaridade', 'Religiao',
      'Como Chegou', 'Pauta de Atuacao', 'Expectativa de Votos', 'Estrategia Meta', 'Observacoes'
    ];

    const linhas = cadastros.map(c => {
      return [
        c.id,
        `"${(c.nome_completo || '').replace(/"/g, '""')}"`,
        `"${(c.nome_coordenacao || '').replace(/"/g, '""')}"`,
        `"${(c.telefone_whatsapp || '').replace(/"/g, '""')}"`,
        `"${(c.regiao_atuacao || '').replace(/"/g, '""')}"`,
        `"${(c.data_nascimento || '').replace(/"/g, '""')}"`,
        `"${(c.endereco || '').replace(/"/g, '""')}"`,
        `"${(c.profissao || '').replace(/"/g, '""')}"`,
        `"${(c.escolaridade || '').replace(/"/g, '""')}"`,
        `"${(c.religiao || '').replace(/"/g, '""')}"`,
        `"${(c.como_chegou || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`,
        `"${(c.pauta_atuacao || '').replace(/"/g, '""')}"`,
        `"${(c.expectativa_votos || '').replace(/"/g, '""')}"`,
        `"${(c.estrategia_meta || '').replace(/"/g, '""')}"`,
        `"${(c.observacoes || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`
      ].join(';');
    });

    const csvConteudo = [colunas.join(';'), ...linhas].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=base_cadastros.csv');
    res.status(200).send('\ufeff' + csvConteudo);

  } catch (error) {
    console.error("Erro ao gerar CSV do banco:", error);
    res.status(500).json({ error: 'Erro ao gerar arquivo CSV.' });
  }
});

// 7. GERAÇÃO DO PDF SELETIVO OU EM LOTE
app.post('/api/cadastros/pdf', async (req, res) => {
  try {
    const { ids } = req.body;
    let selecionados: any[] = [];

    if (ids && Array.isArray(ids) && ids.length > 0) {
      const resultado = await pool.query('SELECT * FROM cadastros WHERE id = ANY($1) ORDER BY id ASC', [ids]);
      selecionados = resultado.rows;
    } else {
      const resultado = await pool.query('SELECT * FROM cadastros ORDER BY id ASC');
      selecionados = resultado.rows;
    }

    if (selecionados.length === 0) {
      return res.status(404).json({ error: 'Nenhum registro encontrado para gerar o PDF.' });
    }

    let htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        @page { size: A4; margin: 15mm 12mm; background-color: #ffffff; }
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; color: #1f2937; -webkit-print-color-adjust: exact; }
        .page-break { page-break-after: always; }
        .page-break:last-child { page-break-after: avoid; }
        .ficha-container { width: 100%; height: 100%; display: block; box-sizing: border-box; }
        .header-bar { background-color: #800020; color: #ffffff; font-weight: bold; font-size: 12px; padding: 8px 16px; display: flex; justify-content: space-between; margin-bottom: 20px; text-transform: uppercase; }
        .profile-section { display: table; width: 100%; margin-bottom: 20px; }
        .photo-box { display: table-cell; width: 45mm; height: 55mm; border: 1px solid #d1d5db; background-color: #fdf2f4; text-align: center; vertical-align: middle; }
        .photo-box img { width: 100%; height: 100%; object-fit: cover; }
        .photo-placeholder { font-size: 10px; color: #9ca3af; font-weight: bold; text-transform: uppercase; }
        .meta-box { display: table-cell; vertical-align: top; padding-left: 20px; font-size: 12px; }
        .meta-line { border-bottom: 1px solid #f3f4f6; padding: 6px 0; margin: 0; }
        .meta-label { color: #6b7280; text-transform: uppercase; font-size: 9px; font-weight: bold; display: block; margin-bottom: 2px; tracking: 1px; }
        .meta-value { color: #111827; font-weight: bold; text-transform: uppercase; }
        .section-title { background-color: #800020; color: #ffffff; font-size: 10px; font-weight: bold; padding: 6px 12px; text-transform: uppercase; margin-top: 15px; margin-bottom: 5px; letter-spacing: 1px; }
        .data-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 12px; border: 1px solid #d1d5db; }
        .data-table tr { border-bottom: 1px solid #e5e7eb; }
        .data-table td { padding: 8px; vertical-align: middle; }
        .td-label { background-color: #f9fafb; font-weight: bold; color: #515865; width: 30%; uppercase; font-size: 9px; letter-spacing: 0.5px; }
        .td-value { color: #111827; font-weight: 500; }
        .obs-box { border: 1px solid #d1d5db; padding: 15px; font-size: 12px; min-height: 100px; background-color: #ffffff; font-family: monospace; font-weight: 600; color: #374151; white-space: pre-wrap; line-height: 1.5; }
        .footer-text { text-align: center; font-size: 8px; color: #9ca3af; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 30px; border-t: 1px solid #f3f4f6; padding-top: 10px; }
      </style>
    </head>
    <body>
    `;

    selecionados.forEach((registro, idx) => {
      htmlContent += `
      <div class="ficha-container ${idx < selecionados.length - 1 ? 'page-break' : ''}">
        <div class="header-bar">
          <span>FICHA #${String(registro.id).padStart(2, '0')}</span>
          <span>${registro.nome_coordenacao}</span>
        </div>

        <div class="profile-section">
          <div class="photo-box">
            ${registro.foto_url ? `<img src="${registro.foto_url}" />` : '<span class="photo-placeholder">[ Sem Foto ]</span>'}
          </div>
          <div class="meta-box">
            <div class="meta-line"><span class="meta-label">Nome completo:</span><span class="meta-value">${registro.nome_completo}</span></div>
            <div class="meta-line"><span class="meta-label">Nome na coordenação:</span><span class="meta-value">${registro.nome_coordenacao}</span></div>
            <div class="meta-line"><span class="meta-label">Telefone/WhatsApp:</span><span class="meta-value" style="font-family: monospace;">${registro.telefone_whatsapp}</span></div>
            <div class="meta-line"><span class="meta-label">Região de atuação:</span><span class="meta-value">${registro.regiao_atuacao}</span></div>
          </div>
        </div>

        <div class="section-title">IDENTIFICAÇÃO PESSOAL</div>
        <table class="data-table">
          <tr><td class="td-label">Data de nascimento</td><td class="td-value">${registro.data_nascimento}</td></tr>
          <tr><td class="td-label">Endereço</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.endereco}</td></tr>
          <tr><td class="td-label">Profissão</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.profissao}</td></tr>
          <tr><td class="td-label">Escolaridade</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.escolaridade}</td></tr>
          <tr><td class="td-label">Religião</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.religiao}</td></tr>
        </table>

        <div class="section-title">INFORMAÇÕES DE CAMPANHA</div>
        <table class="data-table">
          <tr><td class="td-label">Como chegou</td><td class="td-value" style="text-align: justify;">${registro.como_chegou}</td></tr>
          <tr><td class="td-label">Pauta/área</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.pauta_atuacao}</td></tr>
          <tr><td class="td-label">Expectativa votos</td><td class="td-value" style="text-transform: uppercase; font-weight: bold;">${registro.expectativa_votos}</td></tr>
          <tr><td class="td-label">Estratégia</td><td class="td-value">${registro.estrategia_meta}</td></tr>
        </table>

        <div class="section-title">OBSERVAÇÕES COMPLEMENTARES</div>
        <div class="obs-box">${registro.observacoes || ''}</div>

        <div class="footer-text">Ficha Operacional de Coordenação Interna • Restrito e Confidencial</div>
      </div>
      `;
    });

    htmlContent += `</body></html>`;

    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(htmlContent);

  } catch (error) {
    console.error("Erro ao gerar PDF do banco:", error);
    res.status(500).json({ error: 'Erro ao processar o arquivo PDF.' });
  }
});

app.listen(PORT, () => console.log(`🚀 Servidor rodando com Postgres em http://localhost:${PORT}`));