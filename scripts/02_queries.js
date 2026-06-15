//  SCRIPT 02 — QUERIES e ANALYTICS
//  Descrição: seleção, projeção, filtros e agregações (pipelines).
 
 // Itens cobertos: 2 (FIND), 3 (SIZE), 4 (AGGREGATE), 5 (MATCH), 6 (PROJECT),
 // 7 (GTE), 8 (GROUP), 9 (SUM), 10 (COUNT), 11 (MAX), 12 (AVG), 13 (EXISTS),
 // 4 (SORT), 15 (LIMIT), 19 (PRETTY), 22 (TEXT), 23 (SEARCH), 28 (COND),
 // 29 (LOOKUP)

use ligas_db;

// 1) CONSULTAS BÁSICAS: FIND, PROJECT, EXISTS, GTE, SORT, LIMIT, PRETTY
print("\n>>> 1. Membros de pós-graduação (mestrado/doutorado/pós-doc)");
// [Item 2] FIND  +  [Item 6] PROJECT (seleção e projeção de atributos)
// [Item 13] EXISTS  — garante que o campo 'cargo' exista
db.membros.find(
  { grau: { $in: ["mestrado", "doutorado", "pós-doutorado"] }, cargo: { $exists: true } },
  { _id: 0, nome: 1, grau: 1, cargo: 1, curso: 1 }   // projeção
).sort({ nome: 1 }).pretty();   // [Item 14] SORT + [Item 19] PRETTY

print("\n>>> 2. Atividades com 30 vagas ou mais (carga horária decrescente)");
// [Item 7] GTE  +  [Item 14] SORT  +  [Item 15] LIMIT
db.atividades.find(
  { vagas: { $gte: 30 } },
  { _id: 0, nome: 1, vagas: 1, carga_horaria: 1, status: 1 }
).sort({ carga_horaria: -1 }).limit(3).pretty();

// 2) BUSCA POR TAMANHO DE ARRAY: SIZE
print("\n>>> 3. Atividades com exatamente 3 membros inscritos");
// [Item 3] SIZE — filtra arrays com tamanho exato
db.atividades.find(
  { membros: { $size: 3 } },
  { _id: 0, nome: 1, membros: 1 }
).pretty();

// 3) BUSCA TEXTUAL: TEXT + SEARCH
print("\n>>> 4. Busca textual em publicações");
// [Item 22] TEXT — cria o índice de texto (apenas um por coleção)
db.publicacoes.createIndex({ titulo: "text", resumo: "text" });

// [Item 23] SEARCH — busca por termos no índice de texto
print("Resultados para o termo 'hipertensão arritmias':");
db.publicacoes.find(
  { $text: { $search: "hipertensão arritmias" } },
  { _id: 0, titulo: 1, tipo: 1, score: { $meta: "textScore" } }
).sort({ score: { $meta: "textScore" } }).pretty();

// 4) AGREGAÇÃO PRINCIPAL: carga horária certificada por membro
//    AGGREGATE + LOOKUP + GROUP + SUM + COUNT + SORT
print("\n>>> 5. Relatório: total de horas certificadas por membro");
// [Item 4] AGGREGATE — início do pipeline
db.certificados.aggregate([
  {
    // [Item 29] LOOKUP — join certificados -> membros
    $lookup: {
      from: "membros",
      localField: "membro_id",
      foreignField: "_id",
      as: "membro"
    }
  },
  { $unwind: "$membro" },
  {
    // [Item 8] GROUP — agrupa por membro
    $group: {
      _id: "$membro.nome",
      total_horas: { $sum: "$carga_horaria" },              // [Item 9] SUM
      qtd_certificados: { $sum: 1 },                         // contagem por grupo
      maior_certificado: { $max: "$carga_horaria" }         // [Item 11] MAX
    }
  },
  { $sort: { total_horas: -1 } }   // [Item 14] SORT
]).pretty();

// 5) AGREGAÇÃO: estatísticas de atividades por liga
//    GROUP + AVG + MAX + SUM + COUNT
print("\n>>> 6. Estatísticas de atividades por liga");
db.atividades.aggregate([
  {
    $group: {
      _id: "$liga_id",
      qtd_atividades: { $sum: 1 },
      media_carga_horaria: { $avg: "$carga_horaria" },   // [Item 12] AVG
      maior_oferta_vagas: { $max: "$vagas" },            // [Item 11] MAX
      total_horas_ofertadas: { $sum: "$carga_horaria" }  // [Item 9] SUM
    }
  },
  {
    // [Item 29] LOOKUP — traz o nome da liga
    $lookup: { from: "ligas", localField: "_id", foreignField: "_id", as: "liga" }
  },
  { $unwind: "$liga" },
  {
    // [Item 6] PROJECT — formata a saída e arredonda a média
    $project: {
      _id: 0,
      liga: "$liga.nome",
      qtd_atividades: 1,
      media_carga_horaria: { $round: ["$media_carga_horaria", 1] },
      maior_oferta_vagas: 1,
      total_horas_ofertadas: 1
    }
  },
  { $sort: { qtd_atividades: -1 } }
]).pretty();

// 6) AGREGAÇÃO: relacionamento de 3 coleções (publicação + projeto + autores)
//    LOOKUP múltiplo + MATCH + PROJECT + COND + GTE
print("\n>>> 7. Publicações com projeto de origem e classificação de autoria");
db.publicacoes.aggregate([
  // [Item 5] MATCH — apenas artigos
  { $match: { tipo: "artigo" } },
  {
    // join publicacoes -> projetos
    $lookup: { from: "projetos", localField: "projeto_id", foreignField: "_id", as: "projeto" }
  },
  {
    // join publicacoes -> membros (autores)
    $lookup: { from: "membros", localField: "autores", foreignField: "_id", as: "autores_info" }
  },
  { $unwind: "$projeto" },
  {
    $project: {
      _id: 0,
      titulo: 1,
      projeto_origem: "$projeto.nome",
      financiamento: "$projeto.financiamento",
      autores: "$autores_info.nome",
      qtd_autores: { $size: "$autores_info" },   // [Item 3] SIZE (operador de agregação)
      // [Item 28] COND + [Item 7] GTE — classifica por nº de autores
      classificacao_autoria: {
        $cond: { if: { $gte: [ { $size: "$autores_info" }, 3 ] },
                 then: "Coletiva",
                 else: "Restrita" }
      }
    }
  }
])

// 7) CONTAGEM: COUNT (countDocuments)
print("\n>>> 8. Contagem de membros do tipo 'aluno'");
// [Item 10] COUNT — countDocuments com filtro
print("Total de alunos cadastrados: " + db.membros.countDocuments({ tipo: "aluno" }));