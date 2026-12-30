-- Conteúdo (gravado por scripts/importar.mjs)
CREATE TABLE cursos (
  id TEXT PRIMARY KEY,
  ordem INTEGER NOT NULL DEFAULT 0,
  area TEXT NOT NULL,
  dados TEXT NOT NULL CHECK (json_valid(dados)),   -- curso.json inteiro
  pratica_html TEXT,                               -- material do instrutor; só a coordenação vê
  publicado INTEGER NOT NULL DEFAULT 1,
  atualizado TEXT NOT NULL
);
CREATE TABLE aulas (
  id TEXT PRIMARY KEY,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  modulo_id TEXT NOT NULL,
  ordem INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  minutos INTEGER NOT NULL,
  artigos TEXT NOT NULL DEFAULT '',
  video TEXT,
  html TEXT NOT NULL,
  ativa INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX aulas_curso ON aulas(curso_id, ordem);
CREATE TABLE questoes (
  id TEXT PRIMARY KEY,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  modulo_id TEXT NOT NULL,
  aula_id TEXT NOT NULL,
  uso TEXT NOT NULL CHECK (uso IN ('verificacao','prova')),
  enunciado TEXT NOT NULL,
  alternativas TEXT NOT NULL CHECK (json_valid(alternativas)),
  correta INTEGER NOT NULL,
  explicacao TEXT NOT NULL,
  artigo TEXT NOT NULL,
  ativa INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX questoes_aula ON questoes(aula_id, uso);
CREATE INDEX questoes_curso ON questoes(curso_id, uso);

-- Pessoas
CREATE TABLE pessoas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  telefone TEXT NOT NULL DEFAULT '',
  papel TEXT NOT NULL DEFAULT 'aluno' CHECK (papel IN ('aluno','coordenacao')),
  menor INTEGER NOT NULL DEFAULT 0,
  responsavel TEXT,
  responsavel_telefone TEXT,
  codigo_hash TEXT UNIQUE,
  ativa INTEGER NOT NULL DEFAULT 1,
  criada TEXT NOT NULL
);
CREATE TABLE sessoes (
  hash TEXT PRIMARY KEY,
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  expira INTEGER NOT NULL
);
CREATE INDEX sessoes_pessoa ON sessoes(pessoa_id);
CREATE TABLE pedidos (
  id TEXT PRIMARY KEY,
  pessoa_id TEXT REFERENCES pessoas(id) ON DELETE CASCADE,  -- preenchido quando já é aluno
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  nome TEXT NOT NULL,
  telefone TEXT NOT NULL,
  menor INTEGER NOT NULL DEFAULT 0,
  responsavel TEXT,
  responsavel_telefone TEXT,
  criado TEXT NOT NULL
);
CREATE TABLE matriculas (
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  criada TEXT NOT NULL,
  finais_extras INTEGER NOT NULL DEFAULT 0,   -- tentativas liberadas pela coordenação
  PRIMARY KEY (pessoa_id, curso_id)
);

-- Estudo
CREATE TABLE aulas_feitas (
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  aula_id TEXT NOT NULL REFERENCES aulas(id),
  quando TEXT NOT NULL,
  acertos INTEGER,
  PRIMARY KEY (pessoa_id, aula_id)
);
CREATE TABLE tentativas (
  id TEXT PRIMARY KEY,
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  alvo TEXT NOT NULL,                          -- id do módulo ou 'final'
  questoes TEXT NOT NULL CHECK (json_valid(questoes)),
  respostas TEXT,
  iniciada TEXT NOT NULL,
  enviada TEXT,
  nota INTEGER,
  aprovada INTEGER
);
CREATE INDEX tentativas_pessoa ON tentativas(pessoa_id, curso_id, alvo);
-- Só uma prova aberta por vez: reabrir a página não sorteia outra.
CREATE UNIQUE INDEX tentativa_aberta ON tentativas(pessoa_id, curso_id, alvo) WHERE enviada IS NULL;
CREATE TABLE praticas (
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  apto INTEGER NOT NULL,
  avaliador TEXT NOT NULL,
  observacao TEXT NOT NULL DEFAULT '',
  quando TEXT NOT NULL,
  PRIMARY KEY (pessoa_id, curso_id)
);
CREATE TABLE certificados (
  codigo TEXT PRIMARY KEY,
  pessoa_id TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  curso_id TEXT NOT NULL REFERENCES cursos(id),
  nome TEXT NOT NULL,
  curso_titulo TEXT NOT NULL,
  edicao TEXT NOT NULL DEFAULT '',
  minutos INTEGER NOT NULL,
  emitido TEXT NOT NULL,
  UNIQUE (pessoa_id, curso_id)
);
