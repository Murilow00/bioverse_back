describe("Segurança da API — API Key", () => {
  it("bloqueia requisição sem x-api-key", () => {
    cy.request({
      method: "GET",
      url: "/api/noticias",
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401);
      expect(response.body.error).to.contain("API Key");
    });
  });

  it("bloqueia requisição com x-api-key incorreta", () => {
    cy.request({
      method: "GET",
      url: "/api/noticias",
      headers: { "x-api-key": "chave-incorreta-para-teste" },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401);
    });
  });

  it("permite requisição com a chave configurada", () => {
    cy.apiRequest({
      method: "GET",
      url: "/api/noticias"
    }).then((response) => {
      expect(response.status).to.eq(200);
    });
  });
});
