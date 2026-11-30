describe("Validações, filtros e limites", () => {
  const unique = () => `e2e_${Date.now()}_${Cypress._.random(10000, 99999)}`;

  it("rejeita carreira com lista contendo elemento que não é texto", () => {
    cy.apiRequest({
      method: "POST",
      url: "/api/carreiras",
      body: {
        nome: `Carreira ${unique()}`,
        cursos_relacionados: ["ADS", 42],
        profissoes: [],
        habilidades: []
      }
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita notícia com campo booleano fora do tipo", () => {
    cy.apiRequest({
      method: "POST",
      url: "/api/noticias",
      body: { titulo: `Notícia ${unique()}`, publicada: "true" }
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita filtro de notícia com valor booleano inválido", () => {
    cy.apiRequest({
      method: "GET",
      url: "/api/noticias?publicada=talvez"
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita estágio quando cursos não é uma lista", () => {
    cy.apiRequest({
      method: "POST",
      url: "/api/estagios",
      body: { titulo: `Estágio ${unique()}`, cursos: "ADS" }
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita vídeo com ordem decimal e com publicado não booleano", () => {
    const marker = unique();
    cy.apiRequest({
      method: "POST",
      url: "/api/videos",
      body: {
        titulo: `Vídeo ${marker}`,
        url: "https://example.com/video",
        ordem: 1.5
      }
    }).then((response) => {
      expect(response.status).to.eq(400);
    });

    cy.apiRequest({
      method: "POST",
      url: "/api/videos",
      body: {
        titulo: `Vídeo ${marker}`,
        url: "https://example.com/video",
        publicado: "sim"
      }
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita respostaCorreta fora dos índices das alternativas", () => {
    const marker = unique();
    let simuladoId;

    cy.apiRequest({
      method: "POST",
      url: "/api/simulados",
      body: { titulo: `Simulado auxiliar ${marker}` }
    }).then((created) => {
      expect(created.status).to.eq(201);
      simuladoId = created.body.simulado.id;

      cy.apiRequest({
        method: "POST",
        url: "/api/questoes-simulados",
        body: {
          simuladoId,
          enunciado: "Qual alternativa?",
          alternativas: ["A", "B"],
          respostaCorreta: 2
        }
      }).then((response) => {
        expect(response.status).to.eq(400);
      });
    }).then(() => {
      if (simuladoId) {
        cy.apiRequest({ method: "DELETE", url: `/api/simulados/${simuladoId}` });
      }
    });
  });

  it("impede cadastro duplicado de usuário e não retorna a senha", () => {
    const marker = unique();
    const email = `duplicado.${marker}@teste.local`;
    let usuarioId;

    cy.apiRequest({
      method: "POST",
      url: "/api/usuarios",
      body: { nome: "Usuário E2E", email, senha: "Teste@123456" }
    }).then((created) => {
      expect(created.status).to.eq(201);
      usuarioId = created.body.data.id;
      expect(created.body.data).not.to.have.property("senha");

      cy.apiRequest({
        method: "POST",
        url: "/api/usuarios",
        body: { nome: "Usuário duplicado", email, senha: "OutraSenha@123" }
      }).then((duplicate) => {
        expect(duplicate.status).to.eq(409);
      });
    }).then(() => {
      if (usuarioId) {
        cy.apiRequest({ method: "DELETE", url: `/api/usuarios/${usuarioId}` });
      }
    });
  });

  it("rejeita filtro de questões com simuladoId inválido", () => {
    cy.apiRequest({
      method: "GET",
      url: "/api/questoes-simulados?simuladoId=abc"
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });

  it("rejeita filtro de vídeos com publicado fora de true/false", () => {
    cy.apiRequest({
      method: "GET",
      url: "/api/videos?publicado=qualquer"
    }).then((response) => {
      expect(response.status).to.eq(400);
    });
  });
});
