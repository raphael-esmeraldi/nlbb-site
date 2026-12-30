# Faculdade NLBB

Plataforma de estudo da liga: matrícula, aulas, provas, avaliação prática, certificado e painel da coordenação.

É um Worker próprio (Hono + D1), separado do site principal. Publicar esta pasta **não altera** www.nlbb.com.br.

> **Antes de juntar qualquer coisa na `main`:** a Cloudflare publica a `main` deste repositório no Worker `nlbb-site`, e o site que está no ar não é o código daqui. Desligue a publicação automática (ou traga o código de produção para o git) primeiro.

## O que não entra no repositório

O repositório é público. Questões com gabarito, material do instrutor e dados de alunos ficam só no banco. `questoes.json` e `conteudo/` estão no `.gitignore`.

## Rodar no computador

```bash
npm install
npm run banco:local
npm run importar -- <pasta-do-curso> [<outra-pasta> ...]
npm run coordenacao -- "Nome da pessoa"   # mostra o código de acesso uma vez
npm run dev
```

`npm test` cobre as regras de prova e conclusão. `npm run check` confere os tipos.

## Publicar pela primeira vez

1. `npx wrangler d1 create nlbb-faculdade` e trocar `database_id` em `wrangler.jsonc`.
2. `npm run banco:producao`
3. `npm run importar -- --producao <pastas>`
4. `npm run coordenacao -- --producao "Nome"`
5. `npm run deploy`

## Conteúdo

Um curso por pasta: `curso.json`, `questoes.json`, `aulas/<id>.md` e, se houver, `pratica.md` (só a coordenação vê). Importar de novo atualiza o curso sem apagar notas nem progresso; aula ou questão retirada do curso é desativada, não apagada. `--so-conferir` valida sem gravar.

Campos opcionais do `curso.json`: `area` (`arbitragem` ou `ensino`), `publico`, `ordem`, `situacao` (`revisao` deixa o curso visível só para a coordenação) e `certificado` (sem ele, só curso com prova final certifica). Sem `provaModulo`, `provaFinal` ou `pratica`, a etapa não existe.

## Regras que o código garante

- A prova do módulo abre com todas as aulas feitas; reprovado espera o intervalo do `curso.json`.
- Sair e voltar mostra a mesma prova: não há novo sorteio até entregar.
- O gabarito só vai ao navegador depois da entrega. Na prova final reprovada, não vai.
- O certificado sai sozinho quando provas, curso de abertura e avaliação prática estão completos.
- Acesso por código pessoal, guardado só como hash. Gerar um novo derruba os aparelhos conectados.
- Menor de 18 anos informa o responsável, e a coordenação confirma a autorização antes de aprovar.

## Vídeos das aulas

No cabeçalho da aula, `video: <id-da-aula>.mp4`. Na pasta do curso, em `videos/`, ficam três arquivos com o id da aula: `.mp4` (H.264 e AAC, 16:9, até 25 MiB, com `-movflags +faststart`), `.vtt` (legenda) e `.jpg` (capa). O importador copia tudo para `public/videos/`, que não entra no repositório, e o vídeo vai ao ar no próximo `npm run deploy`. Só quem entrou com o código assiste. Também vale um endereço `https://`, que abre em outra aba.
