//  SCRIPT 03 — MANUTENÇÃO E LEGADO
//  Descrição: atualizações, filtros de array, MapReduce, $where e refatoração.

//  Itens cobertos: 16 ($WHERE), 17 (MAPREDUCE), 18 (FUNCTION), 20 (ALL),
//  21 (SET), 24 (FILTER), 25 (UPDATE/updateOne/updateMany), 27 (RENAMECOLLECTION),
//  31 (ADDTOSET), 10 (COUNT)

use ligas_db;

// IDs recuperados dinamicamente (o script 01 gera ObjectIds novos a cada seed)
var lucasId   = db.membros.findOne({ nome: "Lucas Monterazo" })._id;
var anaId     = db.membros.findOne({ nome: "Ana Beatriz Carvalho" })._id;
var marianaId = db.membros.findOne({ nome: "Mariana Lopes" })._id;

// 1) ATUALIZAÇÕES: UPDATE + SET + ADDTOSET
print("\n>>> 1. Atualizações de dados");

// [Item 25] UPDATE (updateOne) + [Item 21] SET — conclui uma visita técnica
db.atividades.updateOne(
  { nome: "Visita Técnica ao Hospital das Clínicas" },
  { $set: { status: "concluída", carga_horaria: 6 } }
);

// [Item 25] UPDATE (updateMany) — padroniza o status de projetos em andamento
db.projetos.updateMany(
  { status: "em andamento" },
  { $set: { situacao_relatorio: "pendente" } }
);

// [Item 31] ADDTOSET — adiciona Mariana à atividade sem duplicar caso já exista
db.atividades.updateOne(
  { nome: "Palestra sobre ECG" },
  { $addToSet: { membros: marianaId } }
);

print("Atividade após updates:");
printjson(db.atividades.findOne({ nome: "Palestra sobre ECG" }));

// 2) CONSULTAS COM ARRAY: ALL
print("\n>>> 2. Atividades que contêm Lucas E Ana simultaneamente");
// [Item 20] ALL — o array 'membros' precisa conter TODOS os ids informados
db.atividades.find(
  { membros: { $all: [lucasId, anaId] } },
  { _id: 0, nome: 1, status: 1 }
).pretty();

// 3) FILTRO DE ARRAY EM AGREGAÇÃO: FILTER
print("\n>>> 3. Alunos de cada liga (filtrando o array de membros)");
db.ligas.aggregate([
  {
    $lookup: { from: "membros", localField: "_id", foreignField: "liga_id", as: "todos_membros" }
  },
  {
    $project: {
      _id: 0,
      liga: "$nome",
      // [Item 24] FILTER — mantém apenas os subdocumentos cujo tipo é "aluno"
      apenas_alunos: {
        $filter: {
          input: "$todos_membros",
          as: "m",
          cond: { $eq: ["$$m.tipo", "aluno"] }
        }
      }
    }
  },
  {
    $project: { liga: 1, alunos: "$apenas_alunos.nome" }
  }
]).pretty();

// 4) CONSULTA LEGADA: $WHERE
print("\n>>> 4. Atividades de carga horária alta (>= 8h) via $where");
// [Item 16] $WHERE — avalia uma expressão JavaScript por documento
db.atividades.find({ $where: "this.carga_horaria >= 8" }, { _id: 0, nome: 1, carga_horaria: 1 }).pretty();

// 5) MAPREDUCE + FUNCTION (recurso legado, ainda exigido no checklist)
print("\n>>> 5. MapReduce: quantidade de membros por liga");

// [Item 18] FUNCTION — função de map
var mapMembros = function () {
  emit(this.liga_id, 1);
};

// [Item 18] FUNCTION — função de reduce
var reduceMembros = function (chaveLiga, valores) {
  // [Item 9 reforço] SUM — soma as ocorrências de cada liga
  return Array.sum(valores);
};

// [Item 17] MAPREDUCE — gera a coleção de resultado
db.membros.mapReduce(mapMembros, reduceMembros, { out: "relatorio_membros_por_liga" });

print("Resultado do MapReduce (qtd de membros por liga_id):");
db.relatorio_membros_por_liga.find().pretty();

// 6) REFATORAÇÃO / AUDITORIA: RENAMECOLLECTION
print("\n>>> 6. Gerando coleção de relatório e renomeando");

// Cria uma coleção temporária só com atividades concluídas (não afeta as principais)
db.tmp_atividades_concluidas.drop();
db.atividades.aggregate([
  { $match: { status: "concluída" } },
  { $project: { _id: 0, nome: 1, carga_horaria: 1, liga_id: 1 } },
  { $out: "tmp_atividades_concluidas" }
]);

// [Item 27] RENAMECOLLECTION — renomeia a coleção temporária para o nome final
if (db.getCollectionNames().includes("relatorio_atividades_concluidas")) {
  db.relatorio_atividades_concluidas.drop();
}
db.tmp_atividades_concluidas.renameCollection("relatorio_atividades_concluidas");

print("Coleção 'relatorio_atividades_concluidas' criada via renameCollection:");
db.relatorio_atividades_concluidas.find().pretty();

// 7) CONTAGEM FINAL: COUNT
print("\n>>> 7. Auditoria final");
// [Item 10] COUNT (countDocuments)
print("Total de certificados emitidos: " + db.certificados.countDocuments());
print("Total de publicações:           " + db.publicacoes.countDocuments());