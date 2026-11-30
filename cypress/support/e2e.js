// Comando centralizado para chamadas HTTP autenticadas à API.
Cypress.Commands.add("apiRequest", (options = {}) => {
  return cy.env(["API_KEY"]).then(({ API_KEY: apiKey }) => {
    if (!apiKey) {
      throw new Error(
        "API_KEY não configurada. Defina CYPRESS_API_KEY antes de executar o Cypress."
      );
    }

    return cy.request({
      ...options,
      headers: {
        ...(options.headers || {}),
        "x-api-key": apiKey
      },
      failOnStatusCode: false
    });
  });
});
