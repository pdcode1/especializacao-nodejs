import { Core } from "./core/core.ts";
import { RouteError } from "./core/utils/route-error.ts"
import {
  criarCurso,
  criarAula,
  pegarCursos,
  pegarCurso,
  pegarAulas,
  pegarAula,
} from "./core/database.ts";

const core = new Core();

core.router.post("/cursos", (req, res) => {
  const { slug, nome, descricao } = req.body;
  const criado = criarCurso({ slug, nome, descricao });
  if (criado) {
    res.status(201).json("curso criado");
  } else {
    res.status(400).json("erro ao criar curso");
  }
});

core.router.post("/aulas", (req, res) => {
  const { slug, nome, cursoSlug } = req.body;
  const criada = criarAula({ slug, nome, cursoSlug });
  if (criada) {
    res.status(201).json("aula criada");
  } else {
    res.status(400).json("erro ao criar aula");
  }
});

core.router.get("/cursos", (req, res) => {
  const cursos = pegarCursos();
  if (cursos && cursos.length) {
    res.status(200).json(cursos);
  } else {
    res.status(404).json("cursos não encontrados");
  }
});

core.router.get("/curso", (req, res) => {
  const slug = req.query.get("slug");
  const curso = pegarCurso(slug);

  if (!curso) {
    throw new RouteError(404, 'Curso não encontrado!')
  }

  res.status(200).json(curso);
});
core.router.get("/curso/:slug", (req, res) => {
  const { slug } = req.params;

  const curso = pegarCurso(slug);

  if (!curso) {
    throw new RouteError(404, 'Curso não encontrado!')
  }
  res.status(200).json(curso);
});

core.router.get("/aulas", (req, res) => {
  const curso = req.query.get("curso");
  const aulas = pegarAulas(curso);

  if (aulas?.length === 0) {
    throw new RouteError(404, "Aulas não encontradas!")
  }
  res.status(200).json(aulas);
});

core.router.get("/aula", (req, res) => {
  const curso = req.query.get("curso");
  const slug = req.query.get("slug");
  const aula = pegarAula(curso, slug);

  if (!aula) {
    throw new RouteError(404, "Aula não encontrada!")
  }

  res.status(200).json(aula);
});
core.router.get("/aula/:aula", (req, res) => {
  const curso = req.query.get("curso");
  const slug = req.query.get("slug");
  const aula = pegarAula(curso, slug);

  if (!aula) {
    throw new RouteError(404, "Aula não encontrada!")
  }

  res.status(200).json(aula);
});

core.router.get('/', (req, res) => {
  res.status(200).end('hello');
});

core.init();