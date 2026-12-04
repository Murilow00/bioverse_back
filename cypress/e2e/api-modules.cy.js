const cases = [
  {
    name: "Administradores",
    url: "/api/administradores",
    payload: {
      nome: "Admin __MARKER__",
      email: "admin.__MARKER__@teste.local",
      senha: "Teste@123456",
      ativo: true
    },
    patch: { nome: "Admin atualizado" },
    idpath: "data.id",
    invalid: { nome: "" }
  },
  {
    name: "Usuários",
    url: "/api/usuarios",
    payload: {
      nome: "Usuario __MARKER__",
      email: "usuario.__MARKER__@teste.local",
      senha: "Teste@123456",
      ativo: true
    },
    patch: { nome: "Usuario atualizado" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Carreiras",
    url: "/api/carreiras",
    payload: {
      nome: "Carreira __MARKER__",
      descricao: "Descrição de teste",
      cursos_relacionados: ["ADS"],
      profissoes: ["Desenvolvedor"],
      habilidades: ["JavaScript"],
      area: "Tecnologia"
    },
    patch: { nome: "Carreira atualizada" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Sobre nós",
    url: "/api/SobreNos",
    payload: {
      nomeProjeto: "Projeto __MARKER__",
      descricao: "Descrição de teste",
      objetivo: "Objetivo",
      membros: ["Equipe QA"],
      contatos: ["qa@teste.local"]
    },
    patch: { nomeProjeto: "Projeto atualizado" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Dicas",
    url: "/api/dicas",
    payload: {
      titulo: "Dica __MARKER__",
      descricao: "Descrição",
      conteudo: "Conteúdo de teste",
      categoria: "Estudos",
      destaque: false
    },
    patch: { titulo: "Dica atualizada" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Estágios",
    url: "/api/estagios",
    payload: {
      titulo: "Estágio __MARKER__",
      empresa: "Empresa QA",
      descricao: "Descrição",
      requisitos: "Conhecimentos básicos",
      cursos: ["ADS"],
      modalidade: "Remoto",
      ativo: true
    },
    patch: { titulo: "Estágio atualizado" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Membros da equipe",
    url: "/api/membros-equipe",
    payload: {
      nome: "Membro __MARKER__",
      funcao: "QA",
      bio: "Membro de teste",
      ordem: 999,
      ativo: true
    },
    patch: { nome: "Membro atualizado" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Notícias",
    url: "/api/noticias",
    payload: {
      titulo: "Notícia __MARKER__",
      resumo: "Resumo",
      conteudo_completo: "Conteúdo completo",
      categoria: "Tecnologia",
      publicada: false,
      destaque: false
    },
    patch: { titulo: "Notícia atualizada" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Vídeos",
    url: "/api/videos",
    payload: {
      titulo: "Vídeo __MARKER__",
      url: "https://example.com/video",
      descricao: "Descrição",
      plataforma: "YouTube",
      disciplina: "Tecnologia",
      ordem: 1,
      publicado: true
    },
    patch: { titulo: "Vídeo atualizado" },
    idpath: "data.id",
    invalid: { titulo: "Sem URL" }
  },
  {
    name: "Simulados",
    url: "/api/simulados",
    payload: {
      titulo: "Simulado __MARKER__",
      descricao: "Simulado de teste",
      disciplina: "Programação",
      tempo: 30,
      quantidade_questoes: 1,
      publicado: false
    },
    patch: { titulo: "Simulado atualizado" },
    idpath: "simulado.id",
    invalid: null
  },
  {
    name: "Questões de simulados",
    url: "/api/questoes-simulados",
    payload: {
      simuladoId: 999999999,
      enunciado: "Questão __MARKER__",
      alternativas: ["A", "B", "C"],
      respostaCorreta: 1,
      explicacao: "Explicação",
      ordem: 1
    },
    patch: { enunciado: "Questão atualizada" },
    idpath: "data.id",
    invalid: {}
  },
  {
    name: "Respostas de simulados",
    url: "/api/respostas-simulados",
    payload: {
      nome_aluno: "Aluno __MARKER__",
      simuladoId: 999999999,
      acertos: 1,
      total_questoes: 2,
      percentual: 50,
      tempo_gasto: 120
    },
    patch: { nome_aluno: "Aluno atualizado" },
    idpath: "data.id",
    invalid: {}
  }
];

const idFrom = (body, path) =>
  path.split(".").reduce((value, key) => value?.[key], body);

const createParentSimulado = (marker, cleanup) => {
  return cy.apiRequest({
    method: "POST",
    url: "/api/simulados",
    body: {
      titulo: `Simulado pai ${marker}`,
      descricao: "Registro auxiliar criado pela suíte E2E",
      disciplina: "QA",
      tempo: 10,
      quantidade_questoes: 1,
      publicado: false
    }
  }).then((response) => {
    expect(response.status).to.eq(201);
    const parentId = response.body.simulado.id;
    cleanup.push({ url: "/api/simulados", id: parentId });
    return parentId;
  });
};

describe("API Bioverse — cobertura E2E dos módulos", () => {
  cases.forEach((testCase) => {
    describe(testCase.name, () => {
      let marker;
      let cleanup;

      beforeEach(() => {
        marker = `e2e_${Date.now()}_${Cypress._.random(100000, 999999)}`;
        cleanup = [];
      });

      afterEach(() => {
        [...cleanup].reverse().forEach(({ url, id }) => {
          cy.apiRequest({ method: "DELETE", url: `${url}/${id}` });
        });
      });

      it("executa criação, listagem, consulta, atualização e exclusão", () => {
        const runWithParent = testCase.url === "/api/questoes-simulados" ||
          testCase.url === "/api/respostas-simulados";

        const parentPromise = runWithParent
          ? createParentSimulado(marker, cleanup)
          : cy.wrap(null);

        parentPromise.then((parentId) => {
          const payload = JSON.parse(JSON.stringify(testCase.payload)
            .replaceAll("__MARKER__", marker));
          if (runWithParent) payload.simuladoId = parentId;

          cy.apiRequest({
            method: "POST",
            url: testCase.url,
            body: payload
          }).then((created) => {
            expect(created.status, "status de criação").to.eq(201);
            const id = idFrom(created.body, testCase.idpath);
            expect(id, "ID retornado").to.be.a("number").and.to.be.greaterThan(0);
            cleanup.push({ url: testCase.url, id });

            cy.apiRequest({ method: "GET", url: testCase.url }).then((list) => {
              expect(list.status, "status da listagem").to.eq(200);
            });

            cy.apiRequest({
              method: "GET",
              url: `${testCase.url}/${id}`
            }).then((found) => {
              expect(found.status, "status da consulta por ID").to.eq(200);
            });

            cy.apiRequest({
              method: "PUT",
              url: `${testCase.url}/${id}`,
              body: testCase.patch
            }).then((updated) => {
              expect(updated.status, "status da atualização").to.eq(200);
            });

            cy.apiRequest({
              method: "DELETE",
              url: `${testCase.url}/${id}`
            }).then((deleted) => {
              expect(deleted.status, "status da exclusão").to.eq(200);
              cleanup = cleanup.filter((item) => !(item.url === testCase.url && item.id === id));
            });

            cy.apiRequest({
              method: "GET",
              url: `${testCase.url}/${id}`
            }).then((missing) => {
              expect(missing.status, "registro excluído não deve existir").to.eq(404);
            });
          });
        });
      });

      it("rejeita identificador não numérico", () => {
        cy.apiRequest({
          method: "GET",
          url: `${testCase.url}/id-invalido`
        }).then((response) => {
          expect(response.status).to.eq(400);
        });
      });

      if (testCase.invalid !== null) {
        it("rejeita dados obrigatórios ausentes ou inválidos", () => {
          cy.apiRequest({
            method: "POST",
            url: testCase.url,
            body: testCase.invalid
          }).then((response) => {
            expect(response.status).to.eq(400);
          });
        });
      }
    });
  });
});
