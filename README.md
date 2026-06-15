# 🎓 Liga Acadêmica Manager (Projeto MongoDB)

Projeto desenvolvido para a disciplina de **Banco de Dados** do **CIn-UFPE**.

**Semestre:** 2026.1

**Professora:** Valéria Cesário Times

**Alunos:** José Guilherme Teixeira Nunes `<jgtn>` · Lucas Santiago Monterazo `<lsm6>` · Lucas Matheus Soares Feliciano `<lmsf>`

---

## 📋 Sobre o Projeto

O **Liga Acadêmica Manager** é um banco de dados NoSQL orientado a documentos projetado para gerenciar ligas acadêmicas universitárias. O sistema armazena e relaciona dados complexos sobre:

- **Ligas:** Entidade central, com área de atuação, universidade e status.
- **Membros:** Alunos, professores e orientadores vinculados a cada liga.
- **Atividades:** Palestras, workshops, minicursos e visitas técnicas.
- **Projetos:** Pesquisas e extensões com financiamento e orientação formal.
- **Publicações:** Artigos e monografias gerados pelas ligas, com relacionamento de 3 coleções.
- **Certificados:** Emissão e controle de horas por membro.

### 🛠 Tecnologias

- **Banco de Dados:** MongoDB
- **Ferramentas:** MongoDB Compass / Mongosh
- **Linguagem:** JavaScript (Scripts de automação e consulta)

---

## 📂 Estrutura do Repositório

- `/scripts`: Scripts executáveis no Mongosh ou MongoDB Compass.
    - `01_seed_database.js`: Cria o banco, coleções e insere os dados com relacionamentos por ObjectId.
    - `02_queries_analytics.js`: Consultas de seleção, filtros, busca textual e pipelines de agregação.
    - `03_maintenance_legacy.js`: Atualizações, MapReduce, $where e refatoração de coleções.
- `/docs`: Documentação acadêmica e relatório do projeto.
- `/prints`: Capturas de tela dos resultados no MongoDB Compass.

---

## 📊 Dicionário de Dados

### Collection: `ligas`
Entidade central do sistema. Armazena cada liga com sua área de atuação, universidade e status.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único gerado automaticamente |
| `nome` | String | Nome completo da liga (ex: "Liga Acadêmica de Cardiologia") |
| `sigla` | String | Abreviação da liga (ex: "LACARDIO") |
| `area` | String | Área do conhecimento (ex: "Cardiologia") |
| `universidade` | String | Instituição de ensino (ex: "UFPE") |
| `centro` | String | Centro acadêmico ao qual a liga está vinculada |
| `data_fundacao` | Date | Data de criação da liga |
| `status` | String | Estado atual da liga ("ativa" ou "inativa") |

### Collection: `membros`
Registra alunos, professores e orientadores vinculados a uma liga via `liga_id`.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único |
| `nome` | String | Nome completo do membro |
| `email` | String | E-mail institucional |
| `matricula` | String | Matrícula acadêmica ou código funcional |
| `tipo` | String | "aluno", "professor" ou "orientador" |
| `grau` | String | "graduação", "mestrado", "doutorado" ou "pós-doutorado" |
| `curso` | String | Curso de vínculo |
| `cargo` | String | Cargo dentro da liga (ex: "Presidente") |
| `data_entrada` | Date | Data de ingresso na liga |
| `liga_id` | ObjectId | Referência à coleção `ligas` |

### Collection: `atividades`
Eventos pontuais como palestras, workshops e visitas técnicas. O array `membros` contém os participantes.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único |
| `nome` | String | Nome da atividade |
| `tipo` | String | "palestra", "workshop", "minicurso", "visita técnica" ou "hackathon" |
| `data` | Date | Data de realização |
| `descricao` | String | Descrição resumida |
| `vagas` | Number | Capacidade máxima de participantes |
| `carga_horaria` | Number | Duração em horas |
| `status` | String | "concluída", "planejada" ou "em andamento" |
| `membros` | Array[ObjectId] | Referências aos membros participantes |
| `liga_id` | ObjectId | Referência à coleção `ligas` |

### Collection: `projetos`
Pesquisas e extensões de caráter contínuo, com etapas, financiamento e orientação formal.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único |
| `nome` | String | Título do projeto |
| `descricao` | String | Descrição do objeto de pesquisa |
| `status` | String | "em andamento" ou "concluído" |
| `data_inicio` | Date | Início da execução |
| `data_fim` | Date | Término previsto |
| `carga_horaria` | Number | Total de horas previstas |
| `financiamento` | String | Agência financiadora ou "sem financiamento" |
| `membros` | Array[ObjectId] | Referências aos envolvidos |
| `liga_id` | ObjectId | Referência à coleção `ligas` |

### Collection: `publicacoes`
Produções científicas das ligas. Cria um relacionamento de 3 coleções: `autores` → membros, `projeto_id` → projetos, `liga_id` → ligas.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único |
| `titulo` | String | Título da publicação |
| `resumo` | String | Abstract ou descrição |
| `tipo` | String | "artigo", "monografia", "TCC" etc. |
| `data_publicacao` | Date | Data de publicação |
| `autores` | Array[ObjectId] | Referências aos membros autores |
| `projeto_id` | ObjectId | Referência ao projeto de origem |
| `liga_id` | ObjectId | Referência à coleção `ligas` |
| `revista` | String | Veículo de publicação (pode ser null) |
| `doi` | String | Identificador digital do objeto |

### Collection: `certificados`
Registra a emissão de certificados por participação ou organização em atividades.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `_id` | ObjectId | Identificador único |
| `membro_id` | ObjectId | Referência ao membro certificado |
| `atividade_id` | ObjectId | Referência à atividade realizada |
| `data_emissao` | Date | Data de emissão do certificado |
| `carga_horaria` | Number | Horas certificadas |
| `tipo` | String | "participação" ou "organização" |

---

## ✅ Checklist de Funcionalidades (31/31)

Este projeto contempla todos os itens exigidos na especificação:

| Categoria | Itens Implementados |
| :--- | :--- |
| **CRUD Básico** | USE, FIND, SAVE (insertOne/Many), UPDATE (updateOne/Many), FINDONE |
| **Consultas** | GTE, EXISTS, SORT, LIMIT, PRETTY, ALL, SIZE |
| **Agregação** | AGGREGATE, MATCH, PROJECT, GROUP, SUM, AVG, MAX, COUNT, LOOKUP, COND |
| **Array/Filtros** | FILTER, ADDTOSET, SET |
| **Busca Textual** | TEXT, SEARCH |
| **Legado** | MAPREDUCE, FUNCTION, $WHERE |
| **Outros** | RENAMECOLLECTION |

---

## 🚀 Como Rodar

1. Instale o **MongoDB Community Server** e o **MongoDB Compass**.
2. Inicie o serviço do MongoDB (`sudo systemctl start mongod`).
3. Abra o Compass e conecte em `mongodb://localhost:27017`.
4. Abra o **Mongosh** (aba no rodapé do Compass).
5. Execute os scripts na ordem abaixo, colando o conteúdo no Mongosh:

```
01_seed_database.js   → popula o banco
02_queries_analytics.js → consultas e relatórios
03_maintenance_legacy.js → updates, MapReduce e refatoração
```

> **Obs.:** Ao colar cada script, pule a linha `use ligas_db;` e execute-a separadamente antes do restante do código.
>
> **Obs. 2:** Nos scripts `02` e `03`, recomenda-se executar **uma consulta por vez** (copiando cada bloco isoladamente). Ao colar o script inteiro de uma vez, o Mongosh concatena e colapsa os resultados intermediários, exibindo apenas os títulos das seções sem os dados. Rodando bloco a bloco, cada resultado aparece completo — ideal para a captura dos prints.
