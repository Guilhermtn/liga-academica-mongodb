// SCRIPT 01 — SEED DATABASE
// Descrição: criação do banco, coleções e inserção de dados com relacionamentos por referência (ObjectId).
// Itens do checklist cobertos aqui: 1 (USE), 26 (SAVE/insertOne), 30 (FINDONE)

// [Item 1] USE — seleciona (e cria, se não existir) o banco de dados
use ligas_db;

// Limpeza inicial: garante que o script possa ser reexecutado quantas vezes quiser.
// (a coleção "eventos" pode existir por causa do renameCollection do script 03)
db.ligas.drop();
db.membros.drop();
db.atividades.drop();
db.projetos.drop();
db.publicacoes.drop();
db.certificados.drop();
db.eventos.drop();

print(">>> Iniciando seed do banco ligas_db...");

// 1) LIGAS — entidade central
// [Item 26] SAVE (insertOne): inserimos e capturamos o _id gerado para
// usar como referência nas demais coleções (integridade referencial).

var ligaCardioId = db.ligas.insertOne({
  nome: "Liga Acadêmica de Cardiologia",
  sigla: "LACARDIO",
  area: "Cardiologia",
  universidade: "UFPE",
  centro: "Centro de Ciências Médicas",
  data_fundacao: ISODate("2019-03-15"),
  status: "ativa"
}).insertedId;

var ligaIaId = db.ligas.insertOne({
  nome: "Liga Acadêmica de Inteligência Artificial",
  sigla: "LAIA",
  area: "Computação",
  universidade: "UFPE",
  centro: "Centro de Informática",
  data_fundacao: ISODate("2021-08-01"),
  status: "ativa"
}).insertedId;

var ligaDireitoId = db.ligas.insertOne({
  nome: "Liga Acadêmica de Direito Penal",
  sigla: "LADP",
  area: "Direito Penal",
  universidade: "UFPE",
  centro: "Centro de Ciências Jurídicas",
  data_fundacao: ISODate("2015-04-20"),
  status: "inativa"
}).insertedId;

// 2) MEMBROS — alunos, orientadores e professores
// LACARDIO
var mLucas = db.membros.insertOne({
  nome: "Lucas Monterazo", email: "lucas@ufpe.br", matricula: "2021012345",
  tipo: "aluno", grau: "graduação", curso: "Medicina", cargo: "Presidente",
  data_entrada: ISODate("2021-08-01"), liga_id: ligaCardioId
}).insertedId;

var mAna = db.membros.insertOne({
  nome: "Ana Beatriz Carvalho", email: "ana.carvalho@ufpe.br", matricula: "2021055512",
  tipo: "aluno", grau: "graduação", curso: "Medicina", cargo: "Vice-Presidente",
  data_entrada: ISODate("2021-09-10"), liga_id: ligaCardioId
}).insertedId;

var mRicardo = db.membros.insertOne({
  nome: "Ricardo Mendes", email: "ricardo.mendes@ufpe.br", matricula: "DOC001",
  tipo: "professor", grau: "doutorado", curso: "Medicina", cargo: "Orientador",
  data_entrada: ISODate("2019-03-15"), liga_id: ligaCardioId
}).insertedId;

var mMariana = db.membros.insertOne({
  nome: "Mariana Lopes", email: "mariana.lopes@ufpe.br", matricula: "2020123400",
  tipo: "aluno", grau: "mestrado", curso: "Medicina", cargo: "Diretora de Pesquisa",
  data_entrada: ISODate("2022-02-01"), liga_id: ligaCardioId
}).insertedId;

// LAIA
var mPedro = db.membros.insertOne({
  nome: "Pedro Henrique Silva", email: "pedro.silva@ufpe.br", matricula: "2021077788",
  tipo: "aluno", grau: "graduação", curso: "Ciência da Computação", cargo: "Presidente",
  data_entrada: ISODate("2021-08-01"), liga_id: ligaIaId
}).insertedId;

var mJuliana = db.membros.insertOne({
  nome: "Juliana Rocha", email: "juliana.rocha@ufpe.br", matricula: "DOC002",
  tipo: "professor", grau: "pós-doutorado", curso: "Ciência da Computação", cargo: "Orientadora",
  data_entrada: ISODate("2021-08-01"), liga_id: ligaIaId
}).insertedId;

var mCarla = db.membros.insertOne({
  nome: "Carla Nunes", email: "carla.nunes@ufpe.br", matricula: "2020998877",
  tipo: "aluno", grau: "mestrado", curso: "Ciência da Computação", cargo: "Diretora de Projetos",
  data_entrada: ISODate("2022-03-12"), liga_id: ligaIaId
}).insertedId;

// LADP
var mRafael = db.membros.insertOne({
  nome: "Rafael Tavares", email: "rafael.tavares@ufpe.br", matricula: "2019111222",
  tipo: "aluno", grau: "graduação", curso: "Direito", cargo: "Presidente",
  data_entrada: ISODate("2019-04-20"), liga_id: ligaDireitoId
}).insertedId;

var mOtavio = db.membros.insertOne({
  nome: "Otávio Lima", email: "otavio.lima@ufpe.br", matricula: "DOC003",
  tipo: "orientador", grau: "doutorado", curso: "Direito", cargo: "Orientador",
  data_entrada: ISODate("2015-04-20"), liga_id: ligaDireitoId
}).insertedId;

// 3) ATIVIDADES — eventos pontuais (array de membros por referência)
var atEcg = db.atividades.insertOne({
  nome: "Palestra sobre ECG", tipo: "palestra", data: ISODate("2023-05-10"),
  descricao: "Introdução à eletrocardiografia clínica para iniciantes.",
  vagas: 50, carga_horaria: 4, status: "concluída",
  membros: [mLucas, mAna, mRicardo], liga_id: ligaCardioId
}).insertedId;

var atSbv = db.atividades.insertOne({
  nome: "Workshop de Suporte Básico de Vida", tipo: "workshop", data: ISODate("2023-06-22"),
  descricao: "Treinamento prático de RCP e uso do DEA.",
  vagas: 30, carga_horaria: 8, status: "concluída",
  membros: [mLucas, mMariana], liga_id: ligaCardioId
}).insertedId;

var atRedes = db.atividades.insertOne({
  nome: "Minicurso de Redes Neurais", tipo: "minicurso", data: ISODate("2023-09-05"),
  descricao: "Fundamentos de redes neurais artificiais e aplicações.",
  vagas: 40, carga_horaria: 12, status: "concluída",
  membros: [mPedro, mCarla, mJuliana], liga_id: ligaIaId
}).insertedId;

var atVisita = db.atividades.insertOne({
  nome: "Visita Técnica ao Hospital das Clínicas", tipo: "visita técnica", data: ISODate("2024-04-18"),
  descricao: "Visita guiada à UTI cardiológica.",
  vagas: 20, carga_horaria: 6, status: "planejada",
  membros: [mAna], liga_id: ligaCardioId
}).insertedId;

var atHack = db.atividades.insertOne({
  nome: "Hackathon de IA na Saúde", tipo: "hackathon", data: ISODate("2024-05-30"),
  descricao: "Maratona de desenvolvimento de soluções de IA aplicadas à saúde.",
  vagas: 60, carga_horaria: 16, status: "em andamento",
  membros: [mPedro, mCarla], liga_id: ligaIaId
}).insertedId;

// 4) PROJETOS — pesquisa e extensão (trabalho contínuo)
var projHipertensao = db.projetos.insertOne({
  nome: "Estudo de Hipertensão em Jovens",
  descricao: "Pesquisa sobre prevalência de hipertensão em universitários.",
  status: "em andamento", data_inicio: ISODate("2023-03-01"), data_fim: ISODate("2023-12-01"),
  carga_horaria: 120, financiamento: "CNPq",
  membros: [mLucas, mMariana, mRicardo], liga_id: ligaCardioId
}).insertedId;

var projArritmia = db.projetos.insertOne({
  nome: "Detecção de Arritmias com Deep Learning",
  descricao: "Modelo de aprendizado profundo para classificação de arritmias em ECG.",
  status: "em andamento", data_inicio: ISODate("2023-05-01"), data_fim: ISODate("2024-06-01"),
  carga_horaria: 200, financiamento: "FACEPE",
  membros: [mPedro, mCarla, mJuliana], liga_id: ligaIaId
}).insertedId;

var projJuris = db.projetos.insertOne({
  nome: "Análise Quantitativa de Jurisprudência Penal",
  descricao: "Levantamento estatístico de decisões em segunda instância.",
  status: "concluído", data_inicio: ISODate("2018-03-01"), data_fim: ISODate("2019-02-01"),
  carga_horaria: 80, financiamento: "sem financiamento",
  membros: [mRafael, mOtavio], liga_id: ligaDireitoId
}).insertedId;

// 5) PUBLICACOES — relacionamento de 3 coleções (projeto, autores, liga)
db.publicacoes.insertMany([
  {
    titulo: "Prevalência de Hipertensão em Universitários do Recife",
    resumo: "Estudo transversal com 300 universitários sobre fatores de risco cardiovascular.",
    tipo: "artigo", data_publicacao: ISODate("2023-11-15"),
    autores: [mLucas, mMariana, mRicardo], projeto_id: projHipertensao, liga_id: ligaCardioId,
    revista: "Revista Brasileira de Cardiologia", doi: "10.1234/rbc.2023.001"
  },
  {
    titulo: "Modelo de Deep Learning para Detecção de Arritmias em ECG",
    resumo: "Rede convolucional treinada para classificar batimentos arrítmicos.",
    tipo: "artigo", data_publicacao: ISODate("2024-03-20"),
    autores: [mPedro, mJuliana], projeto_id: projArritmia, liga_id: ligaIaId,
    revista: "Journal of Medical AI", doi: "10.1234/jmai.2024.045"
  },
  {
    titulo: "Reincidência Criminal: uma Análise Quantitativa da Jurisprudência",
    resumo: "Monografia sobre padrões de reincidência em decisões penais.",
    tipo: "monografia", data_publicacao: ISODate("2019-02-10"),
    autores: [mRafael], projeto_id: projJuris, liga_id: ligaDireitoId,
    revista: null, doi: "10.1234/mono.2019.009"
  }
]);

// 6) CERTIFICADOS — emissão por participação/organização em atividades
db.certificados.insertMany([
  { membro_id: mLucas,   atividade_id: atEcg,   data_emissao: ISODate("2023-05-11"), carga_horaria: 4,  tipo: "participação" },
  { membro_id: mAna,     atividade_id: atEcg,   data_emissao: ISODate("2023-05-11"), carga_horaria: 4,  tipo: "participação" },
  { membro_id: mRicardo, atividade_id: atEcg,   data_emissao: ISODate("2023-05-11"), carga_horaria: 4,  tipo: "organização" },
  { membro_id: mLucas,   atividade_id: atSbv,   data_emissao: ISODate("2023-06-23"), carga_horaria: 8,  tipo: "participação" },
  { membro_id: mMariana, atividade_id: atSbv,   data_emissao: ISODate("2023-06-23"), carga_horaria: 8,  tipo: "organização" },
  { membro_id: mPedro,   atividade_id: atRedes, data_emissao: ISODate("2023-09-06"), carga_horaria: 12, tipo: "participação" },
  { membro_id: mCarla,   atividade_id: atRedes, data_emissao: ISODate("2023-09-06"), carga_horaria: 12, tipo: "organização" }
]);

// VERIFICAÇÃO
print(">>> Seed concluído. Documentos por coleção:");
print("ligas:        " + db.ligas.countDocuments());
print("membros:      " + db.membros.countDocuments());
print("atividades:   " + db.atividades.countDocuments());
print("projetos:     " + db.projetos.countDocuments());
print("publicacoes:  " + db.publicacoes.countDocuments());
print("certificados: " + db.certificados.countDocuments());

// [Item 30] FINDONE — verificação simples de inserção
print("\n>>> Exemplo de liga inserida (findOne):");
printjson(db.ligas.findOne({ sigla: "LACARDIO" }));